import { unwrapCodeGroups } from './markdown.mjs';

const SITE = 'https://ostrojs.com';
const text = (md, version) => unwrapCodeGroups(md.replaceAll('{{version}}', version));

export function llmPageText(version, page, raw) {
    const body = raw.replace(/^---[\s\S]*?---\n/, '');
    return `Source: ${SITE}/docs/${version}/${page.slug}\nVersion: ${version}\nCategory: ${page.category}\n\n${text(body, version)}`;
}

export function llmIndexText(version, data) {
    const lines = [`# OstroJS ${version} Documentation`, ''];
    for (const cat of data.categories) {
        lines.push(`## ${cat.name}`);
        for (const p of cat.pages) lines.push(`- [${p.name}](${SITE}/llm/${version}/${p.slug}): ${data.pages.get(p.slug).meta.description}`);
        lines.push('');
    }
    return lines.join('\n');
}

export function llmsTxt(data2x) {
    return `# OstroJS\n\n> OstroJS is a full-featured TypeScript & Node.js MVC framework with modular @ostro/* packages, Eloquent-style ORM, multi-guard auth and CLI tooling.\n\n- Docs: ${SITE}/docs/2.x/installation\n- Full index: ${SITE}/llm/2.x\n\n${llmIndexText('2.x', data2x).split('\n').slice(2).join('\n')}`;
}

export function aiContextJson(versions) {
    const out = { name: 'OstroJS', site: SITE, versions: {} };
    for (const [version, data] of Object.entries(versions)) {
        out.versions[version] = data.ordered.map((slug) => ({
            slug,
            title: data.pages.get(slug).meta.title,
            category: data.pages.get(slug).category,
            url: `${SITE}/docs/${version}/${slug}`,
            text: `${SITE}/llm/${version}/${slug}`,
        }));
    }
    return JSON.stringify(out, null, 2);
}
