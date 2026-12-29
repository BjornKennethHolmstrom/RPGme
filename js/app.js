import { BOXES, MADE, LIMIT, THEMES, KINDS, newSheet, newBox, blank, isEmpty, finish, move, columns, randomArms, clean, cleanSheet, newId } from './model.js';
import { sheet, esc } from './sheet.js';
import { arms, DIE } from './arms.js';
import { EXAMPLE, idea } from '../data/ideas.js';
import { toText, fromText } from './text.js';
import { picture } from './picture.js';
import { aboutView } from './about.js';
import { t, lang, setLang, titleOf } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s), main = $('#main'), KEY = 'rpgme.v1', REPO = 'https://github.com/BjornKennethHolmstrom/RPGme';
const framed = (() => { try { return self !== top; } catch { return true; } })();
const type = b => BOXES[b.k];

/* ---------- State ---------- */
const read = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(null); } };
let S = read(), cur = null, paper = 'stencil', rolled = null, timer, cols = 0, printing = false;
S.lang ??= navigator.language?.toLowerCase().startsWith('sv') ? 'sv' : 'en';
function save() { clearTimeout(timer); timer = null; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { toast(t.full); return false; } }
const soon = () => { if (cur) cur.at = Date.now(); clearTimeout(timer); timer = setTimeout(save, 300); };
addEventListener('pagehide', () => timer && save()); document.addEventListener('visibilitychange', () => document.hidden && timer && save());
addEventListener('storage', e => { if (e.key === KEY && !timer) { S = { ...read(), lang: S.lang }; render(); } }); // the same page, open in another tab
const named = s => s.name.trim() || t.noName, boxOf = id => cur.boxes.find(b => b.id === id);

/* ---------- Pages ---------- */
function render() {
  setLang(S.lang); document.documentElement.lang = lang; shut(); const h = location.hash.slice(1), about = h === 'about'; cur = S.sheets.find(s => h === `s/${s.id}`) ?? null;
  $('#skip').textContent = t.skip; $('#lang').textContent = t.other; $('#lang').lang = lang === 'sv' ? 'en' : 'sv'; document.title = cur ? `${named(cur)} · RPGme` : `RPGme: ${t.tale}`;
  $('#foot').innerHTML = `${h ? `<a href="#">${t.home}</a>` : ''}${about ? '' : `<a href="#about">${t.about}</a>`}<a href="${REPO}">${t.code}</a>`; document.body.dataset.at = about ? 'about' : cur ? 'sheet' : h === 'example' ? 'example' : 'home';
  if (about) main.innerHTML = aboutView(lang, REPO); else if (cur) showSheet(); else if (h === 'example') showExample(); else home();
}
const go = h => { if (location.hash === h || !h && !location.hash) render(); else location.hash = h; };
const example = () => ({ ...cleanSheet(EXAMPLE[lang]), theme: paper });
const card = s => `<a class="mini p-${s.theme}" href="#s/${s.id}"><span class="face">${s.pic ? `<img src="${s.pic}" alt="">` : arms(s.arms)}</span><b>${esc(named(s))}</b><small>${esc(s.klass)}</small></a>`;
function home() {
  const list = [...S.sheets].sort((a, b) => b.at - a.at), has = list.length > 0;
  main.innerHTML = `<div class="page home${has ? ' has' : ''}">${has ? `<section><h1>${t.mine}</h1><div class="minis">${list.map(card).join('')}</div></section>` : ''}
    <div class="intro"><section>${has ? `<h2 class="big">${t.again}</h2>` : `<h1>${t.ask}</h1><p class="lead">${t.lead}</p>`}<div class="starts">${KINDS.map(k => `<button data-new="${k}"><b>${t.start[k][0]}</b><span>${t.start[k][1]}</span></button>`).join('')}</div>
      <p class="or"><button class="link" id="open">${t.openFile}</button> (${t.openHelp})${has ? ` <a href="#example">${t.example}</a>` : ''}</p></section>
    ${has ? '' : `<a class="sample" href="#example"><div class="window" inert>${sheet(example(), false)}</div><span class="cap">${t.example}</span></a>`}</div></div>`;
  if (!has) layout($('.sample .sheet'), 2);
}
const papers = now => `<div class="papers" role="group" aria-label="${t.paper}">${THEMES.map(p => `<button data-paper="${p}" id="p-${p}" class="p-${p}" aria-pressed="${p === now}"><span>${t.theme[p]}</span></button>`).join('')}</div>`;
function showExample() { main.innerHTML = `<div class="page"><h1 class="hide">${t.example}</h1><div class="tools">${papers(paper)}<button class="btn" data-new="me">${t.start.me[0]}</button></div><div id="paper">${sheet(example(), false)}</div></div>`; layout($('.sheet')); }
function showSheet() {
  main.innerHTML = `<div class="page"><div class="tools">${papers(cur.theme)}<button class="quiet" id="addbox" aria-haspopup="menu" aria-expanded="false">${t.addBox}</button><button class="btn" id="keep" aria-haspopup="menu" aria-expanded="false">${t.keep}</button></div><div id="paper"></div><p class="note">${t.saved} ${t.savedMore}</p></div>`; draw();
}
/** Draws the sheet again and puts the cursor back where it was, or in `to`. */
function draw(to) {
  const a = document.activeElement, was = to ?? a?.dataset?.f, at = to ? 'end' : was && a.isContentEditable ? caret(a) : null; $('#paper').innerHTML = sheet(cur, true);
  if (!plain) document.querySelectorAll('.ed').forEach(e => { e.contentEditable = 'true'; }); layout($('#paper .sheet')); if (was) focus(was, at);
}
/** Columns are chosen when the sheet is drawn, never while somebody writes, so nothing jumps. */
function layout(el, n = innerWidth >= 1800 ? 3 : innerWidth >= 800 ? 2 : 1) {
  const c = $('.cols', el), all = [...c.querySelectorAll('.box')]; if (!el.closest('.sample')) cols = n; el.style.setProperty('--n', n); c.replaceChildren(Object.assign(document.createElement('div'), { className: 'col' })); c.firstChild.append(...all); c.style.setProperty('--n', n);
  if (n < 2) return; c.append(...Array.from({ length: n - 1 }, () => Object.assign(document.createElement('div'), { className: 'col' })));
  columns(all.map(b => b.offsetHeight + 20), n).forEach((is, k) => c.children[k].append(...is.map(i => all[i])));
}
addEventListener('resize', () => { const n = innerWidth >= 1800 ? 3 : innerWidth >= 800 ? 2 : 1; if (n !== cols && !printing && $('#paper .sheet')) layout($('#paper .sheet')); });

/* ---------- Writing ---------- */
const plain = (() => { const d = document.createElement('div'); try { d.contentEditable = 'plaintext-only'; return d.contentEditable === 'plaintext-only'; } catch { return false; } })();
const textOf = el => (el.innerText ?? '').replace(/\u00a0/g, ' ').replace(/\n$/, ''), long = el => el.classList.contains('long');
function caret(el) { const s = getSelection(); if (!s.rangeCount || !el.contains(s.anchorNode)) return 'end'; const r = document.createRange(); r.selectNodeContents(el); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length; }
function focus(f, at = 'end') {
  const el = document.querySelector(`[data-f="${CSS.escape(f)}"]`); if (!el) return; el.focus({ preventScroll: false }); const s = getSelection(), r = document.createRange(), n = el.firstChild;
  if (n) r.setStart(n, at === 'end' ? n.length ?? 0 : Math.min(at, n.length ?? 0)); else r.setStart(el, 0); r.collapse(true); s.removeAllRanges(); s.addRange(r);
}
/** Finds the part of the sheet that a field belongs to: [object, key]. */
function part(f) { const [a, n, k] = f.split('.'); if (n === undefined) return [cur, a]; const b = boxOf(a); return k === undefined ? [b, n] : [b.items[+n], k, b, +n]; }
document.addEventListener('input', e => {
  const el = e.target.closest?.('[data-f]'); if (!el || !cur) return; let v = textOf(el), max = long(el) ? LIMIT.text : LIMIT.line;
  if (!long(el) && v.includes('\n')) { v = v.replace(/\s*\n\s*/g, ' '); el.textContent = v; focus(el.dataset.f); } if (v.length > max) { v = v.slice(0, max); el.textContent = v; focus(el.dataset.f); }
  if (!v.trim() && el.childNodes.length && !v) el.textContent = '';
  const [o, k] = part(el.dataset.f); if (k === 'title') { delete o.title; if (v.trim() && v.trim() !== titleOf(o, cur.kind)) o.title = v.trim(); } else o[k] = v; soon();
});
document.addEventListener('paste', e => { const el = e.target.closest?.('[data-f]'); if (!el || plain) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
document.addEventListener('focusout', e => { const el = e.target.closest?.('h2 [data-f]'); if (el && cur && !textOf(el).trim()) el.textContent = titleOf(boxOf(el.dataset.f.split('.')[0]), cur.kind); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && open) { const a = open.from; shut(); return a.focus(); }
  if (open && ['ArrowDown', 'ArrowUp'].includes(e.key)) { const b = [...$('#menu').querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); return b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); }
  const el = e.target.closest?.('[data-f]'); if (!el || !cur || e.isComposing) return; const f = el.dataset.f, [o, k, b, n] = part(f);
  if (e.key === 'Enter' && !long(el)) {
    e.preventDefault(); const all = [...document.querySelectorAll('#paper [data-f]')], next = all[all.indexOf(el) + 1];
    if (b && (k === 't' || k === 's') && (n === b.items.length - 1 || k === 't')) { // a new line, taking with it what stands after the cursor
      if (isEmpty(o)) return next?.focus(); if (b.items.length >= LIMIT.items) return; const at = caret(el), v = textOf(el), it = blank(b.k); if (k === 't' && at !== 'end') { it.t = v.slice(at); o.t = v.slice(0, at); }
      b.items.splice(n + 1, 0, it); soon(); draw(`${b.id}.${n + 1}.${k === 's' ? 'n' : 't'}`); if (it.t) focus(`${b.id}.${n + 1}.t`, 0);
    } else next?.focus();
  } else if (e.key === 'Backspace' && b && isEmpty(o) && b.items.length > 1) { e.preventDefault(); b.items.splice(n, 1); soon(); const m = Math.max(0, n - 1); draw(`${b.id}.${m}.${type(b) === 'stats' ? 's' : 't'}`); }
});

/* ---------- The die ---------- */
function roll(what, button) {
  const spin = () => { const d = document.querySelector(`[data-roll="${what}"]`); d?.classList.add('spin'); d?.focus({ preventScroll: true }); }; button.blur();
  if (what in cur) { cur[what] = idea(lang, what, [cur[what]]); soon(); draw(); return spin(); }
  const b = boxOf(what);
  if (type(b) === 'stats') { const back = snap(), d = () => 1 + Math.floor(Math.random() * 6), left = b.items.filter(i => !i.v.trim()); for (const i of left.length ? left : b.items) i.v = String(d() + d() + d()); soon(); draw(); spin(); return toast(t.rolled, back); }
  const mine = rolled?.id === b.id;
  if (type(b) === 'text') { const x = idea(lang, b.k, [rolled?.x]); b.v = !b.v.trim() || mine && b.v === rolled.x ? x : `${b.v.trimEnd()}\n${x}`; rolled = { id: b.id, x: b.v === x ? x : null }; }
  else { // rolling again changes the last suggestion, unless something has been written in it
    const x = idea(lang, b.k, b.items.map(i => i.t)), at = b.items.findIndex(i => mine && i.t === rolled.x), free = b.items.findIndex(isEmpty); if (at >= 0) b.items[at].t = x; else if (free >= 0) b.items[free].t = x; else b.items.push({ ...blank(b.k), t: x }); rolled = { id: b.id, x };
  }
  soon(); draw(); spin();
}

/* ---------- Menus and messages ---------- */
let open = null, toastTimer;
function shut() { if (!open) return; open.from.setAttribute('aria-expanded', 'false'); open = null; $('#menu').hidden = true; $('#menu').innerHTML = ''; }
function menu(from, items, title = '') {
  if (open?.from === from) return shut(); shut(); const m = $('#menu'), list = items.filter(Boolean); m.innerHTML = `${title ? `<p>${title}</p>` : ''}${list.map((x, i) => `<button role="menuitem" data-i="${i}">${esc(x[0])}</button>`).join('')}`; m.hidden = false; open = { from, list }; from.setAttribute('aria-expanded', 'true');
  const r = from.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight; m.style.left = `${Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + scrollX}px`; m.style.top = `${(r.bottom + h + 8 > innerHeight && r.top > h + 8 ? r.top - h - 6 : r.bottom + 6) + scrollY}px`; m.querySelector('button')?.focus({ preventScroll: true });
}
let undo = null;
function toast(msg, back) { clearTimeout(toastTimer); undo = back ?? null; $('#toast').innerHTML = msg ? `<div>${esc(msg)}${back ? ` <button id="undo">${t.undo}</button>` : ''}</div>` : ''; if (msg) toastTimer = setTimeout(() => toast(), back ? 9000 : 5000); }
/** Remembers the table as it is, and gives a way back to it. */
function snap() { const was = JSON.stringify(S), at = location.hash; return () => { S = { ...clean(JSON.parse(was)), lang: S.lang }; save(); if (location.hash === at) render(); else location.hash = at; }; }

function boxMenu(b, from) {
  const i = cur.boxes.indexOf(b), name = titleOf(b, cur.kind), shift = d => () => { move(cur.boxes, i, i + d); soon(); draw(); $(`#more-${b.id}`)?.focus(); };
  menu(from, [i > 0 && [t.up, shift(-1)], i < cur.boxes.length - 1 && [t.down, shift(1)], [t.rename, () => focus(`${b.id}.title`)], [t.takeAway, () => { const back = snap(); cur.boxes.splice(i, 1); soon(); draw(); toast(t.taken(name), back); }]]);
}
function addMenu(from) {
  const has = new Set(cur.boxes.map(b => b.k)), order = [...new Set([...MADE.me, 'traits', 'goals', 'quotes', 'about', ...(cur.kind === 'friend' ? ['wish'] : []), 'ownList', 'ownText'])].filter(k => k.startsWith('own') || !has.has(k));
  if (cur.boxes.length >= LIMIT.sections) return; menu(from, order.map(k => [titleOf({ k }, cur.kind), () => { const b = newBox(k, t.statNames); cur.boxes.push(b); soon(); draw(type(b) === 'text' ? `${b.id}.v` : `${b.id}.0.${type(b) === 'stats' ? 's' : 't'}`); }]), t.chooseBox);
}
function faceMenu(from) { menu(from, [[t.newArms, () => { cur.arms = randomArms(cur.arms); cur.pic = ''; soon(); draw(); $('.sheet .face').focus(); }], [t.picture, () => $('#pic').click()], cur.pic && [t.noPicture, () => { cur.pic = ''; soon(); draw(); }]], t.arms); }
const fileName = ext => `rpgme-${named(cur).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'ark'}.${ext}`;
function give(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const words = () => ({ head: t.head, title: b => titleOf(b, cur.kind) });
function keepMenu(from) {
  const files = framed ? [] : [[t.print, () => print()], [t.image, async () => { try { give(await picture(sheet(cur, false), layout), fileName('png')); } catch { toast(t.noImage); } }],
    [t.json, () => { const { id, ...s } = cur; give(new Blob([JSON.stringify({ rpgme: 1, sheet: s }, null, 1)], { type: 'application/json' }), fileName('json')); }], [t.text, () => give(new Blob([toText(cur, words())], { type: 'text/plain' }), fileName('txt'))]];
  menu(from, [...files, [t.copy, () => { if (S.sheets.length >= LIMIT.sheets) return toast(t.many); const c = { ...structuredClone(cur), id: newId(), name: t.copyName(named(cur)), at: Date.now() }; S.sheets.push(c); save(); go(`#s/${c.id}`); }],
    [t.throwAway, () => { const back = snap(), n = named(cur); S.sheets = S.sheets.filter(s => s !== cur); save(); location.hash = ''; setTimeout(() => toast(t.thrown(n), back)); }]], framed ? t.preview : '');
}

/* ---------- Files ---------- */
async function openSheet(file) {
  let s = null; try { const x = await file.text(); s = fromText(x); if (!s) { const o = JSON.parse(x); s = cleanSheet(o?.sheet ?? o); } } catch { /* said below */ }
  if (!s) return toast(t.badFile); if (S.sheets.length >= LIMIT.sheets) return toast(t.many); s.id = newId(); s.at = Date.now(); S.sheets.push(s); if (!save()) { S.sheets.pop(); return; } go(`#s/${s.id}`); setTimeout(() => toast(t.opened(named(s))));
}
async function usePicture(file) {
  try { const i = await createImageBitmap(file), n = Math.min(480, Math.max(i.width, i.height)), side = Math.min(i.width, i.height), c = document.createElement('canvas'); c.width = c.height = Math.min(n, side); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, (i.width - side) / 2, (i.height - side) / 2, side, side, 0, 0, c.width, c.height);
    const was = cur.pic; cur.pic = c.toDataURL('image/jpeg', .85); if (!save()) { cur.pic = was; save(); } draw(); } catch { toast(t.badPicture); }
}
document.addEventListener('change', e => { const f = e.target.files?.[0]; if (!f) return; if (e.target.id === 'file') openSheet(f); if (e.target.id === 'pic' && cur) usePicture(f); e.target.value = ''; });

/* ---------- Clicks ---------- */
document.addEventListener('mousedown', e => { if (e.target.closest('.roll,.add,.tick,.del')) e.preventDefault(); });
document.addEventListener('click', e => {
  const m = e.target.closest('#menu [data-i]'); if (m) { const act = open.list[+m.dataset.i][1], from = open.from; shut(); from.focus({ preventScroll: true }); return act(); }
  const b = e.target.closest('button'), was = open?.from; if (open && b !== was) shut(); if (!b) return; const d = b.dataset;
  if (d.new) { if (S.sheets.length >= LIMIT.sheets) return toast(t.many); const s = newSheet(d.new, t.statNames); if (location.hash === '#example') s.theme = paper; S.sheets.push(s); save(); go(`#s/${s.id}`); }
  else if (d.paper) { if (cur) { cur.theme = d.paper; soon(); draw(); document.querySelectorAll('[data-paper]').forEach(x => x.setAttribute('aria-pressed', x === b)); } else { paper = d.paper; showExample(); $(`#p-${paper}`).focus(); } }
  else if (d.roll) roll(d.roll, b); else if (d.more) boxMenu(boxOf(d.more), b); else if (b.id === 'addbox') addMenu(b); else if (b.id === 'keep') keepMenu(b); else if ('face' in d) faceMenu(b);
  else if (d.add) { const x = boxOf(d.add), f = x.items.findIndex(isEmpty); if (f < 0 && x.items.length < LIMIT.items) x.items.push(blank(x.k)); soon(); draw(`${x.id}.${f < 0 ? x.items.length - 1 : f}.${type(x) === 'stats' ? 'n' : 't'}`); }
  else if (d.del) { const [id, n] = d.del.split('.'), x = boxOf(id), back = isEmpty(x.items[+n]) ? null : snap(), gone = Object.values(x.items[+n]).find(v => v.trim()); x.items.splice(+n, 1); if (!x.items.length) x.items.push(blank(x.k)); soon(); draw(); if (back) toast(t.taken(gone), back); }
  else if (d.done) { const [id, n] = d.done.split('.'), x = boxOf(id); if (isEmpty(x.items[+n])) return focus(`${id}.${n}.t`); const back = snap(), into = finish(cur, x, +n, new Date().toLocaleDateString(lang === 'sv' ? 'sv-SE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })); soon(); draw(); const row = $(`[data-box="${into.id}"] li`); row?.classList.add('fresh'); row?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); toast(t.doneToast(titleOf(into, cur.kind)), back); }
  else if (b.id === 'undo') { const u = undo; toast(); u?.(); } else if (b.id === 'open') $('#file').click();
  else if (b.id === 'lang') { S.lang = lang === 'sv' ? 'en' : 'sv'; save(); render(); }
});
addEventListener('hashchange', () => { toast(); render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
// On paper, only what is written is printed, without buttons and questions.
addEventListener('beforeprint', () => { if (!cur) return; printing = true; $('#paper').innerHTML = sheet(cur, false); const p = $('#paper .sheet'); p.style.width = '718px'; layout(p, 2); });
addEventListener('afterprint', () => { if (!cur) return; printing = false; draw(); });

$('#die').innerHTML = DIE; render();
if ('serviceWorker' in navigator && isSecureContext && !framed) navigator.serviceWorker.register('sw.js').catch(() => {});
