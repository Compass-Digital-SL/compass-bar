import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

const CONFIG = {
  whatsapp: (js.match(/whatsapp:\s*'([^']*)'/) || [])[1],
  phone: (js.match(/\bphone:\s*'([^']*)'/) || [])[1],
  phoneDisplay: (js.match(/phoneDisplay:\s*'([^']*)'/) || [])[1],
  email: (js.match(/email:\s*'([^']*)'/) || [])[1],
};

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length}`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length}`);
  assert.match(desc, /concept/i);
});

test('canonical matches og:url', () => {
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)[1];
  const og = html.match(/<meta property="og:url" content="([^"]*)"/)[1];
  assert.equal(canonical, og);
  assert.match(html, /<meta property="og:image" content="https:\/\//);
});

test('every img has alt, width and height', () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length > 0);
  for (const tag of imgs) {
    assert.ok(attr(tag, 'alt'), `alt missing: ${tag}`);
    assert.ok(attr(tag, 'width') && attr(tag, 'height'), `size missing: ${tag}`);
  }
});

test('every local asset exists', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)(?:\?[^"]*)?"/g), ...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
  const importmap = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  refs.push(...Object.values(importmap.imports));
  for (const r of refs) {
    if (r.startsWith('mailto') || r.startsWith('tel')) continue;
    assert.ok(existsSync(join(root, r.replace(/^\.\//, ''))), `missing: ${r}`);
  }
  for (const f of ['assets/og.jpg', 'assets/img/scene-poster.webp', 'robots.txt', 'sitemap.xml', 'CREDITS.md', 'DESIGN.md', 'PROJECT-HANDOVER.md']) {
    assert.ok(existsSync(join(root, f)), `missing: ${f}`);
  }
});

test('no placeholders or filler', () => {
  for (const src of [html, js, css]) {
    assert.doesNotMatch(src, /\bTODO\b|lorem|\[X\]/i);
  }
  assert.doesNotMatch(html, /testimonial|★|rating|award/i);
});

test('contacts only from CONFIG, matching the Compass Digital details', () => {
  assert.equal(CONFIG.whatsapp, '94763651998');
  assert.equal(CONFIG.email, 'info@compassdigital.space');
  assert.equal(CONFIG.phone, '+94763651998');
  for (const m of html.matchAll(/wa\.me\/(\d+)/g)) assert.equal(m[1], CONFIG.whatsapp);
  for (const m of html.matchAll(/mailto:([^"?]+)/g)) assert.equal(m[1], CONFIG.email);
  for (const m of html.matchAll(/tel:([^"]+)/g)) assert.equal(m[1], CONFIG.phone);
  for (const m of html.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) assert.equal(m[0], CONFIG.email);
  for (const m of html.matchAll(/\+94 [\d ]{8,}\d/g)) assert.equal(m[0].trim(), CONFIG.phoneDisplay);
});

test('sample data is labelled and the brand is called a concept', () => {
  assert.match(html, /<ol class="drinks" data-sample>/);
  assert.match(html, /illustrative sample data/);
  assert.match(html.match(/<footer[\s\S]*<\/footer>/)[0], /fictional[\s\S]*Compass Digital portfolio concept/);
});

test('JSON-LD parses and has no address, rating or offer', () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length > 0);
  for (const b of blocks) {
    const data = JSON.parse(b[1]);
    const text = JSON.stringify(data);
    assert.doesNotMatch(text, /aggregateRating|PostalAddress|"offers"|"telephone"/);
    assert.match(text, /fictional/);
  }
});

test('3D start call comes after every top-level const it uses', () => {
  const bootCall = js.lastIndexOf('\nboot();');
  assert.ok(bootCall > 0, 'boot() call missing');
  assert.equal(js.slice(bootCall).trim(), 'boot();', 'boot() must be the last statement');
  const consts = [...js.matchAll(/^const (\w+)/gm)];
  assert.ok(consts.length > 5);
  for (const c of consts) assert.ok(c.index < bootCall, `${c[1]} is declared after boot()`);
  assert.ok(js.indexOf('function start3D') < bootCall);
});
