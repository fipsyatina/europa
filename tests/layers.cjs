// Check the offline atlas on both touch and pointer devices.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const [width, height, touch] of [
      [1440, 875, false],
      [390, 844, true],
    ]) {
      const p = await browser.newPage({
        offline: true,
        viewport: { width, height },
        hasTouch: touch,
        isMobile: touch,
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('request', (r) => {
        if (/^https?:/.test(r.url())) errors.push(r.url());
      });
      p.setDefaultTimeout(4800);
      const ui = (s) => p.locator(s).first();
      const click = (s) => (touch ? ui(s).tap() : ui(s).click());
      const key = (k) => p.keyboard.press(k);
      const tick = () =>
        p.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))),
        );
      const param = (k) => new URLSearchParams(new URL(p.url()).hash.slice(1)).get(k);
      const checked = async (k) =>
        (await ui('[data-toggle=' + k + ']').getAttribute('aria-checked')) === 'true';
      async function find(q) {
        await p.fill('#search', q);
        await key('Enter');
        await tick();
      }
      async function fits(s) {
        const [x, y, over] = await ui(s).evaluate((e) => {
          const r = e.getBoundingClientRect();
          return [
            Math.min(r.left, innerWidth - r.right),
            Math.min(r.top, innerHeight - r.bottom),
            e.scrollWidth - e.clientWidth,
          ];
        });
        assert.ok(x >= -1 && y >= -1 && over <= 1, s + ' ' + [x, y, over]);
      }
      async function changedPixels(save = false) {
        await tick();
        return p.evaluate((save) => {
          const c = document.getElementById('atlas');
          // Compare strong color changes and tolerate rasterization differences
          // when Chromium switches rendering backends after a canvas readback.
          const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          if (save) window.referencePixels = data;
          let n = 0;
          for (let i = 0; i < data.length; i += 4) {
            for (let j = 0; j < 3; j++) {
              if (Math.abs(data[i + j] - window.referencePixels[i + j]) > 85) {
                n++;
                break;
              }
            }
          }
          return n;
        }, save);
      }
      await p.goto(url + '#x=318&y=359&z=6&cities=0&sites=0');
      await tick();
      await click('#layers');
      assert.equal(await p.locator('#menu [role=switch]').count(), 12);
      assert.equal(await checked('airports'), false);
      await fits('#menu');
      await changedPixels(true);
      for (const k of ['rail', 'roads', 'ferries']) {
        await click('[data-toggle=' + k + ']');
        assert.equal(await checked(k), true);
        assert.equal(param(k), '1');
        const changed = await changedPixels();
        assert.ok(changed > 25, 'Missing ' + k + ' ' + changed);
        await click('[data-toggle=' + k + ']');
        const restored = await changedPixels();
        assert.ok(restored < changed / 4, 'Failed to remove ' + k + ' ' + restored + '/' + changed);
      }
      await click('[data-preset=transport]');
      for (const k of ['rail', 'roads', 'ferries', 'ports', 'airports'])
        assert.ok(await checked(k));
      await click('[data-detail=main]');
      await changedPixels(true);
      await click('[data-detail=all]');
      assert.ok((await changedPixels()) > 25);
      assert.equal(param('detail'), 'all');
      await p.reload();
      await tick();
      await click('#layers');
      assert.equal(await ui('[data-detail=all]').getAttribute('aria-pressed'), 'true');
      await click('[data-preset=sights]');
      assert.equal(param('detail'), null);
      assert.ok(await checked('landmarks'));
      await click('#layers');
      await click('#symbols');
      assert.equal(param('landmarks'), null);
      await click('#symbols');
      assert.equal(param('landmarks'), '1');
      assert.equal(param('ports'), '0');
      await find('Eiffel Tower');
      assert.match(await ui('#card').innerText(), /Eiffel Tower/);
      const site = param('site');
      assert.ok(site);
      await p.reload();
      await tick();
      assert.equal(param('site'), site);
      assert.match(await ui('#card').innerText(), /Wikidata/);
      await fits('#card');
      await click('#card [data-op=nearby]');
      await click('[data-kind=a]');
      await fits('#modal section');
      assert.equal(await p.locator('#nearResults button').count(), 12);
      await click('#nearResults button');
      assert.match(await ui('#card').innerText(), /Airport/i);
      await find('AMS');
      assert.match(await ui('#card').innerText(), /Schiphol/);
      await click('#layers');
      await click('[data-toggle=airports]');
      assert.equal(param('site'), null);
      assert.ok(await ui('#card').isHidden());
      await click('[data-preset=atlas]');
      await click('#layers');
      await click('#home');
      assert.ok(!new URL(p.url()).hash);
      await click('#lenses');
      await click('#menu [data-set=loc3_density]');
      await click('#layers');
      await click('#menu [data-op=ranks]');
      await fits('#modal section');
      await ui('#rankCountry').selectOption('ES');
      assert.equal(await ui('#rankMetric').inputValue(), 'loc3_density');
      await click('#rankBottom');
      await click('.rank-row');
      assert.match(param('place'), /^ES/);
      assert.equal(param('l'), 'loc3_density');
      await click('#home');
      if (!touch) {
        await key('m');
        await key('Escape');
        assert.ok(await ui('#menu').isHidden());
        await key('n');
        assert.match(await ui('#modalTitle').innerText(), /Explore nearby/i);
        await key('Escape');
        await key('k');
        await ui('#rankMetric').selectOption('eu');
        assert.equal(await ui('.rank-row:nth-child(27) .rank-number').innerText(), '1');
        assert.equal(await ui('.rank-row:nth-child(28) .rank-number').innerText(), '28');
        await key('Escape');
      } else {
        for (const [w, h] of [
          [320, 624],
          [844, 390],
        ]) {
          await p.setViewportSize({ width: w, height: h });
          await click('#layers');
          await click('[data-preset=transport]');
          await fits('#menu');
          await fits('#dock');
          await click('#menu [data-op=nearby]');
          await fits('#modal section');
          await click('#close');
        }
      }
      assert.deepEqual(errors, []);
      console.log(
        'PASS',
        width,
        'offline layers, density, markers, presets, links, nearby, rankings',
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
