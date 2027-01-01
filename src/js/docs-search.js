import MiniSearch from 'minisearch';
import { SEARCH_OPTIONS } from './search-config.js';

const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
};

const escapeHtml = (value) =>
    String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function highlight(text, terms) {
    const safe = escapeHtml(text);
    if (!terms.length) return safe;
    const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    return safe.replace(pattern, '<em class="search-higlight">$1</em>');
}

function renderHits(hits, query, version) {
    if (!hits.length) return `<li class="not-f">No result found for '${escapeHtml(query)}'. Sorry!</li>`;
    const terms = query.split(/\s+/).filter(Boolean);
    return hits
        .map((hit) => {
            const hash = hit.hash ? `#${encodeURIComponent(hit.hash)}` : '';
            const section = hit.section ? `<p><small>${highlight(hit.section, terms)}</small></p>` : '';
            return `<li><a href="/docs/${encodeURIComponent(version)}/${encodeURIComponent(hit.slug)}${hash}">
                <p class="topic">${escapeHtml(hit.topic)}</p>
                <section><p class="title">${highlight(hit.page, terms)}</p>${section}</section></a></li>`;
        })
        .join('');
}

/** Wires the #search box to a prebuilt MiniSearch index (one JSON file per docs version). */
export function initDocsSearch() {
    const versionSelect = document.querySelector('.select_version select');
    const searchBox = document.querySelector('#search');
    const list = document.querySelector('#search-list');
    if (!searchBox || !list || !versionSelect) return;

    const indexes = {};
    const load = async (version) => {
        if (!indexes[version]) {
            indexes[version] = fetch(`/search-index-${encodeURIComponent(version)}.json`)
                .then((r) => r.text())
                .then((json) => MiniSearch.loadJSON(json, SEARCH_OPTIONS));
        }
        return indexes[version];
    };

    document.addEventListener('click', (e) => {
        if (e.target && e.target.getAttribute && e.target.getAttribute('id') !== 'search') {
            searchBox.value = '';
            list.innerHTML = '';
        }
    });

    searchBox.addEventListener(
        'input',
        debounce(async (e) => {
            const query = e.target.value.trim();
            if (!query) {
                list.innerHTML = '';
                return;
            }
            const version = versionSelect.value;
            const index = await load(version);
            const seen = new Set();
            const hits = index
                .search(query)
                .filter((h) => (seen.has(`${h.slug}#${h.hash}`) ? false : seen.add(`${h.slug}#${h.hash}`)))
                .slice(0, 8);
            list.innerHTML = renderHits(hits, query, version);
        }, 150)
    );
}
