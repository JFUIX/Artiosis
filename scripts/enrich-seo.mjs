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
//  - dataLayer events for GA4 key events (contact_click, whatsapp_click, generate_lead)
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

// Pushes GA4 key-event payloads into the GTM dataLayer. GTM turns them into
// GA4 events with matching triggers/tags (contact_click, whatsapp_click,
// generate_lead), so the site stays free of a second gtag.js snippet.
const EVENTS_SCRIPT = `<script id="analytics-events">
(function () {
  if (window.__artiosisEvents) return;
  window.__artiosisEvents = true;
  var dl = window.dataLayer = window.dataLayer || [];
  function send(name, params) {
    var payload = { event: name };
    if (params) for (var key in params) payload[key] = params[key];
    dl.push(payload);
  }
  function textOf(node) { return (node.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60); }
  document.addEventListener('click', function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (link.closest('#formstatus')) return;
    if (href.indexOf('mailto:') === 0) {
      send('contact_click', { method: 'email', link_url: href, link_text: textOf(link) });
    } else if (/wa\\.me|whatsapp\\.com/i.test(href)) {
      send('whatsapp_click', { link_url: href, link_text: textOf(link) });
    } else if (/instagram\\.com/i.test(href)) {
      send('contact_click', { method: 'instagram', link_url: href, link_text: textOf(link) });
    } else if (/linkedin\\.com/i.test(href)) {
      send('contact_click', { method: 'linkedin', link_url: href, link_text: textOf(link) });
    }
  }, true);
  document.addEventListener('inquiry-accepted', function (event) {
    var form = event.target;
    if (!form || form.id !== 'inquiry') return;
    send('generate_lead', { form_id: 'inquiry', service: document.getElementById('service') ? document.getElementById('service').value : '' });
  }, true);
})();
</script>`;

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

  // GA4 key-event tracking (dataLayer pushes consumed by GTM).
  if (!/id=["']analytics-events["']/i.test(html) && !noindex) {
    const close = html.lastIndexOf('</body>');
    if (close !== -1) html = `${html.slice(0, close)}${EVENTS_SCRIPT}\n${html.slice(close)}`;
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
