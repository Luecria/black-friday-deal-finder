import { deals } from './data.js';
import { deal, list, missing } from './views.js';

const filters = { q: '', category: '', store: '', minOff: 0, sort: 'discount' };
const app = document.querySelector('#app');
const pageTitle = 'Black Friday Deal Finder — Real deals, checked 28 Nov 2026';

function renderList() {
  app.innerHTML = list(deals, filters);
  const form = app.querySelector('#filters');
  form.addEventListener('input', (event) => {
    const active = document.activeElement;
    const isSearch = active?.name === 'q';
    const caret = isSearch ? [active.selectionStart, active.selectionEnd, active.selectionDirection] : null;
    const scrollY = window.scrollY;
    const values = new FormData(form);
    filters.q = values.get('q') || '';
    filters.category = values.get('category') || '';
    filters.store = values.get('store') || '';
    filters.minOff = Number(values.get('minOff')) || 0;
    filters.sort = values.get('sort') || 'discount';
    renderList();
    if (isSearch) {
      const search = app.querySelector('[name="q"]');
      search.focus();
      search.setSelectionRange(caret[0], caret[1], caret[2]);
    }
    window.scrollTo(0, scrollY);
  });
}

function render() {
  window.__shotReady = false;
  document.title = pageTitle;
  const match = (location.hash || '#/').match(/^#\/deal\/(.+)$/);
  if (match) {
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      id = '';
    }
    const found = deals.find((item) => item.id === id);
    app.innerHTML = found ? deal(found) : missing();
  } else {
    renderList();
  }
  window.__shotReady = true;
}

window.addEventListener('hashchange', () => {
  Object.assign(filters, { q: '', category: '', store: '', minOff: 0, sort: 'discount' });
  render();
});

render();
