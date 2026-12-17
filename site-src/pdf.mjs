// Generuje PDF-y książki (A5): publiczne (kolor, czarno-biały) i prywatne do laminowania.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true });
async function make(file, classes, out) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(file).href, { waitUntil: 'networkidle0' });
  await page.evaluate(c => { const r = document.getElementById('root'); r.className = 'print-root ' + c; return document.fonts.ready; }, classes);
  await page.pdf({ path: out, width: '148mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  await page.close();
  console.log('PDF:', path.relative(ROOT, out), (fs.statSync(out).size / 1024 / 1024).toFixed(1) + ' MB');
}
await make(path.join(ROOT, 'docs/_book.html'), 'm-color', path.join(ROOT, 'docs/pdf/README.md-kolor.pdf'));
await make(path.join(ROOT, 'docs/_book.html'), 'm-eco', path.join(ROOT, 'docs/pdf/README.md-czarno-biala.pdf'));
await make(path.join(ROOT, 'druk-prywatny/_ksiazka.html'), 'm-color m-rich', path.join(ROOT, 'druk-prywatny/README.md-do-laminowania.pdf'));
await browser.close();
