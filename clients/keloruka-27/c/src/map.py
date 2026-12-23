# Makes map.json from open map data (Overture Maps / OpenStreetMap, Terrain Tiles).
# Usage: python3 map.py <folder with the parquet files>   Units: metres from the cabin, y down.
import sys, json, math, os, urllib.request
import numpy as np, shapely, pyarrow.parquet as pq
from shapely.ops import unary_union, linemerge
from PIL import Image
from contourpy import contour_generator
D = sys.argv[1]; LON, LAT = 29.137218, 66.166116
KX = 111412.84 * math.cos(math.radians(LAT)) - 93.5 * math.cos(3 * math.radians(LAT)); KY = 111132.92 - 559.82 * math.cos(2 * math.radians(LAT))
xy = lambda lon, lat: ((lon - LON) * KX, (LAT - lat) * KY)
BOX = shapely.box(-2000, -1650, 2200, 1650)
def rows(f):
    for r in pq.read_table(f'{D}/{f}.parquet').to_pylist():
        g = shapely.transform(shapely.from_wkb(r['geometry']), lambda a: np.column_stack(xy(a[:, 0], a[:, 1])))
        yield r, g, (r.get('names') or {}).get('primary')
def path(gs, tol, poly=True, minarea=0):
    out = []
    for g in gs:
        g = g.intersection(BOX).simplify(tol)
        for p in getattr(g, 'geoms', [g]):
            if p.is_empty: continue
            if p.geom_type == 'Polygon':
                if p.area < minarea: continue
                rings = [p.exterior] + [i for i in p.interiors if shapely.Polygon(i).area > minarea]
            elif p.geom_type == 'LineString': rings = [p]
            else: continue
            for r in rings:
                c = [(round(x), round(y)) for x, y in r.coords] if tol >= 1.5 else [(round(x, 1), round(y, 1)) for x, y in r.coords]
                if poly: c = c[:-1]
                s = f'M{c[0][0]:g} {c[0][1]:g}l'; px, py = c[0]
                s += ' '.join(f'{round(a - b, 1):g} {round(e - f, 1):g}' for (a, e), (b, f) in zip(c[1:], c)); out.append(s + ('z' if poly else ''))
    return ''.join(out)
polys = lambda f, ok: [g for r, g, n in rows(f) if ok(r) and 'Polygon' in g.geom_type]
lines = lambda f, ok: [g for r, g, n in rows(f) if ok(r) and 'Line' in g.geom_type]
L = {}
piste = unary_union([g.buffer(0) for g in polys('use', lambda r: r['class'] in ('downhill', 'snow_park'))] + [g.buffer(16) for g in lines('use', lambda r: r['class'] in ('downhill', 'snow_park'))])
wood = unary_union([g.buffer(0) for g in polys('land', lambda r: r['subtype'] == 'forest')])
L['wood'] = path([wood.difference(piste)], 4, minarea=300)
L['piste'] = path([piste], 2.5, minarea=100)
L['water'] = path([unary_union([g.buffer(0) for g in polys('wat', lambda r: r['subtype'] in ('pond', 'lake', 'water'))])], 2, minarea=60)
road = lambda *c: [linemerge(m) if m.geom_type == 'MultiLineString' else m for m in [unary_union(lines('seg', lambda r: r['class'] in c))]]
L['main'] = path(road('trunk', 'secondary', 'tertiary', 'unclassified'), 1.5, False)
L['road'] = path(road('residential', 'service', 'unknown'), 1.5, False)
L['foot'] = path(road('footway', 'path', 'cycleway', 'steps', 'track', 'pedestrian'), 1.5, False)
L['ski'] = path([unary_union(lines('use', lambda r: r['class'] == 'nordic'))], 2, False)
L['lift'] = path(lines('infra', lambda r: r['class'] in ('chair_lift', 't-bar', 'gondola', 'platter', 'rope_tow')), 1.5, False)
L['house'] = path([g for g in polys('bld', lambda r: True)], .6)
# contour lines every 10 m
z = 13; n = 2 ** z
tx = lambda lon: (lon + 180) / 360 * n
ty = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
x0, x1, y0, y1 = int(tx(29.09)), int(tx(29.19)), int(ty(66.183)), int(ty(66.149)); Z = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        f = f'{D}/dem/{z}-{x}-{y}.png'
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', f)
        a = np.asarray(Image.open(f).convert('RGB')).astype(float); Z[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
for _ in range(3): Z[1:-1, 1:-1] = (Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:] + 2 * Z[1:-1, 1:-1]) / 6
px = np.array([xy((x0 + (i + .5) / 256) / n * 360 - 180, 0)[0] for i in range(Z.shape[1])]); py = np.array([xy(0, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y0 + (j + .5) / 256) / n)))))[1] for j in range(Z.shape[0])])
C = contour_generator(px, py, Z); print('height', Z.min(), Z.max(), 'at the cabin', Z[np.abs(py).argmin(), np.abs(px).argmin()])
L['high'] = path([shapely.LineString(c) for h in range(200, 500, 10) for c in C.lines(h) if len(c) > 12], 3, False)
# places: each item can have several points; the nearest one with that name is used
def pt(name, f='places', geom=None):
    return min((g.centroid for r, g, n in rows(f) if n == name and (not geom or g.geom_type == geom)), key=lambda p: math.hypot(p.x, p.y))
def foot(name, cls):  # the lower end of a lift
    g = next(g for r, g, n in rows('infra') if n == name and r['class'] == cls); h = lambda c: Z[np.abs(py - c[1]).argmin(), np.abs(px - c[0]).argmin()]
    return shapely.Point(min((g.coords[0], g.coords[-1]), key=h))
T = {'shop': [pt('K-Market')], 'food': [pt(n) for n in ("Stefan's Steakhouse Ruka", 'Classic Pizza Restaurant', 'Kotipizza Ruka', 'Hanki Baari', 'Ravintola Piste')],
     'bus': [pt('Ruka Kumpare', 'infra', 'Point')], 'doctor': [pt('Bene lääkäriasema')], 'rental': [pt('PisteVuokraamo')],
     'gondola': [pt('Ruka Village', 'infra', 'Point')], 'eturinne': [foot('Village Express', 'chair_lift')], 'kelorinne': [foot('Kelo', 't-bar')], 'tracks': [pt('Ruka International Ski Stadium')]}
places = {k: [[round(p.x), round(p.y)] for p in v] for k, v in T.items()}
for k, v in places.items(): print(k, [(p, round(math.hypot(*p))) for p in v])
json.dump({'layers': L, 'places': places}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'map.json'), 'w'), ensure_ascii=False)
print({k: len(v) // 1024 for k, v in L.items()}, 'kB')
