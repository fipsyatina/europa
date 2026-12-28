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
    await find('Ukraine');
    await click('[data-inside="UA"]');
    await photo('ukraine');
    await view('l=life&year=2024&x=451&y=369&z=0.93');
    await photo('life-expectancy');
    await view('l=prices&year=2024&x=451&y=369&z=1.1');
    await photo('consumer-prices');
    await view('l=loc2_gdp_pc&x=421&y=382&z=1.65&lock=1');
    await photo('regional-gdp');
    await view('l=loc3_gdp_pc&x=473&y=378&z=10&place=PL51&lock=1');
    await photo('lower-silesia');
    await view('l=loc3_population&x=562&y=391&z=9.6&place=UA-46&lock=1');
    await photo('lviv-districts');
    await view('l=loc4_population&x=365&y=389&z=3.45&lock=1');
    await photo('cities');
    await view();
    await find('Wroclaw');
    await photo('wroclaw');
    await click('[data-localcompare]');
    await photo('compare-cities');
    await click('#close');
    await view('x=529.8&y=362&z=2.8&place=PL');
    await page.hover('#yields [data-set=research] svg');
    await page.locator('#hint').waitFor();
    await photo('poland-research');
    await view();
    await click('#reports');
    const f = page.frameLocator('#report');
    await f.locator('#va').waitFor();
    await photo('report');
    await f.locator('[data-story="2"]').click();
    await photo('turnout');
    await click('#close');
    await view();
    await click('#lenses');
    await photo('lenses');
    await click('#menu .close');
    await page.setViewportSize({ width: 430, height: 900 });
    await view('z=1.2&x=485&y=386');
    await photo('phone-terrain');
    await view('l=loc3_density&x=423&y=399&z=4.8&lock=1');
    await photo('phone-density');
    await view();
    await find('Lviv');
    await photo('phone-lviv');
    if (errors.length) throw Error(errors.join(', '));
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
