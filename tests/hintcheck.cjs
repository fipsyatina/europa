// Run after build.py. Values are independent fixtures for the bundled country and local data.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const metrics = {
  population: [/population/i, /total|combined/i, /2024/, /847,395,155/],
  renewables: [/renewable/i, /median/i, /2021/, /38\.2/],
  gdp_growth: [/growth/i, /median/i, /2024/, /3(?:\.0)?\s*%/],
  gdp_pc: [/per capita|per person|per resident/i, /median/i, /2024/, /30,679/],
  research: [/research|R&D/i, /median/i, /2023/, /1\.49/],
  life: [/life expectancy/i, /median/i, /2024/, /80\.8/],
  unemployment: [/unemployment/i, /median/i, /2024/, /5\.4/],
};
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const p = await browser.newPage({ offline: true, viewport: { width: 1440, height: 875 } });
    p.setDefaultTimeout(5000);
    const errors = [],
      get = (x) => p.locator(x),
      hint = get('#hint');
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await p.goto(url);
    assert.equal(await hint.count(), 1);
    assert.equal(await hint.getAttribute('role'), 'tooltip');
    const hidden = () => hint.waitFor({ state: 'hidden' });
    const leave = async () => {
      await p.mouse.move(10, 250);
      await hidden();
    };
    async function check(patterns) {
      await hint.waitFor({ state: 'visible' });
      const text = (await hint.innerText()).replace(/\s+/g, ' ').trim();
      assert.match(text, /[a-z]{3}/i);
      assert.doesNotMatch(text, /undefined|NaN|\[object|[\u0400-\u052f]/);
      for (const pattern of patterns) assert.match(text, pattern);
      const rect = await hint.evaluate((e) => {
        const { left, top, right, bottom } = e.getBoundingClientRect();
        return [
          left,
          top,
          innerWidth - right,
          innerHeight - bottom,
          e.clientWidth - e.scrollWidth,
          e.clientHeight - e.scrollHeight,
        ];
      });
      assert.ok(
        rect.every((x) => x >= -1),
        'Hint clipped ' + rect + ' ' + text,
      );
    }
    const hover = async (sel, ...patterns) => {
      await get(sel).hover();
      await check(patterns);
      await leave();
    };
    const find = async (q) => {
      await get('#search').fill(q);
      await p.keyboard.press('Enter');
      await get('#card').waitFor();
    };
    const top = (id) => '#yields [data-set="' + id + '"]';
    await hidden();
    assert.equal(await get('#yields button').count(), 7);
    for (const [id, patterns] of Object.entries(metrics)) {
      const sel = top(id);
      await hover(sel + ' svg', ...patterns);
      // Target the rendered number separately, not the centre of its button or icon.
      const [x, y] = await get(sel).evaluate((button) => {
        const nodes = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = nodes.nextNode()))
          if (/\d/.test(n.data) && !n.parentElement.closest('svg')) {
            const r = document.createRange();
            r.selectNodeContents(n);
            const b = r.getBoundingClientRect();
            return [b.x + b.width / 2, b.y + b.height / 2];
          }
        throw Error('Missing numeric label ' + button.dataset.set);
      });
      await p.mouse.move(x, y);
      await check(patterns);
      await leave();
    }
    await get('#home').focus();
    await p.keyboard.press('Tab');
    assert.ok(await get(top('population')).evaluate((e) => e === document.activeElement));
    await check(metrics.population);
    await get('#atlas').focus();
    await hidden();
    await find('Poland');
    await hover(top('research'), /Poland/, /research|R&D/i, /2023/, /1\.56/);
    await find('Wroclaw');
    await hover(top('loc4_population'), /Wrocław/, /population/i, /2026/, /672,579/);
    await find('PL51');
    await hover(top('loc2_density'), /Dolnośląskie/, /density/i, /2024/, /141\.7/);
    await get('#home').click();
    await leave();
    for (const sel of ['#dock button', '#levels button', '#magnify button', '#tools button']) {
      for (const control of await get(sel).all()) {
        await control.hover();
        await check([]);
        await leave();
      }
    }
    for (const [width, height] of [
      [390, 844],
      [320, 624],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height });
      await hover('#home');
      await hover(top('population') + ' svg', ...metrics.population);
      await hover('#magnify [data-zoom="1"]', /zoom/i);
      await hover('#layers', /map|layer/i);
      await hover('#lenses', /lens|indicator/i);
    }
    assert.deepEqual(errors, []);
    console.log(
      'HINT PASS · 7 icons and values, focus and exit, country/city/region, controls, narrow screens',
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
