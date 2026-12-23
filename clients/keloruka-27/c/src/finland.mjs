// Finland and its neighbours from Natural Earth (world-atlas), written once to finland.json.  Usage: node finland.mjs <world-atlas dir> <topojson-client dir>
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const [, , atlas, topo] = process.argv, { feature } = createRequire(import.meta.url)(path.resolve(topo, 'dist/topojson-client.js'));
const w = JSON.parse(fs.readFileSync(path.join(atlas, 'countries-10m.json'))), R = Math.PI / 180, lon0 = 26 * R, lat0 = 65 * R;
export const xy = (lon, lat) => { const l = lon * R - lon0, p = lat * R, k = Math.sqrt(2 / (1 + Math.sin(lat0) * Math.sin(p) + Math.cos(lat0) * Math.cos(p) * Math.cos(l))); return [+(k * Math.cos(p) * Math.sin(l) * 6371 / 2).toFixed(1), +(-k * (Math.cos(lat0) * Math.sin(p) - Math.sin(lat0) * Math.cos(p) * Math.cos(l)) * 6371 / 2).toFixed(1)]; };
const near = r => r.some(([a, b]) => a > 4 && a < 46 && b > 55 && b < 73);
const shape = (f, tol) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap(p => p.filter(near)).map(r => { let last; const o = []; for (const [a, b] of r) { const q = xy(Math.max(-5, Math.min(60, a)), Math.max(50, Math.min(76, b))); if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > tol) { o.push(q); last = q; } } return o.length > 4 ? 'M' + o.map(q => q.join(' ')).join('L') + 'Z' : ''; }).join('');
const all = feature(w, w.objects.countries).features, get = (n, tol) => shape(all.find(f => f.properties.name === n), tol);
const circle = 'M' + Array.from({ length: 45 }, (_, i) => xy(8 + i * .8, 66.563).join(' ')).join('L');
const P = { cabin: xy(29.137218, 66.166116), airport: xy(29.2394, 65.9876), helsinki: xy(24.941, 60.17), oulu: xy(25.47, 65.012), rovaniemi: xy(25.72, 66.503) };
fs.writeFileSync(new URL('finland.json', import.meta.url), JSON.stringify({ fi: get('Finland', 1.3), other: ['Sweden', 'Norway', 'Russia', 'Estonia', 'Latvia'].map(n => get(n, 4)).join(''), circle, P })); console.log(P);
