const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict');
const out = path.resolve(__dirname, '..'),
  url = pathToFileURL(out + '/index.html').href;
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const {
  cities,
  local: { bounds },
} = JSON.parse(html.split('id="local-data">')[1].split('</script>')[0]);
fs.mkdirSync(path.join(__dirname, 'tmpweb'), { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const [w, h, touch] of [
      [1440, 875, false],
      [390, 844, true],
    ]) {
      const p = await browser.newPage({
        offline: true,
        viewport: { width: w, height: h },
        hasTouch: touch,
        isMobile: touch,
      });
      const err = [];
      p.on('pageerror', (e) => err.push(String(e)));
      p.setDefaultTimeout(5000);
      const tick = () =>
        p.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0)))),
        );
      const tap = async (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
      const btn = (sel) => (touch ? p.locator(sel).first().tap() : p.locator(sel).first().click());
      await p.goto(url);
      await tick();
      for (const [id, level] of [
        ['PL51', 2],
        ['PL514', 3],
        ['UA-46', 2],
        ['UA4606', 3],
        ['UA-30', 2],
        ['UA-43', 2],
        ['UA0102', 3],
        ['UKI32', 3],
        ['DE300', 3],
      ]) {
        const [x, y] = bounds[id].xy;
        await p.goto(
          url + '#l=loc' + level + '_population&cities=0&sites=0&x=' + x + '&y=' + y + '&z=12',
        );
        await tick();
        await tap(w / 2, (h + 40) / 2);
        await tick();
        const code = new URL(p.url()).hash.split('place=')[1]?.split('&')[0];
        assert.equal(code, id);
        if (id === 'UA0102')
          assert.match(await p.locator('#card').innerText(), /No district count/);
      }
      for (const city of ['Wrocław', 'Kyiv', 'Berlin', 'Paris', 'Lviv', 'Bytom']) {
        const [x, y, iso, name, alias, pop, capital, region, district, uid] = cities.find(
          (r) => r[3] === city,
        );
        await p.goto(url + '#l=loc4_population&cities=0&x=' + x + '&y=' + y + '&z=12');
        await tick();
        await tap(w / 2, (h + 40) / 2);
        await tick();
        assert.ok(p.url().includes('town=' + uid), city + ' ' + p.url());
      }
      await btn('#home');
      for (const [q, code] of [
        ['Львівська область', 'UA-46'],
        ['Львівський район', 'UA4606'],
        ['Kyiv Oblast', 'UA-32'],
        ['PL51', 'PL51'],
      ]) {
        await p.fill('#search', q);
        await p.keyboard.press('Enter');
        await tick();
        assert.ok(p.url().includes('place=' + code), q + ' ' + p.url());
      }
      if (!touch) {
        await btn('#card [data-inside]');
        await tick();
        await p.selectOption('#localMetric', 'loc3_gdp_pc');
        await tick();
        await p.mouse.move(1, 1);
        await p.screenshot({ path: path.join(__dirname, 'tmpweb/Economy.png') });
        await btn('#legend [data-bin]:not(:disabled)');
        await tick();
        assert.ok(p.url().includes('bin='));
        await btn('#legend .close');
        await tick();
        assert.ok(!p.url().includes('bin='));
      }
      assert.deepEqual(err, []);
      console.log('PASS', w, 'polygon and point clicks, English + Ukrainian region search');
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
