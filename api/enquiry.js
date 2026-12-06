// KIPROD institutional enquiry endpoint.
// Requires RESEND_API_KEY and KIPROD_ENQUIRY_FROM (verified sending domain).
// The static contact form retains its mailto fallback until PUBLIC_KIPROD_DIRECT_ENQUIRIES=true.
// No personal data is logged.
const recipient = process.env.KIPROD_ENQUIRY_TO || 'info@kiprodrisk.co.ke';
const limits = {full_name:120,institution_name:160,role_title:120,email:254,phone:60,institution_type:100,area_of_interest:180,need_description:2500,preferred_meeting_time:180};
function clean(v,n){return typeof v==='string'?v.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').trim().slice(0,n):'';}
function respond(res,status,message){res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');return res.status(status).json({ok:status===200,message});}
export default async function handler(req,res){
  if(req.method!=='POST'){res.setHeader('Allow','POST');return respond(res,405,'Method not allowed');}
  const origin=req.headers?.origin;
  if(origin){
    try{
      const hostname=new URL(origin).hostname;
      const valid=hostname==='www.kiprodrisk.co.ke'||hostname==='kiprodrisk.co.ke'||hostname==='localhost'||hostname.endsWith('-kiprod-rms.vercel.app');
      if(!valid)return respond(res,403,'Invalid origin');
    }catch{return respond(res,403,'Invalid origin');}
  }
  if(!process.env.RESEND_API_KEY||!process.env.KIPROD_ENQUIRY_FROM)return respond(res,503,'Secure enquiries are not configured yet');
  let payload=req.body||{};
  if(typeof payload==='string'){try{payload=JSON.parse(payload)}catch{return respond(res,400,'Invalid request');}}
  if(typeof payload!=='object'||Array.isArray(payload)||!payload)return respond(res,400,'Invalid request');
  if(clean(payload.website,200))return respond(res,200,'Thank you');
  const age=Date.now()-Number(payload._started_at||0);
  if(!Number.isFinite(age)||age<1500||age>604800000)return respond(res,400,'Please refresh the form and try again');
  const f={};for(const [k,n] of Object.entries(limits))f[k]=clean(payload[k],n);
  if(['full_name','institution_name','role_title','email','phone','institution_type','area_of_interest','need_description'].some(k=>!f[k]))return respond(res,422,'Please complete all required fields');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))return respond(res,422,'Please enter a valid email');
  if(f.need_description.length<10)return respond(res,422,'Please provide a little more detail about your priorities');
  const labels={full_name:'Name',institution_name:'Institution',role_title:'Role',email:'Email',phone:'Phone',institution_type:'Institution type',area_of_interest:'Area of interest',need_description:'Institutional priorities',preferred_meeting_time:'Preferred meeting time'};
  const message=Object.entries(labels).map(([k,v])=>v+': '+(f[k]||'Not provided')).join('\n\n');
  try{
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.KIPROD_ENQUIRY_FROM,to:[recipient],reply_to:f.email,subject:'KIPROD Website Enquiry — '+f.area_of_interest,text:message})});
    if(!response.ok)return respond(res,502,'Email delivery unavailable');
    return respond(res,200,'Enquiry delivered');
  }catch{return respond(res,502,'Email delivery unavailable');}
}
