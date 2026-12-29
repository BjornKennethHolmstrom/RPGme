// The paper itself. The same markup is written in, printed, turned into a picture and shown as an example.
import { BOXES, HEAD, isEmpty, written } from './model.js';
import { t, titleOf, questionOf } from './i18n.js';
import { arms, DIE } from './arms.js';
export const esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** One place to write. `f` says which part of the sheet it belongs to. */
const field = (edit, f, v, label, ph, cls = '', tag = '') => {
  const inner = edit ? `<span class="ed ${cls}" contenteditable="plaintext-only" role="textbox"${cls.includes('long') ? ' aria-multiline="true"' : ''} spellcheck="true" aria-label="${esc(label)}" data-f="${f}" data-ph="${esc(ph)}">${esc(v)}</span>` : `<span class="${cls}">${esc(v)}</span>`;
  return tag ? `<${tag}>${inner}</${tag}>` : inner;
};
const dice = (what, label) => `<button class="roll" data-roll="${what}" aria-label="${esc(label)}" title="${esc(label)}">${DIE}</button>`;

function row(b, i, n, edit, title, ph) {
  const f = k => `${b.id}.${n}.${k}`, x = `${title} ${n + 1}`, del = edit ? `<button class="del" data-del="${b.id}.${n}" aria-label="${esc(b.k === 'quests' ? t.dropQuest : t.drop)}" title="${esc(b.k === 'quests' ? t.dropQuest : t.drop)}">×</button>` : '';
  if (BOXES[b.k] === 'stats') return `<li class="stat">${field(edit, f('n'), i.n, `${t.statN} ${n + 1}`, t.statN, 'sn')}${field(edit, f('v'), i.v, `${t.statV}, ${i.n}`, '', 'sv')}${field(edit, f('s'), i.s, `${t.statS}, ${i.n}`, t.statS, 'ss')}${del}</li>`;
  if (BOXES[b.k] === 'deeds') return `<li class="deed">${field(edit, f('t'), i.t, x, n ? '' : ph, 'it')}${edit || i.w ? field(edit, f('w'), i.w, `${t.when} ${x}`, t.when, 'wh') : ''}${del}</li>`;
  const tick = b.k === 'quests' ? edit ? `<button class="tick" data-done="${b.id}.${n}" aria-label="${esc(t.done)}: ${esc(i.t)}" title="${esc(t.done)}"></button>` : '<span class="tick"></span>' : '';
  return `<li class="${tick ? 'quest' : 'line'}">${tick}${field(edit, f('t'), i.t, x, n ? '' : ph, 'it')}${del}</li>`;
}
export function box(b, s, edit) {
  const title = titleOf(b, s.kind), ph = questionOf(b.k, s.kind), kind = BOXES[b.k], tools = !edit ? '' : `${kind === 'stats' ? dice(b.id, t.rollStats) : ['wish', 'about', 'ownList', 'ownText'].includes(b.k) ? '' : dice(b.id, t.roll)}<button class="more" data-more="${b.id}" id="more-${b.id}" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(t.more(title))}">⋯</button>`;
  const body = kind === 'text' ? field(edit, `${b.id}.v`, b.v, title, ph, 'long') : `<ul>${b.items.map((i, n) => edit || !isEmpty(i) && (kind !== 'stats' || i.v || i.s) ? row(b, i, n, edit, title, ph) : '').join('')}</ul>${edit ? `<button class="add" data-add="${b.id}">+ ${kind === 'stats' ? t.addStat : t.add}</button>` : ''}`;
  return `<section class="box b-${b.k} t-${kind}" data-box="${b.id}"><header>${field(edit, `${b.id}.title`, title, t.titleOf, t.box[b.k], '', 'h2')}${tools}</header>${body}</section>`;
}
export function sheet(s, edit) {
  const ph = h => (s.kind === 'friend' && t.phFriend[h]) || t.ph[h], one = h => edit || s[h].trim() ? `<div class="hf h-${h}"><span class="lab">${t.head[h]}</span>${field(edit, h, s[h], t.head[h], ph(h))}${!edit ? '' : h === 'level' ? `<small class="tip">${t.levelTip}</small>` : dice(h, `${t.head[h]}: ${t.roll}`)}</div>` : '', face = s.pic ? `<img src="${s.pic}" alt="">` : arms(s.arms);
  return `<article class="sheet p-${s.theme}${edit ? ' live' : ''}"><header class="who">${edit ? `<button class="face" data-face aria-haspopup="menu" aria-expanded="false" aria-label="${t.arms}">${face}</button>` : `<div class="face">${face}</div>`}
    <div class="nm">${edit || s.name.trim() ? field(edit, 'name', s.name, t.head.name, ph('name'), 'name', 'h1') : ''}${one('klass')}</div>${one('level')}<div class="rest">${['origin', 'align', 'motto'].map(one).join('')}</div></header>
    <div class="cols">${s.boxes.filter(b => edit || written(b).length).map(b => box(b, s, edit)).join('')}</div></article>`;
}
export { HEAD };
