# Artiosis | Creative Technology Agency

**Turning ambitious ideas into digital experiences.**

Artiosis brings **Web Experiences**, **AI & Automation**, and **Creative Solutions** together through a responsive agency website with a dark teal identity, animated visuals, and clear contact options.

**Live on [artiosis.com](https://artiosis.com/).** See [release notes](RELEASE.md).

[Live website](https://artiosis.com/) · [Services](https://artiosis.com/#services) · [Contact](https://artiosis.com/#contact)

## Project showcase

### Hero & services

A bold headline, animated orbital artwork, and an interactive showcase of the agency’s three areas of expertise.

[![Artiosis homepage hero and interactive services showcase](screenshots/artiosis-01-hero-services.webp?v=final-20261109)](https://artiosis.com/)

### Contact & inquiry

Clickable Email, Instagram, and LinkedIn cards sit alongside a guided project inquiry form. Each card opens its destination directly without repeating the address or username.

[![Artiosis contact cards and project inquiry form](screenshots/artiosis-02-contact-inquiry.webp?v=final-20261109)](https://artiosis.com/#contact)

## Features

- Responsive desktop, tablet, and mobile layouts.
- Interactive service tabs, animated backgrounds, satin-style button interactions, and a soft logo-dot glow.
- Four borderless portfolio category cards with hover transitions, arrow controls, and touch swipes.
- Dedicated Design, Web & UI, Social Media Marketing, and AI & Automation collections, with detailed project pages.
- Clickable social and email cards, plus a floating WhatsApp contact panel.
- A project inquiry form with direct submission and an email fallback.
- Published [Privacy Policy](https://artiosis.com/privacy-policy.html) and [Terms & Conditions](https://artiosis.com/terms-and-conditions.html).
- Search and social-sharing metadata, favicon assets, a sitemap, robots directives, Google Analytics (GA4 via Google Tag Manager), and Google Search Console verification.

## Stack & source files

**Next.js 15 · React 19 · TypeScript · HTML/CSS/JavaScript · Vercel**

The production homepage is a standalone HTML document served through the Next.js application. To change what visitors see at `/`, edit **`public/artiosis-final.html`**. The middleware rewrites `/` to that file; `app/page.tsx` is not the live homepage.

| Path | Purpose |
| --- | --- |
| `public/artiosis-final.html` | Live homepage markup, styles, and browser interactions |
| `middleware.ts` | Routes `/` to the approved HTML homepage |
| `app/layout.tsx` | Next.js root layout and framework metadata |
| `public/privacy-policy.html` | Privacy Policy page |
| `public/terms-and-conditions.html` | Terms & Conditions page |
| `public/` | Website images, favicon assets, social-sharing image, sitemap, and robots file |
| `screenshots/` | Final hero/services and contact captures used in this README and the GitHub profile |
| `content/portfolio.json` | Project content and category assignments |
| `scripts/build-portfolio.mjs` | Generates portfolio cards, collections, case studies, and sitemap |
| `scripts/enrich-seo.mjs` | Adds any missing SEO/analytics tags after the portfolio build (idempotent) |
| `app/sitemap.ts` | Next.js `/sitemap.xml` route (same URL list as `public/sitemap.xml`) |
| `public/google101e27485f8ce869.html` | Google Search Console site verification file |
| `public/prototypes/` | Interactive portfolio concepts |

When changing homepage search or sharing metadata, keep the HTML `<head>` and `app/layout.tsx` consistent.

> **Complete handoff pack:** [GOOGLE-SETUP.md](GOOGLE-SETUP.md) contains every Google
> resource (GTM/GA4 IDs, verification file, snippets, robots/sitemap contents), a full
> file map, and step‑by‑step instructions for Search Console, Analytics, deployment and
> maintenance.

## Search visibility & analytics

The site is configured for Google Search and Google Analytics:

| Item | Value / location |
| --- | --- |
| Canonical domain | `https://artiosis.com` — `www.artiosis.com` 308-redirects to the apex domain in `middleware.ts` |
| Google Tag Manager | `GTM-T82RCRMC` — head snippet on every static page plus the `<noscript>` fallback |
| Google Analytics 4 | `G-F4W9JGFW96` — fired by the GA4 tag inside the GTM container, so no separate `gtag.js` tag is needed |
| Search Console verification | `public/google101e27485f8ce869.html` (served at `https://artiosis.com/google101e27485f8ce869.html`) |
| Robots | `public/robots.txt` — allows the site, blocks `/artiosis-final.html`, and points to the sitemap |
| Sitemap | `public/sitemap.xml` and `app/sitemap.ts` — both list the same 27 indexable URLs |
| On-page SEO | every indexable page has a title, description, canonical URL, Open Graph tags, Twitter card, and JSON-LD structured data |

`scripts/enrich-seo.mjs` runs after `scripts/build-portfolio.mjs` through `npm run portfolio`. It is idempotent: it only adds tags that are missing, so regenerating the portfolio pages does not drop the SEO or analytics tags.

After a deployment, submit `https://artiosis.com/sitemap.xml` in Google Search Console and use **URL Inspection → Request indexing** for the main pages. GA4 page views and events are managed inside the GTM container.

## Run locally

Use Node.js 22 LTS and npm.

```bash
git clone https://github.com/JFUIX/artiosis.git
cd artiosis
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm start
```

The current static website does not require environment variables. External fonts, icons, and contact destinations require an internet connection.

## Pre-release checks

Open the homepage, portfolio hub and a collection page at mobile and desktop widths. Check keyboard navigation and the contact form’s required fields. Use a staging inbox for end-to-end delivery tests.

## Inquiry behavior

Set RESEND_API_KEY and INQUIRY_FROM (verified sender) in Vercel and redeploy to enable /api/inquiry. Check delivery at info.artiosis@gmail.com. The form offers manual email on failure. Only provider acceptance triggers generate_lead. Verify GTM forwarding and inbox delivery separately.

## Deployment

The repository is connected to Vercel. Changes pushed to `main` trigger a production build; they appear on the live website once the deployment is ready.

Production URL: [artiosis.com](https://artiosis.com/).

## Adding portfolio projects

The homepage displays four category cards with hover previews and manual slide controls. The portfolio hub lives at [`/work.html`](https://artiosis.com/work.html). It links to dedicated Design, Web & UI, Social Media Marketing, and AI & Automation collection pages. Branding and illustration entries share the Design collection.

1. Add project images under `public/projects/<project-slug>/`: `cover.webp` and numbered detail images.
2. Add an entry to `content/portfolio.json`, including its category, description, detail captions, and image path. Projects appear in their category collection and the matching homepage slider. Adding a project does not add another homepage card. Use `kind: "design-study"` internally for new prototypes; the cards display their service category.
3. Run `npm run portfolio` to regenerate the homepage selection, portfolio archive, case-study pages, and sitemap. It also enriches every static page with any missing SEO/analytics tags, and runs automatically before `npm run build`.
4. Check desktop and mobile layouts before publishing.

Interactive design studies live in `public/prototypes/`. They demonstrate interface behavior with illustrative data and do not connect to a live AI service.
