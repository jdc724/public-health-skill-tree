// Writes every generated file from assets/js/data.js:
//   disciplines/*.html, roles/*.html, sitemap.xml, 404.html, and the marked blocks in index.html.
// Run "npm run build" after editing the data. "npm run build -- --check" fails if output is out of date.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { GROUPS, LEVELS, RES, disciplines, roles, skills } from './content.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const {
  site: SITE,
  updated: UPDATED,
  googleSiteVerification: GOOGLE,
  connect: CONNECT,
  repository,
} = JSON.parse(readFileSync(join(ROOT, 'site.json'), 'utf8'));
const checking = process.argv.includes('--check');
const NAME = 'Public Health Skill Tree';

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const list = (items, render) => items.map(render).join('\n');
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

/* ---------- shared pieces ---------- */
function seo({ title, description, path, base, data }) {
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#0c3a34">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}assets/img/social-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A radial wheel of public health skills beside the words Public Health Skill Tree">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700;800&amp;display=swap">
${jsonLd(data)}`;
}

const browse = (base) => `<div class="browse"><div>
<nav aria-labelledby="browse-d"><h2 id="browse-d">Browse by discipline</h2><ul>
${list(disciplines, (d) => `<li><a href="${base}disciplines/${d.slug}.html">${esc(d.name)}</a></li>`)}
</ul></nav>
<nav aria-labelledby="browse-r"><h2 id="browse-r">Browse by role</h2><ul>
${list(roles, (r) => `<li><a href="${base}roles/${r.slug}.html">${esc(r.name)}</a></li>`)}
</ul></nav>
</div></div>`;

// Floating invitation. It stays hidden unless connect.js runs, so it can always be closed.
const connect = (base) =>
  CONNECT
    ? `
<aside class="connect" id="connect" aria-label="Connect with ${esc(CONNECT.name)}" hidden>
<img src="${base}${CONNECT.photo}" alt="${esc(CONNECT.name)}" width="72" height="72">
<div><p><strong>${esc(CONNECT.message)}</strong></p>
<p>${esc(CONNECT.invitation)}</p>
<a href="${esc(CONNECT.url)}" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M19 8v6M16 11h6"/></svg>${esc(CONNECT.button)}<span class="vh"> with ${esc(CONNECT.name)} on LinkedIn (opens in a new tab)</span></a></div>
<button type="button" id="connect-close"><span class="vh">Close this message</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button>
</aside>
<script src="${base}assets/js/connect.js" defer></script>`
    : '';

const footer = (base, app) => `<footer>
${app ? '<p>Progress is saved only in this browser. Nothing you tick is sent anywhere.</p>\n' : ''}<p>The disciplines follow the Foundational Public Health Services: five program areas and eight capabilities, plus shared foundations. The skill statements, levels and role paths are a starting point, not an official curriculum. Your state’s laws, licensing rules and local protocols come first.</p>
<p>Updated <time datetime="${UPDATED}">${new Date(UPDATED + 'T12:00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}</time>. Skill content is free to reuse with credit under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
<nav aria-label="Footer"><ul><li><a href="${base || './'}">Skill wheel</a></li><li><a href="${repository}">Source code on GitHub</a></li><li><a href="${repository}/issues/new/choose">Report a problem</a></li></ul></nav>
</footer>${connect(base)}`;

function page({
  title,
  description,
  path,
  heading,
  lead,
  cta,
  main,
  crumbs,
  type = 'WebPage',
  extra = {},
  section,
}) {
  const base = '../';
  const trail = [['Home', '', base], ...crumbs];
  const data = {
    '@graph': [
      {
        '@type': type,
        name: heading,
        description,
        url: SITE + path,
        inLanguage: 'en',
        dateModified: UPDATED,
        isPartOf: { '@type': 'WebSite', name: NAME, url: SITE },
        license: 'https://creativecommons.org/licenses/by/4.0/',
        ...extra,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map(([name, to], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: SITE + to,
        })),
      },
    ],
  };
  const current = (s) => (s === section ? ` aria-current="${path.endsWith('/') ? 'page' : 'true'}"` : '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${seo({ title, description, path, base, data })}
<link rel="stylesheet" href="${base}assets/css/app.css">
<link rel="stylesheet" href="${base}assets/css/pages.css">
</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<header>
<a class="brand" href="${base}">Public health skill tree</a>
<nav aria-label="Main"><ul><li><a href="${base}">Skill wheel</a></li><li><a href="${base}disciplines/"${current('disciplines')}>Disciplines</a></li><li><a href="${base}roles/"${current('roles')}>Roles</a></li></ul></nav>
</header>
<main id="main" tabindex="-1">
<div class="hero">
<nav class="crumbs" aria-label="Breadcrumb"><ol>${trail.map(([name, , href], i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${href}">${esc(name)}</a></li>`)).join('')}</ol></nav>
<h1>${esc(heading)}</h1>
<p>${esc(lead)}</p>
${cta}
</div>
<div class="doc">
${main}
</div>
</main>
${browse(base)}
${footer(base)}
</body>
</html>
`;
}

const skillHref = (id, from) => {
  const s = skills.get(id);
  return s.discipline.slug === from ? `#${id}` : `../disciplines/${s.discipline.slug}.html#${id}`;
};

/* ---------- pages ---------- */
const out = new Map();

for (const d of disciplines) {
  out.set(
    `disciplines/${d.slug}.html`,
    page({
      title: `${d.name}: Skills and Free Training`,
      description: `${d.skills.length} ${d.name.toLowerCase()} skills for local health department staff. Each has a checklist, a practice task and links to free training.`,
      path: `disciplines/${d.slug}.html`,
      section: 'disciplines',
      heading: `${d.name} skills and training`,
      lead: d.summary,
      crumbs: [
        ['Disciplines', 'disciplines/', './'],
        [d.name, `disciplines/${d.slug}.html`],
      ],
      cta: `<a class="cta" href="../#${d.id}">Track these skills on the wheel</a>`,
      type: 'CollectionPage',
      extra: {
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: d.skills.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: s.name,
            url: `${SITE}disciplines/${d.slug}.html#${s.id}`,
          })),
        },
      },
      main: `<nav aria-label="Skills on this page"><ul class="toc">
${list(d.skills, (s) => `<li><a href="#${s.id}">${esc(s.name)}</a></li>`)}
</ul></nav>
${list(d.skills, (s) => {
  const used = roles.filter((r) => r.skills.includes(s.id));
  return `<section class="skill" id="${s.id}" aria-labelledby="${s.id}-h">
<h2 id="${s.id}-h">${esc(s.name)}</h2>
<p class="lead">${esc(s.summary)}</p>
<p class="mut">${LEVELS[s.level]} level</p>
<h3>What you should be able to do</h3>
<ul class="ticks">
${list(
  s.can,
  (c) =>
    `<li>${esc(
      c
        .replace(/\bmyself\b/g, 'yourself')
        .replace(/\bmy\b/g, 'your')
        .replace(/\bI’m\b/g, 'you’re')
        .replace(/\bI (reflect|hear|report)\b/g, 'you $1')
        .replace(/\bI\b/g, 'you'),
    )}</li>`,
)}
</ul>
<div class="try"><h3>Try it at work</h3><p>${esc(s.practice)}</p></div>
<h3>Free training and references</h3>
<ul class="res">
${list(s.resources, (r) => `<li><a href="${esc(RES[r][3])}">${esc(RES[r][0])}</a><span>${esc(RES[r][2])}, ${esc(RES[r][1])}</span></li>`)}
</ul>
${s.buildsOn.length ? `<p>Builds on: ${s.buildsOn.map((p) => `<a href="${skillHref(p, d.slug)}">${esc(skills.get(p).name)}</a>`).join(', ')}.</p>` : ''}
${used.length ? `<p>Recommended for: ${used.map((r) => `<a href="../roles/${r.slug}.html">${esc(r.name)}</a>`).join(', ')}.</p>` : ''}
</section>`;
})}`,
    }),
  );
}

for (const r of roles) {
  const groups = disciplines
    .map((d) => [d, d.skills.filter((s) => r.skills.includes(s.id))])
    .filter(([, s]) => s.length);
  const first = [...r.skills].filter((id) => skills.get(id).level === 1).slice(0, 4);
  out.set(
    `roles/${r.slug}.html`,
    page({
      title: `${r.name} Skills Checklist and Free Training`,
      description: `${r.skills.length} core skills for ${r.phrase} at a local health department, with where to start and links to free training.`,
      path: `roles/${r.slug}.html`,
      section: 'roles',
      heading: `${r.name} skills and training`,
      lead: r.summary,
      crumbs: [
        ['Roles', 'roles/', './'],
        [r.name, `roles/${r.slug}.html`],
      ],
      cta: '<a class="cta" href="../#plan">Build a development plan</a>',
      type: 'CollectionPage',
      extra: {
        audience: { '@type': 'Audience', audienceType: r.name },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: r.skills.length,
          itemListElement: r.skills.map((id, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: skills.get(id).name,
            url: `${SITE}disciplines/${skills.get(id).discipline.slug}.html#${id}`,
          })),
        },
      },
      main: `<h2>Where to start</h2>
<ol class="cards">
${list(first, (id) => `<li><a href="${skillHref(id)}">${esc(skills.get(id).name)}</a><p>${esc(skills.get(id).summary)}</p></li>`)}
</ol>
<h2>All ${r.skills.length} skills for this role</h2>
${list(
  groups,
  ([d, group]) => `<h3>${esc(d.name)}</h3>
<ul class="cards">
${list(group, (s) => `<li><a href="${skillHref(s.id)}">${esc(s.name)}</a> <span class="mut">${LEVELS[s.level]} level</span><p>${esc(s.summary)}</p></li>`)}
</ul>`,
)}`,
    }),
  );
}

const total = skills.size;
out.set(
  'disciplines/index.html',
  page({
    title: 'Public Health Disciplines and Skills List',
    description: `All ${total} local health department skills in ${disciplines.length} disciplines, from disease control and environmental health to policy, equity and emergency response.`,
    path: 'disciplines/',
    section: 'disciplines',
    heading: 'Public health disciplines and skills',
    lead: `${total} skills in ${disciplines.length} disciplines, organized around the Foundational Public Health Services.`,
    crumbs: [['Disciplines', 'disciplines/']],
    cta: '<a class="cta" href="../">Open the skill wheel</a>',
    type: 'CollectionPage',
    main: list(
      disciplines,
      (d) => `<h2><a href="${d.slug}.html">${esc(d.name)}</a></h2>
<p>${esc(d.summary)} <span class="mut">${GROUPS[d.group]}</span></p>
<ul class="toc">
${list(d.skills, (s) => `<li><a href="${d.slug}.html#${s.id}">${esc(s.name)}</a></li>`)}
</ul>`,
    ),
  }),
);
out.set(
  'roles/index.html',
  page({
    title: 'Public Health Roles: Skills for Each Job',
    description: `Skill paths for ${roles.length} local health department roles, including public health nurse, epidemiologist, environmental health specialist and community health worker.`,
    path: 'roles/',
    section: 'roles',
    heading: 'Skills for each public health role',
    lead: 'Pick the role closest to your job. Titles and duties vary between departments, so treat each path as a starting point.',
    crumbs: [['Roles', 'roles/']],
    cta: '<a class="cta" href="../">Open the skill wheel</a>',
    type: 'CollectionPage',
    main: `<ul class="cards">
${list(roles, (r) => `<li><a href="${r.slug}.html">${esc(r.name)}</a> <span class="mut">${r.skills.length} skills</span><p>${esc(r.summary)}</p></li>`)}
</ul>`,
  }),
);

/* ---------- home page blocks ---------- */
const HOME = {
  title: 'Public Health Skill Tree for Local Health Departments',
  description: `A free, interactive map of ${total} skills for local health department staff. Track what you can do, follow a role path and find free public health training.`,
};
const fill = (html, name, content) => {
  const mark = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!mark.test(html)) throw new Error(`index.html is missing the ${name} markers`);
  return html.replace(mark, (_, a, b) => `${a}\n${content}\n${b}`);
};
let home = readFileSync(join(ROOT, 'index.html'), 'utf8');
home = fill(
  home,
  'seo',
  seo({
    ...HOME,
    path: '',
    base: '',
    data: {
      '@graph': [
        { '@type': 'WebSite', name: NAME, url: SITE, inLanguage: 'en' },
        {
          '@type': 'WebApplication',
          name: NAME,
          url: SITE,
          description: HOME.description,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          image: `${SITE}assets/img/social-card.png`,
          dateModified: UPDATED,
          audience: { '@type': 'Audience', audienceType: 'Local health department staff' },
        },
      ],
    },
  }) + (GOOGLE ? `\n<meta name="google-site-verification" content="${esc(GOOGLE)}">` : ''),
);
home = fill(home, 'browse', browse(''));
home = fill(home, 'footer', footer('', true));
out.set('index.html', home);

/* ---------- 404 and sitemap ---------- */
out.set(
  '404.html',
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | ${NAME}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${SITE}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${SITE}assets/css/app.css">
<link rel="stylesheet" href="${SITE}assets/css/pages.css">
</head>
<body>
<main>
<div class="hero"><h1>Page not found</h1><p>The page may have moved. The skill wheel links to everything.</p><a class="cta" href="${SITE}">Open the skill wheel</a></div>
</main>
</body>
</html>
`,
);
const paths = [...out.keys()]
  .filter((p) => p !== '404.html')
  .map((p) => p.replace(/index\.html$/, ''))
  .sort();
out.set(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${list(paths, (p) => `<url><loc>${SITE}${p}</loc><lastmod>${UPDATED}</lastmod></url>`)}
</urlset>
`,
);

/* ---------- write or compare ---------- */
const stale = [];
for (const [path, raw] of out) {
  const text = raw.replace(/\n{2,}/g, '\n');
  const file = join(ROOT, path);
  if (existsSync(file) && readFileSync(file, 'utf8') === text) continue;
  stale.push(path);
  if (!checking) {
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }
}
for (const dir of ['disciplines', 'roles']) {
  for (const f of existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)) : [])
    if (!out.has(`${dir}/${f}`)) stale.push(`${dir}/${f} (no longer generated: delete it)`);
}
if (checking && stale.length) {
  console.error(`Out of date. Run "npm run build" and commit:\n  ${stale.join('\n  ')}`);
  process.exit(1);
}
console.log(
  checking ? `${out.size} generated files are up to date.` : `Wrote ${stale.length} of ${out.size} files.`,
);
