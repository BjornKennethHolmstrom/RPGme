import test from 'node:test';
import assert from 'node:assert/strict';
import { BOXES, MADE, ARMS, KINDS, LIMIT, newSheet, newBox, clean, cleanSheet, columns, finish, move, written, randomArms } from '../js/model.js';
import { toText, fromText } from '../js/text.js';
import { TEXTS, setLang, titleOf } from '../js/i18n.js';
import { EXAMPLE } from '../data/ideas.js';

const words = { sv: 0, en: 0 }; for (const l of ['sv', 'en']) words[l] = kind => { setLang(l); return { head: TEXTS[l].head, title: b => titleOf(b, kind) }; };
const said = s => s.boxes.filter(b => written(b).length).map(b => [b.k, b.items ? b.items.filter(i => written({ k: b.k, items: [i] }).length) : b.v.trim()]);

test('a new sheet has its boxes, and survives being saved', () => { for (const k of KINDS) { const s = newSheet(k, ['Tur']); assert.deepEqual(s.boxes.map(b => b.k), MADE[k]); assert.deepEqual(cleanSheet(JSON.parse(JSON.stringify(s))), s); } });
test('a finished quest becomes an adventure with a day, even without an adventure box', () => {
  const s = newSheet('short'), q = s.boxes.find(b => b.k === 'quests'); q.items = [{ t: 'Titta på moln' }]; const d = finish(s, q, 0, '29 december 2026');
  assert.deepEqual(d.items, [{ t: 'Titta på moln', w: '29 december 2026' }]); assert.equal(q.items.length, 1); assert.equal(q.items[0].t, ''); assert.equal(s.boxes.indexOf(d), s.boxes.indexOf(q) + 1);
  q.items = [{ t: 'En till' }]; assert.equal(finish(s, q, 0, 'x'), d); assert.deepEqual(d.items.map(i => i.t), ['En till', 'Titta på moln']);
});
test('a stat counts as written only when it has a number or a story', () => { const b = newBox('stats', ['Styrka', 'Tur']); assert.equal(written(b).length, 0); b.items[1].s = 'Hittade en vante'; assert.equal(written(b).length, 1); });
test('columns keep the order and are fairly even', () => { for (const [h, n] of [[[1, 9, 2, 3], 2], [[5], 3], [[], 2], [Array(20).fill(7), 3], [[100, 1, 1, 1], 2]]) { const c = columns(h, n); assert.equal(c.length, n); assert.deepEqual(c.flat(), h.map((_, i) => i)); } const c = columns(Array(20).fill(7), 2); assert.deepEqual(c.map(x => x.length), [10, 10]); });
test('boxes can be moved, but not off the sheet', () => { const l = [1, 2, 3]; assert.ok(move(l, 0, 1)); assert.deepEqual(l, [2, 1, 3]); assert.equal(move(l, 0, -1), false); assert.equal(move(l, 2, 3), false); });
test('damaged and unfriendly files are cleaned or turned down', () => {
  for (const x of [null, 1, 'x', [], {}, { boxes: 1 }]) assert.equal(cleanSheet(x), null);
  const s = cleanSheet({ id: '"><script>', kind: 'constructor', theme: '__proto__', name: 'A\nB', level: 44, pic: 'https://spy.example/x.png', arms: { shape: 99 }, boxes: [{ k: 'toString' }, { k: 'gear', items: [{ t: 5, evil: 1 }, null, { t: 'ok' }] }, { k: 'story', v: { a: 1 } }, { id: 'aaaa', k: 'gear' }, { id: 'aaaa', k: 'gear' }] });
  assert.match(s.id, /^[a-z0-9]+$/); assert.equal(s.kind, 'me'); assert.equal(s.theme, 'stencil'); assert.equal(s.name, 'A B'); assert.equal(s.level, '44'); assert.equal(s.pic, ''); assert.ok(s.arms.shape < ARMS.shape); assert.deepEqual(s.boxes[0].items, [{ t: '5' }, { t: 'ok' }]); assert.equal(s.boxes[1].v, ''); assert.equal(new Set(s.boxes.map(b => b.id)).size, s.boxes.length);
  assert.equal(cleanSheet({ boxes: [], pic: 'data:image/svg+xml;base64,PHN2Zz4=' }).pic, ''); assert.equal(cleanSheet({ boxes: Array(500).fill({ k: 'gear' }) }).boxes.length, LIMIT.sections); assert.deepEqual(clean('nonsense'), { lang: null, sheets: [] });
});
test('a sheet written as text can be read again', () => {
  for (const l of ['sv', 'en']) for (const kind of KINDS) {
    const s = cleanSheet({ ...EXAMPLE[l], kind }), r = fromText(toText(s, words[l](kind))); for (const h of ['name', 'klass', 'level', 'origin', 'align', 'motto']) assert.equal(r[h], s[h], h);
    assert.deepEqual(said(r), said(s)); assert.ok(toText(s, words[l](kind)).trimEnd().split('\n').every(x => x.length === 52));
  }
});
test('every kind of box can be written as text and read again', () => {
  for (const l of ['sv', 'en']) { const s = cleanSheet({ name: 'Åsa Öberg', boxes: Object.keys(BOXES).map(k => ({ k, v: 'En lång text som behöver fler än en rad för att få plats på arket, minst sagt.', items: [{ t: 'Långt: något som behöver fler än en rad för att få plats, eller nästan tre', n: 'Tur', v: '12', s: 'Hittade samma vante två vintrar i rad, helt otroligt' }, { t: 'kort', n: 'Mod', v: '', s: 'ja' }] })) }), r = fromText(toText(s, words[l]('me'))); assert.deepEqual(said(r), said(s)); }
});
test('the shape of the very first text sheet can be read', () => {
  const L = x => `| ${x.padEnd(49)}|`, R = `|${'-'.repeat(50)}|`, s = fromText([R, L('Human, 30 years old, Swedish'), R, L('Character Class:'), L('"Moon-Baker"'), L('A mixer of dough and'), L('stars.'), R, L('Alignment:'), L('Chaotic kind'), R, L('STAT              Concretized by'), L('Strength      13  Carried a sofa up'), L('                  three floors'), L('Luck          11'), R, L('Skills:'), L('Languages: Swedish, English,'), L('Basque'), L('Baking: Advanced'), R, L('Equipment:                     Other resources:'), L('Oven                           Internet'), L('Red bike'), R, L('Current Quests:'), L('Start a club:'), L('- Website'), L('- Songs'), L('Improve the oven into a useful'), L('heater'), R, L('Flaws:'), L('- Loses mittens and'), L('  hats'), R, L('Personal Motto:'), L('"Rise slowly."'), R].join('\n'));
  assert.equal(s.klass, 'Moon-Baker'); assert.equal(s.level, '30'); assert.equal(s.origin, 'Human, Swedish'); assert.equal(s.align, 'Chaotic kind'); assert.equal(s.motto, 'Rise slowly.');
  assert.deepEqual(Object.fromEntries(s.boxes.map(b => [b.title ?? b.k, b.v ?? b.items.map(i => i.t ?? `${i.n}/${i.v}/${i.s}`)])), { about: 'A mixer of dough and stars.', stats: ['Strength/13/Carried a sofa up three floors', 'Luck/11/'], skills: ['Languages: Swedish, English, Basque', 'Baking: Advanced'], gear: ['Oven', 'Red bike'], 'Other resources': ['Internet'], quests: ['Start a club: Website, Songs', 'Improve the oven into a useful heater'], flaws: ['Loses mittens and hats'] });
});
test('other text is not mistaken for a sheet', () => { for (const x of ['', 'hello', '{"a":1}', null, `|${'-'.repeat(50)}|`]) assert.equal(fromText(x), null); });
test('a new coat of arms is always another one', () => { let a = randomArms(); for (let i = 0; i < 200; i++) { const b = randomArms(a); assert.notEqual(a.charge, b.charge); a = b; } });
