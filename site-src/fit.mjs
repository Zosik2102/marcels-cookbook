// Dobiera rozmiar czcionki tak, żeby każda strona A5 mieściła się bez ucinania. Zapisuje fit.json.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';
import * as nodefs from 'fs';
const BROWSER = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => nodefs.existsSync(p));
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true });
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(ROOT, 'docs/_book.html')).href, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
const res = await page.evaluate(() => {
  const out = {}, warn = [];
  const root = document.getElementById('root');
  for (const mode of ['color', 'eco']) {
    root.classList.remove('m-color', 'm-eco'); root.classList.add('m-' + mode);
    document.querySelectorAll('.a5.p1, .a5.p2').forEach(el => {
      const body = el.querySelector('.a5-body');
      const slug = el.querySelector('.a5-foot .qr') ? null : null;
      const idx = [...document.querySelectorAll('.a5.p1, .a5.p2')].indexOf(el);
      let size = 11.5, ok = false;
      for (; size >= 7.25; size -= 0.25) {
        el.style.setProperty(`--fs-${mode}`, size + 'pt');
        if (body.scrollHeight <= body.clientHeight + 1) { ok = true; break; }
      }
      out[idx + '|' + mode] = ok ? size : 7.25;
      if (!ok) warn.push(idx + '|' + mode);
    });
  }
  return { out, warn };
});
const { recipes } = await import('./recipes.mjs');
const cats = (await import('./recipes.mjs')).categories.map(c => c.id);
const ordered = cats.flatMap(c => recipes.filter(r => r.category === c));
const fit = {};
for (const [k, v] of Object.entries(res.out)) {
  const [idx, mode] = k.split('|'); const r = ordered[Math.floor(idx / 2)]; fit[`${r.slug}|${(idx % 2) + 1}|${mode}`] = v;
}
// jeden rozmiar na przepis i tryb (obie strony spójne), maksymalnie 10,5 pt
for (const r of ordered) for (const m of ['color','eco']) { const v = Math.min(10.5, fit[`${r.slug}|1|${m}`], fit[`${r.slug}|2|${m}`]); fit[`${r.slug}|1|${m}`] = v; fit[`${r.slug}|2|${m}`] = v; }
fs.writeFileSync(path.join(ROOT, 'fit.json'), JSON.stringify(fit, null, 1));
console.log('fit.json zapisany', Object.keys(fit).length, 'wpisów; za długie:', res.warn.length ? res.warn : 'brak');
for (const r of ordered) console.log(r.slug.padEnd(26), 'p1', fit[`${r.slug}|1|color`], '/', fit[`${r.slug}|1|eco`], ' p2', fit[`${r.slug}|2|color`], '/', fit[`${r.slug}|2|eco`]);
await browser.close();
