import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { TEXTS } from '../js/i18n.js';
import { IDEAS, EXAMPLE, idea } from '../data/ideas.js';
import { BOXES, MADE, THEMES, cleanSheet } from '../js/model.js';
import { aboutView } from '../js/about.js';

const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const shape = o => typeof o === 'function' ? 'f' : Array.isArray(o) ? o.length : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o;
test('both languages say everything', () => { assert.deepEqual(shape(TEXTS.sv), shape(TEXTS.en)); assert.deepEqual(shape(IDEAS.sv), shape(IDEAS.en)); assert.deepEqual(shape(EXAMPLE.sv), shape(EXAMPLE.en)); for (const l of ['sv', 'en']) { for (const k of Object.keys(BOXES)) { assert.ok(TEXTS[l].box[k], k); if (k !== 'stats') assert.ok(TEXTS[l].q[k], k); } for (const x of THEMES) assert.ok(TEXTS[l].theme[x]); assert.ok(cleanSheet(EXAMPLE[l])); assert.ok(aboutView(l, 'x').length > 1500); } });
test('no em dashes, and no title case in Swedish headings', () => { const heads = [...aboutView('sv', 'x').matchAll(/<h[12]>(.*?)<\/h/g)].map(m => m[1]).concat(Object.values(TEXTS.sv.box), Object.values(TEXTS.sv.boxFriend), Object.values(TEXTS.sv.start).map(x => x[0])); for (const h of heads) assert.ok(h.split(' ').slice(1).every(w => w === 'RPGme' || w[0] === w[0].toLowerCase()), h); assert.ok(!/—/.test(read('js/i18n.js') + read('js/about.js') + read('data/ideas.js'))); });
test('the die always has something to say', () => {
  for (const l of ['sv', 'en']) { for (const k of new Set([...MADE.me, 'traits', 'goals', 'quotes', 'klass', 'origin', 'align', 'motto'])) if (k !== 'stats') for (let i = 0; i < 60; i++) assert.ok(idea(l, k).length > 3, k); for (const x of Object.values(IDEAS[l])) assert.equal(new Set(x).size, x.length); }
  const all = IDEAS.sv.gear; assert.equal(idea('sv', 'gear', all.slice(1)), all[0], 'prefers what is not there yet'); assert.ok(all.includes(idea('sv', 'gear', all)));
});
test('the offline list has every file', () => { const sw = read('sw.js'); for (const d of ['js', 'css', 'data', 'icons', 'fonts']) for (const f of readdirSync(new URL(d, root))) if (!f.endsWith('.txt')) assert.ok(sw.includes(`'${d}/${f}'`), f); for (const [, f] of sw.matchAll(/'([\w/.-]+\.\w+)'/g)) assert.ok(existsSync(new URL(f, root)), f); });
test('nothing is loaded from anywhere else', () => { for (const f of ['index.html', 'css/style.css', 'js/app.js', 'js/sheet.js', 'js/picture.js', 'sw.js']) assert.ok(!/(src|href|url|import|fetch)\s*[=(]\s*["'`]?https?:/.test(read(f)), f); });
