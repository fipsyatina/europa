const srcLink = (url, s = 'Source') =>
  '<a target="_blank" rel="noopener" href="' + esc(url) + '">' + esc(s) + ' ↗</a>';
const parentLink = (code, s) =>
  '<button class="crumb" data-place="' + esc(code) + '">' + esc(s || fullName(code)) + '</button>';
const countryMetric = (k) =>
  ({ employment: 'population', growth: 'pop_growth', EC1020I: 'unemployment', rgdp: 'gdp_ppp' })[
    k
  ] || (!M[k] || regional(k) ? 'population' : k);
function updateLevels() {
  const current = scope();
  for (const b of $('levels').children)
    b.setAttribute('aria-pressed', +b.dataset.level === current);
}
function setMode(id, lock = 1) {
  state.l = id;
  state.year = terrain() ? 2024 : latest(id);
  state.lock = lock;
  range = -1;
  showLegend = true;
  miniInvalid = true;
  baseView = null;
  calibrate();
}
function switchLevel(l) {
  closeMenu();
  clearTip();
  clearSearch();
  const k = metricKey(),
    t = atlasCities[focus?.city],
    area = B[focus?.code],
    iso = countryCode(focus);
  if (!l) {
    if (iso) focus = { code: iso };
    setMode(k === 'terrain' ? 'population' : countryMetric(k));
  } else {
    const fallback = k === 'EC1020I' ? 'unemployment' : k;
    const id = localID(l, l === 4 && k === 'unemployment' ? 'EC1020I' : fallback);
    if (!t && area && l === 2 && area.parent) focus = { code: area.parent };
    if (t && l !== 4) focus = { code: (l === 2 ? t.region : t.district || t.region) || t.iso };
    setMode(id);
    if (l === 4) layers.cities = true;
  }
  sync(true);
}
function autoZoom() {
  if (state.lock || !['population', 'loc2_population', 'loc3_population'].includes(state.l)) return;
  const newLevel = state.z >= 4.6 ? 3 : state.z >= 1.95 ? 2 : 0;
  if (newLevel === scope()) return;
  setMode(newLevel ? localID(newLevel, 'population') : 'population', 0);
  sync(true);
}
function zoomTo(item, closer = false) {
  const t = atlasCities[item.city],
    k = item.code,
    o = t || areaOf(k);
  if (!o) return;
  let center = o.xy,
    z = t ? 10 : 2.55;
  if (C[k] && !t && childrenByArea[k]?.length && !closer) {
    const coords = childrenByArea[k]
      .map((c) => B[c].box)
      .filter(
        ([a, b, x, y]) =>
          Math.abs((a + x) / 2 - o.xy[0]) < 170 && Math.abs((b + y) / 2 - o.xy[1]) < 155,
      );
    if (coords.length) {
      const a = Math.min(...coords.map((b) => b[0])),
        b = Math.min(...coords.map((b) => b[1])),
        x = Math.max(...coords.map((b) => b[2])),
        y = Math.max(...coords.map((b) => b[3]));
      z = clamp(
        Math.min(
          (W < 660 ? W * 0.87 : W * 0.54) / (x - a),
          (H * (W < 660 ? 0.36 : 0.74)) / (y - b),
        ) / baseScale(),
        1.15,
        12,
      );
      if (!['RU', 'NO', 'TR', 'FR'].includes(k)) center = [(a + x) / 2, (b + y) / 2];
    }
  }
  if (o.box) {
    const [a, b, x, y] = o.box;
    const innerW = W < 660 ? W * 0.9 : Math.max(W * 0.4, W - 635),
      innerH = H * (W < 660 ? 0.37 : 0.64);
    z = clamp(
      Math.min(innerW / (x - a), innerH / (y - b)) / baseScale(),
      o.level === 3 ? 4.8 : 2.5,
      36,
    );
    if ((x - a) * z * baseScale() < W * 0.88 && (y - b) * z * baseScale() < H * 0.88)
      center = [(a + x) / 2, (b + y) / 2];
  }
  if (closer) z = Math.max(z, state.z * 1.65);
  state.z = clamp(z, 0.55, 48);
  const s = state.z * baseScale();
  state.x = center[0] - (W < 660 ? 0 : Math.min(126, W * 0.135)) / s;
  state.y = center[1] + (W < 660 ? Math.max(32, H * 0.2) : Math.min(38, H * 0.05)) / s;
}
function goToPlace(k) {
  const t = sets[4][k];
  if (t) select({ code: t.iso, city: t.id }, true);
  else if (B[k] || C[k]) select({ code: k }, true);
}
function displayModeFor(item, jump) {
  const t = atlasCities[item?.city],
    o = B[item?.code];
  if (!item || item.poi) return;
  if (t) {
    if (jump) {
      const level = t.district ? 3 : t.region ? 2 : 4;
      if (!isLocal() || (scope() === 3 && !t.district) || (scope() === 2 && !t.region))
        setMode(localID(level, metricKey()));
      else if (townLayer() && val(t.code) == null) setMode(localID(4, 'population'));
      layers.cities = true;
    }
    return;
  }
  if (o) {
    if (!jump && reg() && R[item.code]) return;
    if (!jump && townLayer()) return;
    const id = localID(o.level, metricKey());
    if (jump || (!terrain() && id !== state.l)) setMode(id);
  } else if (C[item.code] && (jump || reg()) && scope()) setMode('population');
}
function localLegend(el) {
  const l = scope(),
    m = current(),
    meta = localInfo[state.l],
    { hist, at, bin, color, v, log } = mapping;
  const pop = meta.key === 'population';
  const tick = (n) => (Math.abs(n) >= 10000 ? compact(n) : fmt(n, Math.min(m.decimals, 1)));
  const scaleHint =
    range < 0
      ? l === 4
        ? 'Dots show cities. Size reflects population.'
        : pop
          ? 'Darker regions have fewer residents.'
          : ''
      : 'Highlighted ' +
        fmt(hist[range], 0) +
        ' · ' +
        tick(range === 0 ? v[0] : at(range / bin)) +
        ' – ' +
        tick(range + 1 === bin ? v.at(-1) : at((range + 1) / bin));
  const rangeText =
    l === 4 ? 'Years vary' : pop || meta.key === 'density' ? 'Mixed years' : meta.year;
  const endpoint = (t) => (mapping.cut ? (t === 0 ? '≤' : t === 1 ? '≥' : '') : '');
  const counts = hist
    .map(
      (n, i) =>
        '<button data-bin="' +
        i +
        '" title="' +
        tick(i === 0 ? v[0] : at(i / bin)) +
        ' – ' +
        tick(i + 1 === bin ? v.at(-1) : at((i + 1) / bin)) +
        ' · ' +
        fmt(n, 0) +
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
  const caption =
    pop && l !== 4
      ? 'Select an area for its date and source.'
      : l !== 4
        ? m.note.split('. ')[0] + (m.note.includes('. ') ? '.' : '')
        : 'Only cities with a value appear.';
  el.innerHTML =
    '<div class="row"><i class="seal">' +
    icon(l === 4 ? 'people' : 'map') +
    '</i><select id="localMetric" aria-label="Local indicator">' +
    localKeys[l]
      .map(
        (id) =>
          '<option value="' +
          id +
          '" ' +
          (id === state.l ? 'selected' : '') +
          '>' +
          esc(M[id].uk) +
          '</option>',
      )
      .join('') +
    '</select>' +
    closeBtn('legend') +
    '</div><p>' +
    esc([scaleHint, caption].filter(Boolean).join(' ')) +
    '</p><div class="hist">' +
    counts +
    '</div><div class="ramp" style="background:linear-gradient(90deg,' +
    palette(state.l).join(',') +
    ')"></div><div class="ticks">' +
    [0, 0.25, 0.5, 0.75, 1].map((t) => '<span>' + endpoint(t) + tick(at(t)) + '</span>').join('') +
    '</div><small>' +
    scopedLabels[l] +
    ' · ' +
    fmt(v.length, 0) +
    ' / ' +
    fmt(keys(sets[l]).length, 0) +
    ' · ' +
    rangeText +
    (log ? ' · log' : '') +
    '</small><small class="note">' +
    esc(m.unit === 'thousand people' ? 'thousands employed' : m.unit) +
    (l === 4 ? '' : ' · Gray means no data') +
    ' · ' +
    (pop ? '<button class="crumb" data-op="about">Sources ↗</button>' : srcLink(m.source)) +
    '</small>';
  $('localMetric').onchange = (e) => chooseLayer(e.target.value);
}
function tableRow(id, k) {
  const m = M[id],
    raw = localInfo[id],
    v = raw.raw[k];
  if (v == null && id !== state.l) return '';
  const flag = raw.flags[k],
    y = localYear(id, k),
    source = localSource(id, k);
  return (
    '<div class="reading ' +
    (id === state.l ? 'active' : '') +
    '"><button class="stat" data-set="' +
    id +
    '" title="' +
    esc(m.note) +
    '"><span>' +
    esc(m.uk) +
    '</span><b>' +
    esc(localValue(v, m, false)) +
    (flag ? '*' : '') +
    '</b></button>' +
    (v != null ? srcLink(source, y) : '<span>—</span>') +
    '</div>'
  );
}
function locationRow(k, text, right) {
  return (
    '<button class="stat loc" data-place="' +
    k +
    '"><span>' +
    esc(text) +
    '</span><b>' +
    esc(right) +
    ' <i>›</i></b></button>'
  );
}
function placeList(title, rows) {
  return !rows.length
    ? ''
    : '<h3 class="section">' +
        esc(title) +
        ' <small>' +
        fmt(rows.length, 0) +
        '</small></h3>' +
        rows.slice(0, 5).join('') +
        (rows.length > 5
          ? '<details><summary>Show ' +
            fmt(rows.length - 5, 0) +
            ' more</summary>' +
            rows.slice(5).join('') +
            '</details>'
          : '');
}
function localChildren(k) {
  const sub = childrenByArea[k] || [],
    towns = townsByArea[k] || [];
  let html = '';
  if (sub.length) {
    const l = B[sub[0]].level,
      chosen = localID(l, metricKey()),
      m = M[chosen],
      values = localInfo[chosen].raw;
    const entries = sub
      .slice()
      .sort(
        (a, b) =>
          (values[b] ?? -Infinity) - (values[a] ?? -Infinity) ||
          fullName(a).localeCompare(fullName(b)),
      );
    html += placeList(
      scopedLabels[l] + ' · ' + m.uk,
      entries.map((k) => locationRow(k, fullName(k), localValue(values[k], m, true))),
    );
  }
  if (towns.length)
    html += placeList(
      'Cities & towns · population',
      towns.map((t) => locationRow(t.code, t.name, compact(t.pop))),
    );
  return html;
}
function targetLevel(k) {
  const sub = childrenByArea[k] || [];
  return sub.length ? B[sub[0]].level : townsByArea[k]?.length ? 4 : 0;
}
function exploreButton(k) {
  const l = targetLevel(k);
  return l
    ? '<button class="action active explore" data-inside="' +
        k +
        '">' +
        icon(l === 4 ? 'people' : 'map') +
        'Explore ' +
        scopedLabels[l].toLowerCase() +
        ' ›</button>'
    : '';
}
function openInside(k) {
  const l = targetLevel(k);
  if (!l) return;
  const places = childrenByArea[k] || [],
    hasValues = (id) => places.some((c) => localInfo[id].raw[c] != null);
  let id = localID(l, metricKey());
  if (l !== 4 && !hasValues(id)) id = localID(l, 'population');
  focus = { code: k };
  setMode(id);
  zoomTo(focus);
  if (l === 4) {
    layers.cities = true;
    if (!C[k]) state.z = Math.max(state.z, 4);
  }
  sync(true);
}
function geoDetail(c, t, code) {
  const k = t ? t.code : code,
    o = t || B[k],
    l = t ? 4 : o.level,
    iso = o.iso;
  const parents = [iso, ...(t ? [t.region, t.district] : [o.parent])].filter(Boolean);
  const nav = parents.map((k) => parentLink(k)).join('<span>›</span>');
  const kind = t
    ? t.greater
      ? t.capital
        ? '★ Capital · Greater city'
        : 'Greater city'
      : t.capital
        ? '★ Capital city'
        : 'City / town'
    : o.admin
      ? (o.level === 3 ? 'Raion' : 'Region') + ' · ' + k
      : (iso === 'GB' ? 'UK statistical area' : 'NUTS ' + l) + ' · ' + k;
  const popId = localID(l, 'population'),
    pop = localInfo[popId].raw[k],
    yr = localYear(popId, k);
  const adm = atlas.oblasts[k];
  const origin = t
    ? t.fr
    : adm
      ? iso === 'UA'
        ? 'Ukrstat'
        : 'Population'
      : iso === 'GB'
        ? 'Eurostat archive'
        : 'Eurostat';
  let txt = '<div class="trail">' + nav + '</div><div class="eyebrow">' + esc(kind) + '</div>';
  if (pop != null)
    txt +=
      '<div class="figure"><strong>' +
      (t && !t.yr ? '≈ ' : '') +
      fmt(pop, 0) +
      '</strong><span>residents</span></div><div class="asof">' +
      srcLink(
        localSource(popId, k),
        origin +
          ' · ' +
          (iso === 'UA' && yr === 2022
            ? '1 Jan 2022'
            : iso === 'PL' && yr === 2026
              ? '30 Jun 2026'
              : yr),
      ) +
      '</div>';
  if (adm?.area)
    txt +=
      '<div class="asof">' +
      srcLink(
        'https://data.humdata.org/dataset/cod-ab-ukr',
        'Area · ' + fmt(adm.area, 1) + ' km²',
      ) +
      '</div>';
  if (iso === 'UA')
    txt +=
      '<p class="note">' +
      esc(
        adm?.note ||
          (yr === 2022
            ? 'Estimate before the full-scale invasion. Excludes later displacement.'
            : 'The observation year is unavailable. Displacement has changed local numbers.'),
      ) +
      '</p>';
  else if (adm?.note) txt += '<p class="note">' + esc(adm.note) + '</p>';
  if (t && !t.yr && iso !== 'UA')
    txt +=
      '<p class="note">GeoNames does not specify the count year. City boundaries vary by source.</p>';
  if (t && t.admin) txt += '<p>' + esc(t.admin) + '</p>';
  const expanded = !t && isLocal() && scope() === targetLevel(k);
  const next = t || expanded ? '' : exploreButton(k);
  txt +=
    '<div class="actions">' +
    next +
    '<button class="action" data-op="zoom">Zoom in</button><button class="action" data-localcompare="' +
    k +
    '">Compare</button></div>';
  if (expanded) txt += localChildren(k);
  const opts = localKeys[l].filter(
    (id) => id !== popId && (localInfo[id].raw[k] != null || id === state.l),
  );
  opts.sort((a, b) => +(b === state.l) - +(a === state.l));
  if (opts.length) {
    txt +=
      '<h3 class="section">' +
      (t ? 'City indicators' : 'Local indicators') +
      '</h3>' +
      opts.map((id) => tableRow(id, k)).join('');
    if (opts.some((id) => localInfo[id].flags[k]))
      txt += '<p class="note">* Eurostat flags apply. Select a year to check the source.</p>';
  }
  if (!t) {
    if (!expanded) txt += localChildren(k);
  } else {
    for (const a of [t.district, t.region].filter(Boolean)) {
      const aid = localID(B[a].level, metricKey()),
        v = localInfo[aid].raw[a],
        fallback = v == null ? localID(B[a].level, 'population') : aid;
      txt +=
        '<h3 class="section">' +
        (B[a].level === 3 ? 'District' : 'Region') +
        ' · ' +
        esc(M[fallback].uk) +
        '</h3>' +
        locationRow(a, fullName(a), localValue(localInfo[fallback].raw[a], M[fallback], true));
    }
    const peers = townsByArea[t.district || t.region || iso] || [];
    const rank = peers.indexOf(t) + 1;
    if (peers.length > 1)
      txt +=
        '<p class="note">Population rank ' +
        rank +
        ' of ' +
        peers.length +
        ' mapped places in ' +
        esc(fullName(t.district || t.region || iso)) +
        '. Years vary.</p>';
    const rad = Math.PI / 180,
      dist = (u) =>
        12742 *
        Math.asin(
          Math.min(
            1,
            Math.sqrt(
              Math.sin(((u.lat - t.lat) * rad) / 2) ** 2 +
                Math.cos(u.lat * rad) *
                  Math.cos(t.lat * rad) *
                  Math.sin(((u.lon - t.lon) * rad) / 2) ** 2,
            ),
          ),
        );
    const nearby = cityOrder
      .filter((u) => u !== t && Math.abs(u.lat - t.lat) < 1.5 && Math.abs(u.lon - t.lon) < 3)
      .map((u) => [u, dist(u)])
      .filter((u) => u[1] < 100)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 5);
    txt += placeList(
      'Nearby · straight line',
      nearby.map(([u, d]) =>
        locationRow(
          u.code,
          u.display + (u.iso !== iso ? ' · ' + u.iso : ''),
          fmt(d, d < 10 ? 1 : 0) + ' km',
        ),
      ),
    );
    txt +=
      '<small class="coords">' +
      fmt(t.lat, 4) +
      '° N · ' +
      fmt(Math.abs(t.lon), 4) +
      '° ' +
      (t.lon < 0 ? 'W' : 'E') +
      ' · ' +
      srcLink(citySource + t.uid + '/', 'GeoNames') +
      '</small>';
  }
  txt +=
    '<div class="actions"><button class="action" data-op="report">Country report ↗</button></div>';
  c.innerHTML = cap(o.name, 'card') + '<div class="content">' + txt + '</div>';
  c.scrollTop = 0;
}
function localCompare(k) {
  const a = areaOf(k),
    l = a.level || 4;
  const options =
    l === 4
      ? (townsByArea[a.iso] || []).map((t) => t.code)
      : keys(sets[l]).filter((c) => B[c].iso === a.iso);
  const choices = (options.length > 1 ? options : keys(sets[l]))
    .filter((c) => c !== k)
    .sort((x, y) => fullName(x).localeCompare(fullName(y)));
  const peers =
    l === 4
      ? townsByArea[a.district || a.region || a.iso]?.map((t) => t.code)
      : childrenByArea[a.parent || a.iso];
  const first =
    peers?.find((b) => b !== k && (!a.urban || sets[4][b].urban)) ||
    (l === 4
      ? townsByArea[a.region]?.find((t) => t.code !== k && (!a.urban || t.urban))?.code ||
        townsByArea[a.iso]?.find((t) => t.code !== k && (!a.urban || t.urban))?.code
      : null) ||
    peers?.find((b) => b !== k) ||
    choices[0];
  modal(
    'Compare ' + scopedLabels[l].toLowerCase(),
    '<div class="content"><p>Compare <b>' +
      esc(a.name) +
      '</b> with</p><select aria-label="Second place" id="compareWith">' +
      choices
        .map(
          (c) =>
            '<option value="' +
            c +
            '" ' +
            (c === first ? 'selected' : '') +
            '>' +
            esc(fullName(c)) +
            ' · ' +
            esc(l === 4 ? fullName(sets[4][c].region || sets[4][c].iso) : c) +
            '</option>',
        )
        .join('') +
      '</select><div id="compareGrid"></div><small>Years and geographic definitions can differ. Follow a date for its source. A dash means no observation.</small></div>',
  );
  const update = () => {
    const b = $('compareWith').value;
    $('compareGrid').innerHTML =
      '<div class="compareRow"><b>Indicator</b><b>' +
      esc(a.name) +
      '</b><b>' +
      esc(fullName(b)) +
      '</b></div>' +
      localKeys[l]
        .map((id) => {
          const metric = localInfo[id];
          if ([k, b].every((c) => metric.raw[c] == null)) return '';
          return (
            '<div class="compareRow"><span>' +
            esc(M[id].uk) +
            '</span>' +
            [k, b]
              .map(
                (c) =>
                  '<strong>' +
                  localValue(metric.raw[c], M[id], false) +
                  (metric.raw[c] != null
                    ? '<small>' + srcLink(localSource(id, c), localYear(id, c)) + '</small>'
                    : '') +
                  '</strong>',
              )
              .join('') +
            '</div>'
          );
        })
        .join('');
  };
  $('compareWith').onchange = update;
  update();
}
function coverageText() {
  return (
    '<p>Choose Countries, Regions, Districts or Cities above the map. Use the selector above the histogram for local indicators. City banners show population even when the map displays another measure. Cities are points. Size indicates population and color follows the selected measure.</p>' +
    '<h3>Local data</h3><p>' +
    fmt(keys(sets[2]).length, 0) +
    ' regions · ' +
    fmt(keys(sets[3]).length, 0) +
    ' districts · ' +
    fmt(atlasCities.length, 0) +
    ' cities and towns. Statistical areas can differ from administrative divisions. Regional coverage varies by country. Logarithmic scales with ≤ and ≥ endpoints use the 2.5th and 97.5th percentiles to limit the effect of outliers. The district linked to a city is the one containing its map point. Larger cities can span several districts. Districts use NUTS 3, UK statistical areas or Ukrainian raions. Uncovered areas are gray. Click a date for the original source.</p>' +
    '<p>' +
    srcLink(
      'https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/territorial-units-statistics',
      'Eurostat GISCO',
    ) +
    ' · NUTS 2024, UK 2021 boundaries with 2019 data. Regional populations generally refer to 1 January 2025. Other national sources and dates are shown on each card. Ukraine uses 1 January 2022 estimates, Crimea and Sevastopol use 2014 regional estimates. Population density in Ukraine is a calculated estimate using these historical counts and the area of each unit in the HDX 2026 release. Boundaries do not represent current control.</p>' +
    '<p>' +
    srcLink('https://ec.europa.eu/eurostat/web/cities/database', 'Eurostat city statistics') +
    ' · most recent available values from 2020 onward, matched by country and place names. Under 15 and 65+ shares are computed from age-group counts for the same year. Some Eurostat records describe a greater city. The German 2022 cycle network series was excluded because of implausible lengths. Where available, earlier dated values are shown. Registered cars include vehicles that may serve people outside the city. Eurostat series were selected and formatted for this atlas. Eurostat is not responsible for these adaptations. Election results from Verian for the European Parliament.</p>' +
    '<p>' +
    srcLink(citySource, 'GeoNames') +
    ' · filtered and relabelled, ' +
    srcLink('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0') +
    '. ' +
    srcLink(gusSource, 'Statistics Poland') +
    ' · 30 June 2026, Table 11. ' +
    srcLink(atlas.uaSource, 'Ukrstat') +
    ' · 1 January 2022. Sintra latitude corrected using ' +
    srcLink('https://www.visitportugal.com/en/regioes-e-localidades/sintra', 'Visit Portugal') +
    '. City points are matched to generalized polygons. Boundary matches are approximate near coastlines.</p>' +
    '<p>Regional boundaries adapted from Natural Earth and HDX COD-AB, Kartographia via ' +
    srcLink('https://data.humdata.org/dataset/cod-ab-ukr', 'OCHA Ukraine') +
    ' and the ' +
    srcLink(
      'https://data.humdata.org/dataset/cod-ab-mda',
      'Institute of Geodesy, Engineering Research and Cadastre of Moldova',
    ) +
    ' (' +
    srcLink('https://creativecommons.org/licenses/by/3.0/igo/', 'CC BY 3.0 IGO') +
    '). Moldova and Russia populations via Thomas Brinkhoff, City Population (CC BY 4.0). Western Russia only. Separate years and boundaries prevent direct summation.</p>'
  );
}
function exportLocal() {
  const id = state.l,
    m = M[id],
    meta = localInfo[id],
    l = scope();
  const rows = [
    [
      'code',
      'place',
      'country',
      'region',
      'district',
      'year',
      'indicator',
      'value',
      'unit',
      'flag',
      'source',
    ],
    ...pairs(sets[l]).map(([k, o]) => [
      k,
      o.name,
      o.iso,
      o.region || o.parent || (l === 2 ? k : ''),
      o.district || (l === 3 ? k : ''),
      meta.raw[k] != null ? localYear(id, k) : '',
      m.uk,
      meta.raw[k] ?? '',
      m.unit,
      meta.flags[k] || '',
      localSource(id, k),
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
    'Europa-' + scopedLabels[l] + '-' + meta.key + '.csv',
  );
}
