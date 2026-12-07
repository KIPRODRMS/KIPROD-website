# KIPROD Direct Website Enquiries — Activation Checklist

The form is intentionally kept on its existing email-application fallback until its verified email sending is fully configured and tested. **Do not enable on production without successfully testing a real enquiry end to end.**

## Vercel environment variables
- `RESEND_API_KEY` — Resend API key, secret, server-side only
- `KIPROD_ENQUIRY_FROM` — sending address using a domain verified in Resend (e.g. `KIPROD Website <web@kiprodrisk.co.ke>`, only after verification)
- `KIPROD_ENQUIRY_TO` — destination mailbox, default `info@kiprodrisk.co.ke`
- `PUBLIC_KIPROD_DIRECT_ENQUIRIES` — `true` only after a successful preview test; default off

## Verification
1. Verify that sender domain DNS records are approved by the provider.
2. Deploy a preview with the appropriate scoped environment variables.
3. Submit a legitimate test enquiry from a real browser using a test identity.
4. Confirm the recipient receives the message, and its Reply-To points to the enquirer.
5. Confirm the browser displays success **only** when the provider confirms acceptance.
6. Verify required-field validation, honeypot and spam behavior; check for repeated abuse.
7. Verify Executive Conversation, Advisory and ILCA URL query values select the correct form category.
8. Only after checks pass, enable the public flag on production and redeploy.

The endpoint validates fields, includes a honeypot and minimum-fill-time protection, limits field lengths, and does not log the submitted personal details. Add managed bot protection / rate-limiting if enquiry abuse occurs.
