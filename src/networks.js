// The snapshot stores projected multi-paths by Natural Earth scale rank.
// Parse each rank on demand and cull off-screen groups before stroking dashes.
const lineCache = new Map();
function lineGroups(kind, rank) {
  const key = kind + rank;
  if (lineCache.has(key)) return lineCache.get(key);
  const buckets = new Map();
  for (const segment of ext[kind][rank].split('M')) {
    if (!segment) continue;
    const points = segment.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const cell = Math.floor(points[0] / 32) + ',' + Math.floor(points[1] / 32);
    if (!buckets.has(cell))
      buckets.set(cell, { loX: Infinity, loY: Infinity, hiX: -Infinity, hiY: -Infinity, d: '' });
    const b = buckets.get(cell);
    for (let i = 0; i < points.length; i += 2) {
      b.loX = Math.min(points[i], b.loX);
      b.hiX = Math.max(points[i], b.hiX);
      b.loY = Math.min(points[i + 1], b.loY);
      b.hiY = Math.max(points[i + 1], b.hiY);
    }
    b.d += 'M' + segment;
  }
  const groups = Array.from(buckets.values(), ({ d, ...bounds }) => ({
    ...bounds,
    p: new Path2D(d),
  }));
  lineCache.set(key, groups);
  return groups;
}
function drawNetworks(c, scale) {
  const z = state.z;
  const limits = {
    rail: [5, z < 1.4 ? 4 : z < 2.4 ? 5 : z < 4 ? 7 : z < 6 ? 8 : z < 9 ? 9 : 10],
    roads: [3, z < 1.6 ? 3 : z < 3 ? 4 : z < 5 ? 6 : z < 7 ? 8 : 9],
    ferries: [7, z < 1.7 ? 7 : 9],
  };
  const [left, top] = inv(-6, -6),
    [right, bottom] = inv(W + 6, H + 6);
  const weight = clamp(Math.sqrt(z / 3), 0.63, 1.48);
  c.save();
  for (const kind of ['roads', 'rail', 'ferries']) {
    if (!layers[kind]) continue;
    const [main, auto] = limits[kind];
    const max = networkDetail === 'all' ? Infinity : networkDetail === 'main' ? main : auto;
    const visible = [[], []];
    for (const rank of keys(ext[kind])) {
      if (+rank > max) continue;
      for (const g of lineGroups(kind, rank))
        if (g.loX <= right && g.hiX >= left && g.loY <= bottom && g.hiY >= top)
          visible[+(+rank <= main)].push(g.p);
    }
    for (const [major, paths] of visible.entries()) {
      if (!paths.length) continue;
      const stroke = (ink, width, dash = []) => {
        c.strokeStyle = ink;
        c.lineWidth = width / scale;
        c.lineCap = dash.length ? 'butt' : 'round';
        c.setLineDash(dash.map((v) => v / scale));
        for (const p of paths) c.stroke(p);
      };
      c.globalAlpha = (major ? 1 : z < 2.5 ? 0.56 : 0.8) * (terrain() ? 1 : 0.83);
      const w = weight * (major ? 1 : 0.74);
      if (kind === 'roads') {
        stroke('#65381ccb', 3.2 * w);
        stroke(major ? '#ffc266' : '#f1b265', 1.75 * w);
      } else if (kind === 'rail') {
        stroke('#192235', 3.25 * w);
        stroke('#fff4d8', 1.52 * w, [4.1 * w, 3.2 * w]);
      } else {
        stroke('#163857', 2.7 * weight, [3, 3]);
        stroke('#8eeafa', 1.75 * weight, [3, 3]);
      }
    }
  }
  c.restore();
}
