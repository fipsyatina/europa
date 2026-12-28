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
    page.setDefaultTimeout(10000);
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
    const click = (x) => page.locator(x).click(),
      get = (x) => page.locator(x),
      see = async (x) => {
        await frames();
        await page.screenshot({ path: __dirname + '/tmpweb' + '/' + x + '.png' });
      };
    await page.goto(url);
    await frames();
    assert.equal(await get('#yields button').count(), 7);
    await see('Europa-EN');
    await page.keyboard.press('/');
    const suggestions = await get('#results [data-result] b').allTextContents();
    assert.ok(suggestions.includes('Lisbon') && suggestions.includes('Bologna'));
    assert.equal(new Set(suggestions).size, suggestions.length);
    await page.keyboard.press('Escape');
    await click('#lenses');
    assert.equal(await get('#lensList .lens').count(), 55);
    await see('Lenses');
    await click('#lensList [data-set="prices"]');
    await get('#when').selectOption('2023');
    assert.match(page.url(), /year=2023/);
    await page.reload();
    await frames();
    assert.equal(await get('#when').inputValue(), '2023');
    await click('#legend .hist button:not(:disabled):nth-child(1)');
    await frames();
    assert.match(page.url(), /bin=0/);
    await click('#home');
    await click('#layers');
    await click('[data-toggle="rail"]');
    await click('[data-toggle="water"]');
    await click('#layers');
    await click('#home');
    await click('#reports');
    const f = page.frameLocator('#report');
    await f.locator('#va').waitFor();
    const checkPair = async (a, b) => {
      assert.equal(await f.locator('#a').inputValue(), a);
      assert.equal(await f.locator('#b').inputValue(), b);
    };
    await checkPair('PT', 'DK');
    assert.equal(await f.locator('#va').innerText(), '85.9');
    await see('Report');
    assert.equal(await f.locator('html').getAttribute('lang'), 'en');
    assert.equal(await f.locator('#vb').innerText(), '141.6');
    await f.locator('#amount').fill('250');
    assert.match(await f.locator('#receipt').innerText(), /214\.75/);
    await f.locator('[data-view="table"]').click();
    await f.locator('#query').fill('Ukraine');
    assert.equal(await f.locator('#table tbody tr').count(), 1);
    await f.locator('[data-view="scatter"]').click();
    assert.ok((await f.locator('#map circle').count()) > 30);
    await f.locator('[data-story="1"]').click();
    await checkPair('CZ01', 'AT13');
    assert.match(await f.locator('#va').innerText(), /192%/);
    await f.locator('[data-story="2"]').click();
    await checkPair('BE', 'FI');
    assert.match(await f.locator('#title').innerText(), /turnout/i);
    await f.locator('[data-id="seat0"]').click();
    assert.match(await f.locator('#title').innerText(), /EPP/);
    assert.doesNotMatch(await f.locator('body').innerText(), /[\u0400-\u052F]/);
    await click('#close');
    await click('#layers');
    await click('.layerMore summary');
    await click('[data-op="examples"]');
    await f.locator('#exNo').waitFor();
    await checkPair('MT', 'NL');
    assert.equal(await f.locator('#exNo').innerText(), '1 / 239');
    await click('#close');
    for (const k of ['png', 'csv']) {
      await click('#share');
      const [d] = await Promise.all([
        page.waitForEvent('download'),
        click('[data-op="' + k + '"]'),
      ]);
      const b = fs.readFileSync(await d.path());
      if (k === 'png') assert.ok(b.byteLength > 15000);
      else assert.equal(b.toString().split('\r\n').length, 51);
      if (k === 'csv') {
        assert.match(b.toString(), /Ukraine/);
        assert.doesNotMatch(b.toString(), /[\u0400-\u052F]/);
      }
      console.log(k, b.byteLength);
    }
    await page.keyboard.press('/');
    await get('#search').fill('Kyiv');
    await page.keyboard.press('Enter');
    assert.match(await get('#card').innerText(), /KYIV|Kyiv/);
    await see('Kyiv');
    await click('#home');
    await get('#search').fill('Київ');
    await page.keyboard.press('Enter');
    assert.match(await get('#card').innerText(), /Kyiv/i);
    await click('#home');
    await get('#search').fill('Wroclaw');
    await page.keyboard.press('Enter');
    assert.match(await get('#card').innerText(), /Wroc[lł]aw/i);
    await click('#home');
    await get('#search').fill('PL51');
    await page.keyboard.press('Enter');
    assert.match(await get('#card').innerText(), /Dolno/i);
    await click('#home');
    await click('#about');
    assert.match(await get('#modalContent').innerText(), /Europe Up Close/);
    await click('#close');
    await click('#help');
    assert.match(await get('#modalContent').innerText(), /Drag/);
    await click('#close');
    await click('#home');
    await frames();
    await page.mouse.move(400, 370);
    await page.mouse.down();
    await page.mouse.move(430, 370, { steps: 5 });
    await page.mouse.up();
    await page.waitForFunction(() => location.hash.includes('x='));
    await page.mouse.wheel(0, -95);
    await page.waitForFunction(() => location.hash.includes('z='));
    await page.mouse.move(3, 3);
    await click('#home');
    await click('#quick [data-set=population]');
    await see('People');
    await click('#lenses');
    await click('#lensList [data-set="rgdp"]');
    await see('Regions');
    await click('#home');
    await click('#lenses');
    const ids = await get('.lens').evaluateAll((a) => a.map((x) => x.dataset.set));
    assert.equal(new Set(ids).size, 55);
    await page.evaluate(async (ids) => {
      for (const id of ids) {
        const b = document.querySelector('#lensList [data-set="' + id + '"]');
        b.click();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const leg = document.querySelector('#legend');
        if (
          leg.hidden !== (id === 'terrain') ||
          (!leg.hidden && /NaN|undefined|[\u0400-\u052F]/.test(leg.innerText))
        )
          throw Error(id);
        if (id !== 'terrain' && !document.querySelector('#legend .hist button:not(:disabled)'))
          throw Error('Missing histogram ' + id);
      }
    }, ids);
    console.log(ids.length, 'map modes verified');
    for (const [w, h] of [
      [1280, 720],
      [968, 700],
      [780, 720],
      [390, 844],
      [320, 624],
      [844, 390],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      await click('#home');
      await frames();
      if (w === 390 || w === 1280 || w === 320) await see('W' + w);
      const dock = await get('#dock').boundingBox();
      assert.ok(dock.x >= 0 && dock.x + dock.width <= w + 1, [w, JSON.stringify(dock)].join(' '));
      const last = await get('#lenses').boundingBox();
      assert.ok(last.x + last.width <= w, [w, last.x + last.width].join(':'));
      await click('#lenses');
      await click('#lensList [data-set="gdp_pc"]');
      await frames();
      assert.ok(await get('#legend').isVisible());
      if (w === 390) {
        await get('#search').fill('Kyiv');
        await page.keyboard.press('Enter');
        await see('KyivMobile');
        await click('#card [data-op="report"]');
        await f.locator('#va').waitFor();
        await see('MobileReport');
        await click('#close');
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS. Offline startup, UI, city search, export, reports, responsive viewport.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
