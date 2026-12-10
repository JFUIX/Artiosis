# Artiosis — Google Search & Analytics: Complete Setup Pack

> One file containing every resource, file reference, and instruction needed to keep
> **artiosis.com** fully visible to Google Search, Google Search Console, and Google Analytics.
>
> Repo: `JFUIX/Artiosis` · Live: **https://artiosis.com** · Hosting: Vercel
>
> Last updated: **10 December 2026**

---

## Contents

1. [Quick facts](#1-quick-facts)
2. [Required resources (copy-paste ready)](#2-required-resources-copy-paste-ready)
3. [File map — what lives where](#3-file-map--what-lives-where)
4. [Complete instructions](#4-complete-instructions)
   - [4.1 Deploy the changes](#41-deploy-the-changes)
   - [4.2 Google Search Console](#42-google-search-console)
   - [4.3 Google Analytics (GA4 via GTM)](#43-google-analytics-ga4-via-gtm)
   - [4.4 Add content without losing SEO](#44-add-content-without-losing-seo)
   - [4.5 Verify everything](#45-verify-everything)
5. [Troubleshooting](#5-troubleshooting)
6. [What changed in this pass](#6-what-changed-in-this-pass)
7. [Appendix A: exact file contents](#appendix-a-exact-file-contents)

---

## 1. Quick facts

| Item | Value |
| --- | --- |
| Canonical domain | `https://artiosis.com` |
| `www` handling | `www.artiosis.com` → 308 redirect to `https://artiosis.com` (`middleware.ts`) |
| Hosting | Vercel, auto‑deploys from GitHub `JFUIX/Artiosis` (`main`) |
| Google Tag Manager | `GTM-T82RCRMC` |
| Google Analytics 4 | `G-F4W9JGFW96` — fired by the GA4 tag **inside** the GTM container |
| Search Console verification | `/google101e27485f8ce869.html` |
| Sitemap | `https://artiosis.com/sitemap.xml` — 27 indexable URLs |
| Robots | `https://artiosis.com/robots.txt` |
| Social/OG image | `https://artiosis.com/artiosis-social.png` (1200 × 630) |
| Indexable pages | 27 (homepage, 7 service/guide pages, work hub + 4 collections, 12 case studies, privacy, terms) |
| Non‑indexed | `public/prototypes/*` (`noindex,nofollow`) and `/artiosis-final.html` (blocked in robots; `/` renders it via rewrite) |

> **Do not add a separate `gtag.js` snippet for GA4.** The GA4 tag already lives inside
> GTM `GTM-T82RCRMC`; adding `gtag.js` too would double‑count page views.
>
> **Container history:** the pages used to load `GTM-TBN32QPK`, which is not accessible
> from the Google accounts signed in on this machine (it belongs to another Google
> account). `GTM-T82RCRMC` — in the **Artiosis** GTM account — runs the same Google tag
> for `G-F4W9JGFW96`, so switching kept tracking identical while making the container
> manageable. To publish event tags you must edit `GTM-T82RCRMC`.

---

## 2. Required resources (copy-paste ready)

### 2.1 Google Tag Manager — `<head>` snippet

Paste once per page, as the first item inside `<head>`:

```html
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-T82RCRMC"></script>
<script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());</script>
```

### 2.2 Google Tag Manager — `<noscript>` fallback

Paste once per page, immediately after the opening `<body>` tag:

```html
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T82RCRMC" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
```

### 2.3 Per‑page SEO head template

Every indexable page should contain these tags (values marked `...` are page‑specific):

```html
<title>PAGE TITLE | Artiosis</title>
<meta name="description" content="A unique 150–160 character description for this page."/>
<meta name="robots" content="index,follow"/>
<link rel="canonical" href="https://artiosis.com/PAGE"/>

<meta property="og:type" content="website"/>
<meta property="og:site_name" content="Artiosis"/>
<meta property="og:title" content="PAGE TITLE | Artiosis"/>
<meta property="og:description" content="A unique 150–160 character description for this page."/>
<meta property="og:url" content="https://artiosis.com/PAGE"/>
<meta property="og:image" content="https://artiosis.com/artiosis-social.png"/>
<meta property="og:image:type" content="image/png"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="Artiosis web design and AI automation agency"/>

<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="PAGE TITLE | Artiosis"/>
<meta name="twitter:description" content="A unique 150–160 character description for this page."/>
<meta name="twitter:image" content="https://artiosis.com/artiosis-social.png"/>
<meta name="twitter:image:alt" content="Artiosis web design and AI automation agency"/>

<!-- One JSON-LD block, chosen from the templates in 2.4 -->
```

### 2.4 JSON‑LD structured data templates

**Homepage — Organization + WebSite (+ service catalogue):**

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
  {"@type":"Organization","@id":"https://artiosis.com/#organization","name":"Artiosis","url":"https://artiosis.com/","logo":"https://artiosis.com/apple-touch-icon.png","email":"info.artiosis@gmail.com","description":"Creative Technology Agency specializing in Web Experiences, AI & Automation, and Creative Solutions.","sameAs":["https://www.instagram.com/artiosis.co/","https://www.linkedin.com/company/artiosis/"]},
  {"@type":"WebSite","@id":"https://artiosis.com/#website","name":"Artiosis","url":"https://artiosis.com/","publisher":{"@id":"https://artiosis.com/#organization"}}
]}
</script>
```

**Service pages (Web Experiences / AI & Automation / Creative Solutions): Service + FAQPage**

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Service","name":"SERVICE NAME","url":"https://artiosis.com/PAGE.html","description":"SERVICE DESCRIPTION","provider":{"@type":"Organization","name":"Artiosis","url":"https://artiosis.com/"},"areaServed":[{"@type":"Country","name":"United States"},{"@type":"Country","name":"United Kingdom"}],"serviceType":["SERVICE TYPE"]}
</script>
```

**Guide/article page: Article**

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Article","headline":"ARTICLE HEADLINE","description":"ARTICLE DESCRIPTION","author":{"@type":"Organization","name":"Artiosis"},"publisher":{"@type":"Organization","name":"Artiosis","url":"https://artiosis.com/"},"mainEntityOfPage":"https://artiosis.com/PAGE.html"}
</script>
```

**Portfolio hub / collection: CollectionPage**

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"CollectionPage","@id":"https://artiosis.com/PAGE.html#collectionpage","url":"https://artiosis.com/PAGE.html","name":"PAGE TITLE","description":"PAGE DESCRIPTION","isPartOf":{"@type":"WebSite","name":"Artiosis","url":"https://artiosis.com/"},"about":{"@type":"Organization","name":"Artiosis","url":"https://artiosis.com/"},"inLanguage":"en"}
</script>
```

**Case study: CreativeWork**

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"CreativeWork","@id":"https://artiosis.com/case-studies/SLUG.html#creativework","url":"https://artiosis.com/case-studies/SLUG.html","name":"PROJECT TITLE","description":"PROJECT DESCRIPTION","image":"https://artiosis.com/artiosis-social.png","creator":{"@type":"Organization","name":"Artiosis","url":"https://artiosis.com/"},"publisher":{"@type":"Organization","name":"Artiosis","url":"https://artiosis.com/"},"isPartOf":{"@type":"WebSite","name":"Artiosis","url":"https://artiosis.com/"},"inLanguage":"en"}
</script>
```

**Legal pages: WebPage** (Organization + WebSite + WebPage graph)

```html
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
  {"@type":"Organization","@id":"https://artiosis.com/#organization","name":"Artiosis","url":"https://artiosis.com/","logo":"https://artiosis.com/apple-touch-icon.png","email":"info.artiosis@gmail.com","sameAs":["https://www.instagram.com/artiosis.co/","https://www.linkedin.com/company/artiosis/"]},
  {"@type":"WebSite","@id":"https://artiosis.com/#website","name":"Artiosis","url":"https://artiosis.com/","publisher":{"@id":"https://artiosis.com/#organization"}},
  {"@type":"WebPage","@id":"https://artiosis.com/PAGE.html#webpage","url":"https://artiosis.com/PAGE.html","name":"PAGE TITLE","description":"PAGE DESCRIPTION","isPartOf":{"@id":"https://artiosis.com/#website"},"about":{"@id":"https://artiosis.com/#organization"},"inLanguage":"en"}
]}
</script>
```

> The build helper `scripts/enrich-seo.mjs` already inserts the correct block
> automatically when a page has none — you only need these when hand‑writing a page.

### 2.5 `public/robots.txt` (current, correct)

```txt
User-Agent: *
Allow: /
Disallow: /artiosis-final.html

Host: https://artiosis.com
Sitemap: https://artiosis.com/sitemap.xml
```

### 2.6 Search Console verification file

`public/google101e27485f8ce869.html` must contain exactly:

```txt
google-site-verification: google101e27485f8ce869.html
```

Verify at: <https://artiosis.com/google101e27485f8ce869.html>

### 2.7 Sitemap URL list (27 indexable URLs)

```
https://artiosis.com/
https://artiosis.com/web-experiences.html
https://artiosis.com/ai-automation.html
https://artiosis.com/creative-solutions.html
https://artiosis.com/small-business-website-design.html
https://artiosis.com/website-developer-for-business.html
https://artiosis.com/ai-automation-for-small-business.html
https://artiosis.com/small-business-website-cost.html
https://artiosis.com/work.html
https://artiosis.com/work-design.html
https://artiosis.com/work-web-ui.html
https://artiosis.com/work-social-media.html
https://artiosis.com/work-ai.html
https://artiosis.com/privacy-policy.html
https://artiosis.com/terms-and-conditions.html
https://artiosis.com/case-studies/forma.html
https://artiosis.com/case-studies/orange-navy-identity.html
https://artiosis.com/case-studies/plant-shop-app.html
https://artiosis.com/case-studies/food-ordering-app.html
https://artiosis.com/case-studies/labarre.html
https://artiosis.com/case-studies/night-travel.html
https://artiosis.com/case-studies/curious.html
https://artiosis.com/case-studies/promptopia.html
https://artiosis.com/case-studies/resorsify.html
https://artiosis.com/case-studies/food-social.html
https://artiosis.com/case-studies/labarre-social.html
https://artiosis.com/case-studies/relay.html
```

`public/sitemap.xml` (static file) and `app/sitemap.ts` (Next.js route served at
`/sitemap.xml`) both generate this same list. Keep them in sync.

---

## 3. File map — what lives where

| Path | Purpose |
| --- | --- |
| `middleware.ts` | 308 redirect `www` → apex; rewrites `/` to `/artiosis-final.html` |
| `vercel.json` | Permanent redirects for old/alternate URLs (`/about`, `/services/*`, `/portfolio`, etc.) |
| `app/layout.tsx` | Next.js root layout: metadata (title, description, canonical, OG, Twitter, icons) + GTM head/noscript |
| `app/robots.ts` | Next.js route that renders `/robots.txt` (matches `public/robots.txt`) |
| `app/sitemap.ts` | Next.js route that renders `/sitemap.xml` — 27 URLs with `lastmod`, `changefreq`, `priority` |
| `app/page.tsx` | Next.js homepage component (not the live homepage — middleware rewrites `/`) |
| `public/artiosis-final.html` | **Actual live homepage** (200 KB standalone HTML served at `/`) |
| `public/web-experiences.html` | Service page — Web Experiences |
| `public/ai-automation.html` | Service page — AI & Automation |
| `public/creative-solutions.html` | Service page — Creative Solutions |
| `public/small-business-website-design.html` | Guide — small business website design |
| `public/website-developer-for-business.html` | Guide — web development services |
| `public/ai-automation-for-small-business.html` | Guide — AI automation for small business |
| `public/small-business-website-cost.html` | Guide — website cost (Article schema) |
| `public/work.html` | Portfolio hub (`CollectionPage` schema) |
| `public/work-design.html` | Design collection (`CollectionPage` schema) |
| `public/work-web-ui.html` | Web & UI collection (`CollectionPage` schema) |
| `public/work-social-media.html` | Social media collection (`CollectionPage` schema) |
| `public/work-ai.html` | AI & Automation collection (`CollectionPage` schema) |
| `public/case-studies/*.html` | 12 case studies (`CreativeWork` schema) — generated |
| `public/privacy-policy.html` | Privacy policy |
| `public/terms-and-conditions.html` | Terms & conditions |
| `public/prototypes/*.html` | Interactive design studies — `noindex,nofollow`, excluded from sitemap |
| `public/robots.txt` | Static robots file (served at `/robots.txt`) |
| `public/sitemap.xml` | Static sitemap (same 27 URLs as `app/sitemap.ts`) |
| `public/google101e27485f8ce869.html` | Google Search Console verification |
| `public/artiosis-social.png` | 1200×630 Open Graph / Twitter image |
| `public/favicon.svg`, `favicon.png`, `apple-touch-icon.png` | Icons |
| `content/portfolio.json` | Project data (slug, name, category, description, images) |
| `scripts/build-portfolio.mjs` | Generates portfolio cards, collections, case studies, homepage sections, and `public/sitemap.xml` |
| `scripts/enrich-seo.mjs` | **Idempotent** post-build pass: adds any missing description, canonical, OG, Twitter, JSON-LD, GTM `<noscript>` |
| `package.json` | `npm run portfolio` = build portfolio **+** SEO enrichment; `prebuild` runs it automatically |
| `README.md` | Project overview and setup |

### How the build pipeline protects SEO

```
npm run build
  └─ prebuild → npm run portfolio
       ├─ node scripts/build-portfolio.mjs   (regenerates work*.html, case-studies, sitemap)
       └─ node scripts/enrich-seo.mjs        (re-adds any missing SEO/analytics tags)
  └─ next build                               (validates TypeScript, generates /sitemap.xml, /robots.txt)
```

Because `enrich-seo.mjs` runs after generation, regenerating the portfolio can never
drop a canonical, OG tag, JSON-LD block, or the GA/GTM snippet from a page.

---

## 4. Complete instructions

### 4.1 Deploy the changes

The live site deploys from **GitHub `JFUIX/Artiosis` → Vercel**. The changes in this
workspace are local; they go live only after they are pushed to `main`.

#### Option A — with Git (recommended)

1. Install Git for Windows: <https://git-scm.com/download/win>
2. In PowerShell, from the repo folder:

```powershell
cd "C:\Users\ADMIN\OneDrive\Documents\Default Project\Artiosis"
git init -b main
git remote add origin https://github.com/JFUIX/Artiosis.git
git fetch origin
git reset --soft origin/main   # attach to the remote history; keep every working file
git add -A
git status                     # review: only the changed files should be staged
git commit -m "Complete Google SEO, sitemap and Analytics setup"
git push -u origin main
```

> `git reset --soft origin/main` makes the remote `main` the base commit while keeping
> this folder’s files untouched, so the commit contains only the real changes.
>
> If your Git version refuses the reset, use the clean‑clone method:

```powershell
cd "C:\Users\ADMIN\OneDrive\Documents\Default Project"
git clone https://github.com/JFUIX/Artiosis.git Artiosis-push
Copy-Item -Path ".\Artiosis\*" -Destination ".\Artiosis-push" -Recurse -Force
Copy-Item -Path ".\Artiosis\.gitignore" -Destination ".\Artiosis-push\.gitignore" -Force
cd ".\Artiosis-push"
git add -A
git commit -m "Complete Google SEO, sitemap and Analytics setup"
git push origin main
```

> The push opens GitHub’s sign‑in window the first time (Git Credential Manager).
> Nothing is force‑pushed; if the remote has newer commits, run `git pull --rebase`
> first and resolve any conflicts.

#### Option B — without Git

1. Open <https://github.com/JFUIX/Artiosis>.
2. Use **Add file → Upload files** for the changed files, or edit each file with the
   pencil icon and paste the new contents. At minimum upload:
   - `package.json`
   - `app/layout.tsx`
   - `app/sitemap.ts`
   - `scripts/build-portfolio.mjs`
   - `scripts/enrich-seo.mjs` (new)
   - `public/*.html` (all regenerated pages)
   - `public/sitemap.xml`
   - `README.md`
3. Commit to `main`.

#### Vercel

A push to `main` starts a production deployment automatically. When it finishes:

- Open <https://artiosis.com/sitemap.xml> — should show **27 `<loc>` entries**.
- Open <https://artiosis.com/robots.txt> — should show `Sitemap: https://artiosis.com/sitemap.xml`.
- Open <https://artiosis.com/google101e27485f8ce869.html> — should show the verification line.

### 4.2 Google Search Console

1. Go to <https://search.google.com/search-console>.
2. Add (or open) the property **URL prefix: `https://artiosis.com`**.
   The existing HTML‑file verification (`google101e27485f8ce869.html`) covers this property.
3. Click **Verify**. If it fails, confirm the file is live and returns exactly:
   `google-site-verification: google101e27485f8ce869.html`
4. **Sitemaps → Add a new sitemap** → enter `sitemap.xml` → **Submit**.
5. **URL Inspection** — paste each key URL, click **Test live URL**, then
   **Request indexing**:
   - `https://artiosis.com/`
   - `https://artiosis.com/web-experiences.html`
   - `https://artiosis.com/ai-automation.html`
   - `https://artiosis.com/creative-solutions.html`
   - `https://artiosis.com/work.html`
   - `https://artiosis.com/small-business-website-cost.html`
6. After 3–7 days, review **Pages** (indexed vs. excluded) and **Core Web Vitals**.
   There should be no “Discovered – currently not indexed” pages caused by missing
   canonicals or a stale sitemap.

**What Search Console will see:**

| Check | Expected |
| --- | --- |
| `/sitemap.xml` | Valid XML, 27 URLs |
| `/robots.txt` | 200, allows `/`, disallows `/artiosis-final.html`, points to sitemap |
| Canonical | Self‑referencing on every indexable page |
| Meta robots | `index,follow` on every indexable page |
| Titles / descriptions | Unique on every page |
| Mobile | Viewport meta present, responsive layout |
| Structured data | Organization, WebSite, Service/FAQPage, Article, CollectionPage, CreativeWork |

### 4.3 Google Analytics (GA4 via GTM)

GA4 is already connected — the container is published and the site loads it.

1. Open <https://tagmanager.google.com> → container **GTM-T82RCRMC**.
2. Confirm there is a **GA4 Configuration / Google tag** with measurement ID
   **`G-F4W9JGFW96`**, triggered on **All Pages**.
3. Click **Preview**, enter `https://artiosis.com`, and confirm the container loads
   and the GA4 tag fires.
4. Open <https://analytics.google.com> → property **G-F4W9JGFW96** → **Reports →
   Realtime**. Visit the site in another tab; the page view should appear.
5. If the container is ever unpublished or the ID changes, update it **inside GTM**
   — do not add a second `gtag.js` snippet to the pages.

**Optional conversions to mark in GA4** (after adding `dataLayer` events):

- `generate_lead` — contact form prepared (currently the form opens a `mailto:` link)
- `whatsapp_click` — floating WhatsApp panel
- `contact_click` — email / Instagram / LinkedIn cards

### 4.4 Add content without losing SEO

1. Add images under `public/projects/<project-slug>/` (`cover.webp`, `detail-1.webp`, …).
2. Add an entry to `content/portfolio.json` (`slug`, `name`, `label`, `category`,
   `desc`, `focus`, `details`, `image`, optional `prototype`).
3. Regenerate everything:

```powershell
npm run portfolio
```

This rebuilds the homepage carousels, portfolio hub, collection pages, case studies,
and the sitemap — then re‑adds any missing SEO/analytics tags.
4. Test a production build:

```powershell
npm install
npm run build
```

5. Commit and push. Vercel redeploys automatically; Google will re‑crawl the
   updated sitemap on its own (or use **Sitemaps → Resubmit** in Search Console).

### 4.5 Verify everything

#### Live checks (PowerShell, no dependencies)

```powershell
# 1. Sitemap should contain 27 URLs
$sm = (Invoke-WebRequest https://artiosis.com/sitemap.xml).Content
"URLs: " + ([regex]::Matches($sm, '<loc>')).Count

# 2. Search Console verification
(Invoke-WebRequest https://artiosis.com/google101e27485f8ce869.html).Content.Trim()

# 3. Robots
(Invoke-WebRequest https://artiosis.com/robots.txt).Content

# 4. Spot-check a page for canonical / OG / JSON-LD
$page = (Invoke-WebRequest https://artiosis.com/work.html).Content
$page | Select-String 'rel="canonical"|property="og:title"|application/ld\+json'
```

Expected: `URLs: 27`, the verification line, the robots file, and the three tags.

#### Offline audit (run from the repo folder)

Save the following as `verify-seo.mjs` (or keep this snippet), then run
`node verify-seo.mjs`:

```js
import fs from 'node:fs';
import path from 'node:path';

const pub = path.resolve('public');
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
};

const reqOg = ['og:type','og:site_name','og:title','og:description','og:url','og:image','og:image:type','og:image:width','og:image:height','og:image:alt'];
const reqTw = ['twitter:card','twitter:title','twitter:description','twitter:image','twitter:image:alt'];
const problems = [];

for (const f of walk(pub)) {
  const rel = path.relative(pub, f).replaceAll(path.sep, '/');
  if (/^google[0-9a-f]+\.html$/i.test(rel)) continue;
  const html = fs.readFileSync(f, 'utf8');
  const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
  if (noindex) continue;

  const props = [...html.matchAll(/<meta[^>]+property=["'](og:[^"']+)["']/gi)].map(m => m[1].toLowerCase());
  const names = [...html.matchAll(/<meta[^>]+name=["'](twitter:[^"']+)["']/gi)].map(m => m[1].toLowerCase());
  for (const t of reqOg) if (!props.includes(t)) problems.push(`${rel}: missing ${t}`);
  for (const t of reqTw) if (!names.includes(t)) problems.push(`${rel}: missing ${t}`);
  if (!/<meta[^>]+name=["']description["']/i.test(html)) problems.push(`${rel}: missing meta description`);
  if (!/<link[^>]+rel=["']canonical["']/i.test(html)) problems.push(`${rel}: missing canonical`);
  if (!/application\/ld\+json/i.test(html)) problems.push(`${rel}: missing JSON-LD`);
  if (!/googletagmanager\.com\/gtm\.js/i.test(html)) problems.push(`${rel}: missing GTM head`);
  if (!/googletagmanager\.com\/ns\.html/i.test(html)) problems.push(`${rel}: missing GTM noscript`);

  const ld = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  for (const [i, block] of ld.entries()) {
    try { JSON.parse(block); } catch (e) { problems.push(`${rel}: invalid JSON-LD block ${i + 1}: ${e.message}`); }
  }
}

const sm = fs.readFileSync(path.join(pub, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const dupes = locs.filter((v, i) => locs.indexOf(v) !== i);

console.log(problems.length ? problems.join('\n') : 'No problems found.');
console.log(`Sitemap URLs: ${locs.length}`, dupes.length ? `Duplicates: ${dupes}` : 'No duplicates');
```

**Pass criteria:** `No problems found.` and `Sitemap URLs: 27`.

---

## 5. Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| GA4 Realtime shows nothing | Container not published, tag paused, consent blocker, or an ad blocker in the test browser. Test in Preview mode and an incognito window with blockers off. |
| Duplicate page views | A separate `gtag.js`/GA4 snippet was added alongside GTM. Remove the extra snippet; keep only GTM `GTM-T82RCRMC`. |
| Search Console can’t verify | `google101e27485f8ce869.html` must be at the site root and return the exact line — no redirect, no 404. Confirm the latest deployment is live. |
| Sitemap shows 5 URLs | The old `app/sitemap.ts` is deployed. Push the updated `app/sitemap.ts` (27 URLs) and redeploy. |
| New project missing from sitemap | The project wasn’t added to `content/portfolio.json`, or `npm run portfolio` wasn’t run before committing. |
| Tags disappeared after a rebuild | The build didn’t run `scripts/enrich-seo.mjs`. Check `package.json`: `"portfolio": "node scripts/build-portfolio.mjs && node scripts/enrich-seo.mjs"`. |
| `www` version indexed separately | `middleware.ts` redirects `www` → apex with 308. Ensure the deployment includes the latest middleware. |
| Wrong canonical / OG URL | The page was copied from another page. Update the canonical, `og:url`, and JSON‑LD `url` to the page’s own URL. |
| New domain | Update `SITE` in `scripts/enrich-seo.mjs`, `siteUrl` in `app/layout.tsx`, `base` in `app/sitemap.ts`, the hard-coded `https://artiosis.com` strings in `scripts/build-portfolio.mjs`, `middleware.ts`, `public/robots.txt`, and the verification file. |

---

## 6. What changed in this pass

| File | Change |
| --- | --- |
| `scripts/enrich-seo.mjs` | **New.** Idempotent SEO/Analytics enrichment run after the portfolio build. |
| `package.json` | `npm run portfolio` now runs the portfolio build **and** the SEO enrichment. |
| `scripts/build-portfolio.mjs` | Added `/small-business-website-cost.html` to the generated sitemap; sitemap now lists all 27 URLs. |
| `app/sitemap.ts` | Replaced the 5‑URL sitemap with the full 27‑URL list (services, guides, work hub, 4 collections, 12 case studies, legal) with `lastmod`/`changefreq`/`priority`. |
| `app/layout.tsx` | Added the GTM `<noscript>` fallback (head snippet and metadata were already present). |
| `public/*.html` (29 files) | Added missing Open Graph image/type/alt tags, Twitter cards, JSON‑LD (WebPage / CollectionPage / CreativeWork), GTM `<noscript>`; added meta descriptions for privacy and terms. |
| `public/sitemap.xml` | Regenerated with 27 URLs, no duplicates. |
| `README.md` | Documented the Search visibility & analytics setup, GA4/GTM IDs, Search Console file, and the enrichment step. |
| `package-lock.json` | **New.** Created by `npm install`; commit it so Vercel builds are reproducible. |

**Validation performed:** `npm install` + `npm run build` succeeded (Next.js 15.5.29);
built `/sitemap.xml` has 27 URLs; `/robots.txt` correct; offline audit reports
0 problems across 29 HTML files; every image has `alt`, every page has `lang="en"`
and exactly one `<h1>`.

---

## Appendix A: exact file contents

These are the exact Google-facing files in the repository. Copy them verbatim when recreating the project, or use them to check that a deployed copy matches this setup.

### `middleware.ts`

```ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Serve the approved Artiosis website at the canonical homepage URL.
export function middleware(request: NextRequest) {
  if (request.nextUrl.hostname.toLowerCase() === 'www.artiosis.com') {
    const canonicalUrl = request.nextUrl.clone();
    canonicalUrl.hostname = 'artiosis.com';
    canonicalUrl.protocol = 'https:';
    canonicalUrl.port = '';
    return NextResponse.redirect(canonicalUrl, 308);
  }
  if (request.nextUrl.pathname === '/') {
    return NextResponse.rewrite(new URL('/artiosis-final.html', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/:path*'] };
```

### `app/layout.tsx`

```tsx
import type { Metadata } from 'next';
import './globals.css';
import Script from 'next/script';

const siteUrl = 'https://artiosis.com';
const title = 'Artiosis | Web Design & AI Automation Agency';
const description = 'Artiosis creates custom websites, AI automations and digital solutions for growing businesses in the US and UK. Explore our work and start a project.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { 'max-image-preview': 'large' } },
  openGraph: { type: 'website', siteName: 'Artiosis', title, description, url: '/', images: [{ url: '/artiosis-social.png', width: 1200, height: 630, alt: 'Artiosis web design and AI automation agency' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/artiosis-social.png'] },
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }], apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              '<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T82RCRMC" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>',
          }}
        />
        <Script src="https://www.googletagmanager.com/gtm.js?id=GTM-T82RCRMC" strategy="afterInteractive" />
        <Script id="google-tag" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`}</Script>
        {children}
      </body>
    </html>
  );
}
```

### `app/robots.ts`

```ts
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/artiosis-final.html'] }],
    sitemap: 'https://artiosis.com/sitemap.xml',
    host: 'https://artiosis.com',
  };
}
```

### `app/sitemap.ts`

```ts
import type { MetadataRoute } from 'next';
import portfolio from '../content/portfolio.json';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://artiosis.com';
  const lastModified = new Date();

  const pages: Array<{ path: string; priority: number }> = [
    { path: '/', priority: 1 },
    { path: '/web-experiences.html', priority: 0.9 },
    { path: '/ai-automation.html', priority: 0.9 },
    { path: '/creative-solutions.html', priority: 0.9 },
    { path: '/small-business-website-design.html', priority: 0.8 },
    { path: '/website-developer-for-business.html', priority: 0.8 },
    { path: '/ai-automation-for-small-business.html', priority: 0.8 },
    { path: '/small-business-website-cost.html', priority: 0.8 },
    { path: '/work.html', priority: 0.8 },
    { path: '/work-design.html', priority: 0.7 },
    { path: '/work-web-ui.html', priority: 0.7 },
    { path: '/work-social-media.html', priority: 0.7 },
    { path: '/work-ai.html', priority: 0.7 },
    { path: '/privacy-policy.html', priority: 0.3 },
    { path: '/terms-and-conditions.html', priority: 0.3 },
  ];

  const caseStudies = (portfolio as Array<{ slug: string }>).map(({ slug }) => ({
    path: `/case-studies/${slug}.html`,
    priority: 0.7,
  }));

  return [...pages, ...caseStudies].map(({ path, priority }) => ({
    url: base + path,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority,
  }));
}
```

### `package.json`

```json
{
  "name": "artiosis-website",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "portfolio": "node scripts/build-portfolio.mjs && node scripts/enrich-seo.mjs",
    "prebuild": "npm run portfolio"
  },
  "dependencies": {
    "next": "^15.3.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.468.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0"
  }
}
```

### `scripts/enrich-seo.mjs`

```js
// Post-build SEO/Analytics enrichment for the static pages in public/.
// Idempotent: it only adds tags that are missing, so it is safe to run on
// every build (see the "portfolio" script in package.json).
//
// What it guarantees on every indexable static page:
//  - meta description
//  - canonical URL
//  - Open Graph tags (title, description, url, image, image size/alt, type, site name)
//  - Twitter card tags
//  - JSON-LD structured data (only when the page has none)
//  - Google Tag Manager <noscript> fallback (the head snippet is already in place)
//
// Pages with <meta name="robots" content="noindex..."> are left alone apart
// from the GTM fallback.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const SITE = 'https://artiosis.com';
const GTM_ID = 'GTM-T82RCRMC';
const OG_IMAGE = `${SITE}/artiosis-social.png`;
const OG_IMAGE_ALT = 'Artiosis web design and AI automation agency';

const GTM_HEAD = `<script async src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}"></script><script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());</script>`;
const GTM_BODY = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>`;

const descriptionOverrides = {
  'privacy-policy.html':
    'How Artiosis collects, uses, stores and protects personal information submitted through this website.',
  'terms-and-conditions.html':
    'The terms and conditions that apply to use of the Artiosis website, content and services.',
};

const walk = (dir, files = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.toLowerCase().endsWith('.html')) files.push(full);
  }
  return files;
};

const decode = (value = '') =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const escapeAttr = (value = '') =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const firstMatch = (html, patterns) => {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return null;
};

const metaContent = (html, attrName, attrValue) =>
  firstMatch(html, [
    new RegExp(`<meta[^>]+${attrName}=["']${attrValue}["'][^>]+content=["']([^"']*)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${attrName}=["']${attrValue}["']`, 'i'),
  ]);

const hasMeta = (html, attrName, attrValue) =>
  new RegExp(`<meta[^>]+${attrName}=["']${attrValue}["']`, 'i').test(html);

const buildStructuredData = ({ url, title, description, rel }) => {
  const cleanTitle = decode(title);
  const cleanDescription = decode(description);
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: 'Artiosis',
    url: `${SITE}/`,
    logo: `${SITE}/apple-touch-icon.png`,
    email: 'info.artiosis@gmail.com',
    description:
      'Creative Technology Agency specializing in Web Experiences, AI & Automation, and Creative Solutions.',
    sameAs: [
      'https://www.instagram.com/artiosis.co/',
      'https://www.linkedin.com/company/artiosis/',
    ],
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: 'Artiosis',
    url: `${SITE}/`,
    publisher: { '@id': `${SITE}/#organization` },
  };

  if (rel.startsWith('case-studies/')) {
    return {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      '@id': `${url}#creativework`,
      url,
      name: cleanTitle,
      description: cleanDescription,
      image: OG_IMAGE,
      creator: { '@type': 'Organization', name: 'Artiosis', url: `${SITE}/` },
      publisher: { '@type': 'Organization', name: 'Artiosis', url: `${SITE}/` },
      isPartOf: { '@type': 'WebSite', name: 'Artiosis', url: `${SITE}/` },
      inLanguage: 'en',
    };
  }

  if (rel === 'work.html' || /^work-[a-z-]+\.html$/.test(rel)) {
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${url}#collectionpage`,
      url,
      name: cleanTitle,
      description: cleanDescription,
      isPartOf: { '@type': 'WebSite', name: 'Artiosis', url: `${SITE}/` },
      about: { '@type': 'Organization', name: 'Artiosis', url: `${SITE}/` },
      inLanguage: 'en',
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: cleanTitle,
        description: cleanDescription,
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${SITE}/#organization` },
        inLanguage: 'en',
      },
    ],
  };
};

let changed = 0;
let checked = 0;

for (const file of walk(publicDir)) {
  const rel = path.relative(publicDir, file).split(path.sep).join('/');
  if (/^google[0-9a-f]+\.html$/i.test(rel)) continue; // Search Console verification file
  checked += 1;

  let html = fs.readFileSync(file, 'utf8');
  const before = html;

  const robots = metaContent(html, 'name', 'robots') || '';
  const noindex = /noindex/i.test(robots);

  // Google Tag Manager head snippet (all current pages already have it).
  if (!/googletagmanager\.com\/gtm\.js/i.test(html) && !noindex) {
    html = html.replace(/<head([^>]*)>/i, (_m, attrs) => `<head${attrs}>${GTM_HEAD}`);
  }

  // Google Tag Manager <noscript> fallback, directly after <body>.
  if (!/googletagmanager\.com\/ns\.html/i.test(html)) {
    html = html.replace(/<body([^>]*)>/i, (_m, attrs) => `<body${attrs}>${GTM_BODY}`);
  }

  if (!noindex) {
    const title = firstMatch(html, [/<title[^>]*>([\s\S]*?)<\/title>/i]) || '';
    let description = metaContent(html, 'name', 'description') || descriptionOverrides[rel] || '';

    let canonical = firstMatch(html, [
      /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i,
      /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i,
    ]);
    if (!canonical) canonical = `${SITE}/${rel === 'artiosis-final.html' ? '' : rel}`;
    const url = canonical;
    if (!description) description = `${decode(title)} — Artiosis.`;

    const additions = [];

    if (!metaContent(html, 'name', 'description')) {
      additions.push(`<meta name="description" content="${escapeAttr(description)}"/>`);
    }
    if (!canonical.startsWith(SITE) || !/<link[^>]+rel=["']canonical["']/i.test(html)) {
      additions.push(`<link rel="canonical" href="${escapeAttr(url)}"/>`);
    }

    const isArticle = rel.startsWith('case-studies/') || rel === 'small-business-website-cost.html';
    const ogType = isArticle ? 'article' : 'website';

    if (!hasMeta(html, 'property', 'og:type')) additions.push(`<meta property="og:type" content="${ogType}"/>`);
    if (!hasMeta(html, 'property', 'og:site_name')) additions.push(`<meta property="og:site_name" content="Artiosis"/>`);
    if (!hasMeta(html, 'property', 'og:title')) additions.push(`<meta property="og:title" content="${escapeAttr(title)}"/>`);
    if (!hasMeta(html, 'property', 'og:description')) additions.push(`<meta property="og:description" content="${escapeAttr(description)}"/>`);
    if (!hasMeta(html, 'property', 'og:url')) additions.push(`<meta property="og:url" content="${escapeAttr(url)}"/>`);
    if (!hasMeta(html, 'property', 'og:image')) additions.push(`<meta property="og:image" content="${OG_IMAGE}"/>`);
    if (!hasMeta(html, 'property', 'og:image:type')) additions.push('<meta property="og:image:type" content="image/png"/>');
    if (!hasMeta(html, 'property', 'og:image:width')) additions.push('<meta property="og:image:width" content="1200"/>');
    if (!hasMeta(html, 'property', 'og:image:height')) additions.push('<meta property="og:image:height" content="630"/>');
    if (!hasMeta(html, 'property', 'og:image:alt')) additions.push(`<meta property="og:image:alt" content="${OG_IMAGE_ALT}"/>`);

    if (!hasMeta(html, 'name', 'twitter:card')) additions.push('<meta name="twitter:card" content="summary_large_image"/>');
    if (!hasMeta(html, 'name', 'twitter:title')) additions.push(`<meta name="twitter:title" content="${escapeAttr(title)}"/>`);
    if (!hasMeta(html, 'name', 'twitter:description')) additions.push(`<meta name="twitter:description" content="${escapeAttr(description)}"/>`);
    if (!hasMeta(html, 'name', 'twitter:image')) additions.push(`<meta name="twitter:image" content="${OG_IMAGE}"/>`);
    if (!hasMeta(html, 'name', 'twitter:image:alt')) additions.push(`<meta name="twitter:image:alt" content="${OG_IMAGE_ALT}"/>`);

    if (!/application\/ld\+json/i.test(html)) {
      const structuredData = buildStructuredData({
        url,
        title: decode(title),
        description: decode(description),
        rel,
      });
      additions.push(
        `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`
      );
    }

    if (additions.length) {
      html = html.replace(/<\/head>/i, `${additions.join('\n')}\n</head>`);
    }
  }

  if (html !== before) {
    fs.writeFileSync(file, html);
    changed += 1;
    console.log(`enriched ${rel}`);
  }
}

console.log(`SEO enrichment complete: ${checked} HTML files checked, ${changed} updated.`);
```

