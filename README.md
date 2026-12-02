# Iyanu David — Web Portfolio

A client-focused portfolio hub for three independent website concepts: Big Farmer USA, Big Farmer International, and Paw & Kin. The projects are demos, not client endorsements or live businesses unless a project page explicitly says otherwise.

**Live portfolio:** [iyanudavidstandardteckhome.github.io/iyanu-david-portfolio](https://iyanudavidstandardteckhome.github.io/iyanu-david-portfolio/) · **Source:** [iyanu-david-portfolio on GitHub](https://github.com/iyanudavidstandardteckhome/iyanu-david-portfolio)

## What is here

- `index.html` — responsive portfolio landing page with selected projects and clear inquiry calls to action.
- `contact.html` — accessible project inquiry form. It does not send or store information until Supabase is configured.
- `privacy.html` — explains the form's data use, storage, and retention.
- `projects/` — source and project notes for all three demos.
- `supabase/` — existing Big Farmer lead workflow plus a separate portfolio inquiry function, schema, and retention schedule.
- `GITHUB_PROFILE_README.md` — copy-ready profile README content for the account profile repository.

## Run locally

From this directory:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. The portfolio pages are static and require no build step. Project images and fonts may load from external providers as documented by each project.

## Enable the inquiry form

The form is intentionally disabled by default. To collect actual visitor details:

1. Use a Supabase project that you control. Choose its region and keep project access limited to people who should review inquiries.
2. In the Supabase SQL editor, run `supabase/schema.sql` and `supabase/retention.sql`. Confirm both tables are private and verify the retention job appears in `cron.job`.
3. Install and authenticate the Supabase CLI, link this `supabase` directory to your project, and set `PORTFOLIO_SITE_ORIGIN` to the exact deployed origin (scheme and host only). For example, a GitHub Pages project site uses `https://iyanudavidstandardteckhome.github.io`.
4. Deploy the portfolio endpoint:

   ```text
   supabase secrets set PORTFOLIO_SITE_ORIGIN=https://your-site.example
   supabase functions deploy submit-portfolio-contact --no-verify-jwt
   ```

   The endpoint uses server-side Supabase credentials. Never place a service-role or secret key in this website.
5. Enter the deployed function URL and the project's **publishable** key in `public-config.example.js`. The publishable key is designed for browser use; it cannot replace server-side authorization. Keep service-role keys out of all frontend files.
6. Update `privacy.html` with the actual database region and any additional owner/contact information required for your launch. Add suitable rate limiting or CAPTCHA before actively promoting the public endpoint; origin checks and the honeypot alone are not complete bot protection.
7. Test only with made-up details. Confirm the form succeeds, the row is visible only to the project owner in Supabase, and the 12-month deletion job runs. Delete test rows afterward.

No email notification is configured. The site owner must review new submissions in the authenticated Supabase dashboard. The form sends only after the visitor checks the consent box.

## GitHub publishing

The public repository is `iyanudavidstandardteckhome/iyanu-david-portfolio`. GitHub Pages is enabled from the `main` branch and `/ (root)`; the published site is:

```text
https://iyanudavidstandardteckhome.github.io/iyanu-david-portfolio/
```

The account's public profile README is in the special `iyanudavidstandardteckhome/iyanudavidstandardteckhome` repository. `GITHUB_PROFILE_README.md` is its source copy. The profile currently highlights the portfolio hub and Big Farmer USA.

Keep `.env` files, service-role keys, and the real deployment-only `public-config.js` out of this public repository. The contact form remains inactive until the owner configures Supabase as described above.

## Demo and accuracy notes

- Big Farmer USA uses illustrative products, prices, imagery, market routes, reviews, and testimonials; it is not a verified supplier or live marketplace.
- Big Farmer International uses illustrative market/currency previews and simulated shopping; it does not place orders or create binding quotes.
- Paw & Kin uses illustrative animals and products. No animal is for sale, and its cart and inquiry interactions are demo-only.
- Portfolio project descriptions are original sample work, not customer claims or endorsements. Each project README contains its own limitations and references.

## Build

HTML · CSS · JavaScript · Supabase Edge Functions# Iyanu David — Web Portfolio

A client-focused portfolio hub for three independent website concepts: Big Farmer USA, Big Farmer International, and Paw & Kin. The projects are demos, not client endorsements or live businesses unless a project page explicitly says otherwise.

## What is here

- `index.html` — responsive portfolio landing page with selected projects and clear inquiry calls to action.
- `contact.html` — accessible project inquiry form. It does not send or store information until Supabase is configured.
- `privacy.html` — explains the form's data use, storage, and retention.
- `projects/` — source and project notes for all three demos.
- `supabase/` — existing Big Farmer lead workflow plus a separate portfolio inquiry function, schema, and retention schedule.
- `GITHUB_PROFILE_README.md` — copy-ready profile README content for the account profile repository.

## Run locally

From this directory:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. The portfolio pages are static and require no build step. Project images and fonts may load from external providers as documented by each project.

## Enable the inquiry form

The form is intentionally disabled by default. To collect actual visitor details:

1. Use a Supabase project that you control. Choose its region and keep project access limited to people who should review inquiries.
2. In the Supabase SQL editor, run `supabase/schema.sql` and `supabase/retention.sql`. Confirm both tables are private and verify the retention job appears in `cron.job`.
3. Install and authenticate the Supabase CLI, link this `supabase` directory to your project, and set `PORTFOLIO_SITE_ORIGIN` to the exact deployed origin (scheme and host only). For example, a GitHub Pages project site uses `https://iyanudavidstandardteckhome.github.io`.
4. Deploy the portfolio endpoint:

   ```text
   supabase secrets set PORTFOLIO_SITE_ORIGIN=https://your-site.example
   supabase functions deploy submit-portfolio-contact --no-verify-jwt
   ```

   The endpoint uses server-side Supabase credentials. Never place a service-role or secret key in this website.
5. Enter the deployed function URL and the project's **publishable** key in `public-config.example.js`. The publishable key is designed for browser use; it cannot replace server-side authorization. Keep service-role keys out of all frontend files.
6. Update `privacy.html` with the actual database region and any additional owner/contact information required for your launch. Add suitable rate limiting or CAPTCHA before actively promoting the public endpoint; origin checks and the honeypot alone are not complete bot protection.
7. Test only with made-up details. Confirm the form succeeds, the row is visible only to the project owner in Supabase, and the 12-month deletion job runs. Delete test rows afterward.

No email notification is configured. The site owner must review new submissions in the authenticated Supabase dashboard. The form sends only after the visitor checks the consent box.

## Publish on GitHub

Create a **public** repository named `iyanu-david-portfolio`, then upload the contents of this folder to its root. Keep the existing Big Farmer repository separate; this hub links to its live demo and contains the source for all three portfolio projects. Do not upload `.env` files, service-role keys, or the real deployment-only `public-config.js`.

To publish the hub as a website, open the repository's **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The site will be available at:

```text
https://iyanudavidstandardteckhome.github.io/iyanu-david-portfolio/
```

The public profile README is a separate feature: create a repository with the exact account name `iyanudavidstandardteckhome` and copy `GITHUB_PROFILE_README.md` to its root as `README.md`. Pin the portfolio hub, Big Farmer USA, and any other repositories you want prospects to see.

## Demo and accuracy notes

- Big Farmer USA uses illustrative products, prices, imagery, market routes, reviews, and testimonials; it is not a verified supplier or live marketplace.
- Big Farmer International uses illustrative market/currency previews and simulated shopping; it does not place orders or create binding quotes.
- Paw & Kin uses illustrative animals and products. No animal is for sale, and its cart and inquiry interactions are demo-only.
- Portfolio project descriptions are original sample work, not customer claims or endorsements. Each project README contains its own limitations and references.

## Build

HTML · CSS · JavaScript · Supabase Edge Functions
