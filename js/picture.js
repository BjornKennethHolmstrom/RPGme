// Turns the sheet into a PNG: the same markup and styles, with the fonts packed in, drawn onto a canvas.
const data = async url => { const b = await (await fetch(url)).blob(); return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }); };
export async function picture(html, layout, W = 1100) {
  const desk = document.createElement('div'); desk.className = 'desk'; desk.style.width = `${W}px`; desk.innerHTML = html; document.body.append(desk);
  try {
    await document.fonts.ready; layout(desk.firstChild, 2); const H = Math.ceil(desk.offsetHeight), used = new Set([...desk.querySelectorAll('*')].map(e => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')));
    let css = ''; for (const s of document.styleSheets) for (const r of s.cssRules) { if (r.type === CSSRule.FONT_FACE_RULE) { const name = r.style.getPropertyValue('font-family').replace(/["']/g, ''), m = /url\(["']?([^"')]+)/.exec(r.cssText); if (used.has(name) && m) css += r.cssText.replace(m[1], await data(new URL(m[1], s.href))); } else if (r.type !== CSSRule.MEDIA_RULE) css += r.cssText; }
    const flat = desk.cloneNode(true); flat.style.cssText = `width:${W}px;position:static`; // it was only put aside while it was measured
    const xml = new XMLSerializer().serializeToString(flat), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><style>${css.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style><foreignObject width="${W}" height="${H}">${xml}</foreignObject></svg>`;
    const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; await img.decode(); await new Promise(r => setTimeout(r, 150)); // some browsers need a moment for the fonts
    const k = Math.min(2, 8000 / H), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/png'));
  } finally { desk.remove(); }
}
