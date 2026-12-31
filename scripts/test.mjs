// Browser tests: main features, keyboard use, page errors, sideways scrolling and axe accessibility rules.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { disciplines, roles } from './content.mjs';
import { serve } from './serve.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const server = await serve(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const problems = [];

async function open(options) {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', ...options })).newPage();
  page.on('pageerror', (e) => problems.push(`Script error: ${e.message}`));
  return page;
}
async function audit(page, label) {
  if (!(await page.evaluate('!!window.axe'))) await page.evaluate(axe);
  const found = await page.evaluate(
    `axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }).then((r) => r.violations.map((v) => v.id + ': ' + v.nodes[0].html.slice(0, 140)))`,
  );
  problems.push(...found.map((f) => `${label}: ${f}`));
  if (await page.evaluate('document.documentElement.scrollWidth > innerWidth'))
    problems.push(`${label}: scrolls sideways`);
}

try {
  // features
  const page = await open({ viewport: { width: 1300, height: 900 } });
  await page.goto(`${url}#overdose`);
  assert.ok(await page.isVisible('#connect'), 'the invitation shows on a first visit');
  await page.focus('#connect-close');
  await page.keyboard.press('Enter');
  assert.ok(await page.isHidden('#connect'), 'the invitation closes from the keyboard');
  await page.goto(`${url}roles/`);
  assert.ok(await page.isHidden('#connect'), 'the invitation stays closed on other pages');
  await page.goto(`${url}#overdose`);
  await page.check('#can-0');
  await page.click('#k-plan');
  assert.equal(await page.locator('#bar-overdose .t.f').count(), 1, 'ticking a statement fills the wheel');
  await page.reload();
  assert.ok(await page.isChecked('#can-0'), 'progress survives a reload');
  await page.click('header a[href="#plan"]');
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#p-csv')]);
  assert.match(readFileSync(await file.path(), 'utf8'), /Overdose prevention/);
  await page.selectOption('#role2', 'nurse');
  assert.match(await page.innerText('label[for=rp]'), /0 of 19/);
  await page.click('header a[href="#tree"]');
  await page.waitForFunction(() => document.activeElement.id === 'h-tree');
  await page.focus('#wheel [tabindex="0"]');
  const before = await page.inputValue('#disc');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction((b) => document.querySelector('#disc').value !== b, before);
  await page.click('#find-open');
  await page.fill('#find-q', 'naloxone');
  assert.equal(await page.locator('#find-list li').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(
    await page.evaluate('document.activeElement.id'),
    'find-open',
    'focus returns after the dialog closes',
  );

  // accessibility
  const pages = [
    '',
    '#overdose',
    '#plan',
    '#library',
    '404.html',
    'disciplines/',
    'roles/',
    ...disciplines.map((d) => `disciplines/${d.slug}.html`),
    ...roles.map((r) => `roles/${r.slug}.html`),
  ];
  for (const [width, colorScheme] of [
    [1300, 'light'],
    [360, 'dark'],
  ]) {
    const view = await open({ viewport: { width, height: 800 }, colorScheme });
    for (const path of pages) {
      await view.goto('about:blank');
      await view.goto(url + path);
      await audit(view, `${path || 'home'} at ${width}px`);
    }
  }
  assert.deepEqual(problems, []);
  console.log(
    `Features work and ${pages.length} views have no automated accessibility violations at two widths.`,
  );
} finally {
  await browser.close();
  server.close();
}
