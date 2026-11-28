// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

// Verdict: a plain signal, computed from the discount alone, so it never claims
// more than the prices show. >=50% STEAL, 30-49% REAL DEAL, 15-29% DECENT, under 15% WEAK.
export function verdict(d) {
  const p = percentOff(d);
  if (p >= 50) return { label: 'STEAL', cls: 'v-steal' };
  if (p >= 30) return { label: 'REAL DEAL', cls: 'v-real' };
  if (p >= 15) return { label: 'DECENT', cls: 'v-decent' };
  return { label: 'WEAK', cls: 'v-weak' };
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

function card(d) {
  const v = verdict(d);
  return `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <div class="card-meta"><span>${escape(d.store)}</span><span>${escape(d.category)}</span></div>
  <div class="card-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></div>
  <div class="card-foot"><span class="verdict ${v.cls}">${v.label}</span><a class="store-link" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &rarr;</a></div>
  <div class="card-checked">Checked ${day(d.checked)}</div>
</li>`;
}

export function applyFilters(deals, f) {
  const q = (f.q || '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.minOff && percentOff(d) < f.minOff) return false;
    return true;
  });
  if (f.sort === 'discount') out = [...out].sort((a, b) => percentOff(b) - percentOff(a));
  else if (f.sort === 'price-asc') out = [...out].sort((a, b) => a.price - b.price);
  else if (f.sort === 'price-desc') out = [...out].sort((a, b) => b.price - a.price);
  else out = [...out].sort((a, b) => percentOff(b) - percentOff(a));
  return out;
}

export function list(deals, f) {
  const cats = categories(deals);
  const sts = stores(deals);
  const shown = applyFilters(deals, f);
  const avg = deals.length ? Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length) : 0;
  const best = deals.length ? Math.max(...deals.map(percentOff)) : 0;
  return `<section class="stats">
  <div><strong>${deals.length}</strong><span>deals checked</span></div>
  <div><strong>${avg}%</strong><span>average discount</span></div>
  <div><strong>${best}%</strong><span>biggest discount</span></div>
  <div><strong>${cats.length}</strong><span>categories</span></div>
  <div><strong>${sts.length}</strong><span>stores</span></div>
</section>
<h1>Black Friday deals</h1>
<p class="lede">Search and filter by category, store and discount. The verdict badge says whether the discount makes it a real deal.</p>
<form class="filters" id="filters">
  <label>Search <input type="search" name="q" value="${escape(f.q || '')}" placeholder="Product, store or category"></label>
  <label>Category <select name="category"><option value="">All categories</option>${cats.map((c) => `<option value="${escape(c)}"${f.category === c ? ' selected' : ''}>${escape(c)}</option>`).join('')}</select></label>
  <label>Store <select name="store"><option value="">All stores</option>${sts.map((s) => `<option value="${escape(s)}"${f.store === s ? ' selected' : ''}>${escape(s)}</option>`).join('')}</select></label>
  <label>Discount <select name="minOff">
    <option value="0"${!f.minOff ? ' selected' : ''}>Any discount</option>
    <option value="15"${f.minOff === 15 ? ' selected' : ''}>15% off or more</option>
    <option value="30"${f.minOff === 30 ? ' selected' : ''}>30% off or more</option>
    <option value="50"${f.minOff === 50 ? ' selected' : ''}>50% off or more</option>
  </select></label>
  <label>Sort <select name="sort">
    <option value="discount"${f.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="price-asc"${f.sort === 'price-asc' ? ' selected' : ''}>Lowest price</option>
    <option value="price-desc"${f.sort === 'price-desc' ? ' selected' : ''}>Highest price</option>
  </select></label>
</form>
<p class="count">${shown.length} of ${deals.length} deals shown</p>
<ul class="deals">${shown.length ? shown.map(card).join('') : '<li class="empty">No deal matches these filters.</li>'}</ul>`;
}

export function deal(d) {
  const v = verdict(d);
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p><span class="verdict ${v.cls}">${v.label}</span> <span class="off-big">${percentOff(d)}% off</span></p>
<dl>
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd><strong>${usd(d.price)}</strong></dd>
  <dt>Usual price</dt><dd><s>${usd(d.was)}</s></dd>
  <dt>You save</dt><dd>${usd(d.was - d.price)}</dd>
  <dt>Checked</dt><dd>${day(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="store-link big" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
<p class="note">Verdict is computed from the discount alone: 50%+ is a STEAL, 30%+ a REAL DEAL, 15%+ DECENT, under 15% WEAK. Prices change — confirm at the store.</p>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
