// Generator strony: node site-src/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { recipes, categories } from './recipes.mjs';
import { tileBanner, singleTile, catIcons, ui } from './ornaments.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'site-src');
const OUT = path.join(ROOT, 'docs');
const PRIV = path.join(ROOT, 'druk-prywatny');

// ── ustawienia ──
export const CONFIG = {
  repo: 'marcels-cookbook',
  user: 'zosik2102',
  title: 'README.md',
  subtitle: "Marcel's Cookbook",
  // Dedykacja trafia tylko do prywatnej wersji do druku (folder druk-prywatny, nie jest publikowana).
  dedication: 'Tu będzie dedykacja dla Marcela.\n\nWpisz ją w site-src/build.mjs (CONFIG.dedication).',
};
const BASE_URL = `https://${CONFIG.user}.github.io/${CONFIG.repo}/`;
const fit = fs.existsSync(path.join(ROOT, 'fit.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'fit.json'), 'utf8')) : {};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const catOf = id => categories.find(c => c.id === id);
const byCat = categories.map(c => ({ ...c, items: recipes.filter(r => r.category === c.id) })).filter(c => c.items.length);
const ordered = byCat.flatMap(c => c.items);
ordered.forEach((r, i) => (r.n = i + 1));

async function qr(url, { dark = '#2B1A3D', ec = 'L' } = {}) {
  const svg = await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: ec, color: { dark, light: '#0000' } });
  return svg.replace(/<svg /, '<svg shape-rendering="crispEdges" ');
}

// ── pliki statyczne: fonty, obrazy, style ──
function cp(from, to) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }

function buildFonts() {
  const nm = path.join(ROOT, 'node_modules');
  const sets = [
    ['@fontsource-variable/fraunces/index.css', '@fontsource-variable/fraunces/files'],
    ['@fontsource/dm-sans/400.css', '@fontsource/dm-sans/files'], ['@fontsource/dm-sans/500.css', '@fontsource/dm-sans/files'],
    ['@fontsource/dm-sans/700.css', '@fontsource/dm-sans/files'],
    ['@fontsource/jetbrains-mono/500.css', '@fontsource/jetbrains-mono/files'], ['@fontsource/jetbrains-mono/800.css', '@fontsource/jetbrains-mono/files'],
  ];
  let css = '';
  for (const [cssPath, filesDir] of sets) {
    const text = fs.readFileSync(path.join(nm, cssPath), 'utf8');
    for (const block of text.match(/@font-face\s*{[^}]*}/g) || []) {
      if (!/latin(-ext)?\b/.test(block.split('\n').find(l => l.includes('/* ')) || '') && !/unicode-range/.test(block)) continue;
      const m = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/);
      if (!m) continue;
      const file = m[1];
      if (!/-latin(-ext)?-/.test(file)) continue; // tylko łacina (z polskimi znakami)
      cp(path.join(nm, filesDir, file), path.join(OUT, 'assets/fonts', file));
      css += block.replace(/src:[^;]*;/, `src: url(fonts/${file}) format('woff2');`) + '\n';
    }
  }
  fs.writeFileSync(path.join(OUT, 'assets/fonts.css'), css);
}

async function buildImages() {
  for (const r of recipes) {
    const src = path.join(SRC, 'img', r.image + '.jpg');
    await sharp(src).rotate().resize({ width: 1000, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(OUT, 'img', r.slug + '.jpg'));
  }
}

async function buildIcons() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512"><rect width="100" height="100" fill="#FFB81C"/>${tileBanner(1, 1, { size: 70, gap: 0 }).replace(/^<svg[^>]*>/, '<svg x="15" y="15" width="70" height="70" viewBox="0 0 70 70">')}</svg>`;
  for (const s of [192, 512]) await sharp(Buffer.from(svg)).resize(s, s).png().toFile(path.join(OUT, `assets/icon-${s}.png`));
  fs.writeFileSync(path.join(OUT, 'assets/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="#E5322D"/>${tileBanner(1, 1, { size: 100, gap: 0 }).replace(/^<svg[^>]*>/, '<svg x="12" y="12" width="76" height="76" viewBox="0 0 100 100">')}</svg>`);
}

// ── strona A5 (wspólna dla arkusza A4 do złożenia i książki) ──
const fsStyle = (r, p) => {
  const c = fit[`${r.slug}|${p}|color`], e = fit[`${r.slug}|${p}|eco`];
  return `${c ? `--fs-color:${c}pt;` : ''}${e ? `--fs-eco:${e}pt;` : ''}`;
};
const imgSrc = (prefix, r) => `${prefix}img/${r.slug}.jpg`;

async function a5Pages(r, { prefix, pageNo }) {
  const cat = catOf(r.category);
  const total = ordered.length;
  const ingCount = r.ingredients.reduce((n, g) => n + g.items.length, 0);
  const ing = r.ingredients.map(g => `${g.group ? `<h3>${esc(g.group)}</h3>` : ''}<ul class="a5-ing${ingCount > 14 ? ' cols2' : ''}">${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
  const tagsHtml = `<div class="a5-tags"><span>${esc(r.origin)}</span><span>${esc(r.servings)}</span><span>${esc(r.time)}</span></div>`;
  const orn = `<div class="a5-orn">${singleTile(ordered.indexOf(r) + 1)}</div>`;
  const srcShort = r.source.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const q = await qr(r.source.url);
  const p1 = `<section class="a5 p1 cat-${r.category}" style="${fsStyle(r, 1)}">
    <header class="a5-head">${orn}<div class="a5-kicker">${esc(cat.name)} · ${String(r.n).padStart(2, '0')}/${String(total).padStart(2, '0')}</div><h1>${esc(r.title)}</h1>${tagsHtml}</header>
    <figure class="a5-photo"><img src="${imgSrc(prefix, r)}" alt=""></figure>
    <div class="a5-body"><p class="a5-intro">${esc(r.intro)}</p><h2>Składniki</h2>${ing}</div>
    <footer class="a5-foot"><span>README.md · Marcel's Cookbook</span><span class="pg">${pageNo ?? '1/2'}</span></footer>
  </section>`;
  const p2 = `<section class="a5 p2 cat-${r.category}" style="${fsStyle(r, 2)}">
    <header class="a5-head"><div class="a5-kicker">${esc(cat.name)} · ${esc(r.origin)}</div><h1>${esc(r.title)}</h1></header>
    <div class="a5-body"><h2>Przygotowanie</h2><ol class="a5-steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${r.tips.length ? `<div class="a5-tips"><b>Wskazówki</b><ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      <div class="notes"><span>Notatki</span></div></div>
    <footer class="a5-foot"><div class="qr">${q}</div><div class="src"><b>Oryginalny przepis: ${esc(r.source.name)}</b><i>${esc(srcShort)}</i></div><span class="pg">${pageNo != null ? pageNo + 1 : '2/2'}</span></footer>
  </section>`;
  return [p1, p2];
}

// ── szkielet HTML ──
function layout({ title, desc, prefix, body, bodyClass = '', extraHead = '', inlineStyle = '', script = true }) {
  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#E5322D">
<meta name="robots" content="noindex">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${prefix}assets/icon-192.png">
<link rel="manifest" href="${prefix}manifest.webmanifest">
<link rel="stylesheet" href="${prefix}assets/fonts.css">
<link rel="stylesheet" href="${prefix}assets/style.css">
<link rel="stylesheet" href="${prefix}assets/a5.css">
${extraHead}
<style>@page { size: A4 landscape; margin: 0 } ${inlineStyle}
@media print { body > *:not(.print-root) { display: none !important } .print-root { display: block !important } }</style>
</head>
<body class="${bodyClass}">
${body}
${script ? `<script src="${prefix}assets/app.js" defer></script>` : ''}
</body>
</html>`;
}

const footer = `<footer class="site wrap"><b>README.md</b> · Marcel's Cookbook<br>Przepisy i zdjęcia pochodzą z serwisów wskazanych przy każdym przepisie.</footer>`;

async function indexPage() {
  const banner = tileBanner(14, 1, { size: 100, gap: 10 });
  const chips = [`<button class="chip" data-f="all" aria-pressed="true">Wszystko <span class="n">${recipes.length}</span></button>`,
    ...byCat.map(c => `<button class="chip" data-f="${c.id}" aria-pressed="false">${catIcons[c.icon]}${esc(c.name)} <span class="n">${c.items.length}</span></button>`)].join('');
  const sections = byCat.map(c => `<section class="cat-section cat-${c.id}" id="${c.id}" data-cat="${c.id}">
    <div class="cat-head"><span class="ic">${catIcons[c.icon]}</span><h2>${esc(c.name)}</h2><span class="count">${c.items.length}</span></div>
    <div class="grid">${c.items.map(r => `<a class="card" href="przepis/${r.slug}/">
      <div class="ph"><img src="img/${r.slug}.jpg" alt="" loading="lazy"><span class="num">${String(r.n).padStart(2, '0')}</span></div>
      <div class="tx"><h3>${esc(r.title)}</h3><div class="tags"><span class="tag">${ui.globe}${esc(r.origin)}</span><span class="tag">${ui.clock}${esc(r.time)}</span></div></div></a>`).join('')}</div></section>`).join('');
  const body = `<div class="zig"></div><div class="banner">${banner}</div>
  <header class="hero wrap">
    <div class="kicker">Zbiór sprawdzonych przepisów</div>
    <h1 class="title">README<span class="md">.md</span></h1>
    <p class="subtitle">Marcel's Cookbook</p>
    <p class="lead">${recipes.length} przepisów: zupy, dania główne, dodatki i sałatki. Wybierz coś, zaznaczaj składniki na telefonie i gotuj.</p>
    <div class="book-box">
      <h2>Cała książka do druku</h2>
      <p>Wszystkie przepisy w jednym PDF-ie w formacie A5, po jednej kartce na przepis (dwie strony).</p>
      <div class="btns">
        <a class="btn primary" href="pdf/README.md-kolor.pdf">${ui.book}Kolorowa (PDF)</a>
        <a class="btn" href="pdf/README.md-czarno-biala.pdf">${ui.print}Czarno-biała, oszczędna (PDF)</a>
      </div>
    </div>
  </header>
  <main class="wrap">
    <nav class="filters" aria-label="Kategorie">${chips}</nav>
    ${sections}
  </main>
  <div class="banner">${tileBanner(14, 1, { size: 100, gap: 10, offset: 5 })}</div><div class="zig"></div>
  ${footer}`;
  fs.writeFileSync(path.join(OUT, 'index.html'), layout({ title: "README.md · Marcel's Cookbook", desc: 'Zbiór przepisów: zupy, dania główne, dodatki, sałatki.', prefix: '', body }));
}

async function recipePages() {
  for (let i = 0; i < ordered.length; i++) {
    const r = ordered[i], cat = catOf(r.category), prev = ordered[i - 1], next = ordered[i + 1];
    const prefix = '../../';
    const [p1, p2] = await a5Pages(r, { prefix });
    const ing = r.ingredients.map(g => `${g.group ? `<h3>${esc(g.group)}</h3>` : ''}<ul>${g.items.map(t => `<li><label><input type="checkbox"><span>${esc(t)}</span></label></li>`).join('')}</ul>`).join('');
    const body = `<div class="zig"></div>
    <div class="cat-${r.category} page-recipe">
    <div class="wrap">
      <div class="top"><a class="back" href="../../#${r.category}">${ui.back}Spis</a><a class="brand" href="../../">README<span>.md</span></a></div>
      <article>
        <div class="r-hero">
          <div class="ph"><img src="${prefix}img/${r.slug}.jpg" alt="${esc(r.title)}"></div>
          <div class="tx">
            <div class="kicker">${esc(cat.name)} · ${String(r.n).padStart(2, '0')}/${String(ordered.length).padStart(2, '0')}</div>
            <h1>${esc(r.title)}</h1>
            <div class="tags"><span class="tag">${ui.globe}${esc(r.origin)}</span><span class="tag">${ui.people}${esc(r.servings)}</span><span class="tag">${ui.clock}${esc(r.time)}</span></div>
            <p class="intro">${esc(r.intro)}</p>
          </div>
        </div>
        <div class="tools">
          <button class="btn" data-print="color">${ui.print}Drukuj (kolor)</button>
          <button class="btn" data-print="eco">${ui.print}Drukuj (oszczędnie, czarno-biało)</button>
          <button class="btn gold" id="wake" aria-pressed="false" hidden>${ui.sun}Nie gaś ekranu</button>
          <p class="hint">Wydruk: kartka A4 w poziomie z dwiema stronami A5. Złóż ją na pół, a dostaniesz kartkę A5. Po jednej stronie składniki, po drugiej przygotowanie.</p>
        </div>
        <div class="r-body">
          <section class="panel ing"><h2>Składniki</h2>${ing}</section>
          <section class="panel"><h2>Przygotowanie</h2>
            <ol class="steps">${r.steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>
            ${r.tips.length ? `<div class="tips"><h3>Wskazówki</h3><ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
            <a class="source" href="${esc(r.source.url)}" target="_blank" rel="noopener">${ui.link}<span><b>Oryginalny przepis</b><small>${esc(r.source.name)}</small></span></a>
          </section>
        </div>
        <nav class="pn">${prev ? `<a href="../${prev.slug}/"><small>← poprzedni</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}${next ? `<a href="../${next.slug}/"><small>następny →</small><b>${esc(next.title)}</b></a>` : '<span></span>'}</nav>
      </article>
    </div>
    </div>
    ${footer}
    <div class="print-root m-color"><div class="sheet">${p1}${p2}</div></div>`;
    const dir = path.join(OUT, 'przepis', r.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), layout({ title: `${r.title} · README.md`, desc: r.intro, prefix, body }));
  }
}

// ── książka PDF (A5): okładka, [dedykacja], spis treści, przepisy, strona końcowa ──
async function bookHtml({ prefix, dedication, rich }) {
  const siteQr = await qr(BASE_URL, { ec: 'M' });
  const cover = `<section class="a5 cover"><div class="band">${tileBanner(4, 2, { size: 100, gap: 8 })}</div>
    <div class="mid"><div class="k">Zbiór przepisów</div><h1 class="big">README<span class="md">.md</span></h1><div class="sub">Marcel's Cookbook</div>
    <div class="qrbox"><div class="qr">${siteQr}</div><p><b>Cała książka w telefonie</b>Zeskanuj kod, żeby otworzyć przepisy online.</p></div></div><div class="zig"></div></section>`;
  const ded = dedication ? `<section class="a5 ded"><div class="orn">${singleTile(3)}</div><div class="t">Dla Marcela</div><p>${esc(dedication)}</p></section>` : '';
  const firstRecipePage = dedication ? 4 : 3;
  let toc = '', pg = firstRecipePage;
  const pages = [];
  for (const c of byCat) {
    toc += `<h3>${esc(c.name)}</h3><ul class="toc-list">`;
    for (const r of c.items) {
      toc += `<li><b>${esc(r.title)}</b><span class="d"></span><span class="o">${esc(r.origin)}</span><span class="p">${pg}</span></li>`;
      pages.push(...await a5Pages(r, { prefix, pageNo: pg }));
      pg += 2;
    }
    toc += '</ul>';
  }
  const tocPage = `<section class="a5 toc"><header class="a5-head"><div class="a5-kicker">README.md</div><h1>Spis treści</h1></header>
    <div class="a5-body">${toc}</div>
    <footer class="a5-foot"><span>README.md · Marcel's Cookbook</span><span class="pg">${dedication ? 3 : 2}</span></footer></section>`;
  const credits = `<section class="a5 toc"><header class="a5-head"><div class="a5-kicker">README.md</div><h1>Źródła</h1></header>
    <div class="a5-body"><ul class="toc-list">${ordered.map(r => `<li><b>${esc(r.title)}</b><span class="d"></span><span class="o">${esc(r.source.name)}</span></li>`).join('')}</ul>
    <p class="a5-intro" style="margin-top:5mm">Przepisy zostały ujednolicone do wspólnego układu. Oryginały (z autorami i zdjęciami) znajdziesz pod kodem QR przy każdym przepisie.</p></div>
    <footer class="a5-foot"><div class="qr">${siteQr}</div><div class="src"><b>Wersja online</b><i>${esc(BASE_URL.replace(/^https:\/\//, ''))}</i></div><span class="pg">${pg}</span></footer></section>`;
  return [cover, ded, tocPage, ...pages, credits].join('\n');
}

async function writeBook() {
  const css = `@page { size: 148mm 210mm; margin: 0 } .a5 { break-after: page; page-break-after: always } body { margin: 0; background: #fff }`;
  const pub = await bookHtml({ prefix: '', dedication: null });
  fs.writeFileSync(path.join(OUT, '_book.html'), layout({ title: 'Książka', desc: '', prefix: '', body: `<div class="print-root m-color" id="root">${pub}</div>`, inlineStyle: css + '.print-root{display:block!important}', script: false }).replace('@page { size: A4 landscape; margin: 0 }', ''));
  fs.mkdirSync(PRIV, { recursive: true });
  const priv = await bookHtml({ prefix: '../docs/', dedication: CONFIG.dedication, rich: true });
  fs.writeFileSync(path.join(PRIV, '_ksiazka.html'), layout({ title: 'Książka (prywatna)', desc: '', prefix: '../docs/', body: `<div class="print-root m-color m-rich" id="root">${priv}</div>`, inlineStyle: css + '.print-root{display:block!important}', script: false }).replace('@page { size: A4 landscape; margin: 0 }', ''));
}

async function pwa() {
  fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
    name: "README.md · Marcel's Cookbook", short_name: 'README.md', start_url: './', scope: './', display: 'standalone', background_color: '#FFF3DF', theme_color: '#E5322D', lang: 'pl',
    icons: [{ src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
  }, null, 1));
  const files = [];
  (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (!/\.(pdf)$|^[_.]|sw\.js$/.test(f.name)) files.push(path.relative(OUT, p).replace(/\\/g, '/')); } })(OUT);
  const sw = fs.readFileSync(path.join(SRC, 'sw.js'), 'utf8').replace('__FILES__', JSON.stringify(files.map(f => f.endsWith('index.html') ? f.replace(/index\.html$/, '') || './' : f))).replace('__VER__', String(Date.now()));
  fs.writeFileSync(path.join(OUT, 'sw.js'), sw);
}

// ── start ──
fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'pdf'), { recursive: true });
buildFonts();
await buildImages();
await buildIcons();
cp(path.join(SRC, 'style.css'), path.join(OUT, 'assets/style.css'));
cp(path.join(SRC, 'a5.css'), path.join(OUT, 'assets/a5.css'));
cp(path.join(SRC, 'app.js'), path.join(OUT, 'assets/app.js'));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
await indexPage();
await recipePages();
await writeBook();
await pwa();
console.log('OK: zbudowano', recipes.length, 'przepisów →', OUT);
