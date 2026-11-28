const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export const usd = (value) => '$' + Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

// The verdict is computed from the discount alone, so it never claims more than the prices show.
export function verdict(d) {
  const off = percentOff(d);
  if (off >= 50) return { label: 'STEAL', className: 'v-steal' };
  if (off >= 30) return { label: 'REAL DEAL', className: 'v-real' };
  if (off >= 15) return { label: 'DECENT', className: 'v-decent' };
  return { label: 'WEAK', className: 'v-weak' };
}

export const categories = (deals) => [...new Set(deals.map((d) => d.category))].sort((a, b) => a.localeCompare(b));
export const stores = (deals) => [...new Set(deals.map((d) => d.store))].sort((a, b) => a.localeCompare(b));

const badge = (d) => {
  const result = verdict(d);
  return `<span class="verdict ${escape(result.className)}">${escape(result.label)}</span>`;
};
const storeLink = (d) => `<a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">View at ${escape(d.store)} <span aria-hidden="true">↗</span></a>`;

export function card(d) {
  return `<li class="card">
    <p class="eyebrow">${escape(d.store)} · ${escape(d.category)}</p>
    <h2><a href="#/deal/${escape(encodeURIComponent(d.id))}">${escape(d.title)}</a></h2>
    <p class="price-row"><strong class="price">${escape(usd(d.price))}</strong> <span class="usual">was <s>${escape(usd(d.was))}</s></span> <span class="discount">${escape(percentOff(d))}% off</span></p>
    <div class="card-actions">${badge(d)} ${storeLink(d)}</div>
    <p class="checked">Checked <time datetime="${escape(d.checked)}">${escape(day(d.checked))}</time></p>
  </li>`;
}

export function applyFilters(deals, f = {}) {
  const query = String(f.q || '').trim().toLocaleLowerCase('en-US');
  const filtered = deals.filter((d) =>
    (!query || `${d.title} ${d.store} ${d.category}`.toLocaleLowerCase('en-US').includes(query)) &&
    (!f.category || d.category === f.category) &&
    (!f.store || d.store === f.store) &&
    percentOff(d) >= (Number(f.minOff) || 0)
  );
  const comparators = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    discount: (a, b) => percentOff(b) - percentOff(a) || (b.was - b.price) - (a.was - a.price),
  };
  return filtered.sort(comparators[f.sort] || comparators.discount);
}

const option = (value, label, selected) => `<option value="${escape(value)}"${String(value) === String(selected ?? '') ? ' selected' : ''}>${escape(label)}</option>`;
const statistic = (value, label) => `<div class="stat"><strong>${escape(value)}</strong><span>${escape(label)}</span></div>`;

export function list(deals, f = {}) {
  const filtered = applyFilters(deals, f);
  const allCategories = categories(deals);
  const allStores = stores(deals);
  const discounts = deals.map(percentOff);
  const average = deals.length ? Math.round(discounts.reduce((sum, off) => sum + off, 0) / deals.length) : 0;
  const biggest = discounts.length ? Math.max(...discounts) : 0;
  return `<section aria-label="Deal overview" class="stats">
    ${statistic(deals.length, 'Deals')}${statistic(average + '%', 'Avg discount')}${statistic(biggest + '%', 'Biggest discount')}${statistic(allCategories.length, 'Categories')}${statistic(allStores.length, 'Stores')}
  </section>
  <h1>Black Friday deals</h1>
  <p class="lede">Compare sale prices, see the savings, and find a deal worth a closer look. Checked 28 Nov 2026; confirm the current price at the store.</p>
  <form class="filters" id="filters" role="search" aria-label="Filter deals">
    <label class="search-field" for="search">Search deals<input id="search" name="q" type="search" placeholder="Search products, stores, categories…" value="${escape(f.q || '')}" autocomplete="off"></label>
    <label for="category">Category<select id="category" name="category">${option('', 'All categories', f.category)}${allCategories.map((value) => option(value, value, f.category)).join('')}</select></label>
    <label for="store">Store<select id="store" name="store">${option('', 'All stores', f.store)}${allStores.map((value) => option(value, value, f.store)).join('')}</select></label>
    <label for="minOff">Discount<select id="minOff" name="minOff">${[[0, 'Any discount'], [15, '15% or more'], [30, '30% or more'], [50, '50% or more']].map(([value, label]) => option(value, label, f.minOff ?? 0)).join('')}</select></label>
    <label for="sort">Sort by<select id="sort" name="sort">${[['discount', 'Biggest discount'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low']].map(([value, label]) => option(value, label, f.sort || 'discount')).join('')}</select></label>
  </form>
  <p class="result-count" role="status">Showing ${escape(filtered.length)} of ${escape(deals.length)} deals</p>
  ${filtered.length ? `<ul class="deals">${filtered.map(card).join('')}</ul>` : '<p class="empty">No deal matches these filters.</p>'}`;
}

export function deal(d) {
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <h1>${escape(d.title)}</h1>
    <p class="detail-verdict">${badge(d)} <strong>${escape(percentOff(d))}% off</strong></p>
    <dl>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd class="price">${escape(usd(d.price))}</dd>
      <dt>Usual price</dt><dd><s>${escape(usd(d.was))}</s></dd>
      <dt>You save</dt><dd>${escape(usd(d.was - d.price))} (${escape(percentOff(d))}%)</dd>
      <dt>Checked</dt><dd><time datetime="${escape(d.checked)}">${escape(day(d.checked))}</time></dd>
      <dt>Read in</dt><dd>${escape(d.source)}</dd>
    </dl>
    <p>${storeLink(d)}</p>
    <p class="verdict-note">The verdict uses the rounded discount against the listed usual price: 50%+ STEAL, 30%+ REAL DEAL, 15%+ DECENT, under 15% WEAK. It describes the listed savings only. Prices and availability can change; confirm at the store before buying.</p>
  </article>`;
}

export function missing() {
  return '<section class="empty"><h1>Deal not found</h1><p>This deal could not be found.</p><a href="#/">Back to all deals</a></section>';
}
