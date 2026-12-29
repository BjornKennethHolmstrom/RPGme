// What a character sheet is made of. No page and no storage here, so it can be tested.
export const THEMES = ['stencil', 'chronicle', 'field', 'crew'], KINDS = ['me', 'short', 'friend'];
export const HEAD = ['klass', 'level', 'origin', 'align', 'motto'];
/** Every kind of box there is, and how it is filled in. */
export const BOXES = {
  abilities: 'list', stats: 'stats', story: 'text', skills: 'list', gear: 'list', allies: 'list', quests: 'quests', deeds: 'deeds', traits: 'list', flaws: 'list', quirks: 'list', perks: 'list', goals: 'list', quotes: 'list',
  about: 'text', wish: 'text', ownList: 'list', ownText: 'text',
};
export const MADE = {
  me: ['abilities', 'stats', 'story', 'skills', 'gear', 'allies', 'quests', 'deeds', 'flaws', 'quirks', 'perks'],
  short: ['abilities', 'gear', 'allies', 'quests', 'perks'],
  friend: ['abilities', 'traits', 'deeds', 'gear', 'quests', 'perks', 'wish'],
};
export const LIMIT = { sheets: 60, sections: 40, items: 150, text: 4000, line: 400, pic: 400000 };
const type = k => BOXES[k], BLANK = { list: () => ({ t: '' }), quests: () => ({ t: '' }), deeds: () => ({ t: '', w: '' }), stats: () => ({ n: '', v: '', s: '' }) };
export const newId = () => Math.random().toString(36).slice(2, 10);
export const blank = k => BLANK[type(k)]?.();
export const newBox = (k, stats = []) => ({ id: newId(), k, ...(type(k) === 'text' ? { v: '' } : { items: type(k) === 'stats' && stats.length ? stats.map(n => ({ n, v: '', s: '' })) : [blank(k)] }) });
export const newSheet = (kind, stats) => ({ id: newId(), kind, theme: 'stencil', name: '', klass: '', level: '', origin: '', align: '', motto: '', arms: randomArms(), pic: '', boxes: MADE[kind].map(k => newBox(k, stats)), at: Date.now() });
export const isEmpty = i => !Object.values(i).some(x => typeof x === 'string' && x.trim());
/** A stat's name alone doesn't count: somebody has to have written something about it. */
export const written = b => type(b.k) === 'text' ? (b.v.trim() ? [b.v] : []) : b.items.filter(i => type(b.k) === 'stats' ? i.v.trim() || i.s.trim() : i.t.trim());

/** A quest that is done moves to the adventures, with its day. It never gives points. */
export function finish(sheet, box, i, when) {
  const [q] = box.items.splice(i, 1); if (!box.items.length) box.items.push(blank(box.k));
  let d = sheet.boxes.find(b => b.k === 'deeds'); if (!d) { d = newBox('deeds'); sheet.boxes.splice(sheet.boxes.indexOf(box) + 1, 0, d); }
  d.items = [{ t: q.t, w: when }, ...d.items.filter(x => !isEmpty(x))]; return d;
}
export const move = (list, from, to) => { if (to < 0 || to >= list.length) return false; list.splice(to, 0, ...list.splice(from, 1)); return true; };

/** Splits the boxes into columns without changing their order, so that the tallest column is as short as it can be. */
export function columns(heights, n) {
  const fits = max => { const cuts = [[]]; let h = 0; heights.forEach((x, i) => { if (h && h + x > max) { cuts.push([]); h = 0; } cuts.at(-1).push(i); h += x; }); return cuts; };
  let lo = Math.max(0, ...heights), hi = heights.reduce((a, b) => a + b, 0); while (hi - lo > 1) { const mid = (lo + hi) / 2; if (fits(mid).length <= n) hi = mid; else lo = mid; }
  const r = fits(hi); while (r.length < n) r.push([]); return r;
}

/* ---------- A coat of arms: shape, field and charge ---------- */
export const ARMS = { shape: 4, field: 6, charge: 16 };
export function randomArms(not) { const r = n => Math.floor(Math.random() * n); let a; do a = { shape: r(ARMS.shape), field: r(ARMS.field), charge: r(ARMS.charge) }; while (not && a.charge === not.charge); return a; }

/* ---------- Reading back what was saved, or what somebody opens from a file ---------- */
const str = (x, max) => typeof x === 'string' ? x.replace(/\r\n?/g, '\n').slice(0, max) : typeof x === 'number' ? String(x) : '';
const line = x => str(x, LIMIT.line).replace(/\s*\n\s*/g, ' ');
const PIC = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export function cleanSheet(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.boxes)) return null;
  const s = { id: /^[a-z0-9]{4,12}$/.test(o.id) ? o.id : newId(), kind: KINDS.includes(o.kind) ? o.kind : 'me', theme: THEMES.includes(o.theme) ? o.theme : 'stencil', name: line(o.name) };
  for (const h of HEAD) s[h] = line(o[h]);
  s.arms = Object.entries(ARMS).every(([k, n]) => Number.isInteger(o.arms?.[k]) && o.arms[k] >= 0 && o.arms[k] < n) ? { shape: o.arms.shape, field: o.arms.field, charge: o.arms.charge } : randomArms();
  s.pic = typeof o.pic === 'string' && o.pic.length <= LIMIT.pic && PIC.test(o.pic) ? o.pic : ''; s.at = Number.isFinite(o.at) ? o.at : Date.now(); const seen = new Set();
  s.boxes = o.boxes.slice(0, LIMIT.sections).filter(b => b && Object.hasOwn(BOXES, b.k)).map(b => {
    const id = /^[a-z0-9]{4,12}$/.test(b.id) && !seen.has(b.id) ? b.id : newId(), r = { id, k: b.k }; seen.add(id); if (line(b.title).trim()) r.title = line(b.title);
    if (type(b.k) === 'text') r.v = str(b.v, LIMIT.text); else { const keys = Object.keys(blank(b.k)); r.items = (Array.isArray(b.items) ? b.items : []).slice(0, LIMIT.items).filter(i => i && typeof i === 'object').map(i => Object.fromEntries(keys.map(k => [k, line(i[k])]))); if (!r.items.length) r.items = [blank(b.k)]; }
    return r;
  });
  return s;
}
export function clean(o) {
  const seen = new Set(), sheets = (Array.isArray(o?.sheets) ? o.sheets : []).slice(0, LIMIT.sheets).map(cleanSheet).filter(Boolean);
  for (const s of sheets) { if (seen.has(s.id)) s.id = newId(); seen.add(s.id); } return { lang: o?.lang === 'en' ? 'en' : o?.lang === 'sv' ? 'sv' : null, sheets };
}
