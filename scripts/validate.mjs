// Checks the content in assets/js/data.js and every internal link in the built pages.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RES, disciplines, roles, skills } from './content.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const errors = [];
const need = (ok, message) => ok || errors.push(message);

const ids = disciplines.flatMap((d) => [d.id, ...d.skills.map((s) => s.id)]);
need(new Set(ids).size === ids.length, 'Discipline and skill ids must be unique');
const used = new Set();
for (const s of skills.values()) {
  need(s.can.length === 4, `${s.id}: needs exactly four "I can" statements`);
  need([1, 2, 3].includes(s.level), `${s.id}: level must be 1, 2 or 3`);
  need(s.resources.length > 0, `${s.id}: needs at least one resource`);
  for (const r of s.resources) {
    need(RES[r], `${s.id}: unknown resource "${r}"`);
    used.add(r);
  }
  for (const p of s.buildsOn) need(skills.has(p), `${s.id}: unknown prerequisite "${p}"`);
}
const walk = (id, seen = []) => {
  if (seen.includes(id)) return errors.push(`Prerequisites form a loop: ${[...seen, id].join(' > ')}`);
  for (const p of skills.get(id)?.buildsOn ?? []) walk(p, [...seen, id]);
};
for (const id of skills.keys()) walk(id);
for (const [id, r] of Object.entries(RES)) {
  need(
    r.length === 4 && r[3].startsWith('https://'),
    `Resource ${id}: needs title, provider, type and an https link`,
  );
  need(used.has(id), `Resource ${id}: not used by any skill`);
}
for (const r of roles) for (const id of r.skills) need(skills.has(id), `Role ${r.id}: unknown skill "${id}"`);

const files = [
  'index.html',
  ...['disciplines', 'roles'].flatMap((d) => readdirSync(join(ROOT, d)).map((f) => `${d}/${f}`)),
];
const text = new Map(files.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]));
const titles = new Map();
for (const [file, html] of text) {
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  need(!titles.has(title), `${file}: same title as ${titles.get(title)}`);
  titles.set(title, file);
  const description = html.match(/<meta name="description" content="(.*?)"/)[1];
  need(description.length <= 175, `${file}: description is ${description.length} characters`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))
    JSON.parse(json);
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [path, hash] = href.split('#');
    let target = path ? normalize(join(dirname(file), path)) : file;
    if (target === '.' || target === './') target = 'index.html';
    if (target.endsWith('/') || ['disciplines', 'roles'].includes(target))
      target = join(target, 'index.html');
    need(existsSync(join(ROOT, target)), `${file}: broken link ${href}`);
    if (hash && target !== 'index.html')
      need(text.get(target)?.includes(`id="${hash}"`), `${file}: no section for ${href}`);
    if (hash && target === 'index.html')
      need(
        ids.includes(hash) || ['tree', 'plan', 'library', 'main'].includes(hash),
        `${file}: unknown view ${href}`,
      );
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `${skills.size} skills, ${Object.keys(RES).length} resources, ${roles.length} roles and ${files.length} pages are valid.`,
);
