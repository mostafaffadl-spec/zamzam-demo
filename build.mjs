// Regenerates the product grid in index.html from data/products.json.
// Edit data/products.json, then run:  node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./data/products.json', import.meta.url), 'utf8'));
const file = new URL('./index.html', import.meta.url);
let html = readFileSync(file, 'utf8');

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const site = data.store.site.replace(/\/$/, '') + '/';
const wa = data.store.whatsapp;

function orderHref(p) {
  const link = `${site}#p-${p.id}`;
  const msg = [
    'أهلاً زمزم مصر 👋',
    `عايز أطلب: ${p.name}`,
    p.spec,
    `السعر: ${p.price}`,
    link,
  ].join('\n');
  return `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
}

function card(p, catLabel) {
  const search = esc([p.name, p.spec, catLabel, p.price].join(' '));
  return `<article class="zz-card" id="p-${esc(p.id)}" data-search="${search}">`
    + `<div class="zz-photo">`
    + (p.badge ? `<span class="zz-badge">${esc(p.badge)}</span>` : '')
    + `<img src="${esc(p.image)}" alt="${esc(p.alt || p.name)}" loading="lazy" decoding="async"/></div>`
    + `<h4 class="zz-pname"><bdi>${esc(p.name)}</bdi></h4>`
    + `<p class="zz-pspec">${esc(p.spec)}</p>`
    + `<p class="zz-prices"><span class="zz-now"><bdi>${esc(p.price)}</bdi></span>`
    + (p.was ? `<span class="zz-was"><bdi>${esc(p.was)}</bdi></span>` : '')
    + `</p>`
    + `<a class="zz-order" href="${orderHref(p)}" target="_blank" rel="noopener">`
    + `<svg class="zz-oi" aria-hidden="true"><use href="#zz-wa-i"/></svg>اطلب على واتساب</a>`
    + `</article>`;
}

const chips = ['<button type="button" class="zz-chip on" data-cat="all">الكل</button>']
  .concat(data.categories.map((c) => `<button type="button" class="zz-chip" data-cat="${esc(c.id)}">${esc(c.label)}</button>`))
  .join('');

const groups = data.categories.map((c) => {
  const items = data.products.filter((p) => p.category === c.id);
  if (!items.length) return '';
  return `<section class="zz-group" data-cat="${esc(c.id)}"><h2 class="zz-gh">${esc(c.label)}</h2>`
    + `<div class="zz-grid">${items.map((p) => card(p, c.label)).join('')}</div></section>`;
}).join('');

const region = '<div class="zz-tools">'
  + '<div class="zz-search">'
  + '<input id="zz-q" type="search" placeholder="ابحث عن منتج أو موديل…" autocomplete="off" aria-label="ابحث في المنتجات"/>'
  + '<svg class="zz-si" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>'
  + '</div>'
  + `<div class="zz-chips" role="group" aria-label="تصفية بالأقسام">${chips}</div>`
  + '</div>'
  + groups
  + '<p class="zz-empty" id="zz-empty" style="display:none">مفيش نتايج مطابقة. جرّب كلمة تانية.</p>';

const START = '<!--PRODUCTS:START-->';
const END = '<!--PRODUCTS:END-->';
const i = html.indexOf(START);
const j = html.indexOf(END);
if (i < 0 || j < 0 || j < i) {
  console.error('Markers not found in index.html');
  process.exit(1);
}
html = html.slice(0, i + START.length) + region + html.slice(j);
writeFileSync(file, html);
console.log(JSON.stringify({ products: data.products.length, categories: data.categories.length, bytes: Buffer.byteLength(html) }));
