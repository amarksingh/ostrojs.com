// Parses a docs page (frontmatter + ##/###/#### sections) into the tree the page template renders.
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m]);

export function kebab(text) {
    return decode(text)
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[^A-Za-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase();
}

function parseFrontmatter(text) {
    const match = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!match) throw new Error('missing frontmatter');
    const meta = {};
    for (const line of match[1].split('\n')) {
        const i = line.indexOf(': ');
        if (i > 0) meta[line.slice(0, i)] = JSON.parse(line.slice(i + 2));
    }
    return { meta, body: text.slice(match[0].length) };
}

export function parsePage(text) {
    const { meta, body } = parseFrontmatter(text);
    const sections = [];
    let current = null;
    let inFence = false;
    for (const line of body.split('\n')) {
        if (/^```/.test(line)) inFence = !inFence;
        const heading = !inFence && line.match(/^(#{2,4}) (.+)$/);
        if (heading) {
            current = { level: heading[1].length - 1, title: decode(heading[2].trim()), lines: [] };
            current.id = kebab(current.title);
            sections.push(current);
        } else if (current) current.lines.push(line);
    }
    for (const s of sections) s.md = s.lines.join('\n').trim();
    return { meta, sections, tree: buildTree(sections) };
}

function buildTree(sections) {
    const roots = [];
    let parent = null;
    let child = null;
    for (const s of sections) {
        s.children = [];
        if (s.level === 1) { roots.push(s); parent = s; child = null; }
        else if (s.level === 2 && parent) { parent.children.push(s); child = s; }
        else if (s.level === 3 && (child || parent)) (child || parent).children.push(s);
        else roots.push(s);
    }
    return roots;
}
