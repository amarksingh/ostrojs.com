import fs from 'node:fs';
import { assetTags } from './assets.mjs';

const HELPER = /<%-\s*helpers\.vite\(\[([\s\S]*?)\]\)\s*%>/;
const FIXES = [[/Loging/g, 'Logging'], [/Flexiblity/g, 'Flexibility']];

/** Renders a static view by replacing the EJS asset helper with real tags. */
export function renderStatic(name) {
    let html = fs.readFileSync(`src/views/${name}.html`, 'utf8');
    html = html.replace(HELPER, (_m, list) => {
        const sources = [...list.matchAll(/'resources\/assets\/(css|js)\/([^']+)'/g)].map((m) => `src/${m[1]}/${m[2]}`);
        return assetTags(sources);
    });
    for (const [from, to] of FIXES) html = html.replace(from, to);
    if (/<%/.test(html)) throw new Error(`${name}.html still contains EJS tags`);
    return html;
}
