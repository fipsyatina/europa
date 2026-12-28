'use strict';
const $ = (id) => document.getElementById(id);
const { metrics: M, regions: R, countries: C, seats: EP } = data;
const pairs = Object.entries,
  keys = Object.keys,
  fmt = (x, n = 1) =>
    Number(x).toLocaleString('en-US', { maximumFractionDigits: n, minimumFractionDigits: n });
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const names = new Intl.DisplayNames(['en'], { type: 'region' });
for (const k of keys(C))
  C[k].name =
    { XK: 'Kosovo', GB: 'United Kingdom', VA: 'Vatican City', MD: 'Moldova' }[k] || names.of(k);
const name = (k) => (C[k] || R[k])?.name || k;
const ab = ['#173d70', '#962f5d'],
  sum = (arr) => arr.reduce((x, y) => x + y, 0);
const seats = EP.groups.map((g, i) => {
  const id = 'seat' + i,
    v = {};
  for (const [k, vs] of pairs(EP.seats)) v[k] = (100 * vs[i]) / sum(vs);
  M[id] = {
    id,
    uk: 'Seats · ' + g.id,
    unit: '%',
    note:
      g.uk +
      '. This share measures the seats a group holds in a national delegation. Vote shares can differ. ' +
      EP.note,
    source: EP.source,
    decimals: 1,
    values: { 2024: v },
  };
  return id;
});
const basket = 'prices food housing transport dining fuel vehicles clothes'.split(' ');
const groups = [
  ['Prices & income', [...basket, 'salary', 'aic'], 'M4 5h10l7 7-9 9-9-9V5z M8 9h.01'],
  [
    'Economy',
    ['gdp_pc', 'gdp_ppp', 'gdp_growth', 'inflation', 'unemployment'],
    'M3 19h18M5 15l6-6 4 3 6-8M15 4h6v6',
  ],
  [
    'Population',
    ['life', 'population', 'pop_growth', 'urban', 'fertility'],
    'M12 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM4 21a8 7 0 0 1 16 0',
  ],
  ['Tech & energy', ['research', 'internet', 'renewables', 'co2'], 'M14 2 4 14h7l-1 8 10-12h-7z'],
  [
    'Politics',
    [
      'turnout',
      'eu',
      'nato',
      'schengen',
      'eurozone',
      'military',
      'eu_year',
      'nato_year',
      'eurozone_year',
      ...seats,
    ],
    'M3 8l9-5 9 5H3z M6 11v6M12 11v6M18 11v6M3 20h18',
  ],
  [
    'EU regions',
    ['rgdp', 'remployment', 'runemployment', 'rlife'],
    'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15M15 6v15',
  ],
];
const idx = (id) => groups.findIndex((g) => g[1].includes(id)),
  regional = (id) => idx(id) === 5;
// Shared by the map and its embedded report.
const reportPairs = {
  countries: ['PT', 'DK'],
  regions: ['CZ01', 'AT13'],
  turnout: ['BE', 'FI'],
  reversal: ['MT', 'NL', 'food'],
};
// REPORT ONLY
const colors = ['#d9ece9', '#aedbd3', '#78c5c1', '#3d9baf', '#246e96', '#204970', '#172d49'];
const split = ['#12566a', '#237e89', '#75bbb5', '#eee5c7', '#eebe86', '#d97a53', '#a43d36'];
const breaks = {
  gdp_pc: [10000, 16000, 22000, 30000, 45000, 65000],
  gdp_ppp: [20000, 30000, 40000, 50000, 65000, 85000],
  salary: [16000, 22000, 28000, 36000, 45000, 60000],
  life: [72, 75, 77, 79, 81, 83],
  rlife: [76, 78, 80, 81, 82, 83],
  pop_growth: [-2, -1, -0.25, 0.25, 1, 2],
  gdp_growth: [-5, -2, 0, 2, 4, 6],
  population: [1e6, 3e6, 6e6, 10e6, 20e6, 50e6],
  urban: [50, 60, 65, 70, 80, 90],
  fertility: [1.1, 1.25, 1.4, 1.55, 1.7, 1.9],
  inflation: [0, 2, 3, 4, 6, 10],
  research: [0.5, 1, 1.5, 2, 2.5, 3],
  internet: [60, 75, 85, 90, 95, 98],
  co2: [2, 4, 5, 6, 8, 10],
  military: [0.5, 1, 1.5, 2, 3, 4],
  turnout: [25, 35, 45, 55, 65, 75],
  renewables: [10, 20, 30, 40, 60, 80],
  unemployment: [3, 4, 5, 6, 8, 12],
  runemployment: [3, 4, 5, 6, 8, 12],
  remployment: [60, 65, 70, 75, 80, 85],
  nato_year: [1952, 1982, 1999, 2004, 2009, 2020],
  eu_year: [1973, 1981, 1995, 2004, 2007, 2013],
  eurozone_year: [2001, 2007, 2009, 2011, 2015, 2023],
};
const def = {
  id: 'prices',
  year: 2024,
  a: reportPairs.countries[0],
  b: reportPairs.countries[1],
  view: 'map',
  x: 'gdp_ppp',
  which: 'a',
  z: 1,
  cx: 505,
  cy: 350,
  amount: 100,
  example: 0,
};
let S = { ...def },
  ascending = false;
let mapPos,
  geoKey = '',
  panning = null,
  skipClick = false;
const here = () => M[S.id],
  isR = () => regional(S.id),
  places = () => (isR() ? R : C),
  unit = (m) =>
    m.unit === 'bool'
      ? 'Membership'
      : m.unit === 'year'
        ? 'Year'
        : m.id === 'rgdp'
          ? '% of EU average'
          : m.unit;
const datum = (k, id = S.id, y = S.year) => M[id].values[y]?.[k],
  yrs = (m) =>
    keys(m.values)
      .map(Number)
      .sort((a, b) => a - b);
const fullName = (k) => name(k) + (R[k] ? ' · ' + R[k].iso : '');
const valid = (x, lo, hi, base) => (Number.isFinite(+x) && +x >= lo && +x <= hi ? +x : base);
const flag = (k, id = S.id) => M[id].flags?.[S.year]?.[k] || '';
function value(v, m = here(), short = false) {
  if (v == null) return '—';
  if (m.unit === 'bool') return v ? 'Yes' : 'No';
  if (m.unit === 'year') return String(v);
  if (m.id === 'population' && short)
    return v > 999999 ? fmt(v / 1e6, 1) + 'M' : v > 999 ? fmt(v / 1000, 1) + 'K' : fmt(v, 0);
  if (['€', '$', 'Int$'].includes(m.unit)) return m.unit + fmt(v, m.decimals);
  const postfix =
    m.unit === 'EU = 100'
      ? ''
      : ({
          '% of GDP': '%',
          yr: ' yr',
          'births per woman': '',
          years: ' yr',
          't CO₂e': ' t',
          people: '',
        }[m.unit] ?? m.unit);
  return fmt(v, m.decimals) + postfix;
}
function layerScale(m) {
  if (m.unit === 'bool') return [[0.5], ['#d2dee1', '#126881']];
  if (seats.includes(m.id)) return [[1e-8, 5, 10, 20, 30, 40], colors];
  if (m.unit === 'EU = 100' || m.id === 'rgdp') return [[60, 75, 90, 110, 125, 150], split];
  return [breaks[m.id], ['pop_growth', 'gdp_growth'].includes(m.id) ? split : colors];
}
function color(v, m = here()) {
  if (v == null) return 'url(#na)';
  let [cuts, pal] = layerScale(m);
  return pal[cuts.filter((c) => v >= c).length];
}
function opts(records, k) {
  return records
    .map(
      ([id, n]) =>
        '<option value="' + id + '" ' + (id == k ? 'selected' : '') + '>' + esc(n) + '</option>',
    )
    .join('');
}
function save() {
  const params = new URLSearchParams();
  for (const [k, v] of pairs(S))
    if (v !== def[k]) params.set(k, typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  try {
    history.replaceState(null, '', location.pathname + (params.size ? '#' + params : ''));
  } catch {}
}
function restore() {
  const q = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  S = { ...def };
  if (Object.hasOwn(M, q.id)) S.id = q.id;
  if (['map', 'table', 'scatter'].includes(q.view)) S.view = q.view;
  if (Object.hasOwn(M, q.x)) S.x = q.x;
  S.year = yrs(here()).includes(+q.year) ? +q.year : yrs(here()).at(-1);
  S.which = q.which === 'b' ? 'b' : 'a';
  const pair = isR() ? reportPairs.regions : reportPairs.countries;
  S.a = Object.hasOwn(places(), q.a) ? q.a : pair[0];
  S.b = Object.hasOwn(places(), q.b) ? q.b : pair[1];
  if (S.a === S.b) S.b = keys(places()).find((x) => x !== S.a);
  S.z = valid(q.z, 1, 28, 1);
  S.cx = valid(q.cx, -2500, 3500, def.cx);
  S.cy = valid(q.cy, -2500, 3500, def.cy);
  S.amount = valid(q.amount, 1, 100000, 100);
  const ex = examples[+q.example - 1];
  if (
    ex &&
    S.a === ex.a &&
    S.b === ex.b &&
    S.year === 2024 &&
    ['prices', ex.id].includes(S.id) &&
    S.view === 'map'
  )
    S.example = +q.example;
  paint();
}
function resetZoom() {
  S.z = 1;
  S.cx = def.cx;
  S.cy = def.cy;
}
let previous = reportPairs.countries,
  regPair = reportPairs.regions;
function change(id, forceYear) {
  const was = isR(),
    now = regional(id);
  const a = S.a,
    b = S.b;
  if (was !== now) {
    if (was) {
      regPair = [a, b];
      [S.a, S.b] = previous;
    } else {
      previous = [a, b];
      [S.a, S.b] = regPair;
    }
    resetZoom();
  }
  S.id = id;
  S.example = 0;
  const ys = yrs(here());
  S.year = forceYear ?? (ys.includes(S.year) ? S.year : ys.at(-1));
  $('query').value = '';
  paint();
}
function selectPlace(k, move = false) {
  if (!Object.hasOwn(places(), k)) return;
  S.example = 0;
  const slot = S.which,
    other = slot === 'a' ? 'b' : 'a';
  if (S[other] === k) S[other] = S[slot];
  S[slot] = k;
  S.which = other;
  if (move && mapPos) {
    const [x, y] = places()[k].xy;
    if (
      Math.abs(x - S.cx) > mapPos.w / mapPos.r / 2 - 20 ||
      Math.abs(y - S.cy) > mapPos.h / mapPos.r / 2 - 20
    ) {
      S.cx = x;
      S.cy = y;
      S.z = Math.max(1.7, S.z);
    }
  }
  paint();
}
function zoom(ratio, x, y) {
  const z = Math.min(28, Math.max(1, S.z * ratio));
  if (z <= 1) resetZoom();
  else {
    let mul = 1 / S.z - 1 / z;
    S.cx += ((x ?? 0) * mul) / mapPos.base;
    S.cy += ((y ?? 0) * mul) / mapPos.base;
    S.z = z;
  }
  drawMap();
  save();
}
function paint() {
  const m = here(),
    g = idx(S.id),
    years = yrs(m),
    P = places(),
    vs = m.values[S.year];
  const label = (id) => M[id].uk;
  if (!$('categories').children.length)
    $('categories').innerHTML = groups
      .map(
        ([name, ids, d], i) =>
          '<button data-g="' +
          i +
          '" aria-pressed="' +
          (i === g) +
          '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
          d +
          '"/></svg>' +
          name +
          '</button>',
      )
      .join('');
  for (const x of $('categories').children) x.setAttribute('aria-pressed', +x.dataset.g === g);
  $('layer').innerHTML = opts(
    groups[g][1].map((id) => [id, label(id)]),
    S.id,
  );
  $('title').textContent = m.uk;
  $('year').innerHTML = opts(
    years.map((y) => [y, y]),
    S.year,
  );
  $('year').disabled = years.length === 1;
  $('time').hidden = years.length < 2;
  $('line').max = years.length - 1;
  $('line').value = years.indexOf(S.year);
  $('line').setAttribute('aria-valuetext', S.year);
  $('from').textContent = years[0];
  $('to').textContent = years.at(-1);
  $('prev').disabled = S.year === years[0];
  $('next').disabled = S.year === years.at(-1);
  const choices = keys(P)
    .sort((a, b) => fullName(a).localeCompare(fullName(b), 'en'))
    .map((k) => [k, fullName(k)]);
  for (const k of ['a', 'b']) {
    $(k).innerHTML = opts(choices, S[k]);
    $('s' + k).classList.toggle('active', S.which === k);
    $('p' + k).setAttribute('aria-pressed', S.which === k);
    $('v' + k).textContent = value(datum(S[k])) + (flag(S[k]) ? '*' : '');
  }
  $('help').hidden = !!S.example;
  $('help').innerHTML = 'Choose <b>' + S.which.toUpperCase() + '</b> on the map or from the list.';
  $('flag').textContent = ['a', 'b']
    .map((k) => {
      const f = flag(S[k]);
      if (!f) return '';
      return (
        '* ' +
        name(S[k]) +
        ' — ' +
        [...f]
          .map(
            (v) =>
              ({
                p: 'provisional',
                b: 'break in series',
                e: 'estimate',
                d: 'definition differs',
                u: 'low reliability',
                s: 'Eurostat estimate',
                r: 'revised',
              })[v] || v,
          )
          .join(', ')
      );
    })
    .filter(Boolean)
    .join(' · ');
  $('tip').hidden = true;
  for (const el of $('views').children) el.setAttribute('aria-pressed', el.dataset.view === S.view);
  const t = S.view === 'table',
    sc = S.view === 'scatter';
  $('canvas').className = 'canvas ' + S.view;
  $('axis').hidden = !sc;
  $('table').hidden = !t;
  $('map').style.display = t ? 'none' : 'block';
  $('zoom').hidden = sc || t;
  $('unit').hidden = t || sc;
  $('filter').hidden = !t;
  const alt = keys(M).filter(
    (k) =>
      regional(k) === isR() &&
      k !== m.id &&
      M[k].values[S.year] &&
      M[k].unit !== 'bool' &&
      M[k].unit !== 'year' &&
      keys(vs).some((i) => datum(i, k) != null),
  );
  if (!alt.includes(S.x))
    S.x =
      (isR() ? ['rgdp', 'rlife'] : ['gdp_ppp', 'life', 'population']).find((k) =>
        alt.includes(k),
      ) || alt[0];
  $('other').innerHTML = opts(
    alt.map((k) => [k, M[k].uk]),
    S.x,
  );
  $('unit').textContent = S.year + '  ·  ' + unit(m);
  $('coverage').textContent =
    keys(vs).length +
    ' of ' +
    keys(P).length +
    (isR() ? ' EU regions' : ' countries and territories') +
    ' · ' +
    S.year;
  const [cuts, pal] = layerScale(m);
  const abbrev = (v) =>
    m.id === 'population'
      ? v / 1e6 + 'M'
      : v >= 10000 && m.unit !== 'year'
        ? v / 1000 + 'K'
        : String(v);
  const cat = (i) =>
    m.unit === 'bool'
      ? ['No', 'Yes'][i]
      : seats.includes(S.id) && i < 2
        ? ['0', '>0 – <5'][i]
        : !i
          ? '<' + abbrev(cuts[0])
          : i === cuts.length
            ? '≥' + abbrev(cuts.at(-1))
            : abbrev(cuts[i - 1]) + '–<' + abbrev(cuts[i]);
  $('legend').innerHTML =
    pal
      .map(
        (c, i) =>
          '<span class="sample"><i class="sw" style="background:' +
          c +
          '"></i>' +
          esc(cat(i)) +
          '</span>',
      )
      .join('') + '<span class="sample"><i class="sw miss"></i>No data</span>';
  $('legend').hidden = t;
  if (t) drawTable();
  else if (sc) {
    geoKey = '';
    drawScatter();
  } else drawMap();
  details();
  save();
}
function drawMap() {
  const w = $('map').clientWidth,
    h = $('map').clientHeight;
  if (!w || !h) return;
  const base = Math.min(w / 845, h / 685),
    r = base * S.z;
  mapPos = { w, h, base, r };
  const svg = $('map'),
    P = places();
  const pick =
    '<defs><pattern id="na" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="6" height="6" fill="#e1e6e5"/><path d="M0 0V6" stroke="#becacc" stroke-width="2"/></pattern></defs>';
  const key = S.id + S.year;
  if (geoKey !== key) {
    geoKey = key;
    svg.innerHTML =
      pick +
      '<g id="world"><path d="' +
      data.grid +
      '" stroke="#cddfe6" stroke-width=".65" vector-effect="non-scaling-stroke" fill="none"/><path class="subdued" fill-rule="evenodd" d="' +
      data.land +
      '"/>' +
      (isR()
        ? pairs(C)
            .map(([k, o]) => '<path class="subdued" d="' + o.d + '" fill-rule="evenodd"/>')
            .join('')
        : '') +
      pairs(P)
        .map(
          ([k, o]) =>
            '<path data-k="' +
            k +
            '" id="g' +
            k +
            '" class="geo ' +
            (isR() ? 'rg' : '') +
            '" fill-rule="evenodd" d="' +
            o.d +
            '" fill="' +
            color(datum(k)) +
            '"/>',
        )
        .join('') +
      '<g id="highlight" pointer-events="none"></g></g><g id="labels" pointer-events="none"></g>';
  }
  svg.setAttribute(
    'aria-label',
    here().uk +
      ' · ' +
      S.year +
      ' · ' +
      name(S.a) +
      ' ' +
      value(datum(S.a)) +
      ' · ' +
      name(S.b) +
      ' ' +
      value(datum(S.b)),
  );
  $('world').setAttribute(
    'transform',
    'translate(' + (w / 2 - S.cx * r) + ' ' + (h / 2 - S.cy * r) + ') scale(' + r + ')',
  );
  svg.querySelector('#na').setAttribute('patternTransform', 'scale(' + 1 / r + ') rotate(32)');
  $('canvas').classList.toggle('magnified', S.z > 1);
  $('minus').disabled = S.z <= 1;
  $('plus').disabled = S.z >= 28;
  $('highlight').innerHTML = [S.a, S.b]
    .map((k, i) => '<path class="sel" d="' + P[k].d + '" stroke="' + ab[i] + '"/>')
    .join('');
  const xy = ([x, y]) => [w / 2 + (x - S.cx) * r, h / 2 + (y - S.cy) * r];
  const boxes = [],
    marks = [],
    pinned = [S.a, S.b];
  for (const k of [...pinned, ...keys(P).filter((k) => !pinned.includes(k))]) {
    const i = pinned.indexOf(k),
      v = datum(k),
      [x, y] = xy(P[k].xy);
    if (x < 0 || y < 0 || x > w || y > h) continue;
    const isSmall = 'VA AD LI MC SM MT LU ME MD XK SI MK'.split(' ').includes(k);
    if (i < 0 && ((isR() && S.z < 1.6) || (isSmall && S.z < 3) || (v == null && S.z < 1.5)))
      continue;
    if (
      i < 0 &&
      w < 470 &&
      S.z < 1.35 &&
      !['FR', 'DE', 'GB', 'UA', 'ES', 'TR', 'FI', 'NO', 'SE', 'RO', 'IT', 'PL'].includes(k)
    )
      continue;
    const label =
      i >= 0
        ? (i ? 'B' : 'A') + '  ' + value(v, here(), true)
        : S.z > 2.9 && !isR() && name(k).length <= 12
          ? name(k)
          : k;
    const ww = label.length * (i >= 0 ? 7.25 : 7) + 14,
      hh = i >= 0 ? 26 : 19;
    let xx = Math.max(ww / 2 + 2, Math.min(w - ww / 2 - 2, x)),
      yy = i < 0 ? y : Math.min(h - 15, Math.max(16, y));
    const hits = () =>
      boxes.some(
        ([a, b, c, d]) =>
          Math.abs(a - xx) < (c + ww) / 2 + 2 && Math.abs(b - yy) < (hh + d) / 2 + 2,
      );
    if (i >= 0 && hits()) {
      const anchor = boxes[0][1];
      yy = anchor + (anchor > h - 46 || (y < anchor && anchor >= 46) ? -31 : 31);
    }
    if (i < 0 && (hits() || x < ww / 2 || x > w - ww / 2 || y < 16 || y > h - 15)) continue;
    boxes.push([xx, yy, ww, hh]);
    const c = color(v),
      isDark = ['#12566a', '#237e89', '#a43d36', '#126881', ...colors.slice(4)].includes(c);
    if (i >= 0)
      marks.push(
        '<path d="M' +
          x +
          ' ' +
          y +
          ' L' +
          xx +
          ' ' +
          yy +
          '" stroke="' +
          ab[i] +
          '" stroke-width="2"/><rect x="' +
          (xx - ww / 2) +
          '" y="' +
          (yy - hh / 2) +
          '" width="' +
          ww +
          '" height="' +
          hh +
          '" rx="6" stroke="white" stroke-width="1.4" fill="' +
          ab[i] +
          '"/>',
      );
    marks.push(
      '<text class="mapLabel" x="' +
        xx +
        '" y="' +
        (yy + 4) +
        '" font-size="' +
        (i >= 0 ? 13 : 12) +
        '" text-anchor="middle" fill="' +
        (i >= 0 || isDark ? 'white' : '#152d41') +
        '">' +
        esc(label) +
        '</text>',
    );
  }
  $('labels').innerHTML = marks.join('');
}
function drawTable() {
  const rows = keys(places()).filter((k) =>
    (fullName(k) + ' ' + k).toLowerCase().includes($('query').value.trim().toLowerCase()),
  );
  rows.sort((a, b) =>
    datum(a) == null
      ? datum(b) == null
        ? name(a).localeCompare(name(b))
        : 1
      : datum(b) == null
        ? -1
        : (ascending ? 1 : -1) * (datum(a) - datum(b)),
  );
  $('sort').textContent = (ascending ? '↑' : '↓') + ' Value';
  const mx = Math.max(1, ...Object.values(here().values[S.year]).map(Math.abs));
  $('table').innerHTML =
    '<table><thead><tr><th>Code</th><th>' +
    (isR() ? 'Region' : 'Territory') +
    '</th><th>Magnitude</th><th>' +
    esc(unit(here())) +
    '</th></tr></thead><tbody>' +
    rows
      .map((k) => {
        const v = datum(k),
          i = [S.a, S.b].indexOf(k);
        return (
          '<tr ' +
          (i >= 0 ? 'style="background:#edf1f8"' : '') +
          '><td class="tag">' +
          k +
          '</td><td><button data-k="' +
          k +
          '">' +
          (i === 0 ? 'A · ' : i === 1 ? 'B · ' : '') +
          esc(fullName(k)) +
          '</button></td><td style="width:24%">' +
          (v == null
            ? ''
            : '<div class="ticker"><i style="background:' +
              color(v) +
              ';width:' +
              (Math.abs(v) / mx) * 100 +
              '%"></i></div>') +
          '</td><td>' +
          value(v) +
          (flag(k) ? '*' : '') +
          '</td></tr>'
        );
      })
      .join('') +
    '</tbody></table>' +
    (rows.length ? '' : '<p style="padding:0 12px">No matches</p>');
}
function drawScatter() {
  const svg = $('map'),
    w = svg.clientWidth,
    h = svg.clientHeight;
  const ps = keys(places())
    .map((k) => [k, datum(k, S.x), datum(k)])
    .filter((d) => d[1] != null && d[2] != null);
  $('coverage').textContent =
    ps.length + ' paired observations · ' + S.year + ' · Correlation does not imply causation';
  const l = w > 470 ? 82 : 59,
    b = h - 52,
    t = 52,
    right = w - 30;
  const extent = (i) => {
    const a = ps.map((p) => p[i]);
    let lo = Math.min(...a),
      hi = Math.max(...a);
    return lo === hi ? [lo - 1, hi + 1] : [lo, hi];
  };
  const binary = here().unit === 'bool',
    [x0, x1] = extent(1),
    [y0, y1] = binary ? [0, 1] : extent(2);
  let marks = '',
    labs = '';
  const tx = (x, y, s, anchor = 'middle') =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="12" fill="#314b62" text-anchor="' +
    anchor +
    '">' +
    esc(s) +
    '</text>';
  const abbr = (v, m) =>
    m.unit === 'year'
      ? Math.round(v)
      : v >= 1e6
        ? fmt(v / 1e6, 1) + 'M'
        : v >= 1000
          ? fmt(v / 1000, 1) + 'K'
          : fmt(v, v >= 100 ? 0 : 1);
  const steps = w > 470 ? 5 : 3;
  for (let i = 0; i <= steps; i++) {
    const q = i / steps,
      x = l + (right - l) * q,
      y = b - (b - t) * q;
    marks +=
      '<path d="M' +
      x +
      ' ' +
      t +
      'V' +
      b +
      '" fill="none" stroke="#e1e8e8"/>' +
      tx(x, b + 19, abbr(x0 + (x1 - x0) * q, M[S.x]));
    if (!binary || i === 0 || i === steps)
      marks +=
        '<path d="M' +
        l +
        ' ' +
        y +
        'H' +
        right +
        '" fill="none" stroke="#e1e8e8"/>' +
        tx(l - 9, y + 4, binary ? (i ? 'Yes' : 'No') : abbr(y0 + (y1 - y0) * q, here()), 'end');
  }
  ps.sort((p, q) => [S.a, S.b].indexOf(p[0]) - [S.a, S.b].indexOf(q[0]));
  for (const [k, vx, vy] of ps) {
    const x = l + ((vx - x0) / (x1 - x0)) * (right - l),
      y = b - ((vy - y0) / (y1 - y0)) * (b - t),
      i = [S.a, S.b].indexOf(k);
    marks +=
      '<circle data-k="' +
      k +
      '" cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (i < 0 ? 5.5 : 8) +
      '" fill="' +
      color(vy) +
      '" stroke="' +
      (i < 0 ? '#34475980' : ab[i]) +
      '" stroke-width="' +
      (i < 0 ? 0.8 : 3) +
      '"/>';
    if (i >= 0) labs += tx(x, y + (i && y < b - 19 ? 20 : -13), k);
  }
  const label = (c, m) => {
    const u = ' (' + unit(m) + ')',
      a = c + ' · ' + m.uk + u;
    return a.length * 7 + 18 < w ? a : c + ' · ' + (shortTitle[m.id] || m.uk) + u;
  };
  svg.innerHTML =
    marks +
    '<g pointer-events="none">' +
    labs +
    tx(12, 21, label('Y', here()), 'start') +
    tx(w / 2, h - 9, label('X', M[S.x])) +
    '</g>';
  for (const el of svg.querySelectorAll('g text')) {
    if (el.getComputedTextLength() > w - 23) {
      el.setAttribute('textLength', w - 23);
      el.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }
  svg.setAttribute('aria-label', here().uk + ' and ' + M[S.x].uk + ', ' + ps.length + ' points');
}
function trend() {
  const m = here(),
    years = yrs(m),
    all = years.flatMap((y) => [datum(S.a, S.id, y), datum(S.b, S.id, y)]).filter((x) => x != null);
  if (years.length < 2 || all.length < 2) {
    $('trend').innerHTML = '';
    return;
  }
  const lo = Math.min(...all),
    hi = Math.max(...all),
    x = (y) => 46 + (265 * (y - years[0])) / (years.at(-1) - years[0]),
    y = (v) => (hi === lo ? 48 : 79 - (63 * (v - lo)) / (hi - lo));
  let paths = '',
    dots = '';
  for (const [i, k] of [S.a, S.b].entries()) {
    let d = '',
      pen = false;
    for (const yr of years) {
      const v = datum(k, S.id, yr);
      if (v == null) {
        pen = false;
        continue;
      }
      if (m.flags?.[yr]?.[k]?.includes('b')) pen = false;
      d += (pen ? 'L' : 'M') + x(yr) + ' ' + y(v);
      pen = true;
      dots +=
        '<circle cx="' +
        x(yr) +
        '" cy="' +
        y(v) +
        '" r="' +
        (yr === S.year ? 4.7 : years.length < 5 ? 3 : 1.75) +
        '" fill="' +
        ab[i] +
        '"><title>' +
        esc(name(k)) +
        ' · ' +
        yr +
        ' · ' +
        value(v) +
        '</title></circle>';
    }
    paths +=
      '<path d="' +
      d +
      '" stroke="' +
      ab[i] +
      '" stroke-width="2.15" fill="none" ' +
      (i ? 'stroke-dasharray="5 3"' : '') +
      '/>';
  }
  const tick = (v) =>
    v >= 1e6
      ? fmt(v / 1e6, 1) + 'M'
      : v >= 10000
        ? fmt(v / 1000, 1) + 'K'
        : fmt(v, Math.min(m.decimals, 1));
  const text = (x, y, s, anchor = 'middle') =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="11.5" text-anchor="' +
    anchor +
    '" fill="#515f74">' +
    s +
    '</text>';
  $('trend').innerHTML =
    '<svg role="img" aria-label="Trend from ' +
    years[0] +
    ' to ' +
    years.at(-1) +
    '. Solid line for A, dashed line for B" viewBox="0 0 331 108"><path d="M46 16H311M46 48H311M46 79H311" stroke="#d3dddf"/><path stroke="#a9b5b8" d="M' +
    x(S.year) +
    ' 8V86"/>' +
    paths +
    dots +
    (lo === hi
      ? text(39, 52, tick(lo), 'end')
      : text(39, 20, tick(hi), 'end') + text(39, 83, tick(lo), 'end')) +
    text(46, 102, years[0]) +
    text(311, 102, years.at(-1)) +
    (years.length > 2
      ? text(x(years[Math.floor(years.length / 2)]), 102, years[Math.floor(years.length / 2)])
      : '') +
    '</svg>';
}
function budget() {
  const b = valid($('amount').value, 1, 100000, null);
  if (!b) {
    $('receipt').textContent = 'Enter an amount between €1 and €100,000.';
    return;
  }
  S.amount = b;
  $('receipt').textContent = [S.a, S.b]
    .map((k) => name(k) + ' ' + (datum(k) == null ? '—' : '€' + fmt((b * datum(k)) / 100, 2)))
    .join('  ·  ');
}
const shortTitle = {
  prices: 'Overall prices',
  food: 'Food & beverages',
  fuel: 'Home energy',
  housing: 'Housing & utilities',
  dining: 'Dining & lodging',
  vehicles: 'Vehicles',
  transport: 'Transport',
  clothes: 'Clothing & footwear',
  rlife: 'Life expectancy',
  rgdp: 'GDP per capita, EU = 100%',
  remployment: 'Employment',
  runemployment: 'Unemployment',
  turnout: 'EU election turnout',
};
function details() {
  const m = here(),
    rounded = (x) =>
      x == null
        ? null
        : (Math.sign(x) * Math.round((Math.abs(x) + Number.EPSILON) * 10 ** m.decimals)) /
          10 ** m.decimals,
    a = rounded(datum(S.a)),
    b = rounded(datum(S.b));
  let message = '';
  if (a == null || b == null)
    message = 'Missing data for ' + S.year + '. Choose another place or year.';
  else if (m.unit === 'bool')
    message =
      sum(Object.values(m.values[S.year])) +
      ' of the 50 countries and territories shown were ' +
      {
        eu: 'EU members',
        nato: 'NATO members',
        schengen: 'in the Schengen area',
        eurozone: 'in the euro area',
      }[S.id] +
      ' at the end of 2024.';
  else if (m.unit === 'year')
    message =
      a === b
        ? 'Both joined in the same year.'
        : esc(name(a < b ? S.a : S.b)) +
          ' joined ' +
          Math.abs(a - b) +
          (Math.abs(a - b) === 1 ? ' year' : ' years') +
          ' earlier.';
  else if (basket.includes(S.id))
    message =
      '<strong>' +
      esc(name(S.a)) +
      '</strong> · ' +
      (a === 100
        ? 'At the EU average'
        : fmt(Math.abs(a - 100)) + '% ' + (a < 100 ? 'below' : 'above') + ' the EU average') +
      '. A and B differ by ' +
      fmt(Math.abs(b - a)) +
      (Math.abs(b - a) === 1 ? ' index point.' : ' index points.');
  else {
    const d = Math.abs(a - b),
      v = m.unit.includes('%')
        ? fmt(d, m.decimals) + (d === 1 ? ' percentage point' : ' percentage points')
        : m.id === 'aic'
          ? fmt(d, 1) + (d === 1 ? ' index point' : ' index points')
          : value(d, m);
    message =
      d < 0.5 * 10 ** -m.decimals
        ? 'Both values are equal after rounding.'
        : 'The value for <strong>' +
          esc(name(a > b ? S.a : S.b)) +
          '</strong> is higher by ' +
          v +
          (v.endsWith('.') ? '' : '.');
  }
  $('insight').innerHTML = message;
  $('insight').hidden = !!S.example;
  $('explore').setAttribute('aria-pressed', !!S.example);
  $('case').hidden = !S.example;
  if (S.example) showExample();
  const suggest =
    S.id === 'research' && S.year === 2024
      ? 'See more data for 2023'
      : S.id === 'turnout' && S.year === 2024 && (a == null || b == null)
        ? 'Compare ' + reportPairs.turnout.map(name).join(' and ')
        : '';
  $('altYear').hidden = !suggest;
  $('altYear').textContent = suggest;
  $('budget').hidden = !basket.includes(S.id) || S.example > 0;
  if (!$('budget').hidden) {
    $('amount').value = S.amount;
    budget();
  }
  trend();
  const pub = m.source.includes('worldbank')
    ? 'World Bank'
    : m.source.includes('results.elections')
      ? 'European Parliament'
      : m.source.includes('eurostat')
        ? 'Eurostat'
        : 'Source';
  const link = (m) =>
    '<a href="' + esc(m.source) + '" target="_blank" rel="noopener">' + esc(m.uk) + '</a>';
  $('method').innerHTML =
    esc(m.note) +
    ' <a href="' +
    esc(m.source) +
    '" target="_blank" rel="noopener">' +
    pub +
    ' ↗</a>';
  $('sourceHere').innerHTML =
    link(m) +
    ' · ' +
    esc(m.note) +
    (S.view === 'scatter' ? '<br>' + link(M[S.x]) + ' · ' + esc(M[S.x].note) : '');
  const n = idx(S.id);
  let other = groups[n][1].filter(
    (k) => M[k].values[S.year] && !seats.includes(k) && M[k].unit !== 'year',
  );
  if (n === 4 && S.year === 2024 && (S.id === 'turnout' || seats.includes(S.id))) {
    const seatCount = (k, i) => EP.seats[k]?.[i] ?? '—';
    $('more').innerHTML =
      '<div class="meta"><h3>European Parliament seats</h3><span class="tag">07 / 2024</span></div><p class="help">Each column shows seat counts. Select a group to map its share of each national delegation.</p>' +
      EP.groups
        .map(
          (g, i) =>
            '<button class="rel ' +
            (S.id === seats[i] ? 'is' : '') +
            '" data-id="' +
            seats[i] +
            '" title="' +
            esc(g.uk) +
            '"><span>' +
            esc(g.id) +
            '</span><span>' +
            seatCount(S.a, i) +
            '</span><span>' +
            seatCount(S.b, i) +
            '</span></button>',
        )
        .join('') +
      '<div class="rel"><b>Total</b>' +
      [S.a, S.b]
        .map((k) => '<span>' + (EP.seats[k] ? sum(EP.seats[k]) : '—') + '</span>')
        .join('') +
      '</div><p class="desc">NI means non-attached members. <a href="' +
      EP.source +
      '">Constitutive session ↗</a></p>';
  } else {
    $('more').innerHTML =
      other.length <= 1
        ? ''
        : '<div class="meta"><h3>' +
          esc(groups[n][0]) +
          '</h3><span class="tag">' +
          S.year +
          '</span></div>' +
          other
            .map(
              (k) =>
                '<button data-id="' +
                k +
                '" class="rel ' +
                (k === S.id ? 'is' : '') +
                '"><span>' +
                esc(shortTitle[k] || M[k].uk) +
                '</span>' +
                [S.a, S.b]
                  .map(
                    (p) =>
                      '<span>' +
                      value(datum(p, k), M[k], true) +
                      (flag(p, k) ? '*' : '') +
                      '</span>',
                  )
                  .join('') +
                '</button>',
            )
            .join('');
  }
}
function setYear(y) {
  if (yrs(here()).includes(+y)) {
    S.year = +y;
    if (S.year !== 2024) S.example = 0;
    paint();
  }
}
$('year').onchange = (e) => setYear(e.target.value);
$('layer').onchange = (e) => change(e.target.value);
$('other').onchange = (e) => {
  S.x = e.target.value;
  paint();
};
$('categories').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    const g = +b.dataset.g;
    if (g === idx(S.id)) return;
    change(groups[g][1][0]);
  }
};
$('line').oninput = (e) => setYear(yrs(here())[+e.target.value]);
for (const [id, diff] of [
  ['prev', -1],
  ['next', 1],
])
  $(id).onclick = () => {
    const years = yrs(here());
    setYear(years[years.indexOf(S.year) + diff]);
  };
$('views').onclick = (e) => {
  if (e.target.dataset.view) {
    S.view = e.target.dataset.view;
    if (S.view !== 'map') S.example = 0;
    paint();
  }
};
for (const k of ['a', 'b']) {
  $('p' + k).onclick = () => {
    S.which = k;
    paint();
  };
  $(k).onchange = (e) => {
    S.which = k;
    selectPlace(e.target.value, true);
  };
}
$('swap').onclick = () => {
  S.example = 0;
  [S.a, S.b] = [S.b, S.a];
  paint();
};
$('more').onclick = (e) => {
  const b = e.target.closest('button[data-id]');
  if (!b) return;
  change(b.dataset.id, S.year);
  if (innerWidth < 850) $('categories').scrollIntoView();
};
$('amount').oninput = () => {
  budget();
  save();
};
$('sort').onclick = () => {
  ascending = !ascending;
  drawTable();
};
$('query').oninput = drawTable;
$('table').onclick = (e) => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (k) {
    const top = $('table').scrollTop;
    selectPlace(k, true);
    $('table').scrollTop = top;
  }
};
$('info').onclick = () => {
  $('how').open = true;
  $('how').scrollIntoView({ block: 'center' });
};
$('plus').onclick = () => zoom(1.6);
$('minus').onclick = () => zoom(1 / 1.6);
$('fit').onclick = () => {
  resetZoom();
  drawMap();
  save();
};
$('map').addEventListener(
  'wheel',
  (e) => {
    if (S.view === 'map' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      const r = $('map').getBoundingClientRect();
      zoom(
        Math.exp(-e.deltaY * 0.008),
        e.clientX - r.left - r.width / 2,
        e.clientY - r.top - r.height / 2,
      );
    }
  },
  { passive: false },
);
$('map').onpointerdown = (e) => {
  skipClick = false;
  if (S.view === 'map' && S.z > 1)
    panning = { x: e.clientX, y: e.clientY, cx: S.cx, cy: S.cy, id: e.pointerId };
};
$('map').onpointermove = (e) => {
  const tip = $('tip');
  if (panning && panning.id === e.pointerId) {
    const dx = e.clientX - panning.x,
      dy = e.clientY - panning.y;
    if (Math.hypot(dx, dy) > 4 || skipClick) {
      $('map').setPointerCapture(e.pointerId);
      skipClick = true;
      tip.hidden = true;
      S.cx = panning.cx - dx / mapPos.r;
      S.cy = panning.cy - dy / mapPos.r;
      drawMap();
    }
    return;
  }
  const k = e.target?.dataset?.k;
  if (!k || e.pointerType === 'touch') {
    tip.hidden = true;
    return;
  }
  const rect = $('map').getBoundingClientRect();
  tip.textContent =
    fullName(k) +
    '  ·  ' +
    (datum(k) == null ? 'No data' : value(datum(k))) +
    (flag(k) ? ' *' : '') +
    (S.view === 'scatter' ? '   /   X ' + value(datum(k, S.x), M[S.x]) : '');
  tip.hidden = false;
  tip.style.left =
    Math.max(6, Math.min(e.clientX - rect.left + 14, rect.width - tip.offsetWidth - 8)) + 'px';
  tip.style.top = Math.max(6, e.clientY - rect.top - tip.offsetHeight - 13) + 'px';
};
$('map').onpointerleave = () => {
  $('tip').hidden = true;
  if (!skipClick) panning = null;
};
$('map').onpointerup = $('map').onpointercancel = () => {
  if (panning) {
    panning = null;
    save();
  }
};
$('map').onclick = (e) => {
  if (skipClick) {
    skipClick = false;
    return;
  }
  const k = e.target?.dataset?.k;
  if (k) selectPlace(k);
};
document.querySelector('.stories').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = +b.dataset.story;
  S = {
    ...def,
    ...[
      { id: 'food' },
      {
        id: 'rgdp',
        a: reportPairs.regions[0],
        b: reportPairs.regions[1],
        z: 3.65,
        cx: 471,
        cy: 407,
      },
      { id: 'turnout', a: reportPairs.turnout[0], b: reportPairs.turnout[1] },
    ][i],
  };
  $('query').value = '';
  paint();
  $('categories').scrollIntoView();
};
$('csv').onclick = () => {
  const metrics = S.view === 'scatter' ? [S.id, S.x] : [S.id];
  const rows = [
    ['code', 'place', 'year', ...metrics.flatMap((id) => [id, 'unit', 'flag', 'source'])],
    ...keys(places()).map((k) => [
      k,
      fullName(k),
      S.year,
      ...metrics.flatMap((id) => [datum(k, id) ?? '', M[id].unit, flag(k, id), M[id].source]),
    ]),
  ];
  const csv = rows
    .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
    .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'europe-' + metrics.join('-') + '-' + S.year + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
// Integer tenths keep strict cutoff decisions reproducible.
const examples = [];
const points = (place, id) => Math.round(datum(place, id, 2024) * 10);
const featured = [
  reportPairs.reversal.join('-'),
  'SE-IE-clothes',
  'FR-LU-transport',
  'DE-NO-fuel',
  'TR-CZ-vehicles',
  'IE-IS-housing',
  'NL-LU-transport',
  'EE-GB-clothes',
];
for (const a of keys(C))
  for (const b of keys(C)) {
    const all = points(b, 'prices') - points(a, 'prices');
    if (!(all > 150)) continue;
    for (const id of basket.slice(1)) {
      const delta = points(a, id) - points(b, id);
      if (delta > 50) {
        const priority = featured.indexOf([a, b, id].join('-'));
        examples.push({ a, b, id, priority: priority < 0 ? 100 : priority, delta, all });
      }
    }
  }
examples.sort((a, b) => a.priority - b.priority || b.delta - a.delta || b.all - a.all);
function openExample(number, base = false) {
  const index = (number - 1 + examples.length) % examples.length,
    entry = examples[index];
  S = {
    ...def,
    amount: S.amount,
    example: index + 1,
    id: base ? 'prices' : entry.id,
    a: entry.a,
    b: entry.b,
  };
  $('query').value = '';
  paint();
}
function showExample() {
  const e = examples[S.example - 1];
  $('exNo').textContent = S.example + ' / ' + examples.length;
  $('exLabel').textContent = '2024 price indices · EU = 100';
  for (const [i, id] of ['prices', e.id].entries()) {
    const button = $(i ? 'exPart' : 'exAll');
    button.setAttribute('aria-pressed', S.id === id);
    button.innerHTML =
      '<span>' +
      esc(shortTitle[id]) +
      '</span><b>' +
      value(datum(e.a, id), M[id]) +
      '</b><span>' +
      (i ? '&gt;' : '&lt;') +
      '</span><b>' +
      value(datum(e.b, id), M[id]) +
      '</b>';
  }
}
$('explore').onclick = () => {
  if (S.example) {
    S.example = 0;
    paint();
  } else openExample(1);
};
$('exPrev').onclick = () => openExample(S.example - 1);
$('exNext').onclick = () => openExample(S.example + 1);
$('exAll').onclick = () => openExample(S.example, true);
$('exPart').onclick = () => openExample(S.example);
$('altYear').onclick = () => {
  if (S.id === 'research') setYear(2023);
  else {
    [S.a, S.b] = reportPairs.turnout;
    paint();
  }
};
addEventListener('hashchange', restore);
restore();
new ResizeObserver(() => {
  if (S.view === 'map') drawMap();
  if (S.view === 'scatter') drawScatter();
}).observe($('canvas'));
