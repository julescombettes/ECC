// shots.js — screenshot each .page to PNG for visual QA
/* global document */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null; // 1-based page numbers
  const htmlPath = path.join(__dirname, '..', 'portefeuille.html');
  const outDir = path.join(__dirname, '..', 'shots');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] });
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; });
  const n = await page.evaluate(() => document.querySelectorAll('.page').length);
  for (let i = 0; i < n; i++) {
    if (only && !only.includes(i + 1)) continue;
    const el = page.locator('.page').nth(i);
    const f = path.join(outDir, `p${String(i + 1).padStart(2, '0')}.png`);
    await el.screenshot({ path: f });
  }
  await browser.close();
  console.log('shots written to', outDir);
})().catch(e => { console.error(e); process.exit(1); });
