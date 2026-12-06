import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const articles = JSON.parse(fs.readFileSync(path.join(root, 'content/articles.json'), 'utf8'));

function rmrf(p) {
  if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
}
function ensure(p) { fs.mkdirSync(p, { recursive: true }); }
function copyDir(src, dest) {
  ensure(dest);
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dest, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

const byDate = [...articles].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const breaking = byDate.filter(a => a.section === 'breaking');
const trending = byDate.filter(a => a.section === 'trending');
const latest = byDate.filter(a => a.section === 'latest');
const sidebar = byDate.slice(0, 8);

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function nav(active = '') {
  const link = (href, cls, label, key) =>
    `<a href="${href}" class="nav-cat-link ${cls}${active===key?' active':''}">${label}</a>`;
  return `<nav class="top-nav">
  <div class="nav-inner">
    <a href="/index.html" class="nav-logo">
      <div class="nav-logo-icon">A</div>
      <div class="nav-logo-words">
        <span class="nav-logo-sub">Markets &amp; Insights</span>
        <span class="nav-logo-text">Altaimobi Markets</span>
      </div>
    </a>
    <div class="nav-categories">
      ${link('/category/trending.html','cat-trending','TRENDING','trending')}
      ${link('/category/breaking.html','cat-breaking','BREAKING','breaking')}
      ${link('/category/latest.html','cat-latest','LATEST','latest')}
      ${link('/category/editors-picks.html','cat-mostread',"EDITOR'S PICKS",'editors')}
    </div>
    <div class="nav-actions">
      <div class="nav-links-small">
        <a href="/about.html">About</a>
        <a href="/contact.html">Contact</a>
        <a href="/policy.html">Policy</a>
      </div>
      <input type="search" class="nav-filter" id="nav-filter" placeholder="FILTER HEADLINES..." aria-label="Filter headlines on this page">
    </div>
    <button class="nav-hamburger" id="nav-hamburger" aria-label="Menu"><span></span><span></span><span></span></button>
  </div>
  <div class="nav-mobile-menu" id="nav-mobile-menu">
    <a href="/category/trending.html">TRENDING</a>
    <a href="/category/breaking.html">BREAKING</a>
    <a href="/category/latest.html">LATEST</a>
    <a href="/category/editors-picks.html">EDITOR'S PICKS</a>
    <a href="/about.html">ABOUT</a>
    <a href="/contact.html">CONTACT</a>
    <a href="/policy.html">PRIVACY POLICY</a>
  </div>
</nav>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <div>
      <div class="footer-brand">Altaimobi Markets</div>
      <p class="footer-copy">Curated markets and AI-business notes from primary sources. An Altaimobi property. Not investment advice.</p>
    </div>
    <div class="footer-col">
      <h4>Sections</h4>
      <a href="/category/trending.html">Trending</a>
      <a href="/category/breaking.html">Breaking</a>
      <a href="/category/latest.html">Latest</a>
      <a href="/category/editors-picks.html">Editor's picks</a>
    </div>
    <div class="footer-col">
      <h4>Altaimobi</h4>
      <a href="/about.html">About</a>
      <a href="/contact.html">Contact</a>
      <a href="/policy.html">Privacy policy</a>
      <a href="mailto:jackson@altaimobi.com">jackson@altaimobi.com</a>
    </div>
  </div>
  <div class="footer-bottom">© ${new Date().getFullYear()} Altaimobi. Collected notes for informational purposes only.</div>
</footer>`;
}

function shell(title, body, { active = '', description = '' } = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description || 'Altaimobi Markets — Markets & Insights. Curated finance, markets, and AI-business notes from primary sources.')}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,700&display=swap" rel="stylesheet">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect fill='%23FEF3E8' width='32' height='32' rx='8'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-family='Nunito,sans-serif' font-weight='700' font-size='16' fill='%23D9775B'%3EA%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
${nav(active)}
<div class="page-content">
${body}
</div>
${footer()}
<script src="/js/site.js"></script>
</body>
</html>`;
}

function card(a) {
  return `<article class="news-card" data-filter="${esc((a.cardTitle + ' ' + a.headline + ' ' + a.category).toLowerCase())}">
  <a href="/articles/${esc(a.slug)}.html" class="news-card-img"><img src="/images/web/${esc(a.image)}" alt="${esc(a.imageAlt)}" loading="lazy"></a>
  <div class="news-card-body">
    <div class="news-card-meta"><span class="news-card-cat">${esc(a.category)}</span><span>${esc(a.date)}</span></div>
    <h3 class="news-card-title"><a href="/articles/${esc(a.slug)}.html">${esc(a.cardTitle)}</a></h3>
    <p class="news-card-summary">${esc(a.summary)}</p>
  </div>
</article>`;
}

function ticker() {
  const items = [...breaking, ...byDate].slice(0, 8);
  const links = items.map(a => `<a class="breaking-ticker-item" href="/articles/${esc(a.slug)}.html">${esc(a.cardTitle)}</a>`).join('');
  // duplicate for seamless loop
  return `<section class="breaking-banner" aria-label="Breaking headlines">
  <div class="breaking-banner-inner">
    <span class="breaking-label">BREAKING</span>
    <div class="breaking-ticker"><div class="breaking-ticker-track">${links}${links}</div></div>
  </div>
</section>`;
}

function rankList(list) {
  return `<aside class="sidebar-panel">
  <h3>Editor's picks</h3>
  <ol class="rank-list">
    ${list.map((a,i) => `<li class="rank-item"><span class="rank-num">${String(i+1).padStart(2,'0')}</span>
      <div><a href="/articles/${esc(a.slug)}.html">${esc(a.cardTitle)}</a><span class="rank-date">${esc(a.date)} · ${esc(a.category)}</span></div>
    </li>`).join('\n')}
  </ol>
</aside>`;
}

function sectionBlock(title, href, list, gridClass = 'card-grid') {
  return `<div class="section-bar"><h2>${esc(title)}</h2><a href="${href}">View all →</a></div>
  <div class="${gridClass}">${list.map(card).join('\n')}</div>`;
}

// Home
const homeBody = `
${ticker()}
<div class="site-wrap">
  <div class="layout-grid">
    <main>
      ${sectionBlock('Trending', '/category/trending.html', trending)}
      ${sectionBlock('Breaking', '/category/breaking.html', breaking)}
      ${sectionBlock('Latest', '/category/latest.html', latest, 'card-grid three')}
    </main>
    ${rankList(sidebar)}
  </div>
  <div class="disclaimer-banner">Disclaimer: Altaimobi Markets publishes collected notes from primary or official sources for informational purposes only. Nothing here is investment, legal, or tax advice. Verify every figure against the linked source before acting.</div>
</div>`;

rmrf(dist);
ensure(path.join(dist, 'articles'));
ensure(path.join(dist, 'category'));
ensure(path.join(dist, 'css'));
ensure(path.join(dist, 'js'));
ensure(path.join(dist, 'images'));

fs.writeFileSync(path.join(dist, 'index.html'), shell('Altaimobi Markets — Markets & Insights', homeBody, { description: 'Altaimobi Markets: curated finance, markets, and AI-business notes.' }));

function categoryPage(key, title, list) {
  const body = `<div class="page-header"><h1>${esc(title)}</h1><p>Editorial grouping of Altaimobi Markets notes. Titles and facts are sourced; see each article for primary links.</p></div>
  <div class="site-wrap"><div class="card-grid">${list.map(card).join('\n')}</div></div>`;
  fs.writeFileSync(path.join(dist, 'category', `${key}.html`), shell(`${title} — Altaimobi Markets`, body, { active: key === 'editors-picks' ? 'editors' : key }));
}

categoryPage('trending', 'Trending', trending);
categoryPage('breaking', 'Breaking', breaking);
categoryPage('latest', 'Latest', latest);
categoryPage('editors-picks', "Editor's picks", sidebar);

for (const a of articles) {
  const body = `
  <header class="article-hero">
    <div class="article-kicker">${esc(a.category)} · ${esc(a.section)}</div>
    <h1 class="article-headline">${esc(a.headline)}</h1>
    <div class="article-meta">${esc(a.date)} · Altaimobi Markets</div>
  </header>
  <figure class="article-figure">
    <img src="/images/web/${esc(a.image)}" alt="${esc(a.imageAlt)}">
    <figcaption>${esc(a.imageCaption)}</figcaption>
  </figure>
  <article class="article-body">
    ${a.body.map(p => `<p>${esc(p)}</p>`).join('\n')}
    <div class="source-box">Primary source: <a href="${esc(a.sourceUrl)}" rel="noopener noreferrer" target="_blank">${esc(a.sourceLabel)}</a></div>
    <div class="disclaimer-banner" style="margin-top:20px">Not investment advice. Confirm details on the linked primary source.</div>
  </article>`;
  fs.writeFileSync(path.join(dist, 'articles', `${a.slug}.html`), shell(`${a.headline} — Altaimobi Markets`, body, { description: a.summary }));
}

fs.writeFileSync(path.join(dist, 'about.html'), shell('About — Altaimobi Markets', `<div class="static-page">
  <h1>About Altaimobi Markets</h1>
  <p>Altaimobi Markets is an English-language markets and insights site operated by Altaimobi. We publish short, sourced notes on finance, markets, policy, and AI-business developments.</p>
  <p>Our editorial rule is simple: every story links a primary or official source we actually checked (company IR, SEC filings, central banks, official blogs). We do not invent quotes, figures, or engagement metrics.</p>
  <p>This site is separate from Altaimobi’s Chinese morning briefing at ai.altaimobile.com and from our science explainers on the ai1–ai100 hosts.</p>
  <h2>Contact</h2>
  <p>Email <a href="mailto:jackson@altaimobi.com">jackson@altaimobi.com</a>.</p>
</div>`));

fs.writeFileSync(path.join(dist, 'contact.html'), shell('Contact — Altaimobi Markets', `<div class="static-page">
  <h1>Contact</h1>
  <p>For editorial or partnership questions about Altaimobi Markets, email <a href="mailto:jackson@altaimobi.com">jackson@altaimobi.com</a>.</p>
  <p>We do not provide personalized investment advice by email.</p>
</div>`));

fs.writeFileSync(path.join(dist, 'policy.html'), shell('Privacy Policy — Altaimobi Markets', `<div class="static-page">
  <h1>Privacy policy</h1>
  <p>Altaimobi Markets is a static informational site. We do not require accounts and we do not intentionally collect personal data through forms on this hostname.</p>
  <h2>Hosting and logs</h2>
  <p>The site is served via Cloudflare. Standard edge/request logs may be processed by Cloudflare according to its own policies.</p>
  <h2>Third-party fonts</h2>
  <p>Pages load Nunito and DM Sans from Google Fonts. Google may receive technical data such as your IP address when fonts are fetched.</p>
  <h2>Contact</h2>
  <p>Privacy questions: <a href="mailto:jackson@altaimobi.com">jackson@altaimobi.com</a>.</p>
</div>`));

fs.copyFileSync(path.join(root, 'css/style.css'), path.join(dist, 'css/style.css'));
fs.writeFileSync(path.join(dist, 'js/site.js'), `(() => {
  const btn = document.getElementById('nav-hamburger');
  const menu = document.getElementById('nav-mobile-menu');
  if (btn && menu) btn.addEventListener('click', () => {
    btn.classList.toggle('active');
    menu.classList.toggle('open');
  });
  const input = document.getElementById('nav-filter');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll('[data-filter]').forEach(el => {
      if (!q) { el.classList.remove('hidden-by-filter'); return; }
      el.classList.toggle('hidden-by-filter', !el.getAttribute('data-filter').includes(q));
    });
  });
})();`);

copyDir(path.join(root, 'images/web'), path.join(dist, 'images/web'));
// keep originals out of deploy if huge — only web/
fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n');

console.log('Built', articles.length, 'articles →', dist);
