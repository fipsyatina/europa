const canvas = $('atlas'),
  ctx = canvas.getContext('2d', { alpha: false }),
  mini = $('overview'),
  mc = mini.getContext('2d', { willReadFrequently: true });
const defaults = { x: 456, y: 395, z: 1, l: 'terrain', year: 2024, lock: 0 },
  state = { ...defaults };
let W = 0,
  H = 0,
  dpr = 1,
  scale = 1,
  focus = null,
  hot = null,
  range = -1,
  boxList = [],
  frame = 0,
  miniInvalid = true;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const terrain = () => state.l === 'terrain',
  reg = () => !terrain() && regional(state.l),
  current = () => M[state.l],
  areas = () => (isLocal() ? sets[scope()] : reg() ? R : C);
const val = (k, m = state.l, y = state.year) => M[m]?.values?.[y]?.[k];
function compact(v, short = true) {
  if (v == null) return '—';
  if (v >= 1e6) return fmt(v / 1e6, v > 1e8 ? 0 : 1) + (short ? 'M' : ' million');
  if (v >= 1e3) return short ? fmt(v / 1e3, 0) + 'K' : fmt(v, 0);
  return fmt(v, 0);
}
const unit = (m) =>
  m.unit === 'bool'
    ? 'Membership'
    : m.unit === 'year'
      ? 'Year'
      : m.id === 'rgdp'
        ? '% of EU average'
        : m.unit;
function value(v, m = current(), short = false) {
  if (v == null) return '—';
  if (localInfo[m.id]) return localValue(v, m, short);
  if (m.unit === 'bool') return v ? 'Yes' : 'No';
  if (m.unit === 'year') return String(v);
  if (m.id === 'population') return short ? compact(v) : fmt(v, 0);
  const postfix =
    {
      'EU = 100': '',
      '% of GDP': short ? '%' : '% of GDP',
      yr: ' yr',
      'births per woman': '',
      years: ' yr',
      't CO₂e': ' t',
      Int$: '',
      '€': '',
      $: '',
      people: '',
    }[m.unit] ?? m.unit;
  const prefix = { Int$: 'Int$', '€': '€', $: '$' }[m.unit] || '';
  return prefix + (short && v > 9999 ? fmt(v / 1000, 1) + 'K' : fmt(v, m.decimals)) + postfix;
}
const xy = (x, y) => [(x - state.x) * scale + W / 2, (y - state.y) * scale + H / 2];
const inv = (x, y) => [(x - W / 2) / scale + state.x, (y - H / 2) / scale + state.y];
const inView = (x, y, pad = 0) => x >= pad && y >= pad && x <= W - pad && y <= H - pad;
for (const o of [...Object.values(C), ...Object.values(R)]) o.path = new Path2D(o.d);
const allLand = new Path2D();
for (const o of Object.values(C)) allLand.addPath(o.path);
const outside = new Path2D(data.land);
const vectors = {};
for (const k of ['lakes', 'rivers'])
  vectors[k] = pairs(ext[k]).map(([r, d]) => [+r, new Path2D(d)]);
const ocean = '#1a2e49';
function tilework() {
  const { x0, y0, s, cols: w, rows: h, rgb } = ext.hex,
    raw = Uint8Array.from(atob(rgb), (c) => c.charCodeAt(0)),
    dx = s * Math.sqrt(3),
    dy = s * 1.5;
  const depth = new Uint8Array(w * h).fill(16),
    q = [];
  for (let i = 0; i < depth.length; i++)
    if (raw[i * 4]) {
      depth[i] = 0;
      q.push(i);
    }
  for (let j = 0; j < q.length; j++) {
    const i = q[j],
      r = Math.floor(i / w),
      c = i % w;
    if (depth[i] >= 14 || r < 1 || c < 1 || r >= h - 1 || c >= w - 1) continue;
    const off = r & 1 ? 1 : -1;
    for (const n of [i - 1, i + 1, i - w, i + w, i - w + off, i + w + off])
      if (depth[n] > depth[i] + 1) {
        depth[n] = depth[i] + 1;
        q.push(n);
      }
  }
  const scale = 2.5;
  function grid(sea) {
    const img = document.createElement('canvas');
    img.width = Math.round(w * dx * scale);
    img.height = Math.round(h * dy * scale);
    const c = img.getContext('2d');
    c.scale(scale, scale);
    c.fillStyle = sea ? ocean : '#98a162';
    c.fillRect(0, 0, img.width, img.height);
    const shore = [
      [80, 133, 173],
      [79, 132, 174],
      [68, 114, 156],
      [56, 98, 139],
      [48, 84, 123],
      [42, 73, 109],
      [37, 65, 99],
      [33, 59, 93],
      [31, 55, 86],
      [29, 51, 80],
      [28, 49, 78],
      [27, 48, 75],
      [26, 47, 74],
      [26, 46, 73],
      [26, 46, 73],
      [26, 46, 73],
      [26, 46, 73],
    ];
    const salt = (i) => {
      const k = Math.sin(i * 780.321 + 3) * 42345.175;
      return k - Math.floor(k);
    };
    for (let i = 0; i < w * h; i++) {
      const r = Math.floor(i / w),
        x = ((i % w) + 0.5 * (r & 1)) * dx,
        y = r * dy,
        d = depth[i],
        v = i * 4;
      if (sea && d === 16) continue;
      const jit = (salt(i) - 0.5) * (d > 8 ? 2 : 10);
      let co = sea ? shore[d].map((x) => Math.round(x + jit)) : raw.slice(v + 1, v + 4);
      c.fillStyle = 'rgb(' + co.join(',') + ')';
      c.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        c.lineTo(x + (s + 0.32) * Math.sin(a), y + (s + 0.32) * Math.cos(a));
      }
      c.closePath();
      c.fill();
      if (sea && d > 0 && d <= 8 && salt(i * 7) > 0.79) {
        c.strokeStyle = '#c1e3f323';
        c.lineWidth = 0.4;
        c.beginPath();
        c.moveTo(x - 2, y);
        c.quadraticCurveTo(x, y - 0.8, x + 2, y);
        c.stroke();
      }
    }
    return img;
  }
  const water = grid(true),
    earth = grid(false);
  const transform = new DOMMatrix().translate(x0, y0).scale(1 / scale);
  return { water, earth, transform };
}
const textures = tilework();
const patterns = new WeakMap();
function brushes(c) {
  if (!patterns.has(c)) {
    const make = (a) => {
      let p = c.createPattern(a, 'no-repeat');
      p.setTransform(textures.transform);
      return p;
    };
    patterns.set(c, [make(textures.water), make(textures.earth)]);
  }
  return patterns.get(c);
}
const schemes = [
  ['#221536', '#522e6a', '#943d76', '#c45e69', '#ef9364', '#fac677', '#fff2ab'],
  ['#182d48', '#235372', '#287780', '#469c8b', '#95bd79', '#e6cb70', '#ffedb4'],
  ['#33214d', '#5f447d', '#836497', '#b08ca0', '#e8af83', '#f6d490', '#fff8c5'],
  ['#202953', '#324f84', '#416f98', '#6ea7c6', '#a5d6d4', '#c9dfac', '#f5e99b'],
  ['#272842', '#443c72', '#6757a0', '#977db3', '#d09abb', '#f5c59d', '#fff3bf'],
  ['#122e47', '#2a5567', '#458471', '#76ac73', '#abc97c', '#ddda87', '#fbf3b9'],
];
const palette = (id) =>
  localInfo[id]
    ? localPalette(id)
    : id === 'terrain'
      ? ['#4272a0', '#658347', '#c4bc6c', '#877763', '#ddd9c3']
      : M[id].unit === 'bool'
        ? ['#514c58', '#d4ad57']
        : id === 'population'
          ? schemes[0]
          : schemes[[1, 2, 0, 3, 4, 5][idx(id)]];
const mix = (s, t, f) => {
  const a = parseInt(s.slice(1), 16),
    b = parseInt(t.slice(1), 16);
  return (
    'rgb(' +
    [16, 8, 0].map((k) => Math.round(((a >> k) & 255) * (1 - f) + ((b >> k) & 255) * f)).join(',') +
    ')'
  );
};
let mapping = {};
function calibrate() {
  if (terrain()) {
    mapping = {};
    return;
  }
  const m = current(),
    v = Object.values(m.values[state.year]).sort((a, b) => a - b);
  const log = ['population', 'gdp_pc', 'gdp_ppp', 'salary', 'jobs', 'density'].includes(
    metricKey(),
  );
  const f = (x) => (log ? Math.log(Math.max(1, x)) : x),
    undo = (x) => (log ? Math.exp(x) : x);
  const cut = isLocal() && v.length > 90 && log ? Math.floor(v.length * 0.025) : 0;
  let lo = f(v[cut]),
    hi = f(v[v.length - 1 - cut]);
  if (isLocal() && ['migration', 'growth'].includes(metricKey())) {
    const t = Math.max(Math.abs(lo), Math.abs(hi));
    lo = -t;
    hi = t;
  }
  const r = hi - lo || 1;
  const bin = m.unit === 'bool' ? 2 : 32;
  const ramp = palette(state.l),
    norm = (x) => clamp((f(x) - lo) / r, 0, 1),
    slot = (x) => Math.min(bin - 1, Math.floor(norm(x) * bin));
  const color = (t) => {
    const x = t * (ramp.length - 1),
      i = Math.min(ramp.length - 2, Math.floor(x));
    return mix(ramp[i], ramp[i + 1], x - i);
  };
  const hist = new Array(bin).fill(0);
  for (const n of v) hist[slot(n)]++;
  mapping = { norm, slot, color, hist, bin, at: (t) => undo(lo + t * r), v, log, cut };
}
function world(c, k, small = false) {
  const [water, earth] = brushes(c);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.fillStyle = water;
  c.fillRect(-145, -120, 1320, 940);
  if (!small && layers.borders) {
    c.strokeStyle = '#ffebb3ae';
    c.lineWidth = 2.1 / k;
    for (const o of Object.values(C)) c.stroke(o.path);
  }
  c.fillStyle = earth;
  c.fill(outside, 'evenodd');
  c.fillStyle = '#19294065';
  c.fill(outside, 'evenodd');
  c.strokeStyle = '#e7e0b48a';
  c.lineWidth = 0.8 / k;
  c.stroke(outside);
  const paint = (code, o) => {
    const v = val(code);
    if (terrain() || (reg() && C[code]) || (isLocal() && C[code])) c.fillStyle = earth;
    else if (v == null) c.fillStyle = '#555953';
    else
      c.fillStyle =
        range >= 0 && mapping.slot(v) !== range ? '#454651' : mapping.color(mapping.norm(v));
    c.fill(o.path, 'evenodd');
    if (!terrain() && !isLocal()) {
      c.globalAlpha = reg() && C[code]?.path ? 0.35 : v == null ? 0.23 : 0.15;
      c.fillStyle = earth;
      c.fill(o.path, 'evenodd');
      c.globalAlpha = 1;
      if ((reg() || isLocal()) && C[code]) {
        c.fillStyle = isLocal() ? (townLayer() ? '#111c31c7' : '#4a504ef8') : '#11182786';
        c.fill(o.path, 'evenodd');
      }
    }
  };
  if (isLocal()) {
    c.fillStyle = townLayer() ? '#23313d' : '#505657';
    c.fill(allLand, 'evenodd');
  } else for (const [code, o] of pairs(C)) paint(code, o);
  if (reg()) for (const [code, o] of pairs(R)) paint(code, o);
  const lev = scope();
  if (isLocal() && !townLayer())
    for (const [code, o] of regionEntries[lev]) if (small || visible(o)) paint(code, o);
  if (!small && isLocal()) {
    c.fillStyle = earth;
    c.globalAlpha = townLayer() ? 0.13 : 0.095;
    c.fill(allLand, 'evenodd');
    c.globalAlpha = 1;
  }
  if (!small && terrain() && (layers.rail || layers.roads)) {
    c.fillStyle = '#14273c55';
    c.fill(allLand, 'evenodd');
  }
  if (!small && (lev || state.z >= 2) && !reg() && layers.borders) {
    const fine = lev >= 3 || (!lev && state.z >= 4.6);
    for (const l of fine ? [3, 2] : [2]) {
      c.strokeStyle =
        l === 3
          ? townLayer()
            ? '#d8c6a960'
            : terrain()
              ? '#45362479'
              : '#f9dfbeae'
          : l === lev && !terrain()
            ? '#fff0c8d6'
            : '#422e23b0';
      c.lineWidth = (l === 3 ? 0.59 : fine ? 1.12 : 0.9) / k;
      for (const [, o] of regionEntries[l]) if (visible(o)) c.stroke(o.path);
    }
  }
  if (layers.water) {
    for (const [rank, p] of vectors.rivers)
      if (rank <= (small ? 4 : state.z < 1.6 ? 6 : 8)) {
        c.globalAlpha = terrain() ? 0.85 : 0.36;
        c.strokeStyle = '#3e6894';
        c.lineWidth = ((rank < 4 ? 1.4 : rank < 6 ? 1 : 0.64) * Math.pow(k, 0.32)) / k;
        c.stroke(p);
        if (rank < 5 && !small) {
          c.strokeStyle = '#98c2d5a5';
          c.lineWidth = 0.34 / k;
          c.stroke(p);
        }
      }
    c.globalAlpha = 1;
    for (const [rank, p] of vectors.lakes)
      if (rank <= (small ? 3 : state.z < 1.5 ? 5 : 9)) {
        c.fillStyle = '#4479a5';
        c.fill(p);
        c.strokeStyle = '#97b9c9';
        c.lineWidth = 0.48 / k;
        c.stroke(p);
      }
  }
  if (!small && lineKeys.some((key) => layers[key])) drawNetworks(c, k);
  if (layers.borders) {
    if (isLocal() && !small) {
      c.strokeStyle = '#291e1cca';
      c.lineWidth = 2.15 / k;
      for (const o of Object.values(C)) c.stroke(o.path);
    }
    c.strokeStyle = terrain() ? '#4b372a9a' : isLocal() ? '#ffebb0' : '#ffeabe9c';
    c.lineWidth = (small ? 0.24 : 1.04) / k;
    for (const o of Object.values(C)) c.stroke(o.path);
    if (reg()) {
      c.lineWidth = 0.62 / k;
      c.strokeStyle = '#f7e6bd96';
      for (const o of Object.values(R)) c.stroke(o.path);
    }
  }
  if (focus && !small) {
    const t = atlasCities[focus.city],
      o =
        (reg()
          ? R[focus.code]
          : t
            ? B[lev === 2 ? t.region : t.district] || B[t.region]
            : B[focus.code]) || C[focus.code];
    if (o) {
      c.strokeStyle = '#3b281c';
      c.lineWidth = 3.4 / k;
      c.stroke(o.path);
      c.strokeStyle = '#fff0a1';
      c.lineWidth = 2 / k;
      c.stroke(o.path);
      c.fillStyle = '#fff3b217';
      c.fill(o.path, 'evenodd');
    }
  }
}
const banner = [
  '#64bfa2',
  '#94ad53',
  '#eeaa59',
  '#75a9c5',
  '#a081cb',
  '#cf6d96',
  '#6c93cd',
  '#df814d',
  '#c2a85c',
  '#5cb7be',
  '#bf86ca',
  '#9db66b',
];
const pts = [
  ['ES', 5, 23, -7, 17],
  ['FR', -12, -1, 5, 16],
  ['GB', 2, -12, 56, 13],
  ['DE', 5, 0, 9, 13],
  ['PL', -1, 15, 6, 13],
  ['UA', -15, 12, -7, 18],
  ['RU', 14, 7, 14, 24],
  ['TR', -10, 15, -9, 18],
  ['IT', -1, 4, 43, 15],
  ['RO', 0, -2, -13, 13],
  ['FI', 4, 4, 55, 15],
  ['SE', 0, 2, -51, 14],
  ['NO', -8, -10, -44, 14],
  ['BY', 3, 4, 4, 13],
  ['IE', 0, -4, -14, 11],
  ['AT', 0, 1, -11, 11],
  ['GR', 0, 2, 11, 12],
  ['HU', 1, 3, -4, 11],
  ['BG', 2, 2, -3, 11],
  ['PT', 0, 2, -72, 10],
  ['IS', 2, 1, 7, 11],
  ['CZ', 0, 1, 10, 12],
  ['RS', 0, 1, 52, 10],
  ['LT', 0, 3, 5, 11],
];
const primary = Object.fromEntries(pts.map(([code, ...p]) => [code, p]));
const serif = 'Georgia,"Times New Roman",serif';
function type(c, font, color, align = 'center') {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
}
function rect(c, x, y, w, h, r, fill, line, width = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.lineWidth = width;
    c.strokeStyle = line;
    c.stroke();
  }
}
function grad(c, x, y, d, colors) {
  const f = c.createLinearGradient(x, y, x, y + d);
  colors.forEach((v, i) => f.addColorStop(i / (colors.length - 1), v));
  return f;
}
function dot(c, x, y, r, col, line, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fillStyle = col;
  c.fill();
  if (line) {
    c.lineWidth = width;
    c.strokeStyle = line;
    c.stroke();
  }
}
function touch(x, y, w, h, pad = 0) {
  return boxList.some(
    (b) => Math.abs(x - b.x) < (w + b.w) / 2 + pad && Math.abs(y - b.y) < (h + b.h) / 2 + pad,
  );
}
function pick(x, y) {
  const item = boxList.find(
    (b) => b.target && Math.abs(x - b.x) <= b.w / 2 + 2 && Math.abs(y - b.y) <= b.h / 2 + 2,
  );
  if (item) return item.target;
  if (decals.points) {
    let best = null,
      dist = Infinity;
    for (const b of decals.points) {
      const d = (x - b.x) ** 2 + (y - b.y) ** 2;
      if (d < Math.max(4, b.w / 2) ** 2 && d < dist) {
        best = b.target;
        dist = d;
      }
    }
    if (best) return best;
  }
  const [u, v] = inv(x, y);
  if (reg()) for (const [k, o] of pairs(R)) if (contains(o, u, v)) return { code: k };
  return landAt(u, v, scope());
}
const hit = document.createElement('canvas').getContext('2d');
function plate(c, b) {
  const { x, y, w, h, city: t } = b,
    l = x - w / 2,
    u = y - h / 2,
    sz = h / 19;
  const gold = t.capital ? '#e7c585' : '#b0a375',
    co = banner[(t.iso.charCodeAt(0) * 7 + t.iso.charCodeAt(1) + t.id) % banner.length];
  c.save();
  c.shadowColor = '#080a0ba6';
  c.shadowBlur = 4;
  c.shadowOffsetY = 1.5;
  rect(
    c,
    l,
    u,
    w,
    h,
    5,
    grad(c, l, u, h, ['#555861', '#1d222d', '#10141b', '#232531']),
    '#100e0b',
    1.25,
  );
  c.shadowColor = 'transparent';
  const len = 43 * sz;
  c.save();
  c.clip();
  c.beginPath();
  c.moveTo(l, u);
  c.lineTo(l + len - 4, u);
  c.lineTo(l + len + 1, y);
  c.lineTo(l + len - 4, u + h);
  c.lineTo(l, u + h);
  c.closePath();
  c.fillStyle = grad(c, l, u, h, [mix(co, '#ffffff', 0.47), co, mix(co, '#15141c', 0.4)]);
  c.fill();
  c.restore();
  c.beginPath();
  c.roundRect(l + 1.5, u + 1.45, w - 3, h - 2.9, 3.8);
  c.strokeStyle = gold;
  c.lineWidth = 0.85;
  c.stroke();
  const lum =
    parseInt(co.slice(1, 3), 16) * 0.3 +
    parseInt(co.slice(3, 5), 16) * 0.6 +
    parseInt(co.slice(5), 16) * 0.1;
  type(c, 'bold ' + 10.3 * sz + 'px Arial', lum > 161 ? '#151618' : '#fff9e8');
  c.shadowColor = lum > 161 ? '#fff9' : '#000';
  c.shadowOffsetY = 0.7;
  c.fillText(compact(t.pop), l + len / 2 - 2, y + 0.65, len - 11);
  c.shadowColor = '#000';
  c.shadowOffsetY = 1;
  type(c, 'bold ' + 10.4 * sz + 'px ' + serif, '#fff5d8');
  c.fillText(
    t.display.toLocaleUpperCase('en-US'),
    l + len + (w - len - h) / 2,
    y + 0.7,
    w - len - h - 4,
  );
  c.shadowColor = 'transparent';
  const a = l + w - h / 2 - 1;
  dot(c, a, y, 6.35 * sz, '#2b3341', gold, 0.9);
  type(c, 10 * sz + 'px ' + serif, t.capital ? '#ffde87' : '#e3e7df');
  c.fillText(t.capital ? '★' : '◆', a, y + 0.6);
  if (focus?.city === t.id || hot?.city === t.id) {
    c.strokeStyle = '#ffe18d';
    c.lineWidth = 1.6;
    c.beginPath();
    c.roundRect(l - 1, u - 1, w + 2, h + 2, 5);
    c.stroke();
  }
  c.restore();
}
const temple = new Path2D(
  'M-11 -3 0 -10 11 -3Z M-8 -1h3v7h-3Z M-1.5 -1h3v7h-3Z M5 -1h3v7H5Z M-10 7h20v2h-20Z',
);
function decals(c) {
  const z = state.z,
    narrow = W < 660;
  boxList = [];
  const avoid = (id) => {
    const a = $(id),
      r = a.getBoundingClientRect();
    if (r.width && r.height)
      boxList.push({ x: r.x + r.width / 2, y: r.y - 40 + r.height / 2, w: r.width, h: r.height });
  };
  for (const id of ['levels', 'magnify', 'dock', 'mini', 'compactMini', 'legend', 'card'])
    avoid(id);
  const plates = [],
    icons = [],
    names = [];
  const smallAreas = scope() >= 2,
    dots = townLayer(),
    lev = scope();
  const near = (t) =>
    Math.abs(t.x - state.x) * scale < W / 2 && Math.abs(t.y - state.y) * scale < H / 2;
  const visibleCities = cityOrder.filter((t) => near(t) && (!dots || val(t.code) != null));
  if (dots) {
    const marks = [];
    for (const t of visibleCities) {
      const v = val(t.code);
      if (range >= 0 && mapping.slot(v) !== range) continue;
      const [x, y] = xy(t.x, t.y),
        r =
          (t.id === focus?.city
            ? 9
            : Math.min(7, (narrow ? 1.3 : 1.75) + Math.sqrt(t.pop / 1000000) * 3.25)) *
          clamp(Math.pow(z, 0.19), 0.8, 1.8);
      const item = { x, y, w: 2 * r + 3, h: 2 * r + 3, target: { city: t.id, code: t.iso } };
      marks.push([item, r, mapping.color(mapping.norm(v)), t.id === focus?.city]);
    }
    for (let j = marks.length - 1; j >= 0; j--) {
      const [{ x, y }, r, color, chosen] = marks[j];
      if (chosen) dot(c, x, y, r + 3, '#201808', '#fff1ad', 2);
      dot(c, x, y, r, color, '#161421c9', 0.85);
    }
    decals.points = marks.map((row) => row[0]);
  } else decals.points = null;
  if (markerStatus()) markSites(icons, true);
  if (layers.cities) {
    const busy = layers.landmarks || lineKeys.some((k) => layers[k]);
    const h = narrow ? 17 : 19;
    c.font = 'bold ' + (10.4 * h) / 19 + 'px ' + serif;
    let order = visibleCities;
    if (focus?.city != null)
      order = [atlasCities[focus.city], ...order.filter((t) => t.id !== focus.city)];
    for (const t of order) {
      if (!near(t)) continue;
      if (
        dots &&
        (val(t.code) == null || (range >= 0 && mapping.slot(val(t.code)) !== range)) &&
        focus?.city !== t.id
      )
        continue;
      if (
        t.pop <=
          ((narrow ? 1500000 : 950000) *
            (smallAreas ? 1.24 : 1) *
            (layers.rail || layers.roads ? 1.85 : 1)) /
            z ** 1.62 &&
        !t.capital &&
        focus?.city !== t.id
      )
        continue;
      if (dots && z < 2.25 && focus?.city !== t.id) continue;
      const [x, y0] = xy(t.x, t.y),
        w = Math.ceil(
          ((68 + (c.measureText(t.display.toLocaleUpperCase('en-US')).width * 19) / h + 6) * h) /
            19,
        );
      if (!inView(x, y0, 6) || x < w / 2 + 2 || x > W - w / 2 - 2 || y0 < 13 || y0 > H - 15)
        continue;
      if (t.capital && t.pop < 140000 && z < 1.6 && focus?.city !== t.id) continue;

      const y = (
        dots || focus?.city === t.id
          ? [y0 - 29, y0 + 29, y0, y0 - 43, y0 + 43]
          : busy && (t.capital || t.pop > 650000)
            ? [y0, y0 - 30, y0 + 30, y0 - 42, y0 + 42]
            : t.capital && t.pop > 1000000 && !narrow
              ? [y0, y0 - 10, y0 + 10, y0 - 24, y0 + 24]
              : [y0]
      ).find(
        (y) => y > 11 && y < H - 12 && !touch(x, y, w, h, (narrow ? 4 : 6) + (z < 1.25 ? 1 : 0)),
      );
      if (y == null) continue;
      const node = { x, y, w, h, y0, city: t, target: { city: t.id, code: t.iso } };
      boxList.push(node);
      plates.push(node);
      if (focus?.city === t.id && y !== y0)
        boxList.push({ x, y: y0, w: 14, h: 14, target: node.target });
    }
  }
  const captions = [];
  if (layers.landmarks || layers.airports) {
    c.font = '600 11px ' + serif;
    for (const [x, y, w, , , chosen, t] of icons) {
      const text =
        t.kind === 'l' && (z >= (narrow ? 3.2 : 1.9) || chosen)
          ? t.poi
          : t.iata && (chosen || (z >= 5 && (layers.rail || layers.roads)))
            ? t.iata
            : '';
      if (!text) continue;
      const width = Math.ceil(c.measureText(text).width) + 10;
      const off = (width + w) / 2 + 3;
      for (const [a, b] of [
        [x + off, y],
        [x - off, y],
        [x, y + w / 2 + 13],
        [x, y - w / 2 - 13],
      ]) {
        if (
          a - width / 2 < 2 ||
          a + width / 2 > W - 2 ||
          b < 10 ||
          b > H - 10 ||
          touch(a, b, width, 17, 2)
        )
          continue;
        boxList.push({ x: a, y: b, w: width, h: 17, target: t });
        captions.push([a, b, width, text, t.kind]);
        break;
      }
    }
  }
  if (layers.labels) {
    const detailLevel = smallAreas && !reg() && z >= 1.55 ? (lev > 2 && z >= 3.2 ? 3 : 2) : 0;
    const order = detailLevel
      ? keys(sets[detailLevel])
      : reg()
        ? keys(R)
        : [...keys(primary), ...keys(C).filter((k) => !primary[k])];
    for (const k of order) {
      const o = detailLevel ? B[k] : reg() ? R[k] : C[k];
      if (!o || (o.box && !visible(o))) continue;
      if (!detailLevel && ((!primary[k] && !reg() && z < 1.65) || (reg() && z < 2.1))) continue;
      const [a, b, ang, fs] = primary[k] || [0, 0, 0, 11],
        sz = detailLevel
          ? clamp(Math.round(9 + Math.pow(z, 0.64)), 10, 15)
          : reg()
            ? 11
            : Math.round(clamp(fs * Math.pow(z, 0.42) * (narrow ? 0.78 : 1), 10, 31)),
        [x, y] = xy(o.xy[0] + a, o.xy[1] + b);
      const str = (detailLevel ? o.name : reg() && z < 4 ? k : name(k)).toUpperCase(),
        len = str.length * (sz * 0.78 + 1),
        rot = (ang * Math.PI) / 180;
      if (detailLevel && (o.box[2] - o.box[0]) * scale < len * 0.79) continue;
      if (!inView(x, y, 20) || x < len * 0.35 || W - x < len * 0.35) continue;
      const w = Math.abs(Math.cos(rot)) * len + Math.abs(Math.sin(rot)) * sz,
        ht = Math.abs(Math.sin(rot)) * len + Math.abs(Math.cos(rot)) * sz;
      for (const off of [0, -12, 12, -23, 23, -35, 35]) {
        if (
          touch(x, y + off, w * 0.93, ht * 0.78, 1.5) ||
          y + off < ht / 2 + 4 ||
          y + off > H - ht / 2 - 3
        )
          continue;
        if (Math.abs(off) > fs * 1.95 * z || (reg() && off)) continue;
        if (!hit.isPointInPath(o.path, ...inv(x, y + off), 'evenodd')) continue;
        names.push([x, y + off, rot, str, sz]);
        boxList.push({ x, y: y + off, w, h: ht });
        break;
      }
    }
  }
  if (markerStatus()) markSites(icons, false);
  if (layers.towns && !dots) {
    const tryPut = (x, y, w, t, sym, color) => {
      if (!inView(x, y, 8) || touch(x, y, w, w, w > 9 ? 5 : 3)) return;
      const b = { x, y, w, h: w, target: t };
      boxList.push(b);
      icons.push([x, y, w, sym, color]);
    };
    for (const t of visibleCities) {
      if (t.pop < 125000 / z ** 1.23) continue;
      tryPut(
        ...xy(t.x, t.y),
        t.capital ? 11 : t.pop > 500000 ? 9 : 5.2,
        { city: t.id, code: t.iso },
        t.capital ? '★' : t.pop > 500000 ? '▪' : '',
        '#443d36',
      );
    }
  }
  for (const [x, y, r, s, sz] of names) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.letterSpacing = sz * 0.14 + 'px';
    type(c, sz + 'px ' + serif, 'rgba(255,244,208,.88)');
    c.shadowColor = '#31230d';
    c.shadowBlur = 3;
    c.shadowOffsetY = 1;
    c.strokeStyle = '#43331e7a';
    c.lineWidth = 1;
    c.strokeText(s, 0, 0);
    c.fillText(s, 0, 0);
    c.restore();
  }
  for (const [x, y, w, text, kind] of captions) {
    rect(c, x - w / 2, y - 8.5, w, 17, 4, kind === 'l' ? '#302339f0' : '#2c2120e6', '#d2b37b', 0.8);
    type(c, '600 11px ' + serif, '#fff3d4');
    c.fillText(text, x, y + 0.5);
  }
  for (const [x, y, w, s, col, chosen] of icons) {
    c.save();
    c.shadowColor = '#151311a8';
    c.shadowOffsetY = 1;
    c.shadowBlur = 1;
    if (chosen) dot(c, x, y, w / 2 + 3, '#121d29', '#ffdf88', 2);
    dot(c, x, y, w / 2, col, s ? '#ffdf9a' : '#b3a06a', 1);
    c.shadowColor = 'transparent';
    if (!s) dot(c, x, y, 1.35, '#f3e8b6');
    else if (s === 'temple') {
      c.translate(x, y);
      c.scale(w / 31, w / 31);
      c.fillStyle = '#ffe5ae';
      c.fill(temple);
    } else if (s === '⚓') {
      c.translate(x, y);
      c.scale(w / 12, w / 12);
      c.translate(-x, -y);
      c.lineWidth = 1;
      c.strokeStyle = '#e5edf0';
      c.beginPath();
      c.arc(x, y - 2.25, 1.12, 0, Math.PI * 2);
      c.moveTo(x, y - 1.3);
      c.lineTo(x, y + 3.1);
      c.moveTo(x - 2.9, y + 0.5);
      c.quadraticCurveTo(x, y + 5.4, x + 2.9, y + 0.5);
      c.moveTo(x - 1.9, y - 0.75);
      c.lineTo(x + 1.9, y - 0.75);
      c.stroke();
    } else {
      type(c, w - 2 + 'px Arial', '#ffeeca');
      c.fillText(s, x, y + 0.55);
    }
    c.restore();
  }
  for (const b of plates) {
    if (Math.abs(b.y0 - b.y) > 11) {
      c.lineWidth = 1.1;
      c.strokeStyle = '#2e2925';
      c.beginPath();
      c.moveTo(b.x, b.y);
      c.lineTo(b.x, b.y0);
      c.stroke();
      if (!dots && b.city.id === focus?.city) {
        dot(c, b.x, b.y0, 6.4, '#202938', '#ffdfa0', 1.8);
        dot(c, b.x, b.y0, 3.2, '#ffec9d', '#111924', 1);
      } else if (!dots) dot(c, b.x, b.y0, 2.4, '#fce19a', '#39291c', 1);
    }
    plate(c, b);
  }
}
function minimap() {
  const rect = mini.getBoundingClientRect();
  if (!rect.width) return;
  const w = Math.round(rect.width),
    h = Math.round(rect.height),
    k = Math.min(w / 898, h / 700);
  if (miniInvalid || mini.width !== Math.round(w * dpr) || mini.height !== Math.round(h * dpr)) {
    mini.width = Math.round(w * dpr);
    mini.height = Math.round(h * dpr);
    mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    mc.fillStyle = ocean;
    mc.fillRect(0, 0, w, h);
    mc.save();
    mc.translate(w / 2 - 489 * k, h / 2 - 353 * k);
    mc.scale(k, k);
    world(mc, k, true);
    mc.restore();
    minimap.photo = mc.getImageData(0, 0, mini.width, mini.height);
    miniInvalid = false;
  }
  mc.putImageData(minimap.photo, 0, 0);
  const x = w / 2 + (state.x - 489) * k,
    y = h / 2 + (state.y - 353) * k,
    ww = (W * k) / scale,
    hh = (H * k) / scale;
  mc.beginPath();
  mc.rect(0, 0, w, h);
  mc.rect(x - ww / 2, y - hh / 2, ww, hh);
  mc.fillStyle = '#03102344';
  mc.fill('evenodd');
  mc.lineWidth = 1.25;
  mc.strokeStyle = '#ffecac';
  mc.strokeRect(x - ww / 2, y - hh / 2, ww, hh);
}
function baseScale() {
  return W < 660 ? Math.max(W / 785, Math.min(W / 575, H / 640)) : Math.min(W / 829, H / 525);
}
// During a gesture, move the cached geographic layer and keep the labels sharp.
const cache = document.createElement('canvas'),
  cached = cache.getContext('2d', { alpha: false });
let motionTimer,
  gesture = false,
  baseView = null;
function moving() {
  gesture = true;
  clearTimeout(motionTimer);
  motionTimer = setTimeout(() => {
    gesture = false;
    repaint();
  }, 110);
}
function render() {
  frame = 0;
  scale = state.z * baseScale();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, W, H);
  const ratio = baseView ? scale / baseView.scale : 0;
  const useCache = gesture && baseView && ratio > 0.6 && ratio < 1.85 && baseView.id === state.l;
  ctx.save();
  if (useCache) {
    ctx.drawImage(
      cache,
      (W - W * ratio) / 2 + (baseView.x - state.x) * scale,
      (H - H * ratio) / 2 + (baseView.y - state.y) * scale,
      W * ratio,
      H * ratio,
    );
  } else {
    ctx.translate(W / 2 - state.x * scale, H / 2 - state.y * scale);
    ctx.scale(scale, scale);
    world(ctx, scale);
    const bounds = [
      [-144, 0, -15, 0],
      [1149, 0, 1008, 0],
      [0, -112, 0, -14],
      [0, 805, 0, 721],
    ];
    for (const [x, y, u, v] of bounds) {
      const g = ctx.createLinearGradient(x, y, u, v);
      g.addColorStop(0, ocean);
      g.addColorStop(1, '#1a2e4900');
      ctx.fillStyle = g;
      if (u !== 0) ctx.fillRect(u, -3000, Math.sign(x - u) * 3900, 6000);
      else ctx.fillRect(-3000, v, 6000, Math.sign(y - v) * 3900);
    }
  }
  ctx.restore();
  if (!useCache) {
    if (cache.width !== canvas.width || cache.height !== canvas.height) {
      cache.width = canvas.width;
      cache.height = canvas.height;
    }
    cached.drawImage(canvas, 0, 0);
    baseView = { id: state.l, scale, x: state.x, y: state.y };
  }
  const r = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, Math.hypot(W, H) * 0.55);
  r.addColorStop(0, '#00000000');
  r.addColorStop(0.67, '#07132307');
  r.addColorStop(1, '#05111f72');
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, W, H);
  decals(ctx);
  minimap();
  updateLevels();
}
function repaint(reset = false) {
  if (reset) miniInvalid = true;
  if (!frame) frame = requestAnimationFrame(render);
}
function size() {
  baseView = null;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  repaint(true);
}
