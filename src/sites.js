// Site IDs follow the snapshot order, never the zoom-dependent drawing order.
const siteLayer = { p: 'ports', a: 'airports', l: 'landmarks' };
const siteLabel = (t) =>
  t.kind === 'p'
    ? 'Port'
    : t.kind === 'l'
      ? 'Landmark'
      : t.category === 'spaceport'
        ? 'Spaceport'
        : 'Airport';
const sites = [...ext.pois, ...ext.landmarks].map(
  ([x, y, kind, poi, rank, lat, lon, iata, category, url], index) => ({
    x,
    y,
    kind,
    poi,
    rank,
    lat,
    lon,
    iata,
    category,
    url,
    site: index + 1,
  }),
);
const siteOrder = sites.slice().sort((a, b) => a.rank - b.rank);
const siteCaption = (t) =>
  t.kind === 'l' ? t.category : siteLabel(t) + (t.iata ? ' · ' + t.iata : '');

function zoomToSite(t, closer = false) {
  state.z = Math.min(48, closer ? Math.max(10, state.z * 1.65) : 11);
  const k = state.z * baseScale();
  state.x = t.x - (W < 660 ? 0 : Math.min(110, W * 0.13)) / k;
  state.y = t.y + (W < 660 ? H * 0.21 : 18) / k;
}
function activateSite(t) {
  layers[siteLayer[t.kind]] = true;
  hiddenMarkers = null;
}
function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function km(d) {
  return fmt(d, d < 10 ? 1 : 0) + ' km';
}
// Inverse of the atlas's spherical Lambert azimuthal equal-area projection.
function geographic(x, y) {
  const X = (x - 466) / 1010,
    Y = (357 - y) / 1010;
  const r = Math.hypot(X, Y),
    rad = Math.PI / 180;
  if (r >= 2) return null;
  if (!r) return { lat: 52, lon: 15 };
  const arc = 2 * Math.asin(r / 2),
    a = Math.sin(arc),
    b = Math.cos(arc);
  const s = Math.sin(52 * rad),
    c = Math.cos(52 * rad);
  return {
    lat: Math.asin(b * s + (Y * a * c) / r) / rad,
    lon: ((555 + Math.atan2(X * a, r * c * b - Y * s * a) / rad) % 360) - 180,
  };
}
function coords(t) {
  return (
    fmt(Math.abs(t.lat), 3) +
    '° ' +
    (t.lat < 0 ? 'S' : 'N') +
    ' · ' +
    fmt(Math.abs(t.lon), 3) +
    '° ' +
    (t.lon < 0 ? 'W' : 'E')
  );
}
function byDistance(origin, items) {
  return items
    .filter((t) => t !== origin)
    .map((t) => [t, distanceKm(t, origin)])
    .sort((a, b) => a[1] - b[1]);
}
function siteRow(t, distance) {
  return `<button class="stat nearbySite" data-site="${t.site}">
    ${layerGlyph(siteLayer[t.kind])}<span>${esc(t.poi)}<small>${esc(siteCaption(t))}</small></span>
    <b>${km(distance)} ›</b></button>`;
}
function siteCard(c, t) {
  const source =
    t.kind === 'l'
      ? srcLink(t.url, 'Wikidata')
      : srcLink(
          'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/' +
            siteLayer[t.kind] +
            '/',
          'Natural Earth',
        );
  const towns = byDistance(t, atlasCities).slice(0, 4);
  c.innerHTML =
    cap(siteLabel(t), 'card') +
    `<div class="content">
    <div class="trail">${layerGlyph(siteLayer[t.kind])}${esc(siteCaption(t))}</div>
    <p class="big">${esc(t.poi)}</p><small>${coords(t)} · ${source}</small>
    <p class="note">${
      t.kind === 'l'
        ? 'A representative point for this landmark.'
        : 'Approximate location. Names and codes may be historical. Service status is unknown.'
    }</p>
    <div class="actions"><button class="action" data-op="zoom">Zoom in</button>
    <button class="action" data-op="nearby">Explore nearby</button></div>
    <h3 class="section">Nearest towns · straight line</h3>
    ${towns.map(([city, d]) => locationRow(city.code, city.display + ' · ' + city.iso, km(d))).join('')}
    </div>`;
  c.scrollTop = 0;
}
function openNearby() {
  const origin =
    atlasCities[focus?.city] || (focus?.poi ? focus : null) || geographic(state.x, state.y);
  if (!origin) {
    note('Move the map back to Europe first.');
    return;
  }
  const title = origin.display || origin.poi || 'Map center';
  const results = byDistance(origin, sites);
  modal(
    'Explore nearby',
    `<div class="content nearbyList">
    <p><strong>${esc(title)}</strong> · ${coords(origin)}</p>
    <div class="siteFilter" role="group" aria-label="Filter nearby places">
    ${[
      ['all', 'All'],
      ['l', 'Landmarks'],
      ['a', 'Airports'],
      ['p', 'Ports'],
    ]
      .map(([k, label]) => `<button data-kind="${k}">${label}</button>`)
      .join('')}</div>
    <small>Nearest mapped places by straight-line distance. Coverage varies.</small>
    <div id="nearResults"></div></div>`,
  );
  const buttons = $('modalContent').querySelectorAll('[data-kind]');
  const draw = (kind) => {
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.kind === kind);
    $('nearResults').innerHTML = results
      .filter(([t]) => kind === 'all' || t.kind === kind)
      .slice(0, 12)
      .map(([t, d]) => siteRow(t, d))
      .join('');
  };
  for (const b of buttons) b.onclick = () => draw(b.dataset.kind);
  draw('all');
}

function markSites(icons, priority) {
  const z = state.z,
    tight = W < 660;
  const limit = {
    l: z < 1.35 ? 3 : z < 2.5 ? 5 : 7,
    a: z < 1.4 ? 5 : z < 2.5 ? 7 : 10,
    p: z < 1.4 ? 5 : z < 2.5 ? 7 : 10,
  };
  const order =
    focus?.poi && priority ? [focus, ...siteOrder.filter((t) => t !== focus)] : siteOrder;
  const transit = lineKeys.some((key) => layers[key]) && z >= 1.35;
  for (const t of order) {
    const chosen = t === focus;
    if (!layers[siteLayer[t.kind]]) continue;
    if (!chosen && t.rank > limit[t.kind]) continue;
    // Reserve room for sights and a selected marker before placing text.
    if (priority !== (chosen || t.kind === 'l' || transit)) continue;
    const [x, y] = xy(t.x, t.y);
    const w = chosen ? 24 : t.kind === 'l' ? 19 : tight || z >= 3 || priority ? 16 : 13;
    if (!inView(x, y, w / 2) || touch(x, y, w, w, tight ? 6 : 3)) continue;
    // Statistical city dots must remain visible and tappable, even near airports.
    if (
      !chosen &&
      decals.points?.some(
        (p) => Math.abs(p.x - x) < (p.w + w) / 2 + 3 && Math.abs(p.y - y) < (p.h + w) / 2 + 3,
      )
    )
      continue;
    boxList.push({ x, y, w, h: w, target: t });
    icons.push([
      x,
      y,
      w,
      t.kind === 'p' ? '⚓' : t.kind === 'a' ? '✈' : 'temple',
      t.kind === 'p' ? '#234e6d' : t.kind === 'a' ? '#673e34' : '#553e6d',
      chosen,
      t,
    ]);
  }
}
