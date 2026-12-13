// Makes the downloadable PDF of the CV from the classic page's print layout.
// Runs after `vite build` (npm run pdf), and writes into dist/ so it's deployed
// with the site. Needs Playwright's Chromium: `npx playwright install chromium`.
import { writeFile } from 'node:fs/promises';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { cvData } from '../../src/data/cvData.js';

const { about } = cvData;
const file = `${about.name.replace(/\s+/g, '-')}-CV.pdf`;

const server = await preview({ preview: { port: 0, strictPort: false }, logLevel: 'warn' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();

try {
  const page = await browser.newPage({ colorScheme: 'light' });
  // A fresh visitor: no saved theme, no secrets found.
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `
      <div style="width:100%;padding:0 14mm;font:9px sans-serif;color:#777;display:flex;justify-content:space-between">
        <span>${about.name} · CV</span>
        <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
      </div>`,
    tagged: true,
    outline: true,
  });
  await writeFile(new URL(`../../dist/${file}`, import.meta.url), pdf);
  console.log(`Wrote dist/${file} (${Math.round(pdf.length / 1024)} KB)`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
