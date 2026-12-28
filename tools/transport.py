"""Export road and ferry Path2D strings for EUROPA. Python 3.9+, no dependencies.

    python3 tools/transport.py > transport.json
    python3 tools/transport.py ne_10m_roads.geojson > transport.json

Natural Earth 1:10m Roads v5.0.0 (public domain), pinned to the rail source revision.
https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/
Keys are Natural Earth scalerank (cartographic importance, not legal road class).
This generalised snapshot cannot establish current road access or ferry service.
"""
import argparse
import hashlib
import json
import math
import sys
from collections import defaultdict
from pathlib import Path
from urllib.request import urlopen

REV = 'ca96624a56bd078437bca8184e78163e5039ad19'
URL = f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/{REV}/geojson/ne_10m_roads.geojson'
SHA256 = '66a0c7b438e92fd124822cc5921cfa11042f48c294ade5e0f03f2c6640fd0248'
WEST, SOUTH, EAST, NORTH = -35, 25, 75, 77


def project(lon, lat):
    """Same spherical Lambert azimuthal equal-area coordinates as the rail layer."""
    a, b, c = math.radians(lon - 15), math.radians(lat), math.radians(52)
    r = 1010 * math.sqrt(2 / (1 + math.sin(c)*math.sin(b) + math.cos(c)*math.cos(b)*math.cos(a)))
    return (466 + r*math.cos(b)*math.sin(a),
            357 - r*(math.cos(c)*math.sin(b) - math.sin(c)*math.cos(b)*math.cos(a)))


def segment(a, b):
    """Clip an edge to the atlas bounds, then round as in the rail pipeline."""
    start, stop = 0, 1
    for i, lo, hi in [(0, WEST, EAST), (1, SOUTH, NORTH)]:
        delta = b[i] - a[i]
        if delta:
            s, t = sorted(((lo - a[i]) / delta, (hi - a[i]) / delta))
            start, stop = max(start, s), min(stop, t)
            if start >= stop:
                return None
        elif not lo <= a[i] <= hi:
            return None
    return [tuple(round(x + t * (y - x), 3) for x, y in zip(a, b)) for t in (start, stop)]


def clipped(points):
    line = []
    for a, b in zip(points, points[1:]):
        edge = segment(a, b)
        if line and (not edge or line[-1] != edge[0]):
            yield line
            line = []
        if edge and edge[0] != edge[1]:
            if not line:
                line.append(edge[0])
            line.append(edge[1])
    if line:
        yield line


def simplify(points, tolerance=0.1):
    """Douglas–Peucker in projected units, retaining segment endpoints at junctions."""
    if len(points) < 3:
        return points
    (x, y), (u, v) = points[0], points[-1]
    length = math.hypot(u-x, v-y)
    if length:
        distances = [abs((a-x)*(v-y) - (b-y)*(u-x)) / length for a, b in points]
    else:
        distances = [math.hypot(a-x, b-y) for a, b in points]
    i = max(range(1, len(points)-1), key=distances.__getitem__)
    if distances[i] < tolerance:
        return [points[0], points[-1]]
    return simplify(points[:i+1], tolerance)[:-1] + simplify(points[i:], tolerance)


def path(line):
    coords = []
    for x, y in simplify([project(*p) for p in line]):
        pair = f'{x:.1f},{y:.1f}'.replace('.0,', ',').removesuffix('.0')
        if not coords or pair != coords[-1]:
            coords.append(pair)
    return 'M' + ' '.join(coords) if len(coords) >= 2 else ''


def export(features):
    layers = {'roads': defaultdict(list), 'ferries': defaultdict(list)}
    for feature in features:
        w, s, e, n = feature['bbox']
        if w > EAST or e < WEST or s > NORTH or n < SOUTH:
            continue
        p = feature['properties']
        if p['question'] or p['ignore']:
            continue
        if p['featurecla'] == 'Road' and p['type'] in ('Major Highway', 'Secondary Highway', 'Road'):
            layer = 'roads'
        elif p['featurecla'] == 'Ferry' and p['type'] == 'Ferry Route':
            layer = 'ferries'
        else:
            continue
        geom = feature['geometry']
        lines = geom['coordinates']
        if geom['type'] == 'LineString':
            lines = [lines]
        for line in lines:
            for part in clipped(line):
                if d := path(part):
                    layers[layer][p['scalerank']].append(d)
    return {k: {str(rank): ''.join(parts) for rank, parts in sorted(ranks.items())}
            for k, ranks in layers.items()}


def main():
    parser = argparse.ArgumentParser(description='Export EUROPA transport layers to stdout.')
    parser.add_argument('source', nargs='?', type=Path, help='Local copy of ' + URL)
    source = parser.parse_args().source
    if source:
        raw = source.read_bytes()
    else:
        with urlopen(URL, timeout=120) as response:
            raw = response.read()
    if hashlib.sha256(raw).hexdigest() != SHA256:
        raise SystemExit('Expected the pinned Natural Earth GeoJSON from ' + URL)
    layers = export(json.loads(raw)['features'])
    json.dump(layers, sys.stdout, separators=(',', ':'))


if __name__ == '__main__':
    main()
