import 'bootstrap';
import './prism';
import { initDocsSearch } from './docs-search.js';

function createCopyButton(getText) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    btn.addEventListener('click', async () => {
        const text = getText();
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            btn.textContent = 'Copied!';
            btn.classList.add('copied');
            setTimeout(() => {
                btn.textContent = 'Copy';
                btn.classList.remove('copied');
            }, 1600);
        } catch {
            btn.textContent = 'Failed';
            setTimeout(() => {
                btn.textContent = 'Copy';
            }, 1600);
        }
    });
    return btn;
}

function initCodeBlocksAndTabs() {
    const getLang = (pre) => {
        const code = pre.querySelector('code');
        if (!code) return null;
        const cls = code.className || '';
        if (/\blanguage-(ts|typescript)\b/i.test(cls)) return 'ts';
        if (/\blanguage-(js|javascript)\b/i.test(cls)) return 'js';
        return null;
    };

    const setAllTabs = (lang) => {
        try {
            localStorage.setItem('ostro_doc_lang', lang);
        } catch {
            // ignore storage errors
        }
        document.querySelectorAll('.code-tabs-wrapper').forEach((wrapper) => {
            const tsPre = wrapper.querySelector('pre[data-code-lang="ts"]');
            const jsPre = wrapper.querySelector('pre[data-code-lang="js"]');
            if (tsPre) tsPre.style.display = lang === 'ts' ? '' : 'none';
            if (jsPre) jsPre.style.display = lang === 'js' ? '' : 'none';
            wrapper.querySelectorAll('.code-tab-btn').forEach((btn) => {
                const isActive = btn.dataset.lang === lang;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        });
    };

    const visited = new Set();

    document.querySelectorAll('.section-list-content').forEach((container) => {
        const pres = Array.from(container.querySelectorAll('pre'));
        for (let i = 0; i < pres.length; i++) {
            const first = pres[i];
            if (visited.has(first)) continue;

            const next = first.nextElementSibling;
            const lang1 = getLang(first);
            const lang2 = next && next.tagName === 'PRE' && !visited.has(next) ? getLang(next) : null;

            if (lang1 && lang2 && lang1 !== lang2) {
                visited.add(first);
                visited.add(next);

                const tsPre = lang1 === 'ts' ? first : next;
                const jsPre = lang1 === 'js' ? first : next;
                tsPre.setAttribute('data-code-lang', 'ts');
                jsPre.setAttribute('data-code-lang', 'js');

                const wrapper = document.createElement('div');
                wrapper.className = 'code-tabs-wrapper';

                const header = document.createElement('div');
                header.className = 'code-tabs-header';
                header.setAttribute('role', 'tablist');

                const tabGroup = document.createElement('div');
                tabGroup.className = 'code-tabs-group';

                const tsBtn = document.createElement('button');
                tsBtn.type = 'button';
                tsBtn.className = 'code-tab-btn';
                tsBtn.dataset.lang = 'ts';
                tsBtn.setAttribute('role', 'tab');
                tsBtn.textContent = 'TS';
                tsBtn.addEventListener('click', () => setAllTabs('ts'));

                const jsBtn = document.createElement('button');
                jsBtn.type = 'button';
                jsBtn.className = 'code-tab-btn';
                jsBtn.dataset.lang = 'js';
                jsBtn.setAttribute('role', 'tab');
                jsBtn.textContent = 'JS';
                jsBtn.addEventListener('click', () => setAllTabs('js'));

                const copyBtn = createCopyButton(() => {
                    const visible = wrapper.querySelector('pre[data-code-lang]:not([style*="display: none"]) code');
                    return visible ? visible.textContent || '' : '';
                });

                tabGroup.append(tsBtn, jsBtn);
                header.append(tabGroup, copyBtn);

                first.parentNode.insertBefore(wrapper, first);
                wrapper.append(header, tsPre, jsPre);
            } else {
                visited.add(first);
                const wrapper = document.createElement('div');
                wrapper.className = 'code-block-wrapper';
                const copyBtn = createCopyButton(() => {
                    const code = first.querySelector('code');
                    return (code || first).textContent || '';
                });
                first.parentNode.insertBefore(wrapper, first);
                wrapper.append(copyBtn, first);
            }
        }
    });

    let initialLang = 'ts';
    try {
        const saved = localStorage.getItem('ostro_doc_lang');
        if (saved === 'js' || saved === 'ts') initialLang = saved;
    } catch {
        // ignore storage errors
    }
    setAllTabs(initialLang);
}

function scrollToHash(hash, smooth = false) {
    if (!hash || hash === '#') return;
    const id = decodeURIComponent(hash.slice(1));
    const target =
        document.getElementById(id) ||
        document.querySelector(`.section-list-item [href="#${CSS.escape(id)}"]`);
    if (target) {
        target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    initCodeBlocksAndTabs();

    const sidebarToggle = document.body.querySelector('#sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', (event) => {
            sidebarToggle.classList.toggle('open');
            event.preventDefault();
            document.body.classList.toggle('sb-sidenav-toggled');
        });
    }

    if (location.hash) {
        scrollToHash(location.hash, true);
    }
    window.addEventListener('hashchange', () => scrollToHash(location.hash, true));

    initDocsSearch();
});
