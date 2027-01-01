import fs from 'node:fs';
import path from 'node:path';
import { parsePage } from './sections.mjs';

/** Loads one docs version: sidebar categories + parsed pages. */
export function loadVersion(dir) {
    const nav = fs.readFileSync(path.join(dir, 'documentation.md'), 'utf8');
    const categories = [];
    for (const line of nav.split('\n')) {
        const cat = line.match(/^- ## (.+)$/);
        const page = line.match(/^\s+- \[(.+)\]\(\/docs\/\{\{version\}\}\/([a-z0-9-]+)\)$/);
        if (cat) categories.push({ name: cat[1], pages: [] });
        else if (page && categories.length) categories.at(-1).pages.push({ name: page[1], slug: page[2] });
    }
    const pages = new Map();
    for (const cat of categories) {
        for (const p of cat.pages) {
            const parsed = parsePage(fs.readFileSync(path.join(dir, `${p.slug}.md`), 'utf8'));
            pages.set(p.slug, { ...p, category: cat.name, ...parsed });
        }
    }
    const ordered = categories.flatMap((c) => c.pages.map((p) => p.slug));
    return { categories, pages, ordered };
}
