import MarkdownIt from 'markdown-it';

const CLASS_BY_LANG = {
    ts: 'language-typescript',
    typescript: 'language-typescript',
    js: 'language-javascript',
    javascript: 'language-javascript',
    bash: 'command-line lang-bash',
    sh: 'command-line lang-bash',
};

// html:false drops any raw HTML from contributors, so rendered pages cannot carry scripts.
const md = new MarkdownIt({ html: false, linkify: false });

md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const lang = token.info.trim().split(/\s+/)[0];
    const cls = lang ? CLASS_BY_LANG[lang] || `language-${lang}` : '';
    const attr = cls ? ` class="${cls}"` : '';
    return `<pre><code${attr}>${md.utils.escapeHtml(token.content)}</code></pre>\n`;
};

/** Removes `::: code-group` wrappers (outside fences) so the TS/JS fences render as adjacent <pre> blocks. */
export function unwrapCodeGroups(source) {
    let inFence = false;
    return source
        .split('\n')
        .filter((line) => {
            if (/^```/.test(line)) inFence = !inFence;
            return inFence || !/^:::( code-group)?\s*$/.test(line);
        })
        .join('\n');
}

export function renderMarkdown(source, version) {
    const resolved = source.replaceAll('{{version}}', version);
    return md.render(unwrapCodeGroups(resolved));
}

export const escapeHtml = (text) => md.utils.escapeHtml(text);
