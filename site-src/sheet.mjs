// Test wydruku arkusza A4 z przepisu: node site-src/sheet.mjs <slug> <tryb> <plik.pdf>
import puppeteer from 'puppeteer-core'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [slug, mode, out] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const p = await b.newPage();
await p.goto(pathToFileURL(path.join(ROOT, 'docs/przepis', slug, 'index.html')).href, { waitUntil: 'networkidle0' });
await p.evaluate(m => { document.querySelector(`[data-print="${m}"]`).click; const r = document.querySelector('.print-root'); r.classList.remove('m-color', 'm-eco'); r.classList.add('m-' + m); return document.fonts.ready; }, mode);
await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
const n = await p.evaluate(() => 0);
await b.close();
