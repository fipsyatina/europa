// Map-only data. Keep the time series for the embedded report separate.
const atlas = ext.local,
  B = atlas.bounds,
  cityData = atlas.cityObs,
  localInfo = {};
const sets = { 2: {}, 3: {}, 4: {} },
  localKeys = { 2: [], 3: [], 4: [] };
const cityById = {},
  townsByArea = {},
  childrenByArea = {};
const scopedLabels = { 0: 'Countries', 2: 'Regions', 3: 'Districts', 4: 'Cities' };
const citySource = 'https://www.geonames.org/',
  gusSource =
    'https://publikacje.new.stat.gov.pl/en/publications-portal/population-size-and-structure-and-vital-statistics-poland-territorial-division-30-june';
const euURL = (s) =>
  'https://ec.europa.eu/eurostat/databrowser/view/' + s + '/default/table?lang=en';
const cityUrl = (t) =>
  t.fr === 'GUS'
    ? gusSource
    : t.fr === 'Ukrstat'
      ? atlas.uaSource
      : t.fr === 'Eurostat'
        ? euURL('urb_cpop1')
        : citySource + t.uid + '/';
const areaOf = (k) => B[k] || R[k] || C[k] || sets[4][k];
const fullName = (k) => areaOf(k)?.name || k;
const atLevel = (id) => localInfo[id]?.level || 0;
const scope = () =>
  atLevel(state.l) || (reg() ? 2 : terrain() ? (state.z >= 4.6 ? 3 : state.z >= 1.95 ? 2 : 0) : 0);
const isLocal = () => !!localInfo[state.l];
const townLayer = () => atLevel(state.l) === 4;
const metricKey = () =>
  localInfo[state.l]?.key ||
  { rgdp: 'rgdp', rlife: 'life', remployment: 'employment', runemployment: 'unemployment' }[
    state.l
  ] ||
  state.l;
const countryCode = (o) =>
  o?.city != null ? atlasCities[o.city].iso : B[o?.code]?.iso || R[o?.code]?.iso || o?.code;
const keyFor = (level, k) => 'loc' + level + '_' + k;
const localID = (level, k) =>
  localInfo[keyFor(level, k)] ? keyFor(level, k) : keyFor(level, 'population');
const localYear = (id, code) =>
  localInfo[id]?.times[code] || localInfo[id]?.year || 'Various years';
const localSource = (id, code) => localInfo[id]?.sources[code] || M[id].source;
const cityNote =
  'City populations use national statistics, Eurostat or GeoNames. Dates and city definitions vary. Some GeoNames records have no observation year.';
const atlasCities = ext.cities.map(
  (
    [x, y, iso, display, alias, pop, capital, region, district, uid, yr, urban, lon, lat, admin],
    id,
  ) => {
    const code = 'G' + uid,
      fr =
        yr === 2026 && iso === 'PL'
          ? 'GUS'
          : yr === 2022 && iso === 'UA'
            ? 'Ukrstat'
            : yr
              ? 'Eurostat'
              : 'GeoNames';
    const t = {
      x,
      y,
      iso,
      display,
      alias,
      pop,
      capital,
      region,
      district,
      uid,
      yr,
      urban,
      lon,
      lat,
      admin,
      fr,
      greater: atlas.greater.includes(urban),
      id,
      code,
      name: display,
      xy: [x, y],
    };
    sets[4][code] = t;
    cityById[uid] = t;
    return t;
  },
);
const cityOrder = atlasCities
  .slice()
  .sort((a, b) => b.pop + b.capital * 3300000 - (a.pop + a.capital * 3300000));
for (const t of atlasCities)
  for (const k of [t.iso, t.region, t.district]) if (k) (townsByArea[k] ??= []).push(t);
for (const [k, a] of pairs(B)) {
  sets[a.level][k] = a;
  a.path = new Path2D(a.d);
  (childrenByArea[a.parent || a.iso] ??= []).push(k);
}
for (const [k, d] of pairs(atlas.countries)) if (C[k]) C[k].d = d;
function register(
  level,
  key,
  uk,
  unit,
  decimals,
  source,
  note,
  values,
  year,
  times = {},
  sources = {},
  flags = {},
) {
  const id = keyFor(level, key);
  if (!keys(values).length) return;
  localKeys[level].push(id);
  localInfo[id] = { level, key, year, times, sources, raw: values, flags };
  M[id] = { id, uk, unit, decimals, source, note, values: { [year || 0]: values } };
}
for (const level of [2, 3]) {
  for (const row of atlas.metrics) {
    if (row.id === 'oldpop') continue;
    const { id, name, unit, decimals, source, note, year } = row;
    const values = {},
      times = {},
      sources = {},
      flags = {};
    const old = atlas.metrics.find((m) => m.id === 'oldpop');
    for (const k of keys(sets[level])) {
      if (row.values[k] != null) {
        values[k] = row.values[k];
        if (row.flags?.[k]) flags[k] = row.flags[k];
      }
      if (id === 'density') {
        const a = atlas.oblasts[k];
        if (a?.area && a.population != null) {
          values[k] = Math.round((10 * a.population) / a.area) / 10;
          times[k] = a.year;
          sources[k] = a.source;
        }
      }
      if (id !== 'population') continue;
      if (old?.values[k] != null) {
        values[k] = old.values[k];
        times[k] = old.year;
        sources[k] = old.source;
      }
      const adm = atlas.oblasts[k];
      if (adm?.population != null) {
        values[k] = adm.population;
        times[k] = adm.year;
        sources[k] = adm.source;
      }
    }
    register(level, id, name, unit, decimals, source, note, values, year, times, sources, flags);
  }
}
for (const [dataset, stat, title, unit, prec] of atlas.citySpecs) {
  const isPop = stat === 'DE1001V',
    vs = {},
    times = {},
    sources = {},
    flags = {};
  for (const t of atlasCities) {
    const k = t.code,
      entry = cityData[t.urban]?.[stat];
    if (isPop) {
      vs[k] = t.pop;
      times[k] = t.yr || 'Undated';
      sources[k] = cityUrl(t);
    } else if (entry) {
      vs[k] = entry[0];
      times[k] = entry[1];
      if (entry[2]) flags[k] = entry[2];
    }
  }
  if (!isPop && keys(vs).length < 40) continue;
  register(
    4,
    isPop ? 'population' : stat,
    title,
    unit,
    prec,
    isPop ? citySource : euURL(dataset),
    isPop
      ? cityNote
      : 'Most recent reported figure for each city since 2020. Select a city for its year.',
    vs,
    0,
    times,
    sources,
    flags,
  );
}
function localValue(v, m, short) {
  if (v == null) return '—';
  if (m.unit === 'people' || m.unit === 'count') return short ? compact(v) : fmt(v, 0);
  if (m.unit === 'thousand people') return short ? compact(v * 1000) : fmt(v * 1000, 0);
  const num = short && Math.abs(v) >= 10000 ? compact(v) : fmt(v, m.decimals);
  const end =
    {
      '€': '',
      '%': '%',
      '% of EU average': '%',
      'people/km²': ' /km²',
      years: ' yr',
      'per 1,000': '‰',
      cars: '',
      km: ' km',
    }[m.unit] ?? ' ' + m.unit;
  return (m.unit === '€' ? '€' : '') + num + end;
}
function localPalette(id) {
  const k = localInfo[id].key;
  if (k === 'population') return schemes[0];
  if (['growth', 'migration'].includes(k))
    return ['#94416b', '#ca666b', '#eaa574', '#f3e7ba', '#8cc3aa', '#449f9b', '#255679'];
  if (['density', 'gdp_pc', 'rgdp', 'jobs', 'TT1079V'].includes(k)) return schemes[1];
  if (['age65', 'median_age', 'older', 'EC1020I'].includes(k)) return schemes[4];
  return schemes[3];
}
function contains(o, u, v) {
  const b = o.box;
  return (
    (!b || (u >= b[0] && u <= b[2] && v >= b[1] && v <= b[3])) &&
    hit.isPointInPath(o.path, u, v, 'evenodd')
  );
}
function visible(o) {
  const [x, y, a, b] = o.box;
  return (
    a >= state.x - W / scale / 2 &&
    x <= state.x + W / scale / 2 &&
    b >= state.y - H / scale / 2 &&
    y <= state.y + H / scale / 2
  );
}
const regionEntries = { 2: pairs(sets[2]), 3: pairs(sets[3]) };
function landAt(x, y, level) {
  for (const l of level >= 3 ? [3, 2] : level === 2 ? [2] : []) {
    for (const [code, o] of regionEntries[l]) if (contains(o, x, y)) return { code };
  }
  for (const [code, o] of pairs(C)) if (contains(o, x, y)) return { code };
  return null;
}
