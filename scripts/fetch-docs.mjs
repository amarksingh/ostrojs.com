// Clones the docs Markdown into .docs/<version>. Set DOCS_LOCAL=<dir with 2.x and 1.x> to skip cloning.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const REPO = process.env.DOCS_REPO || 'https://github.com/ostrojs/docs.git';
const VERSIONS = { '2.x': process.env.DOCS_REF_2X || '2.x', '1.x': process.env.DOCS_REF_1X || '1.x' };

fs.rmSync('.docs', { recursive: true, force: true });
fs.mkdirSync('.docs', { recursive: true });
for (const [version, ref] of Object.entries(VERSIONS)) {
    const dest = `.docs/${version}`;
    if (process.env.DOCS_LOCAL) {
        fs.cpSync(`${process.env.DOCS_LOCAL}/${version}`, dest, { recursive: true });
    } else {
        execFileSync('git', ['clone', '--depth', '1', '--branch', ref, REPO, dest], { stdio: 'inherit' });
        fs.rmSync(`${dest}/.git`, { recursive: true, force: true });
    }
    console.log(`docs ${version}: ${fs.readdirSync(dest).filter((f) => f.endsWith('.md')).length} md files`);
}
