"""Rebuild the English atlas with Python 3.9+ using the snapshot in index.html."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'index.html'


def src(name):
    return (ROOT / 'src' / name).read_text(encoding='utf-8')


def encode(obj):
    # A name from a data source must never close a script tag.
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def tag(key):
    return f'<script type="application/json" id="{key}">'


def snapshot(text, key):
    start = text.index(tag(key)) + len(tag(key))
    return json.loads(text[start:text.index('</script>', start)])


def render(country_data, local_data):
    report_js = src('app.js')
    report = src('template.html').replace('/*APP*/', report_js).replace('/*PACK*/', '/*DATA*/')
    report = report.replace('</head>', '<style>' + src('report.css') + '</style></head>')
    assert report.count('/*DATA*/') == 1
    # The report and map share the same national series and group definitions.
    core, marker, _ = report_js.partition('// REPORT ONLY')
    assert marker, 'Report code must follow the shared definitions'
    scripts = ['levels.js', 'layers.js', 'sites.js', 'networks.js', 'map.js',
               'explore.js', 'ranks.js', 'ui.js', 'hints.js']
    styles = ['atlas.css', 'local.css', 'explore.css', 'layers.css', 'ranks.css', 'hints.css']
    payload = '\n'.join([
        "const RAW=document.getElementById('national-data').textContent;",
        "const data=JSON.parse(RAW),ext=JSON.parse(document.getElementById('local-data').textContent);",
        'const REPORT=' + encode(report) + ';',
        core, *(src(name) for name in scripts)
    ])
    data = '\n'.join(tag(k) + encode(v) + '</script>' for k, v in [
        ('national-data', country_data), ('local-data', local_data)
    ])
    template = src('atlas.html').replace('/*STYLE*/', '\n'.join(src(name) for name in styles))
    return template.replace('/*SNAPSHOT*/', data).replace('/*MAIN*/', payload)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare the built file with the tracked version')
    args = parser.parse_args()
    original = OUT.read_text(encoding='utf-8')
    output = render(snapshot(original, 'national-data'), snapshot(original, 'local-data'))
    if args.check:
        if original != output:
            raise SystemExit('index.html differs. Run python3 tools/build.py and inspect the changes.')
        print('Build matches index.html')
    else:
        tmp = OUT.with_suffix('.tmp')
        tmp.write_text(output, encoding='utf-8')
        tmp.replace(OUT)
        print(f'Wrote {OUT.name} ({OUT.stat().st_size:,} bytes)')


if __name__ == '__main__':
    main()
