import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:4173';
await fs.mkdir('screenshots', { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--no-proxy-server']
});
const results = [];
for (const [name, viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:390,height:844}]]) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(baseURL, { waitUntil:'networkidle' });
  await page.screenshot({ path:`screenshots/${name}-hero.png` });
  await page.screenshot({ path:`screenshots/${name}.png`, fullPage:true });
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  const info = await page.evaluate(() => ({ title:document.title, lang:document.documentElement.lang, canvas:document.querySelectorAll('canvas').length, h1:document.querySelectorAll('h1').length, overflow:document.documentElement.scrollWidth > document.documentElement.clientWidth }));
  if (name === 'mobile') { await page.locator('.menu-toggle').click(); info.menuOpen = await page.locator('.site-nav').evaluate(el => el.classList.contains('open')); }
  results.push({ name, ...info, pageErrors:errors, accessibilityViolations:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,html:n.html}))})) });
  await context.close();
}
await browser.close();
console.log(JSON.stringify(results,null,2));
if(results.some(r=>r.pageErrors.length||r.accessibilityViolations.length||r.overflow||r.h1!==1||!r.menuOpen&&r.name==='mobile')) process.exitCode=1;
