// Podgląd stron książki jako PNG (do kontroli wyglądu): node site-src/shots.mjs <klasy> <katalog> <indeksy...>
import puppeteer from 'puppeteer-core';
import * as nodefs from 'fs';
const BROWSER = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => nodefs.existsSync(p));
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [classes, outDir, ...idx] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const b = await puppeteer.launch({ executablePath: BROWSER, headless: true });
const p = await b.newPage();
await p.setViewport({ width: 560, height: 794, deviceScaleFactor: 1.5 });
await p.goto(pathToFileURL(path.join(ROOT, 'docs/_book.html')).href, { waitUntil: 'networkidle0' });
await p.evaluate(c => { document.getElementById('root').className = 'print-root ' + c; return document.fonts.ready; }, classes);
const els = await p.$$('.a5');
for (const i of idx) await els[+i].screenshot({ path: path.join(outDir, `p${i}.png`) });
await b.close();
