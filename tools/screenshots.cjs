// Capture the actual application without network access or browser chrome.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;
const output = path.join(root, 'docs/screenshots');
fs.mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1540, height: 912 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(7500);
    const settle = () =>
      page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))),
      );
    const click = (selector) => page.locator(selector).first().click();
    async function view(fragment = '') {
      await page.mouse.move(2, 2);
      await page.goto(url + '#' + fragment);
      await settle();
    }
    async function photo(name) {
      await settle();
      await page.screenshot({ path: path.join(output, name + '.jpg'), type: 'jpeg', quality: 94 });
      console.log(name, page.url().split('#')[1] || 'overview');
    }
    const find = async (q) => {
      await page.fill('#search', q);
      await page.keyboard.press('Enter');
      await settle();
    };
    await view();
    await photo('europe');
    await view('l=population&z=1&lock=1');
    await photo('population');
    await view();
    await find('Spain');
    await click('[data-inside="ES"]');
    await photo('spain');
    await view('l=life&year=2024&x=451&y=369&z=0.93');
    await photo('life-expectancy');
    await view('l=prices&year=2024&x=451&y=369&z=1.1');
    await photo('consumer-prices');
    await view('l=loc2_gdp_pc&x=421&y=382&z=1.65&lock=1');
    await photo('regional-gdp');
    await view('l=loc3_gdp_pc&x=411&y=488&z=12&place=ITH5&lock=1');
    await photo('emilia-romagna');
    await view('l=loc3_population&x=282&y=520&z=11&place=ES51&lock=1');
    await photo('catalonia');
    await view('l=loc4_population&x=322&y=392&z=3.65&lock=1');
    await photo('cities');
    await view();
    await find('Bologna');
    await photo('bologna');
    await click('[data-localcompare]');
    await page.locator('#compareWith').selectOption('G3176959'); // Florence
    await photo('bologna-florence');
    await click('#close');
    await view('x=450&y=196&z=2.5&place=SE');
    await page.hover('#yields [data-set=research] svg');
    await page.locator('#hint').waitFor();
    await photo('sweden-research');
    await view();
    await page.setViewportSize({ width: 1540, height: 1012 });
    await click('#reports');
    const f = page.frameLocator('#report');
    await f.locator('#va').waitFor();
    await photo('portugal-denmark');
    await f.locator('[data-story="2"]').click();
    await photo('belgium-finland');
    await f.locator('#explore').click();
    await f.locator('#exNo').waitFor();
    await photo('food-prices');
    await click('#close');
    await page.setViewportSize({ width: 1540, height: 912 });
    await view();
    await click('#lenses');
    await photo('lenses');
    await click('#menu .close');
    await page.setViewportSize({ width: 430, height: 900 });
    await view('z=1.2&x=375&y=415');
    await photo('phone-terrain');
    await view('l=loc3_density&x=346&y=377&z=4.8&lock=1');
    await photo('phone-density');
    await view();
    await find('Tallinn');
    await photo('phone-tallinn');
    if (errors.length) throw Error(errors.join(', '));
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
