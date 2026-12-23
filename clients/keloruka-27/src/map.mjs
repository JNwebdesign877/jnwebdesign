// Draws the winter map as one SVG. Places sit on true 100 m and 200 m rings
// around the cabin; directions are illustrative.
export const C = [800, 640];
const R = { 100: 170, 200: 340 };
const at = (deg, m) => { const a = deg * Math.PI / 180; return [Math.round(C[0] + R[m] * Math.cos(a)), Math.round(C[1] + R[m] * Math.sin(a))]; };
export const places = [
  { id: 'shop', m: 100, p: at(150, 100) },
  { id: 'food', m: 200, p: at(192, 200) },
  { id: 'rental', m: 200, p: at(226, 200) },
  { id: 'eturinne', m: 200, p: at(264, 200) },
  { id: 'kelorinne', m: 200, p: at(306, 200) },
  { id: 'bus', m: 200, p: at(348, 200) }
];
let seed = 27; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const house = (x, y, w, h, wall, o = {}) => {
  const r = h * .75, win = [];
  const n = o.win ?? 2;
  for (let i = 0; i < n; i++) win.push(`<rect x="${-w / 2 + w * (i + .5) / n - w * .07}" y="${-h * .68}" width="${w * .14}" height="${h * .34}" fill="#ffd27a"/>`);
  let logs = ''; if (o.logs) for (let i = 1; i < 5; i++) logs += `<path d="M${-w / 2} ${-h * i / 5}h${w}" stroke="#2b170d" stroke-opacity=".35" stroke-width="2"/>`;
  return `<g transform="translate(${x} ${y})"><ellipse cx="${w * .16}" cy="3" rx="${w * .74}" ry="${h * .17}" fill="#aebfe2"/><path d="M${-w / 2} 0V${-h}L0 ${-h - r}L${w / 2} ${-h}V0Z" fill="${wall}"/>${logs}${win.join('')}<path d="M${-w * .64} ${-h * .86}L0 ${-h - r * 1.28}L${w * .64} ${-h * .86}L${w * .56} ${-h * .8}Q${w * .3} ${-h * 1.12} 0 ${-h - r * .82}Q${-w * .3} ${-h * 1.12} ${-w * .56} ${-h * .8}Z" fill="#fff"/><path d="M0 ${-h - r * 1.28}L${w * .64} ${-h * .86}L${w * .56} ${-h * .8}Q${w * .3} ${-h * 1.12} 0 ${-h - r * .82}Z" fill="#d5dff3"/></g>`;
};
const tree = (x, y, s) => `<use href="#tree" transform="translate(${x} ${y}) scale(${s.toFixed(2)})"/>`;
export function mapSvg(label) {
  const P = Object.fromEntries(places.map(p => [p.id, p.p]));
  const curve = (p, i) => { const mx = (C[0] + p[0]) / 2, my = (C[1] + p[1]) / 2, dx = p[0] - C[0], dy = p[1] - C[1], k = i % 2 ? .13 : -.13; return `M${C[0]} ${C[1]}Q${Math.round(mx - dy * k)} ${Math.round(my + dx * k)} ${p[0]} ${p[1]}`; };
  const pistes = [[P.eturinne, 700, 40, 74], [P.kelorinne, 1130, 60, 78]];
  // trees, kept clear of routes, buildings and slopes
  const T = [];
  const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); };
  const lines = [...places.map(p => [C, p.p, 62]), ...pistes.map(q => [q[0], [q[1], q[2]], 84]), [[760, 60], P.eturinne, 60], [[1010, 50], P.kelorinne, 60]];
  for (let i = 0; i < 1500 && T.length < 330; i++) {
    const x = rnd() * 1760 - 80, y = 90 + rnd() * 960;
    if (y < 130 && Math.abs(x - 900) > 640) continue;
    if (Math.hypot(x - C[0], y - C[1]) < 118 || places.some(p => Math.hypot(x - p.p[0], y - p.p[1] + 24) < 98)) continue;
    if (lines.some(l => seg(x, y, l[0], l[1]) < l[2])) continue;
    if (x < 760 && Math.abs(y - (850 - Math.sin(x / 260) * 34)) < 56) continue;
    if ([[[700,868],[1010,800]],[[1010,800],[1172,650]],[[1172,650],[1290,560]],[[1290,560],[1440,520]],[[1440,520],[1760,545]]].some(l => seg(x, y - 12, l[0], l[1]) < 52)) continue;
    if (Math.hypot(x - 800, y - 1000) < 60) continue;
    if (T.some(t => Math.hypot(t[0] - x, (t[1] - y) * 1.5) < 30)) continue;
    T.push([Math.round(x), Math.round(y), .62 + rnd() * .5 + y / 2600]);
  }
  T.sort((a, b) => a[1] - b[1]);
  const lift = (base, top) => { const id = 'l' + base[0]; let ch = ''; for (let i = 0; i < 6; i++) ch += `<g class="chair" style="offset-path:path('M${base[0]} ${base[1] - 30}L${top[0]} ${top[1]}');animation-delay:${-i * 3}s"><path d="M0 0v9M-6 9h12v6h-12z" stroke="#2b170d" stroke-width="2" fill="#b3212d"/></g>`; return `<path d="M${base[0]} ${base[1] - 30}L${top[0]} ${top[1]}" stroke="#2b170d" stroke-width="2.5"/>${[.25, .5, .75].map(t => { const x = base[0] + (top[0] - base[0]) * t, y = base[1] - 30 + (top[1] - base[1] + 30) * t; return `<path d="M${x} ${y}v26M${x - 9} ${y}h18" stroke="#2b170d" stroke-width="3"/>`; }).join('')}${ch}`; };
  const piste = ([b, tx, ty, w]) => `<path d="M${tx - w * .4} ${ty}C${tx - w} ${ty + 90} ${b[0] - w * 1.3} ${b[1] - 120} ${b[0] - w * .9} ${b[1] + 10}H${b[0] + w * .9}C${b[0] + w * .4} ${b[1] - 120} ${tx + w * .5} ${ty + 90} ${tx + w * .5} ${ty}Z" fill="#fff"/>`;
  const lamps = pistes.flatMap(([b, tx, ty, w]) => [.2, .45, .7].map(t => `<circle cx="${b[0] + (tx - b[0]) * t - w * .9}" cy="${b[1] + (ty - b[1]) * t}" r="5" fill="#ffd27a"/>`)).join('');
  const road = 'M-120 880C160 780 420 900 700 868S1090 810 1172 660S1310 530 1440 520S1640 560 1760 540';
  return `<svg class="map-svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" fill="none">
<defs><g id="tree"><ellipse cx="9" cy="1" rx="19" ry="5" fill="#aebfe2"/><path d="M-3 0h6v-10h-6z" fill="#5b321a"/><path d="M0-66L-10-42L-6-43L-15-24L-9-25L-19-6Q0 0 19-6L9-25L15-24L6-43L10-42Z" fill="#33584f"/><path d="M0-66L-10-42L-3-46L-15-24L-2-31L-19-6Q-8-12 0-11Z" fill="#f7faff"/></g></defs>
<rect x="-300" y="-300" width="2200" height="1600" fill="#e3eaf8"/>
<path d="M-300 420C100 330 240 150 520 70S980-60 1180 60S1500 300 1900 380V-300H-300Z" fill="#c9d6ef"/>
<path d="M-300 470C140 400 300 210 560 120S980 10 1160 110S1480 330 1900 430V1300H-300Z" fill="#eef3fc"/>
<path d="M-300 960C200 900 420 760 800 780S1500 900 1900 820V1300H-300Z" fill="#dbe4f6"/>
${pistes.map(piste).join('')}
<path d="${road}" stroke="#c2cee8" stroke-width="44"/><path d="${road}" stroke="#f8faff" stroke-width="3" stroke-dasharray="22 20"/>
<g class="rings" stroke="#3d4a86" stroke-width="2.5" stroke-dasharray="3 11" stroke-linecap="round"><circle cx="${C[0]}" cy="${C[1]}" r="${R[100]}"/><circle cx="${C[0]}" cy="${C[1]}" r="${R[200]}"/></g>
<g class="ringtxt"><text x="${C[0]}" y="${C[1] + R[100] + 9}">100 m</text><text x="${C[0]}" y="${C[1] + R[200] - 4}">200 m</text></g>
${places.map((p, i) => `<path class="route" data-route="${p.id}" d="${curve(p.p, i)}" pathLength="1"/>`).join('')}
${lift(P.eturinne, [760, 60])}${lift(P.kelorinne, [1010, 50])}${lamps}
${T.map(t => tree(...t)).join('')}
${house(P.food[0] - 26, P.food[1] - 8, 104, 46, '#7d2a1c', { win: 4 })}${house(P.food[0] + 44, P.food[1] + 6, 56, 34, '#b4531f', { win: 2 })}
${house(P.shop[0], P.shop[1] + 8, 86, 38, '#b3212d', { win: 3 })}
${house(P.rental[0], P.rental[1], 76, 36, '#2f6b67', { win: 2 })}<path d="M${P.rental[0] + 46} ${P.rental[1]}v-46M${P.rental[0] + 54} ${P.rental[1]}v-46M${P.rental[0] + 62} ${P.rental[1]}v-40" stroke="#b3212d" stroke-width="4" stroke-linecap="round"/>
${house(P.eturinne[0], P.eturinne[1] + 6, 54, 28, '#5b321a', { win: 1 })}${house(P.kelorinne[0], P.kelorinne[1] + 6, 54, 28, '#5b321a', { win: 1 })}
<g transform="translate(${P.bus[0]} ${P.bus[1]})"><path d="M0 0v-54" stroke="#2b170d" stroke-width="5"/><rect x="-17" y="-80" width="34" height="30" rx="4" fill="#3d4a86"/><path d="M-9-70h18v11h-18zM-6-56v3M6-56v3" stroke="#fff" stroke-width="3"/></g>
<g class="bus" style="offset-path:path('${road}')"><rect x="-34" y="-34" width="68" height="28" rx="6" fill="#b3212d"/><path d="M-27-28h13v10h-13zM-9-28h13v10H-9zM9-28h17v10H9z" fill="#ffe3a8"/><circle cx="-19" cy="-5" r="6" fill="#2b170d"/><circle cx="19" cy="-5" r="6" fill="#2b170d"/></g>
<g class="home"><ellipse cx="${C[0]}" cy="${C[1]}" rx="96" ry="34" fill="#ffe0a0" opacity=".75"/>${house(C[0], C[1] + 8, 112, 50, '#b9722f', { win: 3, logs: true })}<path d="M${C[0] + 26} ${C[1] - 72}v-34h16v44z" fill="#5b321a"/><g class="smoke" fill="#fff"><circle cx="${C[0] + 34}" cy="${C[1] - 116}" r="9"/><circle cx="${C[0] + 42}" cy="${C[1] - 136}" r="12"/><circle cx="${C[0] + 38}" cy="${C[1] - 160}" r="15"/></g></g>
${places.map(p => `<g class="pin" data-pin="${p.id}" transform="translate(${p.p[0]} ${p.p[1] - (p.id === 'bus' ? 96 : 92)})"><path d="M0 0l-9-14h18z" fill="#2b170d"/><rect x="-46" y="-46" width="92" height="34" rx="5" fill="#2b170d"/><text y="-22">${p.m} m</text></g>`).join('')}
</svg>`;
}
