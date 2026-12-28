const paths = {
  layers:
    'M4 3h3v7H4zM4 14h3v7H4zM1 9h9v5H1zM11 3h3v2h-3zM11 10h3v11h-3zM8 5h9v5H8zM18 3h3v11h-3zM18 19h3v2h-3zM15 14h9v5h-9z',
  nearby:
    'M11 0h2v3a9 9 0 0 1 8 8h3v2h-3a9 9 0 0 1-8 8v3h-2v-3a9 9 0 0 1-8-8H0v-2h3a9 9 0 0 1 8-8zM12 5a7 7 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0',
  people:
    'M9 3a4 4 0 1 0 .01 0M1 21v-3a7.9 6.4 0 0 1 16 0v3M16 4a3.3 3.3 0 1 1-1 6a6 6 0 0 0 1-6m1 9q6 0 6 6v2h-4v-3z',
  green: 'M11 23h2v-5q6-1 6-7l-6 4v-3q6-1 6-7l-6 4V6l-1-6-2 6 1 3-6-4q0 6 6 7v3l-6-4q0 6 6 7z',
  cog: 'M10 1h4l1 3 2 1 3-1 2 3-2 3 1 1 3 1-1 4h-3l-1 2 1 3-4 2-2-3h-4l-2 3-4-2 1-3-1-2H1l-1-4 3-1 1-1-2-3 2-3 3 1 2-1zM12 7a5 5 0 1 0 .01 0',
  coins:
    'M2 5a10 3.4 0 1 0 20 0A10 3.4 0 1 0 2 5M2 9q10 5 20 0v3q-10 5-20 0zM2 14q10 5 20 0v3q-10 5-20 0zM2 19q10 5 20 0v2q-10 5-20 0z',
  flask: 'M8 1h8v3h-1v5l7 12q0 2-2 2H4q-3 0-2-3L9 9V4H8zM11 4v6l-3 5h8l-3-5V4z',
  heart: 'M12 22 3 13Q-3 5 5 2q4-1 7 3 3-4 7-3 8 3 2 11Z',
  bag: 'M3 7h3V3h12v4h3q2 0 2 2v12H1V9q0-2 2-2M9 7h6V5H9zM3 10v2h7v3h4v-3h7v-2z',
  map: 'M1 5 8 2v17l-7 3zM9 2l6 3v17l-6-3zM16 5l7-3v17l-7 3z',
  bank: 'M1 8 12 1l11 7v1H1zM4 11h3v8H4zM10.5 11h3v8h-3zM17 11h3v8h-3zM1 21h22v2H1z',
  search: 'M10 2a8 8 0 1 0 4.5 14.5l6.5 6.4 2-2-6.5-6.4A8 8 0 0 0 10 2m0 3a5 5 0 1 0 .01 0',
  book: 'M1 4q6-3 10 1v16q-4-4-10-1zM13 5q4-4 10-1v16q-6-3-10 1z',
  share:
    'M18 1a4 4 0 1 0 0 8 4 4 0 1 0 0-8M6 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M18 15a4 4 0 1 0 0 8 4 4 0 1 0 0-8M8 9l6-4 1 2-6 4zM8 15l6 4 1-2-6-4z',
  gem: 'M1 8 6 2h12l5 6-11 14zM4 8h16l-3-3H7zM8 10l4 8 4-8z',
  stack: 'M1 7 12 1l11 6-11 6zM1 11l2-1 9 5 9-5 2 1-11 6zM1 16l2-1 9 5 9-5 2 1-11 6z',
  study: 'M0 9 12 3l12 6-12 6zM5 14l7 3 7-3v4q-7 5-14 0zM21 11h2v8h-2Z',
  bars: 'M2 14h5v8H2zM10 8h5v14h-5zM18 2h5v20h-5z',
};
function icon(k) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' +
    paths[k] +
    '"/></svg>'
  );
}
document
  .querySelectorAll('[data-icon]')
  .forEach((n) => n.insertAdjacentHTML('afterbegin', icon(n.dataset.icon)));
const short = {
  terrain: 'Terrain',
  loc3_migration: 'Net migration',
  loc4_TT1057I: 'Cars per 1,000',
  loc4_TT1010V: 'Public transit to work',
  loc4_TT1007V: 'Cycling to work',
  prices: 'Prices',
  food: 'Food & drinks',
  housing: 'Housing',
  dining: 'Dining & lodging',
  fuel: 'Home energy',
  vehicles: 'Vehicle purchases',
  transport: 'Transport',
  clothes: 'Clothing & shoes',
  salary: 'Annual pay',
  aic: 'Consumption',
  population: 'Population',
  life: 'Life expectancy',
  pop_growth: 'Population growth',
  urban: 'Urban share',
  fertility: 'Fertility',
  gdp_pc: 'GDP per capita',
  gdp_ppp: 'GDP per capita (PPP)',
  gdp_growth: 'GDP growth',
  inflation: 'Inflation',
  unemployment: 'Unemployment',
  research: 'R&D',
  renewables: 'Renewables',
  internet: 'Internet use',
  co2: 'CO₂ per capita',
  military: 'Defense spending',
  turnout: 'EU election turnout',
  eu: 'EU',
  eurozone: 'Euro area',
  nato: 'NATO',
  schengen: 'Schengen',
  eu_year: 'EU entry',
  nato_year: 'NATO entry',
  eurozone_year: 'Euro adoption',
  rgdp: 'GDP per capita (PPS)',
  remployment: 'Employment',
  runemployment: 'Unemployment',
  rlife: 'Life expectancy',
};
const label = (id) => short[id] || M[id]?.uk,
  gi = ['coins', 'bars', 'people', 'flask', 'bank', 'map'],
  sym = (id) => (localInfo[id] ? 'map' : id === 'terrain' ? 'map' : gi[idx(id)]);
const quick = ['terrain', 'population', 'prices', 'research'];
const topMetrics = [
  ['population', 'people', '#efead9'],
  ['renewables', 'green', '#a1cc56'],
  ['gdp_growth', 'cog', '#e49a53'],
  ['gdp_pc', 'coins', '#f3d16a'],
  ['research', 'flask', '#76afe3'],
  ['life', 'heart', '#c09ade'],
  ['unemployment', 'bag', '#f2e7cb'],
];
let openMenu = '',
  lastModalFocus = null,
  toastTimer,
  showLegend = true,
  hoverType = '',
  listResults = [],
  pointerIndex = 0;
function note(msg) {
  $('toast').hidden = false;
  $('toast').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 2200);
}
function closeBtn(parent) {
  return '<button class="close" data-dismiss="' + parent + '" aria-label="Close">×</button>';
}
function cap(s, parent) {
  return '<div class="cap"><h2>' + esc(s) + '</h2>' + closeBtn(parent) + '</div>';
}
function list(action, id, l, r = '›') {
  return (
    '<button data-' +
    action +
    '="' +
    id +
    '"><span>' +
    esc(l) +
    '</span><i>' +
    esc(r) +
    '</i></button>'
  );
}
function years(id) {
  return keys(M[id].values)
    .map(Number)
    .sort((a, b) => a - b);
}
function latest(id) {
  return id === 'research' ? 2023 : years(id).at(-1);
}
const aliases = new Intl.DisplayNames(['uk'], { type: 'region' });
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replaceAll('ł', 'l')
    .replaceAll('ø', 'o')
    .replaceAll('ß', 'ss')
    .replaceAll('æ', 'ae')
    .replaceAll('đ', 'd')
    .trim();
const catalogue = [
  ...keys(C).map((k) => ({
    item: { code: k },
    text: name(k),
    desc: k,
    match: norm(
      name(k) +
        ' ' +
        aliases.of(k) +
        ' ' +
        k +
        ' ' +
        ({
          GB: 'UK Britain',
          CZ: 'Czech Republic',
          TR: 'Turkey Türkiye',
          VA: 'Vatican City',
          NL: 'Holland',
        }[k] || ''),
    ),
  })),
  ...cityOrder.map((t) => ({
    item: { code: t.iso, city: t.id },
    text: t.display,
    desc: (t.capital ? '★ ' : '') + 'City · ' + t.iso,
    match: norm(t.display + ' ' + t.alias + ' ' + name(t.iso)),
  })),
  ...sites.map((t) => ({
    item: t,
    text: t.poi,
    desc: siteLabel(t) + (t.iata ? ' · ' + t.iata : ''),
    match: norm(
      [t.poi, t.iata, siteLabel(t), t.category, t.kind === 'p' ? 'port of ' + t.poi : ''].join(' '),
    ),
  })),
  ...pairs(B).map(([k, o]) => ({
    item: { code: k },
    text: o.name,
    desc: (o.level === 2 ? 'Region' : 'District') + ' · ' + o.iso,
    match: norm(o.name + ' ' + k + ' ' + (atlas.aliases?.[k] || '') + ' ' + name(o.iso)),
  })),
];
function stateURL() {
  const p = new URLSearchParams();
  for (const k of keys(defaults))
    if (state[k] !== defaults[k] && !(k === 'year' && isLocal()))
      p.set(k, typeof state[k] === 'number' ? Math.round(state[k] * 100) / 100 : state[k]);
  if (focus?.code) p.set('place', focus.code);
  if (focus?.city != null) p.set('town', atlasCities[focus.city].uid);
  if (focus?.site) p.set('site', focus.site);
  writeLayers(p);
  if (range >= 0) p.set('bin', range);
  return p.size ? '#' + p : '';
}
function save() {
  try {
    history.replaceState(null, '', location.pathname + stateURL());
  } catch {}
}
function restore() {
  const q = new URLSearchParams(location.hash.slice(1));
  state.l = Object.hasOwn(M, q.get('l')) ? q.get('l') : 'terrain';
  for (const [k, a, b] of [
    ['x', -1850, 2600],
    ['y', -2200, 2700],
    ['z', 0.55, 48],
    ['lock', 0, 1],
  ]) {
    const v = +q.get(k);
    state[k] = q.has(k) && Number.isFinite(v) ? clamp(v, a, b) : defaults[k];
  }
  state.year = terrain()
    ? 2024
    : years(state.l).includes(+q.get('year'))
      ? +q.get('year')
      : latest(state.l);
  readLayers(q);
  const code = q.get('place'),
    ci = cityById[q.get('town')]?.id;
  focus = Object.hasOwn(B, code) || Object.hasOwn(C, code) ? { code } : null;
  if (focus && ci != null && atlasCities[ci].iso === countryCode(focus)) focus.city = ci;
  const site = sites[Number(q.get('site')) - 1];
  if (site && layers[siteLayer[site.kind]]) focus = site;
  calibrate();
  range =
    !terrain() &&
    q.has('bin') &&
    Number.isInteger(+q.get('bin')) &&
    +q.get('bin') >= 0 &&
    +q.get('bin') < mapping.bin
      ? +q.get('bin')
      : -1;
  showLegend = true;
  sync(true);
}
function topBar() {
  const k = countryCode(focus),
    t = atlasCities[focus?.city],
    a = t || B[focus?.code];
  if (a && !reg()) {
    const l = t ? 4 : a.level,
      code = t ? t.code : focus.code;
    const symbols = {
      population: 'people',
      density: 'map',
      gdp_pc: 'coins',
      jobs: 'bag',
      employment: 'bag',
      life: 'heart',
      urban: 'bank',
      young: 'study',
      TT1079V: 'green',
    };
    const cells = localKeys[l].filter((id) => localInfo[id].raw[code] != null).slice(0, 7);
    $('yields').innerHTML =
      '<span class="placeName">' +
      esc(a.name) +
      '</span>' +
      cells
        .map((id, i) => {
          const m = M[id],
            raw = localInfo[id],
            v = raw.raw[code],
            context = a.name + ' · ' + localYear(id, code),
            reading = localValue(v, m, false),
            title = m.uk + ' · ' + reading + ' · ' + context;
          return (
            '<button data-set="' +
            id +
            '" style="color:' +
            topMetrics[i][2] +
            '" data-context="' +
            esc(context) +
            '" data-reading="' +
            esc(reading) +
            '" aria-label="' +
            esc(title) +
            '">' +
            icon(symbols[raw.key] || 'bars') +
            esc(localValue(v, m, true)) +
            '</button>'
          );
        })
        .join('');
    return;
  }

  $('yields').innerHTML = topMetrics
    .map(([id, ic, col]) => {
      const y = latest(id),
        m = M[id],
        rows = Object.values(m.values[y]).sort((a, b) => a - b),
        mid = rows.length >> 1;
      const x = k
        ? val(k, id, y)
        : id === 'population'
          ? sum(rows)
          : rows.length % 2
            ? rows[mid]
            : (rows[mid] + rows[mid - 1]) / 2;
      const context =
        (k
          ? name(k)
          : (id === 'population' ? 'Total' : 'Median') +
            ' across ' +
            rows.length +
            ' countries and territories') +
        ' · ' +
        y;
      const reading = x == null ? 'No data' : value(x, m),
        title = m.uk + ' · ' + reading + ' · ' + context;
      const t = id === 'gdp_pc' && x != null ? '$' + compact(x) : value(x, m, true);
      return (
        '<button data-set="' +
        id +
        '" style="color:' +
        col +
        '" data-context="' +
        esc(context) +
        '" data-reading="' +
        esc(reading) +
        '" aria-label="' +
        esc(title) +
        '">' +
        icon(ic) +
        esc(t) +
        '</button>'
      );
    })
    .join('');
}
function controls() {
  updateLevels();
  $('quick').innerHTML = quick
    .map(
      (id) =>
        '<button aria-pressed="' +
        (id === metricKey()) +
        '" data-set="' +
        id +
        '" aria-label="' +
        label(id) +
        '">' +
        icon(sym(id)) +
        '<span>' +
        label(id) +
        '</span></button>',
    )
    .join('');
  $('symbols').setAttribute('aria-pressed', markerStatus());
  updateLayerPanel();
  $('layers').querySelector('em').textContent = Object.values(layers).filter(Boolean).length;
  $('mini').hidden = !layers.mini;
  $('compactMini').hidden = !layers.mini;
  $('lenses').classList.toggle('open', !quick.includes(state.l) || openMenu === 'lenses');
  $('lenses').querySelector('b').textContent = openMenu === 'lenses' ? '▴' : '▾';
}
function showMenu(k) {
  if (openMenu === k) {
    closeMenu();
    return;
  }
  clearSearch();
  clearTip();
  openMenu = k;
  const el = $('menu');
  el.hidden = false;
  el.className = 'panel' + (k === 'lenses' ? '' : ' narrow') + (k === 'share' ? ' top' : '');
  el.scrollTop = 0;
  if (k === 'lenses') {
    let categories = [
      ['Base map', ['terrain'], 'map'],
      ['Population', groups[2][1], 'people'],
      ['Districts', ['loc3_density', 'loc3_gdp_pc', 'loc3_median_age', 'loc3_migration'], 'map'],
      ['City transport', ['loc4_TT1079V', 'loc4_TT1057I', 'loc4_TT1010V', 'loc4_TT1007V'], 'bars'],
      ['Prices and income', groups[0][1], 'coins'],
      ['Economy', groups[1][1], 'bars'],
      ['Technology and energy', groups[3][1], 'flask'],
      ['Politics', groups[4][1].slice(0, 9), 'bank'],
      ['European Parliament', seats, 'bank'],
      ['EU regions', groups[5][1], 'map'],
    ];
    el.innerHTML =
      cap('Choose a lens', 'menu') +
      '<div id="lensList">' +
      categories
        .map(
          ([n, ids, ic]) =>
            '<section class="group"><h3>' +
            icon(ic) +
            n +
            '</h3><div>' +
            ids
              .map(
                (id) =>
                  '<button class="lens ' +
                  (id === state.l ? 'current' : '') +
                  '" style="--scale:linear-gradient(90deg,' +
                  palette(id).join(',') +
                  ')" data-set="' +
                  id +
                  '"><i>' +
                  icon(sym(id)) +
                  '</i>' +
                  esc(label(id)) +
                  '</button>',
              )
              .join('') +
            '</div></section>',
        )
        .join('') +
      '</div>';
  } else if (k === 'layers') {
    el.className = 'panel layerMenu';
    el.innerHTML = layerMenu();
  } else if (k === 'share') {
    el.innerHTML =
      cap('Save this view', 'menu') +
      '<div class="list">' +
      list('op', 'png', 'Download map', 'PNG') +
      list('op', 'csv', 'Download data', 'CSV') +
      list('op', 'link', 'Copy map link', '↗') +
      '</div>';
  }
  controls();
  if (k === 'layers') {
    el.querySelector('.layerMore').ontoggle = (e) => {
      if (e.target.open) e.target.scrollIntoView({ block: 'nearest' });
    };
    if (document.activeElement?.matches(':focus-visible'))
      el.querySelector('[data-preset]').focus({ preventScroll: true });
  }
}
function closeMenu() {
  const returnTo = openMenu === 'layers' && $('menu').contains(document.activeElement);
  openMenu = '';
  $('menu').hidden = true;
  controls();
  if (returnTo) $('layers').focus({ preventScroll: true });
}
function sync(redo = false) {
  gesture = false;
  topBar();
  controls();
  legend();
  if (!$('legend').hidden)
    $('legend').insertAdjacentHTML(
      'beforeend',
      '<small class="attribution">© EuroGeographics for the administrative boundaries</small>',
    );
  detail();
  save();
  repaint(redo);
  $('atlas').setAttribute(
    'aria-label',
    'Europe · ' +
      (terrain()
        ? 'Terrain'
        : current().uk + ', ' + state.year + '. ' + mapping.v.length + ' observations') +
      '. Press / to search or ? for help.',
  );
}
function chooseLayer(id, year) {
  closeMenu();
  clearTip();
  range = -1;
  showLegend = true;
  const was = reg(),
    follow = id === 'population' && !state.lock && (terrain() || isLocal() || state.z < 1.95);
  if (id === 'population' && scope() && (terrain() || isLocal()))
    id = localID(scope(), 'population');
  state.lock = follow ? 0 : localInfo[id] || id === 'population' ? 1 : 0;
  state.l = id;
  state.year = terrain() ? 2024 : year && years(id).includes(year) ? year : latest(id);
  if (!terrain() && !reg() && !isLocal() && B[focus?.code]) focus = { code: countryCode(focus) };
  if (was && !reg() && !isLocal() && !terrain() && R[focus?.code])
    focus = { code: R[focus.code].iso };
  if (!was && reg() && !R[focus?.code]) focus = null;
  calibrate();
  sync(true);
}
function legend() {
  const el = $('legend');
  el.hidden = terrain() || !showLegend;
  document.body.classList.toggle('filtering', !el.hidden);
  if (el.hidden) return;
  if (isLocal()) {
    localLegend(el);
    return;
  }
  const m = current(),
    yrs = years(state.l),
    { bin, hist, at, color, v, log } = mapping;
  const tick = (t) =>
    m.unit === 'bool'
      ? value(Math.round(t), m)
      : m.unit === 'year'
        ? String(Math.round(t))
        : t >= 10000
          ? compact(t)
          : fmt(t, Math.min(m.decimals, 1));
  const stops = m.unit === 'bool' ? [0, 1] : [0, 0.25, 0.5, 0.75, 1];
  const text =
    range < 0
      ? m.note.split(/(?<=[.!?]) (?=[A-Z0-9])/)[0]
      : 'Highlighted ' +
        hist[range] +
        ' · ' +
        (bin === 2 ? tick(range) : tick(at(range / bin)) + ' – ' + tick(at((range + 1) / bin)));
  const counts = hist
    .map(
      (n, i) =>
        '<button data-bin="' +
        i +
        '" title="' +
        (bin === 2 ? tick(i) : tick(at(i / bin)) + ' – ' + tick(at((i + 1) / bin))) +
        ' · ' +
        n +
        '" ' +
        (!n ? 'disabled' : '') +
        ' class="' +
        (range >= 0 && range !== i ? 'muted' : '') +
        '" style="--c:' +
        color(i / (bin - 1)) +
        ';--v:' +
        (3 + 97 * Math.sqrt(n / Math.max(...hist))) +
        '%" aria-label="Bin ' +
        (i + 1) +
        ', count ' +
        n +
        '"></button>',
    )
    .join('');
  el.innerHTML =
    '<div class="row"><i class="seal">' +
    icon(sym(state.l)) +
    '</i><h3>' +
    esc(label(state.l)) +
    '</h3><select id="when" aria-label="Year" ' +
    (yrs.length === 1 ? 'disabled' : '') +
    '>' +
    yrs
      .map((y) => '<option ' + (state.year === y ? 'selected' : '') + '>' + y + '</option>')
      .join('') +
    '</select>' +
    closeBtn('legend') +
    '</div><p>' +
    esc(text) +
    '</p><div class="hist">' +
    counts +
    '</div><div class="ramp" style="background:linear-gradient(90deg,' +
    (bin === 2 ? palette(state.l).join(' 50%,') + ' 50%' : palette(state.l).join(',')) +
    ')"></div><div class="ticks">' +
    stops.map((t) => '<span>' + tick(at(t)) + '</span>').join('') +
    '</div><small>' +
    esc(unit(m)) +
    ' · ' +
    (reg() ? 'EU regions' : 'Countries') +
    ' · ' +
    v.length +
    ' / ' +
    keys(areas()).length +
    (log ? ' · log scale' : '') +
    ' · <a target="_blank" rel="noopener" href="' +
    esc(m.source) +
    '">Source ↗</a></small><small class="note">' +
    (range < 0 ? 'Select a bar to highlight a range.' : 'Select the same bar to reset.') +
    ' Gray means no data.</small>';
  $('when').onchange = (e) => chooseLayer(state.l, +e.target.value);
}
function detail() {
  const c = $('card');
  c.hidden = !focus;
  if (!focus) return;
  const { code, city, poi } = focus,
    t = atlasCities[city],
    rr = reg() ? R[code] : null,
    iso = countryCode(focus);
  if (t || (B[code] && !rr)) {
    geoDetail(c, t, code);
    return;
  }
  if (poi) return siteCard(c, focus);
  const y = isLocal() || terrain() || (!rr && reg()) ? 2024 : state.year;
  const expanded = isLocal() && scope() === targetLevel(code);
  let text = rr
    ? '<div class="trail">' + parentLink(iso) + '</div><p>NUTS 2 · ' + code + '</p>'
    : '';
  let chosen = isLocal() || (reg() && !rr) || terrain() ? 'population' : state.l;
  const options = rr
    ? groups[5][1]
    : ['population', 'gdp_pc', 'prices', 'life', 'unemployment', 'research', 'turnout'];
  if (expanded) text += localChildren(code);
  text += '<h3>' + (rr ? 'Region' : 'Country') + ' · ' + y + '</h3>';
  for (const id of new Set([chosen, ...options])) {
    const m = M[id];
    if (!m.values[y]) continue;
    const v = val(code, id, y);
    if (v == null && id !== chosen) continue;
    text +=
      '<button class="stat" data-set="' +
      id +
      '" data-year="' +
      y +
      '"><span>' +
      esc(label(id)) +
      '</span><b>' +
      value(v, m) +
      (m.flags?.[y]?.[code] ? '*' : '') +
      '</b></button>';
  }
  text +=
    '<div class="actions">' +
    (expanded ? '' : exploreButton(code)) +
    '<button class="action" data-op="zoom">Zoom in</button><button class="action" data-op="report">Compare ↗</button></div>' +
    (expanded ? '' : localChildren(code));
  c.innerHTML = cap(name(code), 'card') + '<div class="content">' + text + '</div>';
  c.scrollTop = 0;
}
function select(item, jump = false) {
  closeMenu();
  clearTip();
  clearSearch();
  focus = item;
  if (item?.poi) activateSite(item);
  displayModeFor(item, jump);
  if (jump && item) zoomTo(item);
  else if (item?.poi && W < 660 && xy(item.x, item.y)[1] > H * 0.5) {
    state.x = item.x;
    state.y = item.y + (H * 0.2) / scale;
  } else if (item?.poi && W >= 660 && xy(item.x, item.y)[0] < 360) {
    state.x = item.x - 55 / scale;
  } else if (item?.code && W < 660) {
    const t = atlasCities[item.city],
      o = t || areaOf(item.code);
    if (o && xy(...o.xy)[1] > H * 0.5) {
      state.x = o.xy[0];
      state.y = o.xy[1] + (H * 0.2) / (state.z * baseScale());
    }
  }
  sync(true);
}
function clearTip() {
  hot = null;
  $('tip').hidden = true;
}
function tooltip(e, t, x, y) {
  if (!t) {
    clearTip();
    return;
  }
  hot = t;
  const city = atlasCities[t.city],
    o = B[t.code],
    title = t.poi || city?.name || fullName(t.code);
  let content = t.poi ? esc(siteCaption(t)) : '';
  if (city || (o && !reg())) {
    const l = city ? 4 : o.level,
      k = city ? city.code : t.code,
      id = localID(l, metricKey()),
      m = M[id],
      v = localInfo[id].raw[k];
    const parents = city ? [city.district, city.region, city.iso] : [o.parent, o.iso];
    content =
      (city
        ? (city.capital ? '★ Capital city · ' : 'City / town · ') +
          (city.greater ? 'Greater city · ' : '')
        : '') +
      parents
        .filter(Boolean)
        .map((p) => esc(fullName(p)))
        .join(' · ');
    content +=
      '<div>' +
      esc(m.uk) +
      ' · ' +
      localValue(v, m, false) +
      '</div><small>' +
      (v == null
        ? 'No data'
        : (city && id === 'loc4_population' ? city.fr : scopedLabels[l]) +
          ' · ' +
          localYear(id, k)) +
      '</small>';
  } else if (t.code) {
    const id = terrain() || isLocal() || (reg() && !R[t.code]) ? 'population' : state.l,
      y = isLocal() ? 2024 : state.year;
    content +=
      '<div>' +
      esc(label(id)) +
      ' · ' +
      value(val(t.code, id, y), M[id]) +
      '</div><small>' +
      y +
      ' · ' +
      esc(unit(M[id])) +
      '</small>';
  }
  const el = $('tip');
  el.innerHTML =
    '<strong>' + esc(title) + '</strong>' + (content.startsWith('<div>') ? '' : '<br>') + content;
  el.hidden = false;
  el.style.left = clamp(x + 14, 6, W - el.offsetWidth - 7) + 'px';
  el.style.top = clamp(y + 17, 6, H - el.offsetHeight - 8) + 'px';
}
function clearSearch() {
  $('results').hidden = true;
  $('search').value = '';
  $('search').blur();
  listResults = [];
}
function searching() {
  closeMenu();
  clearTip();
  const s = norm($('search').value);
  const score = (o) =>
    o.item.iata?.toLowerCase() === s
      ? -1
      : norm(o.text) === s || (o.item.code?.toLowerCase() === s && o.item.city == null)
        ? 0
        : o.match.startsWith(s)
          ? 1
          : o.match.includes('|' + s) || o.match.includes(' ' + s)
            ? 2
            : 3;
  listResults = (
    s
      ? catalogue.filter((o) => o.match.includes(s)).sort((a, b) => score(a) - score(b))
      : catalogue.filter(
          (o) =>
            o.item.city != null &&
            ['Lisbon', 'Stockholm', 'Tallinn', 'Bologna', 'Rotterdam', 'Lyon', 'Valencia'].includes(
              o.text,
            ),
        )
  ).slice(0, 9);
  let el = $('results');
  pointerIndex = 0;
  el.hidden = false;
  el.scrollTop = 0;
  el.innerHTML =
    listResults
      .map(
        (it, i) =>
          '<button data-result="' +
          i +
          '" class="' +
          (i ? '' : 'focus') +
          '"><b>' +
          esc(it.text) +
          '</b><small>' +
          esc(it.desc) +
          '</small></button>',
      )
      .join('') || '<p>No matches found</p>';
  el.style.left =
    clamp($('searchBox').getBoundingClientRect().left, 8, innerWidth - el.offsetWidth - 9) + 'px';
}
function modal(title, content, isReport = false) {
  clearSearch();
  closeMenu();
  clearTip();
  lastModalFocus = document.activeElement;
  const el = $('modal');
  el.className = isReport ? 'report' : '';
  el.hidden = false;
  $('modalTitle').textContent = title;
  $('modalContent').innerHTML = content;
  $('modalContent').scrollTop = 0;
  $('close').focus();
}
function closeModal() {
  $('modal').hidden = true;
  $('modalContent').innerHTML = '';
  lastModalFocus?.focus?.();
}
function report(examples = false) {
  let id = isLocal() ? countryMetric(metricKey()) : terrain() ? 'prices' : state.l;
  const pair = reg() ? reportPairs.regions : reportPairs.countries,
    key = reg() ? (R[focus?.code] ? focus.code : pair[0]) : countryCode(focus) || pair[0],
    second = key === pair[1] ? pair[0] : pair[1];
  const p = new URLSearchParams({
    a: key,
    b: second,
    id,
    year: isLocal() ? latest(id) : state.year,
  });
  if (examples) {
    const [a, b, category] = reportPairs.reversal;
    p.set('id', category);
    p.set('year', 2024);
    p.set('a', a);
    p.set('b', b);
    p.set('example', 1);
  }
  modal('Data report', '<iframe id="report" title="Europe Up Close · Full report"></iframe>', true);
  $('report').srcdoc = REPORT.replace(
    'location.hash.slice(1)',
    JSON.stringify(p.toString()),
  ).replace('/*DATA*/', () => RAW);
  $('report').onload = () => {
    $('report').contentWindow.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  };
}
function operation(k) {
  if (k === 'report' || k === 'examples') {
    report(k === 'examples');
    return;
  }
  if (k === 'share') {
    showMenu('share');
    return;
  }
  closeMenu();
  if (k === 'nearby') return openNearby();
  if (k === 'ranks') return openRanks();
  if (k === 'about')
    modal(
      'Almanac · Europa',
      '<div class="content"><p class="big">Europe Up Close</p><p>An interactive atlas by Taras Shevchenko, inspired by <a target="_blank" rel="noopener" href="https://karpathy.ai/usaciv/">Andrej Karpathy’s USA Civ</a>.</p><h3>Reading the map</h3>' +
        coverageText() +
        '<p>Choose a lens and a year to compare countries or EU regions. The hexagons show terrain texture. Each bar in the histogram counts places within a range. Select a bar to highlight them.</p><p>The top bar shows total population and the median for each other indicator across places with data. Totals include whole countries, even when only part of the country is in Europe. The years vary by indicator. Hover over a number to see its coverage and year. Select a place to see figures for its country.</p><p>' +
        cityNote +
        ' Wartime displacement has particularly affected estimates for Ukrainian cities. Port, airport and railway symbols do not indicate whether a service is currently operating.</p><h3>Sources and coverage</h3><p>Country report, 2010–2024 · Eurostat, the World Bank, the European Parliament, EU institutions and NATO. Coverage varies by indicator. Use search to find places beyond the initial view. Open the report for the full definitions and sources.</p><p><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> · NE1 shaded relief at 1:50 million, road, ferry, rail, port, airport and water features at 1:10 million. These generalized lines and historical transport markers do not show schedules or current service. Airport codes are cross-checked against <a target="_blank" rel="noopener" href="https://ourairports.com/data/">OurAirports</a>. The 98 selected landmarks use representative <a target="_blank" rel="noopener" href="https://www.wikidata.org/wiki/Property:P625">Wikidata coordinates</a> (CC0). Lambert azimuthal equal-area projection. The atlas uses 2024 statistical boundaries and shows Crimea as part of Ukraine.</p><p>© EuroGeographics for the administrative boundaries. <a href="https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units" target="_blank" rel="noopener">GISCO terms</a> · Noncommercial use.</p><button class="action" data-op="report">Open report</button></div>',
    );
  if (k === 'help')
    modal(
      'Map controls',
      '<div class="content"><p>Drag to pan. Scroll, double-click or pinch to zoom. Select any city, district, region or country for details. The four buttons above the map change the level of comparison. The population map reveals smaller areas as you zoom unless you lock a level. Home resets automatic zoom. Select a year beside an indicator for the source. Click the minimap to jump to a location.</p>' +
        [
          ['/', 'Find a city, country or region'],
          ['+  −', 'Zoom in or out'],
          ['← ↑ → ↓', 'Pan the map'],
          ['L', 'All lenses'],
          ['M', 'Map layers and transport presets'],
          ['N', 'Nearby sights, ports and airports'],
          ['K', 'Rankings for this map'],
          ['R', 'Place markers'],
          ['T', 'Terrain'],
          ['Home', 'Reset view'],
          ['Esc', 'Close panel'],
        ]
          .map(([key, l]) => '<div class="stat">' + l + '<kbd>' + key + '</kbd></div>')
          .join('') +
        '<div class="actions"><button data-op="about" class="action">Almanac</button><button data-op="examples" class="action">Where does it flip?</button></div></div>',
    );
  if (k === 'fit') {
    Object.assign(state, { x: 490, y: 354, z: 0.7 });
    focus = null;
    autoZoom();
    sync();
  }
  if (k === 'zoom' && focus) {
    zoomTo(focus, true);
    autoZoom();
    sync();
  }
  if (k === 'link') {
    (navigator.clipboard?.writeText(location.href) || Promise.reject())
      .then(() => note('Map link copied'))
      .catch(() =>
        modal(
          'Map link',
          '<div class="content" style="overflow-wrap:anywhere">' + esc(location.href) + '</div>',
        ),
      );
  }
  if (k === 'csv' && isLocal()) {
    exportLocal();
    return;
  }
  if (k === 'csv') {
    const id = terrain() ? 'population' : state.l,
      m = M[id];
    const rows = [
      ['code', 'place', 'year', 'indicator', 'value', 'unit', 'flag', 'source'],
      ...keys(areas()).map((k) => [
        k,
        name(k),
        state.year,
        id,
        val(k, id) ?? '',
        unit(m),
        m.flags?.[state.year]?.[k] || '',
        m.source,
      ]),
    ];
    download(
      new Blob(
        [
          '\ufeff' +
            rows
              .map((a) => a.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
              .join('\r\n'),
        ],
        { type: 'text/csv;charset=utf-8' },
      ),
      'Europa-EN-' + id + '-' + state.year + '.csv',
    );
  }
  if (k === 'png') {
    const img = document.createElement('canvas'),
      c = img.getContext('2d');
    img.width = canvas.width;
    img.height = canvas.height + Math.round(72 * dpr);
    c.fillStyle = '#182332';
    c.fillRect(0, 0, img.width, img.height);
    c.drawImage(canvas, 0, Math.round(39 * dpr));
    c.scale(dpr, dpr);
    type(c, 'bold 17px ' + serif, '#f1d9a1', 'left');
    c.fillText(
      '★   EUROPE    /    ' +
        (terrain()
          ? 'Terrain'
          : isLocal()
            ? scopedLabels[scope()] +
              ' · ' +
              current().uk +
              ' · ' +
              (metricKey() === 'population' || metricKey() === 'density' || townLayer()
                ? 'Years vary'
                : state.year) +
              ' · ' +
              (current().unit === 'thousand people' ? 'people' : unit(current()))
            : current().uk + ' · ' + state.year + ' · ' + unit(current())),
      12,
      20,
      W - 25,
    );
    type(c, '11px Arial', '#e6d9bb', 'left');
    c.fillText(
      'Taras Shevchenko · © EuroGeographics for the administrative boundaries · Natural Earth · GeoNames · HDX · Eurostat · Statistics Poland · Ukrstat · Wikidata · OurAirports · Years vary',
      10,
      H + 55,
      W - 20,
    );
    if (!terrain()) {
      const w = Math.min(W - 20, 280);
      rect(c, W - w - 10, H - 14, w, 44, 4, '#111923ed', '#a89a69');
      const g = c.createLinearGradient(W - w, 0, W - 20, 0),
        pal = palette(state.l);
      pal.forEach((v, i) => g.addColorStop(i / (pal.length - 1), v));
      c.fillStyle = g;
      c.fillRect(W - w, H - 6, w - 20, 8);
      type(c, '12px Arial', '#f3dfae', 'left');
      c.fillText((mapping.cut ? '≤' : '') + value(mapping.at(0), current(), true), W - w, H + 15);
      c.textAlign = 'right';
      c.fillText((mapping.cut ? '≥' : '') + value(mapping.at(1), current(), true), W - 20, H + 15);
    }
    img.toBlob((b) => download(b, 'Europa-EN-' + state.l + '.png'));
  }
}
function download(blob, n) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = n;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function reset() {
  closeMenu();
  clearTip();
  clearSearch();
  focus = null;
  Object.assign(state, defaults);
  range = -1;
  showLegend = true;
  readLayers(new URLSearchParams());
  calibrate();
  sync(true);
}
const ptsDown = new Map();
let pin = 0,
  pan = false,
  origin = null;
function zoomAt(x, y, v) {
  moving();
  const z = clamp(state.z * v, 0.55, 48),
    [u, w] = inv(x, y);
  state.x = u + ((state.x - u) * state.z) / z;
  state.y = w + ((state.y - w) * state.z) / z;
  state.z = z;
  clearTip();
  autoZoom();
  repaint();
  save();
}
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    zoomAt(
      e.clientX,
      e.clientY - r.top,
      Math.exp(
        -clamp(e.deltaY * (e.deltaMode === 1 ? 17 : 1) * (e.ctrlKey ? 0.009 : 0.002), -0.52, 0.52),
      ),
    );
  },
  { passive: false },
);
canvas.onpointerdown = (e) => {
  if (e.button !== 0) return;
  clearTip();
  const dismiss = !!openMenu || !$('results').hidden;
  closeMenu();
  clearSearch();
  canvas.setPointerCapture(e.pointerId);
  const a = { x: e.clientX, y: e.clientY };
  ptsDown.set(e.pointerId, a);
  if (ptsDown.size === 1) {
    pan = dismiss;
    origin = a;
  } else {
    pan = true;
    const [p, q] = ptsDown.values();
    pin = Math.hypot(p.x - q.x, p.y - q.y);
  }
};
canvas.onpointermove = (e) => {
  const x = e.clientX,
    y = e.clientY - canvas.getBoundingClientRect().top;
  if (ptsDown.has(e.pointerId)) {
    const a = ptsDown.get(e.pointerId);
    ptsDown.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptsDown.size > 1) {
      const [u, v] = ptsDown.values(),
        d = Math.hypot(u.x - v.x, u.y - v.y);
      if (pin > 1 && d > 1)
        zoomAt((u.x + v.x) / 2, (u.y + v.y) / 2 - canvas.getBoundingClientRect().top, d / pin);
      pin = d;
      return;
    }
    if (Math.hypot(origin.x - e.clientX, origin.y - e.clientY) > 4) pan = true;
    if (pan) {
      moving();
      state.x = clamp(state.x - (e.clientX - a.x) / scale, -60, 1060);
      state.y = clamp(state.y - (e.clientY - a.y) / scale, -40, 830);
      canvas.classList.add('drag');
      repaint();
    }
  } else if (e.pointerType !== 'touch' && !openMenu) {
    const t = pick(x, y);
    canvas.style.cursor = t ? 'pointer' : 'grab';
    tooltip(e, t, x, y);
  }
};
canvas.onpointerleave = clearTip;
canvas.onpointerup = (e) => {
  ptsDown.delete(e.pointerId);
  if (ptsDown.size) return;
  if (!pan) {
    const t = pick(e.clientX, e.clientY - canvas.getBoundingClientRect().top);
    select(t);
  }
  canvas.classList.remove('drag');
  save();
};
canvas.onpointercancel = () => {
  ptsDown.clear();
  canvas.classList.remove('drag');
};
canvas.ondblclick = (e) => {
  zoomAt(e.clientX, e.clientY - canvas.getBoundingClientRect().top, 1.7);
};
$('mini').onclick = (e) => {
  const r = mini.getBoundingClientRect(),
    k = Math.min(r.width / 898, r.height / 700);
  if (!e.detail) {
    reset();
    return;
  }
  state.x = 489 + (e.clientX - r.left - r.width / 2) / k;
  state.y = 353 + (e.clientY - r.top - r.height / 2) / k;
  repaint();
  save();
};
$('compactMini').onclick = () => {
  $('mini').classList.toggle('visible');
  repaint(true);
};
$('home').onclick = reset;
$('reports').onclick = () => report();
$('about').onclick = () => operation('about');
$('help').onclick = () => operation('help');
$('symbols').onclick = toggleMarkers;
$('nearby').onclick = () => operation('nearby');
$('ranks').onclick = () => operation('ranks');
for (const k of ['layers', 'lenses', 'share']) $(k).onclick = () => showMenu(k);
$('search').onfocus = searching;
$('search').oninput = searching;
$('search').onkeydown = (e) => {
  if (e.key === 'Escape') {
    clearSearch();
    canvas.focus();
    return;
  }
  if (!listResults.length) return;
  if (e.key === 'Enter') {
    select(listResults[pointerIndex].item, true);
    canvas.focus();
    return;
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    pointerIndex =
      (pointerIndex + (e.key === 'ArrowDown' ? 1 : -1) + listResults.length) % listResults.length;
    [...$('results').children].forEach((el, i) => el.classList.toggle('focus', i === pointerIndex));
    $('results').children[pointerIndex].scrollIntoView({ block: 'nearest' });
  }
};
$('close').onclick = closeModal;
document.addEventListener('click', (e) => {
  if (e.target === $('modal')) {
    closeModal();
    return;
  }
  const b = e.target.closest('button');
  if (!e.target.closest('#searchBox') && !$('results').hidden) clearSearch();
  if (!b) return;
  const d = b.dataset;
  if (d.level != null) {
    switchLevel(+d.level);
    return;
  }
  if (d.zoom) {
    zoomAt(W / 2, H / 2, +d.zoom > 0 ? 1.55 : 1 / 1.55);
    return;
  }
  if (d.site) {
    if (!$('modal').hidden) closeModal();
    select(sites[+d.site - 1], true);
    return;
  }
  if (d.place) {
    goToPlace(d.place);
    return;
  }
  if (d.inside) {
    openInside(d.inside);
    return;
  }
  if (d.localcompare) {
    localCompare(d.localcompare);
    return;
  }
  if (d.result != null) {
    select(listResults[+d.result].item, true);
    return;
  }
  if (d.set) {
    if (d.set === 'population' && b.closest('#yields')) {
      if (focus?.code) focus = { code: countryCode(focus) };
      setMode('population');
      sync(true);
      return;
    }
    chooseLayer(d.set, +d.year);
    return;
  }
  if (d.dismiss === 'card') select(null);
  if (d.dismiss === 'legend') {
    showLegend = false;
    range = -1;
    sync(true);
  }
  if (d.dismiss === 'menu') closeMenu();
  if (d.op) operation(d.op);
  if (layerAction(d)) return;
  if (d.bin != null) {
    range = range === +d.bin ? -1 : +d.bin;
    sync(true);
  }
});
document.addEventListener('keydown', (e) => {
  if (!$('modal').hidden) {
    if (e.key === 'Escape') closeModal();
    return;
  }
  if (e.target === $('search') || e.target.tagName === 'SELECT') return;
  if (e.metaKey || e.ctrlKey) {
    if (e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('search').focus();
    }
    return;
  }
  if (e.key === 'Escape') {
    if (openMenu) closeMenu();
    else if (focus) select(null);
    else chooseLayer('terrain');
    return;
  }
  if (e.key === '/') {
    e.preventDefault();
    $('search').focus();
    return;
  }
  if (e.key === '?') operation('help');
  if (e.code === 'KeyN') operation('nearby');
  if (e.code === 'KeyK') operation('ranks');
  if (e.code === 'KeyR') $('symbols').click();
  if (e.code === 'KeyM') {
    showMenu('layers');
    if (openMenu === 'layers')
      $('menu').querySelector('[data-preset]').focus({ preventScroll: true });
  }
  if (e.code === 'KeyL') showMenu('lenses');
  if (e.code === 'KeyT') chooseLayer('terrain');
  if (e.key === 'Home') {
    e.preventDefault();
    reset();
  }
  if (e.key === '+' || e.key === '=' || e.key === '-')
    zoomAt(W / 2, H / 2, e.key === '-' ? 0.77 : 1.3);
  if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    state.x += (({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0) * 66) / scale;
    state.y += (({ ArrowUp: -1, ArrowDown: 1 }[e.key] || 0) * 66) / scale;
    repaint();
    save();
  }
});
function resize() {
  size();
  $('search').placeholder = W < 660 ? 'Search' : 'Find a place or airport';
}
window.addEventListener('resize', resize);
window.addEventListener('hashchange', restore);
resize();
restore();
