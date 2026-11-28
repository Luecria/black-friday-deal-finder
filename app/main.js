// Deal finder: every deal and a page for each, on hash routes. The deals are in data.js, so the site needs no
// network to show them; each deal links out to its store.
//
//   #/            the list, with search + filters by category, store, discount, and sorting
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals } from './data.js';
import { deal, list, missing } from './views.js';

const app = document.getElementById('app');

let filters = { q: '', category: '', store: '', minOff: 0, sort: 'discount' };

function readFilters() {
  const form = document.getElementById('filters');
  if (!form) return filters;
  const data = new FormData(form);
  return {
    q: data.get('q') || '',
    category: data.get('category') || '',
    store: data.get('store') || '',
    minOff: Number(data.get('minOff') || 0),
    sort: data.get('sort') || 'discount',
  };
}

function renderList() {
  const wasTyping = document.activeElement && document.activeElement.name === 'q';
  const caret = wasTyping ? document.activeElement.selectionStart : 0;
  const scroll = window.scrollY;
  app.innerHTML = list(deals, filters);
  const form = document.getElementById('filters');
  form.addEventListener('input', () => {
    filters = readFilters();
    renderList();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  if (wasTyping) {
    const search = form.querySelector('input[name="q"]');
    search.focus();
    search.setSelectionRange(caret, caret);
  }
  window.scrollTo(0, scroll);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'Black Friday Deal Finder';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', () => {
  filters = { q: '', category: '', store: '', minOff: 0, sort: 'discount' };
  render();
});
render();
