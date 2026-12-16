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


// Portfolio SEO and inner-page navigation. The original image files remain available
// for external URLs; descriptive copies are created for current references at build time.
const portfolio = JSON.parse(fs.readFileSync(path.join(root, 'content/portfolio.json'), 'utf8'));
const projectSEO = {
  trainerx: ['TrainerX Gym Management Website | Artiosis','Explore the responsive TrainerX.io homepage for gym membership management, attendance tracking and fee collection.'],
  'secret-space': ['Secret Space Venue Website Concept | Artiosis','Explore a website concept for a Birmingham events venue, connecting room hire, upcoming events and private enquiries.'],
  forma: ['Forma Responsive Website Design | Artiosis','Explore Forma’s responsive website design, combining warm peach accents, editorial typography and considered layouts.'],
  'orange-navy-identity': ['Orange & Navy Brand Identity Design | Artiosis','Explore a distinctive orange and navy visual identity across packaging, printed stationery and illustrated brand details.'],
  'plant-shop-app': ['Plant Shop Mobile App UI Design | Artiosis','Explore a botanical shopping app interface with product discovery, plant information and a consistent visual design system.'],
  'food-ordering-app': ['Food Ordering Mobile App UI Design | Artiosis','Explore a colourful food ordering app design with discovery screens, product details and clear purchase actions.'],
  labarre: ['Labarre Bookstore & Café Brand Identity | Artiosis','Discover Labarre’s bookstore and café identity, expressed in geometric patterns, muted colours, typography and stationery.'],
  'night-travel': ['Night Travel Landscape Illustration | Artiosis','Explore a night travel illustration using deep blue tones, warm lighting and expressive landscape textures.'],
  curious: ['Curious Logo & Visual Identity Design | Artiosis','Explore the Curious logo design, featuring a bold letterform, playful animal silhouette and contrasting colours.'],
  promptopia: ['Promptopia AI Prompt Platform UI | Artiosis','Explore the Promptopia AI prompt platform interface for discovering, creating and sharing AI prompts.'],
  resorsify: ['Resorsify Landing Page Design | Artiosis','Explore Resorsify’s purple-led web landing page with illustrated product storytelling, clear navigation and calls to action.'],
  'food-social': ['Food Brand Social Media Campaign | Artiosis','Explore a coordinated food brand social media campaign featuring bold colour, food illustration and concise messaging.'],
  'labarre-social': ['Labarre Social Media Campaign Design | Artiosis','Explore Labarre’s branded social media campaign, with a literary character, muted palette and geometric patterns.'],
  relay: ['Relay AI Workspace Interface Design | Artiosis','Explore Relay’s interactive AI workspace design with a midnight-blue interface, lavender accents and clear daily priorities.']
};
const collections = {
  'work.html': ['Website, Branding & AI Portfolio | Artiosis','Explore Artiosis projects and design studies across websites, mobile apps, brand identity, social media and AI interfaces.','Portfolio'],
  'work-design.html': ['Brand Identity & Illustration Portfolio | Artiosis','Browse Artiosis brand identities, logo design, packaging, stationery and illustration projects.','Design'],
  'work-web-ui.html': ['Website & App UI Design Portfolio | Artiosis','Explore responsive website design concepts, mobile app interfaces and web development projects by Artiosis.','Web & UI'],
  'work-social-media.html': ['Social Media Marketing Portfolio | Artiosis','Explore Artiosis social media campaigns, branded visuals and coordinated content design for businesses.','Social Media Marketing'],
  'work-ai.html': ['AI Interface & Automation Portfolio | Artiosis','Explore Artiosis AI product interfaces, prompt discovery platforms and interactive workspace design studies.','AI & Automation']
};
const serviceNav = {
  'web-experiences.html': ['Web Experiences',['small-business-website-design.html','website-developer-for-business.html']],
  'ai-automation.html': ['AI & Automation',['ai-automation-for-small-business.html','web-experiences.html']],
  'creative-solutions.html': ['Creative Solutions',['web-experiences.html','work-social-media.html']],
  'small-business-website-design.html': ['Small Business Website Design',['web-experiences.html','website-developer-for-business.html']],
  'website-developer-for-business.html': ['Website Development for Businesses',['web-experiences.html','small-business-website-design.html']],
  'ai-automation-for-small-business.html': ['AI Automation for Small Businesses',['ai-automation.html','website-developer-for-business.html']],
  'small-business-website-cost.html': ['Small Business Website Cost',['small-business-website-design.html','website-developer-for-business.html']]
};
const labels = {...Object.fromEntries(Object.entries(serviceNav).map(([k,v])=>[k,v[0]])),...Object.fromEntries(Object.entries(collections).map(([k,v])=>[k,v[2]]))};
const collectionFor = category => category === 'Web & UI' ? 'work-web-ui.html' : category === 'AI & Automation' ? 'work-ai.html' : category === 'Social media' ? 'work-social-media.html' : 'work-design.html';
const relatedFor = rel => rel === 'work-web-ui.html' ? ['web-experiences.html','small-business-website-design.html','website-developer-for-business.html'] : rel === 'work-ai.html' ? ['ai-automation.html','ai-automation-for-small-business.html'] : rel === 'work-design.html' || rel === 'work-social-media.html' ? ['creative-solutions.html'] : ['web-experiences.html','ai-automation.html','creative-solutions.html'];
const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const coverAlt = {
  trainerx:'TrainerX gym management website homepage', 'secret-space':'Secret Space venue website concept', forma:'Forma responsive website design',
  'orange-navy-identity':'Orange and navy brand identity and packaging', 'plant-shop-app':'Plant shopping mobile app interface',
  'food-ordering-app':'Food ordering mobile app interface', labarre:'Labarre bookstore and café stationery design',
  'night-travel':'Night travel landscape illustration', curious:'Curious animal-inspired logo identity',
  promptopia:'Promptopia AI prompt discovery platform interface', resorsify:'Resorsify purple website landing page',
  'food-social':'Illustrated food brand social media campaign', 'labarre-social':'Labarre social media campaign design',
  relay:'Relay AI workspace dashboard interface'
};
const assets = new Map();
for (const p of portfolio) {
  if (!projectSEO[p.slug] || !coverAlt[p.slug]) throw Error('Missing portfolio SEO entry: '+p.slug);
  const files = [{base:'cover',label:coverAlt[p.slug],name:p.slug+'-'+slugify(coverAlt[p.slug].replace(new RegExp('^'+p.slug+'\\s+','i'),''))}, ...p.details.map((label,i)=>({base:'detail-'+(i+1),label:coverAlt[p.slug]+': '+label,name:p.slug+'-'+slugify(label)}))];
  for (const item of files) {
    const old='/projects/'+p.slug+'/'+item.base+'.webp';
    const next='/projects/'+p.slug+'/'+item.name+'.webp';
    const original=path.join(publicDir,old.slice(1)), target=path.join(publicDir,next.slice(1));
    if (!fs.existsSync(original)) throw Error('Portfolio image missing: '+old);
    fs.copyFileSync(original,target);
    assets.set(old,{next,alt:item.label}); assets.set(next,{next,alt:item.label});
  }
}
const socialAlt='Artiosis creative technology agency: Turning ambitious ideas into digital experiences. Web Experiences, AI & Automation, Creative Solutions.';
const seoStyle='<style id="inner-page-seo-navigation">.seo-breadcrumb{display:block!important;width:100%;margin:0 auto 20px;padding:12px 0;box-sizing:border-box;font-size:13px;line-height:1.6;color:inherit}.seo-breadcrumb ol,.seo-related ul{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0;padding:0;list-style:none}.seo-breadcrumb li{display:inline-flex;align-items:baseline;gap:12px;min-width:0;max-width:100%}.seo-breadcrumb li+li:before{content:"/";opacity:.65;flex:none}.seo-breadcrumb li span{min-width:0;overflow-wrap:anywhere}.seo-breadcrumb a,.seo-related a{color:inherit;font-size:inherit;text-decoration:underline;text-underline-offset:3px}.seo-related{width:100%;margin:30px auto 16px;padding:24px 0;box-sizing:border-box;border-top:1px solid rgba(150,170,160,.35)}.seo-related h2{font-size:clamp(21px,2vw,28px);line-height:1.3;margin:0 0 12px}.seo-related a{display:inline-flex;align-items:center;min-height:44px}.seo-breadcrumb a:focus-visible,.seo-related a:focus-visible{outline:2px solid currentColor;outline-offset:3px}main:has(> .wrap)> .seo-breadcrumb,main:has(> .wrap)> .seo-related{max-width:1200px;padding-inline:28px}@media(max-width:520px){main:has(> .wrap)> .seo-breadcrumb,main:has(> .wrap)> .seo-related{padding-inline:22px}}@media(max-width:600px){main:has(> .legal-hero)> .seo-breadcrumb,main:has(> .legal-hero)> .seo-related{padding-inline:22px}}</style>';
const setMeta = (html,attr,key,value) => {
  const tag='<meta '+attr+'="'+key+'" content="'+escapeAttr(value)+'"/>';
  const re=new RegExp('<meta\\b(?=[^>]*\\b'+attr+'=["\\\']'+key.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')+'["\\\'])[^>]*>','gi');
  return re.test(html) ? html.replace(re,tag) : html.replace('</head>',tag+'</head>');
};
const breadcrumbHTML = crumbs => '<nav class="seo-breadcrumb" aria-label="Breadcrumb"><ol>'+crumbs.map((c,i)=>'<li>'+(i===crumbs.length-1?'<span aria-current="page">'+escapeAttr(c[0])+'</span>':'<a href="'+c[1]+'">'+escapeAttr(c[0])+'</a>')+'</li>').join('')+'</ol></nav>';
const breadcrumbSchema = crumbs => ({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c[0],item:SITE+c[1]}))});
const uniqueTitles=new Set(),uniqueDescriptions=new Set();
let portfolioCount=0,innerCount=0,imgCount=0;
for (const file of walk(publicDir)) {
  const rel=path.relative(publicDir,file).split(path.sep).join('/');
  let html=fs.readFileSync(file,'utf8'),before=html;
  if (/^google[0-9a-f]+\.html$/i.test(rel) || /noindex/i.test(metaContent(html,'name','robots')||'')) continue;
  if (metaContent(html,'name','twitter:image')===OG_IMAGE) html=setMeta(html,'name','twitter:image:alt',socialAlt);
  if (metaContent(html,'property','og:image')===OG_IMAGE) html=setMeta(html,'property','og:image:alt',socialAlt);
  html=html.replaceAll('<span>Worldwide</span><span class="location-divider" aria-hidden="true"></span><span>Remotely</span>','<span>Working remotely worldwide</span>');
  // Change img alt and src, then replace matching image links, preserving old assets.
  html=html.replace(/<img\b[^>]*>/gi,tag=>{
    const m=tag.match(/\bsrc=["']([^"']+)["']/i),asset=m&&assets.get(m[1]); if(!asset)return tag;
    imgCount++; tag=tag.replace(/\bsrc=["'][^"']+["']/i,'src="'+asset.next+'"');
    return /\balt=["'][^"']*["']/i.test(tag)?tag.replace(/\balt=["'][^"']*["']/i,'alt="'+escapeAttr(asset.alt)+'"'):tag.replace(/<img\b/i,'<img alt="'+escapeAttr(asset.alt)+'"');
  });
  for (const [old,asset] of assets) if(old!==asset.next) html=html.replaceAll(old,asset.next);
  const project=portfolio.find(p=>rel==='case-studies/'+p.slug+'.html'), coll=collections[rel];
  // The case heading already identifies independent website concepts; remove the duplicate visual notice only.
  if(project&&project.source&&project.kind==='website-concept')html=html.replace('<div class="extension">Independent website concept by JFUIX. No client affiliation or endorsement is implied.</div>','');
  const seo=project?projectSEO[project.slug]:coll;
  if (seo) {
    const [title,desc]=seo;
    if(title.length>=60 || desc.length>=155 || uniqueTitles.has(title) || uniqueDescriptions.has(desc)) throw Error('Invalid or duplicate portfolio metadata: '+rel);
    uniqueTitles.add(title);uniqueDescriptions.add(desc);portfolioCount++;
    html=html.replace(/<title[^>]*>[\s\S]*?<\/title>/i,'<title>'+escapeAttr(title)+'</title>');
    for(const [attr,key,value] of [['name','description',desc],['property','og:title',title],['property','og:description',desc],['name','twitter:title',title],['name','twitter:description',desc]])html=setMeta(html,attr,key,value);
    html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(tag,raw)=>{
      const data=JSON.parse(raw);if(data['@type']!=='CreativeWork'&&data['@type']!=='CollectionPage')return tag;
      data.name=title;data.description=desc;if(project)data.image=SITE+assets.get('/projects/'+project.slug+'/cover.webp').next;
      return '<script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
    });
  }
  let crumbs=null,related=null;
  if(project){
    const group=collectionFor(project.category),label=project.label.split(' / ')[0];
    crumbs=[['Home','/'],['Portfolio','/work.html'],[labels[group],'/'+group],[label,'/'+rel]];
    related=relatedFor(group);
  }else if(coll){
    crumbs=[['Home','/'],['Portfolio','/work.html']];
    if(rel!=='work.html')crumbs.push([coll[2],'/'+rel]);
    related=relatedFor(rel);
  }else if(serviceNav[rel]){
    crumbs=[['Home','/'],[serviceNav[rel][0],'/'+rel]];related=serviceNav[rel][1];
  }else if(rel==='privacy-policy.html'||rel==='terms-and-conditions.html'){
    crumbs=[['Home','/'],[rel==='privacy-policy.html'?'Privacy Policy':'Terms and Conditions','/'+rel]];
  }
  if(crumbs && /<main\b[^>]*>/i.test(html)){
    innerCount++;
    // Keep all indexable inner-page wordmarks identical to the homepage.
    html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,header=>header.replace(/<a\b([^>]*\bhref=["']\/["'][^>]*)>([\s\S]*?)<\/a>/i,(tag,attrs,label)=>{
      if(!/artiosis/i.test(label))return tag;
      if(!/\bclass=["']/.test(attrs))attrs+=' class="logo"';
      else if(!/\bclass=["'][^"']*\blogo\b/.test(attrs))attrs=attrs.replace(/\bclass=(["'])(.*?)\1/i,(_,q,value)=>'class='+q+value+' logo'+q);
      return '<a'+attrs+'>artiosis<b>.</b></a>';
    }));
    html=html.replace(/(<a\b(?=[^>]*\bclass=["'][^"']*\blogo\b)[^>]*>)[\s\S]*?(<\/a>)/gi,'$1artiosis<b>.</b>$2');
    if(!/href=["']\/brand-dot\.css["']/i.test(html))html=html.replace('</head>','<link rel="stylesheet" href="/brand-dot.css"></head>');
    if(!/fonts\.googleapis\.com\/css2[^"']*Inter/i.test(html))html=html.replace('</head>','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"></head>');
    const compactArticle=rel==='small-business-website-cost.html';
    const legalPage=rel==='privacy-policy.html'||rel==='terms-and-conditions.html';
    const innerVisual='<style id="artiosis-inner-visual-consistency">header a.logo{font-family:Inter,Arial,sans-serif!important;font-size:31px!important;font-weight:800!important;letter-spacing:-1.7px!important;line-height:1.1!important;color:#fffef7!important;text-transform:none!important;text-decoration:none!important;white-space:nowrap}header a.logo b,.footbrand a.logo b{color:#82d9bb;font-weight:inherit}main h1,main h2,main h3{overflow-wrap:break-word}main img{max-width:100%}main a{overflow-wrap:break-word}@media(max-width:650px){header nav{flex-wrap:wrap;row-gap:10px}main h1{max-width:100%}main .seo-related li{max-width:100%}}'+(compactArticle?'header,footer{padding-inline:max(24px,calc((100% - 850px)/2 + 24px))}':'')+(legalPage?'main>.legal-hero{padding-inline:28px}@media(max-width:600px){main>.legal-hero{padding-inline:22px}}':'')+'</style>';
    html=html.replace(/<style id="artiosis-inner-visual-consistency">[\s\S]*?<\/style>/g,'').replace('</head>',innerVisual+'</head>');
    html=html.replace(/<style id="inner-page-seo-navigation">[\s\S]*?<\/style>/g,'').replace('</head>',seoStyle+'</head>');
    html=html.replace(/<nav class="seo-breadcrumb"[\s\S]*?<\/nav>/g,'').replace(/<main\b[^>]*>/i,tag=>tag+breadcrumbHTML(crumbs));
    html=html.replace(/<a class="category-breadcrumb"[^>]*>[\s\S]*?<\/a>/g,'');
    html=html.replace(/<script id="seo-breadcrumb-schema"[^>]*>[\s\S]*?<\/script>/g,'').replace('</head>','<script id="seo-breadcrumb-schema" type="application/ld+json">'+JSON.stringify(breadcrumbSchema(crumbs)).replace(/</g,'\\u003c')+'</script></head>');
    if(related){
      html=html.replace(/<section class="seo-related"[\s\S]*?<\/section>/g,'');
      const menu='<section class="seo-related" aria-label="Related services"><h2>Related services</h2><ul>'+related.map(page=>'<li><a href="/'+page+'">'+escapeAttr(labels[page])+'</a></li>').join('')+'</ul></section>';
      html=html.replace('</main>',menu+'</main>');
    }
  }
  if(html!==before)fs.writeFileSync(file,html);
}
if(portfolioCount!==portfolio.length+Object.keys(collections).length)throw Error('Unexpected portfolio page count: '+portfolioCount);
console.log('Portfolio SEO: '+portfolioCount+' pages, '+innerCount+' breadcrumb trails, '+imgCount+' image references; originals preserved.');

 // Remove only public outbound GitHub links (including GitHub Pages).
 // Leave portfolio data, project images, internal links and non-GitHub demos untouched.
 let removedGitHubLinks=0;
 for (const file of walk(publicDir)) {
   const before=fs.readFileSync(file,'utf8');
   const html=before.replace(/<a\b([^>]*?)>([\s\S]*?)<\/a>/gi,(tag,attrs,label)=>{
     const href=attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i);
     if(!href)return tag;
     let url;try{url=new URL(href[1],SITE)}catch{return tag}
     if(!/(^|\.)github\.(com|io)$/i.test(url.hostname))return tag;
     removedGitHubLinks++;
     if(/\bfooter-credit-inline\b/.test(attrs))return '<span class="footer-credit-inline" aria-label="Created by Jaffery" title="Created by Jaffery" style="display:inline-block">Jaffery</span>';
     return '';
   });
   if(html!==before)fs.writeFileSync(file,html);
 }
 console.log('Removed '+removedGitHubLinks+' public GitHub links.');
