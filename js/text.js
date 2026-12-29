// The sheet as plain text, in the shape of the very first RPGme sheet, which was a text file. Written and read here.
import { BOXES, HEAD, cleanSheet, newBox, newId, randomArms, written } from './model.js';
const W = 50, RULE = `|${'-'.repeat(W)}|`;
const wrap = (text, first, rest) => { const out = []; let l = first; for (const word of text.split(/\s+/).filter(Boolean)) { if (l.length + word.length + (l === first || l === rest ? 0 : 1) > W - 2 && l !== first && l !== rest) { out.push(l); l = rest; } l += (l === first || l === rest ? '' : ' ') + word; } out.push(l); return out; };
const row = s => `| ${s.padEnd(W - 1)}|`;

/** `words` holds the names in the language of the moment: words.head.klass, and words.title(box). */
export function toText(s, words) {
  const blocks = [[['name', s.name], ...HEAD.map(h => [h, s[h]])].filter(([, v]) => v.trim()).flatMap(([k, v]) => wrap(v, `${words.head[k]}: `, '  '))];
  for (const b of s.boxes) {
    const w = written(b); if (!w.length) continue; const body = [`${words.title(b)}:`];
    if (BOXES[b.k] === 'text') for (const p of b.v.trim().split(/\n+/)) body.push(...wrap(p, '', ''));
    else for (const i of w) body.push(...wrap(BOXES[b.k] === 'stats' ? `${i.n}${i.v ? ` ${i.v}` : ''}${i.s ? `: ${i.s}` : ''}` : i.w ? `${i.t} (${i.w})` : i.t, '- ', '  '));
    blocks.push(body);
  }
  return [RULE, ...blocks.filter(b => b.length).flatMap(b => [...b.map(row), RULE])].join('\n') + '\n';
}

/* ---------- Reading ---------- */
const NAMES = {
  abilities: ['special abilities', 'särskilda förmågor', 'superpowers', 'superkrafter'], stats: ['stat', 'stats', 'ability scores', 'grundegenskaper'], story: ['backstory', 'bakgrund'], skills: ['skills', 'färdigheter'], gear: ['equipment', 'inventory', 'packning', 'other resources', 'always brings', 'har alltid med sig'],
  allies: ['companions/allies', 'companions', 'allies', 'följeslagare'], quests: ['current quests', 'quests', 'uppdrag', 'quests we should go on', 'uppdrag vi borde ge oss ut på'], deeds: ['epic feats', 'achievements', 'adventures', 'äventyr', 'adventures we have had', 'äventyr vi har haft'], traits: ['traits', 'personlighet', 'who you are', 'sådan är du'],
  flaws: ['flaws', 'svagheter'], quirks: ['hobbies/quirks', 'quirks', 'egenheter'], perks: ['future perks', 'framtida förmågor'], goals: ['life goal', 'life goals', 'intermediate goals', 'livsmål'], quotes: ['quotes', 'citat'], wish: ['a wish for you', 'en önskan till dig'], about: ['about the class', 'om klassen'],
};
const FIELDS = { name: ['name', 'namn'], klass: ['class', 'klass'], level: ['level', 'nivå'], origin: ['origin', 'ursprung'], align: ['alignment', 'livssyn'], motto: ['motto', 'valspråk'] };
const find = (table, x) => Object.keys(table).find(k => table[k].includes(x.toLowerCase().trim()));
const unquote = s => s.trim().replace(/^["“”»](.*)["“”»]$/s, '$1');

/** Lines that belong together become one item. An item starts at a dash, or where a line starts like a new sentence. */
function items(lines) {
  const dashed = lines.filter(l => /^- /.test(l)).length, plain = lines.some((l, i) => !/^- /.test(l) && !/^\s/.test(l) && (i === 0 || !dashed)), out = [], named = !dashed && lines.filter(l => /^[^\s:][^:]{1,48}: /.test(l)).length > 1;
  for (const raw of lines) {
    const l = raw.trim(), last = out.at(-1), on = last !== undefined;
    if (/^- /.test(raw)) { if (plain && on) out[out.length - 1] += `${last.endsWith(':') ? ' ' : ', '}${l.slice(2)}`; else out.push(l.slice(2)); }
    else if (on && (dashed && !plain || /^\s/.test(raw) || /[,\-–]$/.test(last) || /^[a-zåäö(]/.test(l) || named && !/^[^:]{2,48}: /.test(l))) out[out.length - 1] += ` ${l}`; else out.push(l);
  }
  return out.map(unquote).filter(Boolean);
}
function stats(lines) {
  const out = [];
  for (const l of lines) {
    const old = /^([^\d:]{2,24}?)\s{1,}(\d{1,3})(?:\s{2,}(.*))?$/.exec(l), own = /^- (.+?)(?: (\d{1,3}))?(?:: (.*))?$/.exec(l);
    if (own) out.push({ n: own[1], v: own[2] ?? '', s: own[3] ?? '' }); else if (old) out.push({ n: old[1].trim(), v: old[2], s: old[3]?.trim() ?? '' }); else if (out.length) out.at(-1).s = `${out.at(-1).s} ${l.trim()}`.trim();
  }
  return out;
}
/** Gives a sheet, or null when the text isn't one. */
export function fromText(text) {
  if (typeof text !== 'string' || text.length > 200000 || !/^\|-{8,}\|/m.test(text)) return null;
  const blocks = [[]]; for (const l of text.replace(/\r\n?/g, '\n').split('\n')) { if (/^\|-{8,}\|\s*$/.test(l)) blocks.push([]); else { const m = /^\| ?(.*?)\s*\|?\s*$/.exec(l); if (m && m[1].trim()) blocks.at(-1).push(m[1]); } }
  const s = { id: newId(), kind: 'me', theme: 'stencil', arms: randomArms(), boxes: [], at: Date.now(), name: '' }; let first = true;
  const add = (k, title, v) => { const b = newBox(k); if (title) b.title = title; if (BOXES[k] === 'text') b.v = v; else b.items = v; if (written(b).length) s.boxes.push(b); };
  const fill = (k, title, lines) => { const kind = BOXES[k]; if (kind === 'text') add(k, title, items(lines.map(l => l)).join('\n')); else if (kind === 'stats') add(k, title, stats(lines)); else add(k, title, items(lines).map(t => { const w = kind === 'deeds' && /^(.*\S) \(([^()]{1,40})\)$/.exec(t); return w ? { t: w[1], w: w[2] } : { t }; })); };
  for (const b of blocks.filter(b => b.length)) {
    if (first) { // who it is: "Name: ..." lines, or one free line as in the first sheet
      first = false; let on = null, any = false; const free = [];
      for (const l of b) { const m = /^([^:]{2,24}): ?(.*)$/.exec(l), f = m && find(FIELDS, m[1]); if (f) { s[f] = m[2]; on = f; any = true; } else if (on) s[on] += ` ${l.trim()}`; else free.push(l); }
      if (any) continue;
      if (!/:$/.test(free[0])) { const t = free.join(' '), age = /,?\s*(\d{1,3}) (?:years old|år)/.exec(t); s.level = age?.[1] ?? ''; s.origin = t.replace(age?.[0] ?? '\0', ''); continue; }
    }
    if (/^STAT\s/.test(b[0])) { fill('stats', '', b.slice(1)); continue; }
    const two = /^(\S[^:]*):\s{2,}(\S[^:]*):$/.exec(b[0]);
    if (two) { const at = b[0].indexOf(two[2]); [[two[1], b.slice(1).map(l => l.slice(0, at))], [two[2], b.slice(1).map(l => l.slice(at))]].forEach(([n, ls]) => { const k = find(NAMES, n); fill(k ?? 'ownList', n === two[1] && k ? '' : n, ls.map(x => x.trimEnd()).filter(x => x.trim())); }); continue; }
    const head = b[0].trim().replace(/:$/, ''), rest = b.slice(1), low = head.toLowerCase();
    if (low === 'character class') { const q = rest.findIndex(l => /["”]\s*$/.test(l)), joined = q < 0 ? rest[0] ?? '' : rest.slice(0, q + 1).map(l => l.trim()).join(' '); s.klass = unquote(joined); fill('about', '', rest.slice(q < 0 ? 1 : q + 1)); }
    else if (low === 'alignment') s.align = rest.map(l => l.trim()).join(' '); else if (low === 'personal motto') s.motto = unquote(rest.map(l => l.trim()).join(' '));
    else { const k = find(NAMES, head), again = k && s.boxes.some(x => x.k === k), known = k && !again && NAMES[k].indexOf(low) < 1; fill(k ?? (rest.some(l => /^- /.test(l)) || rest.length < 2 ? 'ownList' : 'ownText'), known ? '' : head, rest); }
  }
  return s.boxes.length || s.klass || s.name ? cleanSheet(s) : null;
}
