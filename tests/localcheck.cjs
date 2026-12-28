const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict');
const out = path.resolve(__dirname, '..'),
  url = pathToFileURL(out + '/index.html').href;
(async () => {
  fs.mkdirSync(path.join(__dirname, 'tmpweb'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1440, height: 875 } });
    const errors = [];
    page.setDefaultTimeout(5500);
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(String(e));
    });
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const frames = () =>
      page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))),
      );
    const click = (x) => page.locator(x).first().click(),
      get = (x) => page.locator(x).first(),
      see = async (x) => {
        await page.mouse.move(1, 1);
        await frames();
        await page.screenshot({ path: __dirname + '/tmpweb/' + x + '.png' });
        console.log(
          x,
          page.url().split('#')[1],
          (await get('#card').innerText()).slice(0, 98).replaceAll('\n', ' '),
        );
      };
    const find = async (s) => {
      await get('#search').fill(s);
      await page.keyboard.press('Enter');
      await frames();
    };
    await page.goto(url);
    await frames();
    await find('Poland');
    await click('[data-inside="PL"]');
    await see('Poland');
    await click('[data-place="PL51"]');
    await see('Silesia');
    await click('[data-inside="PL51"]');
    await see('Districts');
    await click('[data-place="PL514"]');
    await see('PL514');
    await find('Wroclaw');
    await see('Wroclaw');
    assert.match(await get('#card').innerText(), /672,579/);
    await page.reload();
    await frames();
    assert.match(await get('#card').innerText(), /672,579/);
    await click('[data-localcompare]');
    await see('Compare');
    await click('#close');
    await click('[data-level="4"]');
    await see('Cities');
    await click('[data-dismiss=card]');
    await get('#localMetric').selectOption('loc4_TT1057I');
    await see('CityLens');
    await click('#home');
    await find('Bytom');
    await see('Bytom');
    assert.match(await get('#card').innerText(), /143,853/);
    await click('#home');
    await find('Ukraine');
    await click('[data-inside="UA"]');
    await see('Ukraine');
    await click('[data-place="UA-46"]');
    await see('LvivOblast');
    await click('[data-inside="UA-46"]');
    await see('Raions');
    await find('Львів');
    await see('Lviv');
    assert.match(await get('#card').innerText(), /717,273/);
    await click('#home');
    await click('#quick [data-set=population]');
    for (let i = 0; i < 4; i++) await click('[data-zoom="1"]');
    await see('Auto');
    assert.match(page.url(), /loc3_population/);
    const [d] = await Promise.all([
      page.waitForEvent('download'),
      (async () => {
        await click('#share');
        await click('[data-op=csv]');
      })(),
    ]);
    const csv = fs.readFileSync(await d.path()).toString();
    assert.match(csv, /Wrocław/);
    assert.match(csv, /UA4606/);
    console.log('csv', csv.split('\r\n').length);
    for (const l of [2, 3, 4]) {
      await click('[data-level="' + l + '"]');
      const ids = await page
        .locator('#localMetric option')
        .evaluateAll((nodes) => nodes.map((x) => x.value));
      for (const id of ids) {
        await get('#localMetric').selectOption(id);
        await frames();
        assert.doesNotMatch(await get('#legend').innerText(), /NaN|undefined/);
        assert.ok(await page.locator('.hist button:not(:disabled)').count());
      }
      console.log(l, ids.length, 'indicators verified');
    }
    for (const [w, h] of [
      [390, 844],
      [320, 624],
      [844, 390],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      await click('#home');
      await frames();
      await find('Wrocław');
      await see('MobileW' + w);
      await click('[data-place=PL51]');
      await see('MobileR' + w);
      await click('[data-inside=PL51]');
      await click('[data-dismiss=card]');
      await see('MobileD' + w);
      const el = await get('#levels').boundingBox();
      assert.ok(el.width + el.x < w - 36);
      assert.ok(await get('#levels').evaluate((e) => e.scrollWidth <= e.clientWidth));
    }
    assert.deepEqual(errors, []);
    console.log('LOCAL PASS');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
