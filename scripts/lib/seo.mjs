const SITE = 'https://ostrojs.com';

export function sitemapXml(versions) {
    const day = new Date().toISOString().slice(0, 10);
    const urls = ['/', '/privacy', '/terms'];
    for (const [version, data] of Object.entries(versions)) data.ordered.forEach((s) => urls.push(`/docs/${version}/${s}`));
    const items = urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${day}</lastmod></url>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export function redirectPage(to) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Redirecting…</title><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="https://ostrojs.com${to}"><meta name="robots" content="noindex"></head><body><a href="${to}">Continue to ${to}</a></body></html>\n`;
}
