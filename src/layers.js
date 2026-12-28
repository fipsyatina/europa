// Layout preferences are independent of the selected statistic and zoom level.
const layerDefaults = {
  rail: false,
  roads: false,
  ferries: false,
  ports: true,
  airports: true,
  landmarks: false,
  cities: true,
  towns: true,
  labels: true,
  borders: true,
  water: true,
  mini: true,
};
const layers = { ...layerDefaults };
const markerKeys = ['towns', 'ports', 'airports', 'landmarks'];
const lineKeys = ['rail', 'roads', 'ferries'];
const layerSets = {
  atlas: { ...layerDefaults },
  transport: {
    ...layerDefaults,
    rail: true,
    roads: true,
    ferries: true,
    towns: false,
    labels: false,
  },
  sights: { ...layerDefaults, airports: false, ports: false, landmarks: true, towns: false },
};
const layerInfo = {
  rail: ['Railways', 'Dashed tracks show mapped rail lines. Zoom in for branches.'],
  roads: ['Roads', 'Gold lines show major roads. Secondary roads appear as you zoom in.'],
  ferries: ['Ferries', 'Dotted sea crossings from Natural Earth. Service may have changed.'],
  ports: ['Ports', 'Anchor symbols mark ports. Select one to find nearby cities.'],
  airports: ['Airports', 'Select a plane for details. You can also search by airport code.'],
  landmarks: [
    'Landmarks',
    'A selection of sights. Select a marker to explore the surrounding area.',
  ],
  towns: [
    'Town dots',
    'Mark smaller settlements between banners. City data dots belong to the Cities lens.',
  ],
  cities: ['City banners', 'Show city names and population. More names appear as you zoom in.'],
  labels: ['Area names', 'Name countries, regions and districts at the current scale.'],
  borders: ['Borders', 'Outline administrative areas. Selected places keep their highlight.'],
  water: ['Waterways', 'Show rivers and lakes. Coastlines stay visible.'],
  mini: ['Minimap', 'Show the overview and click it to move across Europe.'],
};
const presetHelp = {
  atlas: ['Atlas', 'Restore the original map layers without moving the map.'],
  transport: ['Transport', 'Show roads, rail, ferry crossings, airports and ports together.'],
  sights: ['Sights', 'Highlight landmarks and nearby cities with fewer background symbols.'],
};
let networkDetail = 'auto',
  hiddenMarkers = null;
const markerStatus = () => markerKeys.some((key) => layers[key]);
function readLayers(q) {
  hiddenMarkers = null;
  networkDetail = ['main', 'all'].includes(q.get('detail')) ? q.get('detail') : 'auto';
  for (const [k, d] of pairs(layerDefaults)) {
    const v = q.get(k);
    layers[k] = v === '0' || v === '1' ? v === '1' : d;
  }
  // Old links used one switch for the whole group.
  if (q.get('sites') === '0') for (const k of markerKeys) layers[k] = false;
}
function writeLayers(p) {
  for (const k of keys(layers)) if (layers[k] !== layerDefaults[k]) p.set(k, +layers[k]);
  if (networkDetail !== 'auto') p.set('detail', networkDetail);
}
function changeLayers() {
  if (focus?.poi && !layers[siteLayer[focus.kind]]) focus = null;
  sync(true);
}
function toggleMarkers() {
  if (markerStatus()) {
    hiddenMarkers = markerKeys.filter((k) => layers[k]);
    for (const k of markerKeys) layers[k] = false;
  } else {
    for (const k of hiddenMarkers || markerKeys.filter((k) => layerDefaults[k])) layers[k] = true;
    hiddenMarkers = null;
  }
  changeLayers();
}
function updateLayerPanel() {
  $('layers').setAttribute('aria-expanded', openMenu === 'layers');
  $('layers').classList.toggle('open', openMenu === 'layers');
  if (openMenu !== 'layers') return;
  const panel = $('menu');
  for (const b of panel.querySelectorAll('[data-toggle]'))
    b.setAttribute('aria-checked', layers[b.dataset.toggle]);
  for (const b of panel.querySelectorAll('[data-preset]'))
    b.setAttribute(
      'aria-pressed',
      networkDetail === 'auto' &&
        pairs(layerSets[b.dataset.preset]).every(([k, v]) => layers[k] === v),
    );
  const showDetail = lineKeys.some((k) => layers[k]);
  for (const b of panel.querySelectorAll('[data-detail]')) {
    b.setAttribute('aria-pressed', networkDetail === b.dataset.detail);
    b.disabled = !showDetail;
  }
  $('networkOptions').querySelector('small').textContent = showDetail
    ? 'Generalized routes · No live service data'
    : 'Turn on a line layer to adjust its detail.';
}
function layerAction(d) {
  if (d.toggle) {
    layers[d.toggle] = !layers[d.toggle];
    if (markerKeys.includes(d.toggle)) hiddenMarkers = null;
  } else if (d.preset) {
    Object.assign(layers, layerSets[d.preset]);
    networkDetail = 'auto';
    hiddenMarkers = null;
  } else if (d.detail) {
    networkDetail = d.detail;
  } else return false;
  changeLayers();
  return true;
}
const glyphs = {
  rail: 'M6 4v16M18 4v16M3 6h18M3 12h18M3 18h18',
  roads: 'M3 21 8 3m13 18L16 3m-4 0v3m0 4v4m0 4v3',
  ferries: 'M3 18q3 3 6 0 3 3 6 0 3 3 6 0M6 15l-3-5 9-3 9 3-3 5M7 8V4h10v4m-5-1v8',
  airports: 'M10 10 3 15v2l7-2v4l-2 2h8l-2-2v-4l7 2v-2l-7-5V5c0-4-4-4-4 0z',
  ports: 'M12 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6v13m-5-10h10M3 14q9 14 18 0M3 17v-3h3m12 0h3v3',
  landmarks: 'M2 9 12 3l10 6zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
  towns: 'M4 10a2 2 0 1 0 .1 0M16 5a2 2 0 1 0 .1 0M14 16a2 2 0 1 0 .1 0',
  cities: 'M2 6h20v12H2zM6 10v4m4-2h8',
  labels: 'M3 19 9 4l6 15M5 14h8m3-4q5-2 5 2v6m0-4c-7-1-6 8 0 3',
  borders: 'M3 18 7 6l6 3 7-5 1 13-6 3zM13 9l2 11',
  water: 'M2 7q3-3 6 0t6 0t7 0M2 12q3-3 6 0t6 0t7 0M2 17q3-3 6 0t6 0t7 0',
  mini: 'M2 4h20v16H2zM6 8h8v6H6z',
};
function layerGlyph(id) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" class="layerGlyph ${id}"><path d="${glyphs[id]}"/></svg>`;
}
// Tiny illustrative keys for the three layer combinations, not geographic data.
function landscape(k) {
  const transit = k === 'transport',
    sights = k === 'sights';
  const land = transit ? '#364d53' : sights ? '#bcb276' : '#869e65';
  const hill = transit ? '#476168' : sights ? '#a0995a' : '#65895c';
  const sea = transit ? '#223854' : '#416d93';
  return `<svg class="scene" aria-hidden="true" viewBox="0 0 110 42" preserveAspectRatio="xMidYMid slice">
    <path fill="${land}" d="M0 0h110v42H0z"/>
    <path fill="${hill}" d="M0 9 12 4 25 8 36 0h45L58 17 42 13 27 25 12 19 0 24zM38 42l22-11 28 2 13-18 9 27z"/>
    <path fill="${sea}" stroke="#bad1c5" stroke-width=".55" d="M110 32 92 30 88 22 79 24 68 15 73 9 62 0h48zM0 20 12 26 26 26 35 33 46 32 54 42H0z"/>
    <path fill="none" stroke="#75a2bf" stroke-width="2" d="M48-2q2 9 10 12c12 7-16 13-15 24"/>
    ${
      transit
        ? `<g fill="none" stroke="#182233" stroke-width="4">
      <path d="M14-2 21 10 39 15 55 27 77 28 92 44"/><path d="M-1 16 22 15 31 12 39 15 61 10 83 36 111 37"/>
      <path stroke="#f8b750" stroke-width="2" d="M14-2 21 10 39 15 55 27 77 28 92 44"/>
      <path stroke="#eee9d9" stroke-width="1.8" stroke-dasharray="4 3" d="M-1 16 22 15 31 12 39 15 61 10 83 36 111 37"/>
      </g><g stroke="#ffdc8d" fill="#19233a"><circle cx="39" cy="15" r="3"/><circle cx="80" cy="32" r="3"/></g>`
        : sights
          ? `<g fill="#28334b" stroke="#ffe2a3"><circle cx="52" cy="19" r="14"/><circle cx="17" cy="13" r="3"/><circle cx="83" cy="33" r="3"/></g>
      <path fill="#ffe2a3" d="M42 17 52 11 62 17zM44 19h3v6h-3zm6 0h4v6h-4zm7 0h3v6h-3zm-14 7h18v2H43z"/>`
          : `<path fill="none" stroke="#514b34" stroke-width="1.2" d="M22 0 25 12 36 14 30 24 38 34M32 20 47 24 58 22 67 31 76 29 86 41"/>
      <g fill="#1e293c" stroke="#ffe0a2"><rect x="43" y="13" width="32" height="9" rx="3"/><circle cx="12" cy="16" r="2"/><circle cx="71" cy="32" r="2"/></g><path fill="#ffe0a2" d="M47 16h6v3h-6zM56 17h15v1H56z"/>`
    }
    </svg>`;
}
function layerMenu() {
  const switches = (ids) =>
    ids
      .map(
        (id) =>
          `<button type="button" role="switch" aria-label="${layerInfo[id][0]}" data-toggle="${id}">
     ${layerGlyph(id)}<span>${layerInfo[id][0]}</span><i aria-hidden="true"></i></button>`,
      )
      .join('');
  return (
    cap('Map layers', 'menu') +
    `<div class="layerBody">
    <div class="layerSets" role="group" aria-label="Layer presets">
      ${keys(layerSets)
        .map(
          (id) =>
            `<button data-preset="${id}">${landscape(id)}<span>${presetHelp[id][0]}</span></button>`,
        )
        .join('')}
    </div>
    <h3>Transport &amp; sights</h3>
    <div class="switches">${switches(['rail', 'roads', 'ferries', 'ports', 'airports', 'landmarks'])}</div>
    <div id="networkOptions">
      <div role="group" aria-label="Network detail"><span>Line detail</span>
      <button data-detail="main">Main</button><button data-detail="auto">Auto</button><button data-detail="all">All</button></div>
      <small></small>
    </div>
    <h3>Map details</h3>
    <div class="switches">${switches(['cities', 'towns', 'labels', 'borders', 'water', 'mini'])}</div>
    <div class="layerTools">
      <button data-op="nearby">${layerGlyph('landmarks')}Nearby</button>
      <button data-op="ranks">${icon('bars')}Rankings</button>
      <button data-op="fit">${icon('map')}Fit Europe</button>
    </div>
    <details class="layerMore"><summary>More tools</summary><div class="list">${
      list('op', 'report', 'Compare and view tables') +
      list('op', 'examples', 'Where does it flip?') +
      list('op', 'share', 'Save') +
      list('op', 'about', 'Almanac and sources') +
      list('op', 'help', 'Help')
    }</div></details>
  </div>`
  );
}
