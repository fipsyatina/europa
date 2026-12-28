"""Reproduce the four supplemental columns of each transport marker.

Run python3 -B tools/sites.py > sites.json to fetch pinned source data and
print [latitude, longitude, code, category] rows in index.html snapshot order.
This optional audit never edits the atlas. Normal builds work offline.
"""
import csv
import json
import math
import re
from urllib.request import urlopen

from build import OUT, snapshot

EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/'
AIRPORTS = 'https://raw.githubusercontent.com/davidmegginson/ourairports-data/6dfdbfb11daf271248891a6f43faa57bbe4d512d/airports.csv'


def fetch(url):
    with urlopen(url, timeout=90) as response:
        return response.read().decode('utf-8-sig')


def project(lon, lat):
    # The atlas uses a Lambert azimuthal equal-area projection centred at 15°E, 52°N.
    a, b, c = map(math.radians, (lon - 15, lat, 52))
    r = 1010 * math.sqrt(2 / (1 + math.sin(c)*math.sin(b) + math.cos(c)*math.cos(b)*math.cos(a)))
    x = 466 + r * math.cos(b) * math.sin(a)
    y = 357 - r * (math.cos(c)*math.sin(b) - math.sin(c)*math.cos(b)*math.cos(a))
    return round(x, 2), round(y, 2)


def near(lon, lat, record):
    a, b, x, y = map(math.radians, (lon, lat, float(record['longitude_deg']), float(record['latitude_deg'])))
    h = math.sin((b-y)/2)**2 + math.cos(b)*math.cos(y)*math.sin((a-x)/2)**2
    return 2 * 6371 * math.asin(math.sqrt(h)) <= 5


def supplement(pois):
    # Only retain Natural Earth codes corroborated within 5 km by OurAirports.
    # This filters relocated or reassigned codes and does not imply active service.
    airports = {}
    for airport in csv.DictReader(fetch(AIRPORTS).splitlines()):
        code = airport['iata_code']
        if re.fullmatch('[A-Z]{3}', code) and airport['type'] != 'closed':
            airports.setdefault(code, []).append(airport)

    points = {}
    for layer in ('ports', 'airports'):
        for feature in json.loads(fetch(EARTH + 'ne_10m_' + layer + '.geojson'))['features']:
            lon, lat = feature['geometry']['coordinates'][:2]
            if not (-32 < lon < 64 and 33 < lat < 72):
                continue
            p = feature['properties']
            code = p.get('iata_code')
            if not any(near(lon, lat, a) for a in airports.get(code, ())):
                code = ''
            key = (*project(lon, lat), layer[0], p['scalerank'])
            if key in points:
                raise ValueError(f'Ambiguous marker at {key}')
            points[key] = [lat, lon, code, p.get('type') or p['featurecla']]

    rows = [points.pop((x, y, kind, rank)) for x, y, kind, _, rank, *_ in pois]
    if points:
        raise ValueError(f'{len(points)} unmatched source features')
    return rows


if __name__ == '__main__':
    markers = snapshot(OUT.read_text(encoding='utf-8'), 'local-data')['pois']
    print(json.dumps(supplement(markers), separators=(',', ':')))
