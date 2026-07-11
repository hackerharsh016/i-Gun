const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
  await page.goto('https://localhost:5173', { waitUntil: 'networkidle' }).catch(e => console.log('Navigation Error:', e));
  await page.waitForTimeout(3000);
  await browser.close();
})();
