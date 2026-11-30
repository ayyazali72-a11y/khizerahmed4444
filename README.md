# Khizer Ahmed: Dubai Real Estate Website

Static multi-page website (HTML, CSS, vanilla JS) with one Vercel serverless function for the enquiry form. No build step is required.

Live domain: https://khizerahmed.online

## Structure

```
index.html                       Home
about.html                       About
services.html                    Services (6 services, each with WhatsApp CTA)
properties.html                  Property listing
properties/warsan-4.html         Warsan 4 detail page
properties/the-grounds.html      The Grounds by Aldar detail page
properties/deniz-09-life-residences.html   Deniz 09 Life Residences detail page
contact.html                     Contact page and enquiry form
privacy.html, terms.html, 404.html
api/enquiry.js                   Form handler (Vercel Serverless Function)
assets/css/styles.css            Design system
assets/js/main.js                Navigation, animations, form validation
assets/img/                      Khizer Ahmed photographs and social share image
assets/img/properties/           Official project photography (see below)
assets/docs/                     Brochure PDFs (see below)
vercel.json, robots.txt, sitemap.xml
```

## 1. Deploy from GitHub to Vercel

1. Create a new GitHub repository and push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "Initial website"
   git branch -M main
   git remote add origin https://github.com/<your-user>/khizer-website.git
   git push -u origin main
   ```
2. In Vercel: **Add New > Project**, import the repository. Framework preset: *Other*. No build command or output directory is needed.
3. Under **Settings > Domains**, add `khizerahmed.online` and `www.khizerahmed.online`, then point DNS as Vercel shows.

## 2. Enable the enquiry form (required before launch)

The form sends emails through [Resend](https://resend.com). Without these settings it shows a clear "temporarily unavailable" message rather than a fake success.

1. Create a Resend account, verify your domain (for example `khizerahmed.online`), and create an API key.
2. In Vercel: **Settings > Environment Variables**, add:

| Name | Example value |
|---|---|
| `RESEND_API_KEY` | `re_xxxxxxxx` |
| `ENQUIRY_TO_EMAIL` | `khizer@yourdomain.com` (inbox that receives enquiries) |
| `ENQUIRY_FROM_EMAIL` | `Khizer Ahmed Website <enquiries@khizerahmed.online>` |

3. Redeploy. Submit a test enquiry from `/contact` and confirm it arrives.

The function includes a honeypot field, a minimum-time check, server-side validation and a per-instance rate limit. For stronger spam protection, add Cloudflare Turnstile later.

## 3. Items that must be completed before publishing

These are deliberately left out of, or flagged on, the public site. Nothing has been invented.

**Credentials and trust signals**
- The supplied portraits show "14+ Years of Experience" and "RERA Certified". These are not published because they have not been verified. Once confirmed (with licence or RERA certificate numbers), add them to the hero trust row in `index.html` (see the HTML comment), `about.html` and the Home "About" block.
- "Investors served" and "happy investors" figures are not used. Add them only if you can substantiate them.

**Deniz / 09 Life Residences**
- The developer website (denizae.com) lists an eligible property investment of **AED 1.3 million or more** for 09 Life Residences. The brief states **AED 1.4 million** with a **AED 300,000 down payment**. The site currently shows neither threshold. Confirm the current figure, legal basis, jurisdiction, fees and eligibility in writing, then add it to `properties/deniz-09-life-residences.html`.
- The "From AED 675,000*" starting price is from the developer website. Confirm it before publishing, or remove it.
- Brochure: download "09 Life Brochure 2026 V1.pdf" from the supplied Google Drive folder and save it as `assets/docs/09-life-brochure.pdf`. Until then, the "Download Brochure" button will return a 404.
- Note the developer's brochure, floor plan and renders are in the Drive folder. They cannot be downloaded automatically.

**The Grounds by Aldar**
- The Aldar page used for research is hosted on `aldar.property-sales-centre.com`. Verify the details against Aldar's official channels.
- Confirm: launch date (Aldar's page says the date is not yet published; "early December 2026" is the market expectation), townhouse prices (expected below AED 3M, not confirmed), the "approximately 1,800 homes" total, handover dates, payment plans and the Blue Line station location.

**Warsan 4**
- Confirm the asking price, unit mix and specifications against the final plans. Verify the Blue Line connection and the Silicon Oasis expansion details with official sources.

**Legal pages**
- `privacy.html` and `terms.html` contain highlighted placeholders: legal entity, licence, registered address, retention period, governing law and the "last updated" date. Have a UAE-qualified adviser review them.

**Project photography**
- No official developer photographs were downloaded: the sandbox has no internet access, and the Google Drive folder cannot be imported automatically.
- Add official images with these exact filenames to `assets/img/properties/`:
  - `warsan-4-main.jpg`
  - `the-grounds-main.jpg`
  - `deniz-09-life-main.jpg`
- Until a file is added, the card shows a styled placeholder. Once added, it appears automatically. Use images you have permission to publish.

## 4. Local preview

Open `index.html` in a browser, or run a static server:
```bash
npx serve .
```
The contact form only works once deployed to Vercel with the environment variables set.

## 5. Editing content

Each page is plain HTML. Property details live in the three files under `properties/`, and the listing cards are in `properties.html` and `index.html`. The brand colours and fonts are CSS variables at the top of `assets/css/styles.css`.
