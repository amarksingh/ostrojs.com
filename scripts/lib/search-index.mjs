import MiniSearch from 'minisearch';
import { SEARCH_OPTIONS } from '../../src/js/search-config.js';

const strip = (md) => md
    .replace(/^```[\s\S]*?^```/gm, ' ')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

export function buildSearchIndex(data) {
    const ms = new MiniSearch(SEARCH_OPTIONS);
    let id = 0;
    for (const page of data.pages.values()) {
        ms.add({ id: id++, topic: page.category, page: page.meta.title, section: '', slug: page.slug, hash: '', text: strip(page.meta.description) });
        const walk = (s) => {
            ms.add({ id: id++, topic: page.category, page: page.meta.title, section: s.title, slug: page.slug, hash: s.id, text: strip(s.md) });
            s.children.forEach(walk);
        };
        page.tree.forEach(walk);
    }
    return JSON.stringify(ms);
}
