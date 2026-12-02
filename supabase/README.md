# Supabase contact-form setup

This directory includes the existing Big Farmer lead endpoint and a separate portfolio contact endpoint. They use independent origin secrets: `SITE_ORIGIN` for Big Farmer and `PORTFOLIO_SITE_ORIGIN` for the portfolio hub.

## Set up the database

In the Supabase SQL editor for a project you control:

1. If the Big Farmer lead form is in use, run `big-farmer-schema.sql` and `big-farmer-retention.sql`.
2. Run `schema.sql` to create the private `portfolio_contact_submissions` table.
3. Enable `pg_cron`, then run `retention.sql`. Confirm the portfolio cleanup job is present in `cron.job`.
4. Choose the database region and record it for the portfolio privacy notice. The portfolio owner can review submissions in the authenticated Supabase dashboard; public website visitors have no read access.

## Deploy the endpoint

Run these commands from the portfolio hub root. Install and authenticate the Supabase CLI, then link its `supabase` folder to your project. Set each exact public site origin (scheme and hostname, no path or trailing slash), then deploy the functions you use:

```text
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set SITE_ORIGIN=https://bigfarmerusa.netlify.app
supabase secrets set PORTFOLIO_SITE_ORIGIN=https://iyanudavidstandardteckhome.github.io
supabase functions deploy submit-lead
supabase functions deploy submit-portfolio-contact --no-verify-jwt
```

The function uses the Supabase server-side secret key already provided by the project runtime. Never copy a service-role key into this repository or any browser file. The endpoint accepts only the configured origin, validates field shapes and consent, and includes a honeypot; this is not complete bot protection. Add suitable rate limiting or CAPTCHA before broad promotion.

In the portfolio root's `public-config.example.js`, enter:

- `contactFunctionUrl`: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/submit-portfolio-contact`
- `publishableKey`: the Supabase project's public/publishable API key

The publishable key is designed for browser use; it does not grant administrator access. Do not put secret keys in this file.

The Big Farmer source has its own `projects/big-farmer-usa/public-config.example.js`; its form uses the `submit-lead` function URL and the same public/publishable key.

## Verify before launch

- Use made-up contact data only.
- Confirm the form is disabled when the URL or publishable key is blank.
- Confirm a configured submission appears in the private Supabase dashboard.
- Confirm anonymous visitors cannot select records.
- Confirm the 12-month cleanup job runs; delete test submissions afterward.
- Update the public privacy notice with the selected project region and any required owner contact details.

Submissions are not emailed. The owner must review the authenticated Supabase dashboard.
