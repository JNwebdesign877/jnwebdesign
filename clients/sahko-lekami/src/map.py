"""Draws src/map.json (one SVG path and label point per town) from Statistics Finland's open
municipality borders (kunta1000k, EPSG:3067 GeoJSON, CC BY 4.0).
Usage: python3 map.py <geojson>"""
import json, sys, os
d = json.load(open(sys.argv[1]))
if 'rawHtml' in d: d = json.loads(d['rawHtml'])
for f in d['features']:
    if f['geometry']['type'] == 'Polygon': f['geometry']['coordinates'] = [f['geometry']['coordinates']]
W = 560
pts = [p for f in d['features'] for g in f['geometry']['coordinates'] for p in g[0]]
x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); y1 = max(p[1] for p in pts); y0 = min(p[1] for p in pts)
k = W / (x1 - x0)
def area(r): return sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(r, r[1:]+r[:1])) / 2
def snap(ring):
    out = []
    for x, y, *_ in ring:
        q = (round((x-x0)*k), round((y1-y)*k))
        if not out or q != out[-1]: out.append(q)
    return out[:-1] if len(out) > 1 and out[0] == out[-1] else out
towns = {}
for f in d['features']:
    rings = [snap(r) for poly in f['geometry']['coordinates'] for r in poly]
    rings = [r for r in rings if len(r) > 2 and abs(area(r)) > 5]
    big = max(rings, key=lambda r: abs(area(r))); A = area(big)
    c = [sum((a[i]+b[i])*(a[0]*b[1]-b[0]*a[1]) for a, b in zip(big, big[1:]+big[:1]))/(6*A) for i in (0, 1)]
    towns[f['properties']['nimi']] = {'at': [round(v) for v in c], 'd': ''.join('M'+'L'.join(f'{x} {y}' for x, y in r)+'Z' for r in rings)}
out = {'w': W, 'h': round((y1-y0)*k), 'towns': towns}
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'map.json'), 'w'), ensure_ascii=False, indent=0)
print(out['w'], out['h'], len(towns), {n: t['at'] for n, t in towns.items()}, sum(len(t['d']) for t in towns.values()))
