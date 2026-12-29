// Coats of arms: four shapes, six ways to divide the field, sixteen things to put on it.
const SHAPES = ['M8 6h84v46c0 30-22 46-42 54C30 98 8 82 8 52z', 'M50 5c14 8 28 10 42 8 3 46-12 78-42 93C20 91 5 59 8 13c14 2 28 0 42-8z', 'M50 6a48 50 0 1 1 0 100 48 50 0 1 1 0-100z', 'M8 12c14 6 28 2 42-6 14 8 28 12 42 6-6 14-6 26 0 38-2 32-22 48-42 56C30 98 10 82 8 50c6-12 6-24 0-38z'];
const FIELDS = ['', '<path d="M50 0h60v112H50z"/>', '<path d="M0 0h110L0 112z"/>', '<path d="M0 0h100v32H0z"/>', '<path d="M0 78h100v40H0z"/>', '<path d="M50 0h60v56H50zM0 56h50v60H0z"/>'];
// Each is drawn around 0,0, about 44 across.
const CHARGES = [
  '<path d="M0-24l6 17 18 .5L9.500 4l5.500 17.500L0 11-15 21.500-9.500 4-24-6.500l18-.5z"/>', // star
  '<path d="M0 24V4M0 12l-9-8M0 8l9-8" class="ln"/><circle cy="-10" r="14"/><circle cx="-11" cy="-1" r="9"/><circle cx="11" cy="-1" r="9"/>', // tree
  '<path d="M0-22c14 12 17 22 12 32-6 11-18 11-24 0C-15 4-10-2-8-8c4 3 5 6 5 10C2-4 3-12 0-22z"/>', // flame
  '<path d="M-23-14c9-4 17-3 23 2 6-5 14-6 23-2v30c-9-4-17-3-23 2-6-5-14-6-23-2z"/><path d="M0-12v30" class="cut"/>', // book
  '<path d="M6-22a22 22 0 1 0 14 34A19 19 0 0 1 6-22z"/>', // moon
  '<path d="M-24-4c6-8 12-8 16 0s10 8 16 0 10-8 16 0M-24 10c6-8 12-8 16 0s10 8 16 0 10-8 16 0" class="ln"/>', // waves
  '<circle cx="0" cy="-12" r="8" class="ln"/><path d="M0-4v28M0 14h9M0 22h7" class="ln"/>', // key
  '<path d="M-24-6c0-14 48-14 48 0 0 6-3 7-5 8l-2 16h-34l-2-16c-2-1-5-2-5-8z"/><path d="M-9-7l5 9M1-9l5 9M11-7l4 8" class="cut"/>', // loaf
  '<path d="M0-24a4 4 0 0 1 4 4l-1 24a11 11 0 1 1-6 0l-1-24a4 4 0 0 1 4-4z"/><circle cy="14" r="4" class="hole"/>', // bass guitar, more or less
  '<path d="M-24 18L-6-14 2 0l6-8 16 26z"/><path d="M-11-5l5 5 5-7" class="cut"/>', // mountain
  '<path d="M0-4C-8-24-26-20-23-4c1 7 9 8 14 6-8 4-10 18-1 18 6 0 9-8 10-14 1 6 4 14 10 14 9 0 7-14-1-18 5 2 13 1 14-6C26-20 8-24 0-4z"/><path d="M0-8v28" class="cut"/>', // butterfly
  '<path d="M18-24C-6-20-16-4-14 12c14 2 30-8 32-36z"/><path d="M12-16L-18 24" class="cut"/><path d="M-13 14l-7 10" class="ln"/>', // feather
  '<path d="M-18-12h30v14c0 12-6 18-15 18s-15-6-15-18z"/><path d="M12-8h5c9 0 9 14 0 14h-6M-10-24c-4 4 4 5 0 9M2-24c-4 4 4 5 0 9" class="ln"/>', // cup
  '<path d="M-24 0C-10-18 10-18 24 0 10 18-10 18-24 0z"/><circle r="8" class="hole"/><circle r="3.500"/>', // eye
  '<path d="M-4-24h8l2 7 6 3 7-3 4 7-5 5v6l5 5-4 7-7-3-6 3-2 7h-8l-2-7-6-3-7 3-4-7 5-5v-6l-5-5 4-7 7 3 6-3z"/><circle r="7" class="hole"/>', // cog
  '<path d="M0-24l21 12v24L0 24l-21-12v-24z"/><path d="M0-14l12 20h-24zM0-14v-10M12 6l9 6M-12 6l-9 6" class="cut"/>', // twenty-sided die
];
let n = 0;
export function arms(a) { const id = `s${++n}`; return `<svg class="arms" viewBox="0 0 100 112" aria-hidden="true"><clipPath id="${id}"><path d="${SHAPES[a.shape]}"/></clipPath><g clip-path="url(#${id})"><path class="field" d="M0 0h100v112H0z"/><g class="part">${FIELDS[a.field]}</g></g><g class="charge" transform="translate(50 53) scale(1.250)">${CHARGES[a.charge]}</g><path class="rim" d="${SHAPES[a.shape]}"/></svg>`; }
export const DIE = '<svg class="die" viewBox="-26 -26 52 52" aria-hidden="true"><path d="M0-24l21 12v24L0 24l-21-12v-24z"/><path class="in" d="M0-13l12 20h-24zM0-13v-11M12 7l9 5M-12 7l-9 5M0-13l21 1M0-13l-21 1M12 7L0 24-12 7M12 7l9-19M-12 7l-9-19"/></svg>';
