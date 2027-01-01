import fs from 'node:fs';

const manifest = () => JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'));

/** Returns <link>/<script> tags for the given source entries (original helpers.vite equivalent). */
export function assetTags(sources) {
    const m = manifest();
    const tags = [];
    for (const src of sources) {
        const entry = m[src];
        if (!entry) throw new Error(`asset not in manifest: ${src}`);
        if (entry.file.endsWith('.css')) tags.push(`<link rel="stylesheet" href="/${entry.file}" />`);
        else {
            for (const css of entry.css || []) tags.push(`<link rel="stylesheet" href="/${css}" />`);
            tags.push(`<script type="module" src="/${entry.file}"></script>`);
        }
    }
    return tags.join('\n    ');
}
