// render.js — HTML -> PDF via headless Chromium (Playwright)
/* global document */
'use strict';
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const htmlPath = path.join(__dirname, '..', 'portefeuille.html');
  const pdfPath = path.join(__dirname, '..', 'PortefeuilleAnalyse.pdf');
  const browser = await chromium.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] });
  const page = await browser.newPage();
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; });
  await page.pdf({
    path: pdfPath,
    width: '210mm', height: '297mm',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
  });
  await browser.close();
  console.log('Wrote', pdfPath);
})().catch(e => { console.error(e); process.exit(1); });
