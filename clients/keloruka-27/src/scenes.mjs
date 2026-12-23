// Drawn rooms for the walk. Furniture and layout follow the listing photos.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const f = n => Math.round(n * 10) / 10, pts = a => a.map(p => f(p[0]) + ' ' + f(p[1])).join(' ');
const poly = (a, fill, x = '') => `<polygon points="${pts(a)}" fill="${fill}"${x}/>`;
const rect = (x, y, w, h, fill, x2 = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}"${x2}/>`;
const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const pick = a => a[Math.floor(rnd() * a.length)];
const VP = [800, 400], K = 2.7, ext = (p, k = K) => [VP[0] + (p[0] - VP[0]) * k, VP[1] + (p[1] - VP[1]) * k];
const KELO = ['#9b7452', '#8f6a4a', '#a57d59', '#866143'], DARK = ['#4a3024', '#42291e', '#51362a', '#3b241a'];
const PINE = ['#d99a4e', '#cf8f44', '#e0a55b', '#d39448'];

function log(x, y, w, h, c) {
  let s = rect(x, y, w, h, c) + rect(x, y, w, h * .16, '#fff', ' opacity=".13"') + rect(x, y + h * .74, w, h * .26, '#1d0d05', ' opacity=".28"') + rect(x, y + h - 3, w, 3, '#1d0d05', ' opacity=".7"');
  for (let i = 0; i < w / 260; i++) { const gx = x + rnd() * (w - 90), gy = y + h * (.3 + rnd() * .35), l = 50 + rnd() * 130; if (gx + l < x + w) s += line(`M${f(gx)} ${f(gy)}q${f(l / 2)} ${f(rnd() * 8 - 4)} ${f(l)} 0`, '#2b170d', 2, ' opacity=".35"'); }
  if (rnd() > .55 && w > 200) s += `<ellipse cx="${f(x + 60 + rnd() * (w - 120))}" cy="${f(y + h * .46)}" rx="9" ry="6" fill="#2b170d" opacity=".42"/>`;
  return s;
}
const ends = (x, y, h, n, r, tone = '#c98d4c') => Array.from({ length: n }, (_, i) => { const cy = f(y + h * (i + .5)); return `<circle cx="${x}" cy="${cy}" r="${r}" fill="#6b4226"/><circle cx="${x}" cy="${cy}" r="${f(r * .86)}" fill="${tone}"/><circle cx="${x + 1}" cy="${cy}" r="${f(r * .56)}" fill="none" stroke="#8a5529" stroke-width="2.5"/><circle cx="${x + 1}" cy="${cy}" r="${f(r * .25)}" fill="none" stroke="#8a5529" stroke-width="2.5"/>`; }).join('');

function shell({ L = 170, R = 1430, T = 150, B = 640, wall = KELO, ceil = PINE, floor = PINE, n = 7, ceilShade = .3 }) {
  let s = ''; const h = (B - T) / n, plank = (y, cols, step) => { let o = '', x = L, i = 0; while (x < R - 1) { const x2 = Math.min(R, x + step), a = [x, y], b = [x2, y]; o += poly([a, b, ext(b), ext(a)], cols[i % cols.length]) + `<path d="M${pts([a])}L${pts([ext(a)])}" stroke="#2b170d" stroke-width="2.5" opacity=".45"/>`; x = x2; i++; } return o; };
  s += plank(T, ceil, 42) + poly([[L, T], [R, T], ext([R, T]), ext([L, T])], '#2b170d', ` opacity="${ceilShade}"`);
  s += plank(B, floor, 63);
  for (const [X, op] of [[L, .34], [R, .3]]) for (let i = 0; i < n; i++) { const a = [X, T + h * i], b = [X, T + h * (i + 1)], A = ext(a), Bb = ext(b); s += poly([a, b, Bb, A], pick(wall)) + poly([[X, b[1] - h * .24], b, Bb, ext([X, b[1] - h * .24])], '#1d0d05', ' opacity=".4"') + (i === n - 1 ? poly([[X, T], [X, B], ext([X, B]), ext([X, T])], '#1d0d05', ` opacity="${op}"`) : ''); }
  for (let i = 0; i < n; i++) s += log(L, T + h * i, R - L, h, pick(wall));
  return s + line(`M${L} ${B}H${R}`, '#1d0d05', 5, ' opacity=".5"');
}
const glow = (x, y, r, o = .55, id = 'warm') => `<circle class="glow" cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${o}"/>`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="flame"><path d="M0 0C-9-6-8-17 0-30C8-17 9-6 0 0Z" fill="#ff9d2e"/><path d="M0-2C-5-6-4-12 0-19C4-12 5-6 0-2Z" fill="#fff0b8"/></g></g>`;
const candle = (x, y, h, s = 1) => rect(x - 7 * s, y - h, 14 * s, h, '#fff3dc') + rect(x + 2 * s, y - h, 5 * s, h, '#e4cfa9') + flame(x, y - h, s) + glow(x, y - h - 12, 80 * s, .5);
const spruce = (x, y, s, a = '#1d3a4a', b = '#cfdcf2') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-66L-10-42L-6-43L-15-24L-9-25L-19-6Q0 0 19-6L9-25L15-24L6-43L10-42Z" fill="${a}"/><path d="M0-66L-10-42L-3-46L-15-24L-2-31L-19-6Q-8-12 0-11Z" fill="${b}"/></g>`;
function pane(x, y, w, h, cols, o = {}) {
  const id = 'w' + x + y, sky = o.sky || 'nightsky'; let t = '';
  for (let i = 0; i < w / 34; i++) t += spruce(f(x + rnd() * w), f(y + h + 12 + rnd() * 14), f(1.1 + rnd() * h / 100));
  let sn = ''; for (let i = 0; i < 9; i++) sn += `<circle class="fall" style="animation-delay:${-f(rnd() * 9)}s;--h:${h + 20}px" cx="${f(x + rnd() * w)}" cy="${y - 8}" r="${f(1.5 + rnd() * 2)}" fill="#fff"/>`;
  let m = ''; for (let i = 1; i < cols; i++) m += rect(x + w * i / cols - 6, y, 12, h, '#b9722f') + rect(x + w * i / cols + 2, y, 4, h, '#7d4a1c');
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>` + rect(x - 20, y - 20, w + 40, h + 40, '#7d4a1c') + rect(x - 16, y - 18, w + 32, h + 32, '#c78038') + `<g clip-path="url(#${id})">${rect(x, y, w, h, `url(#${sky})`)}${t}${rect(x, y + h - 12, w, 14, '#e8effb')}${sn}</g>` + m + rect(x, y + h * .34, w, 9, '#b9722f') + rect(x - 28, y + h + 14, w + 56, 15, '#d9974c') + rect(x - 28, y + h + 25, w + 56, 5, '#7d4a1c');
}
const drum = (x, y, w, h, top) => line(`M${x} ${top}V${y}`, '#2b170d', 3) + glow(x, y + h, w * 1.35, .6) + `<path d="M${x - w / 2} ${y}h${w}v${h}q${-w / 2} ${w * .16} ${-w} 0z" fill="#fbe3b4"/><path d="M${x - w / 2} ${y}h${w * .26}v${h * 1.06}l${-w * .26}${-h * .06}z" fill="#e9c78b"/><ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w * .07}" fill="#fff4d8"/>`;
const frame = (x, y, w, h, art) => rect(x - 9, y - 9, w + 18, h + 18, '#1d0d05', ' opacity=".35" transform="translate(5 7)"') + rect(x - 9, y - 9, w + 18, h + 18, '#5b4634') + rect(x, y, w, h, '#f1ede2') + art;
const DEFS = `<radialGradient id="warm"><stop offset="0" stop-color="#ffcf7a"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient><linearGradient id="nightsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101d52"/><stop offset="1" stop-color="#3a5296"/></linearGradient><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a78c0"/><stop offset="1" stop-color="#ffc9a6"/></linearGradient><radialGradient id="vig" cx=".5" cy=".48" r=".75"><stop offset=".45" stop-color="#1d0d05" stop-opacity="0"/><stop offset="1" stop-color="#1d0d05" stop-opacity=".62"/></radialGradient>`;
const RED = '#b3212d', RED2 = '#8c1622', RED3 = '#cc3a44';

const scenes = {
  outside() {
    let s = rect(-20, -20, 1640, 940, 'url(#nightsky)');
    for (let i = 0; i < 70; i++) s += `<circle class="${i % 4 ? '' : 'star'}" style="animation-delay:${-f(rnd() * 5)}s" cx="${f(rnd() * 1600)}" cy="${f(rnd() * 330)}" r="${f(1 + rnd() * 1.7)}" fill="#fff" opacity="${f(.4 + rnd() * .6)}"/>`;
    const T = []; for (let i = 0; i < 34; i++) T.push([rnd() * 1700 - 50, 520 + rnd() * 40, 3.4 + rnd() * 2.8]); T.sort((a, b) => a[1] - b[1]).forEach(t => s += spruce(f(t[0]), f(t[1]), f(t[2]), '#1a3550', '#a9bfe4'));
    s += `<path d="M-20 560Q300 500 700 540T1620 520V920H-20Z" fill="#8ea6d6"/>`;
    // cabin: plaster base, log storey, low snowy roof
    const x = 330, w = 930; s += rect(x + 20, 560, w - 40, 130, '#cdbfae') + rect(x + 20, 560, w - 40, 26, '#1d0d05', ' opacity=".35"') + glow(1130, 610, 190, .75);
    for (let i = 0; i < 6; i++) s += log(x, 350 + i * 36, w, 36, pick(['#6a4630', '#5f3e2a', '#734d35']));
    s += ends(x + 6, 350, 36, 6, 18) + ends(790, 350, 36, 6, 18) + ends(x + w - 6, 350, 36, 6, 18);
    for (const [wx, ww, c] of [[395, 90, 1], [555, 170, 3], [850, 190, 3]]) { s += glow(wx + ww / 2, 450, ww * 1.3, .7) + rect(wx - 12, 398, ww + 24, 112, '#8a5226') + rect(wx, 408, ww, 90, '#ffc55e') + rect(wx, 408, ww, 34, '#ffe3a0'); for (let i = 1; i <= c; i++) s += rect(wx + ww * i / (c + 0) - 4, 408, 7, 90, '#8a5226'); s += rect(wx, 436, ww, 6, '#8a5226'); }
    for (const dx of [470, 960]) { s += rect(dx, 588, 72, 104, '#8a5226') + rect(dx + 7, 595, 58, 97, '#d08a3c'); for (let i = 1; i < 4; i++) s += rect(dx + 7 + i * 14.5, 595, 2.5, 97, '#7d4a1c'); }
    // entrance with stairs
    s += rect(1100, 398, 104, 168, '#8a5226') + rect(1110, 408, 84, 158, '#ff9f45') + rect(1110, 408, 84, 46, '#ffe3a0') + glow(1152, 470, 170, .8);
    for (let i = 0; i < 8; i++) s += rect(1096 - i * 3, 566 + i * 17, 114 + i * 6, 17, i % 2 ? '#5f3e2a' : '#755038') + rect(1096 - i * 3, 563 + i * 17, 114 + i * 6, 7, '#eef3fc');
    s += line('M1088 520L1058 690M1218 520L1250 690', '#5f3e2a', 11) + line('M1088 478V520M1218 478V520', '#5f3e2a', 11);
    s += `<path d="M262 350L806 248L1330 350L1322 372L806 274L270 372Z" fill="#4a3024"/><path d="M806 262L330 350H1262Z" fill="#6a4630"/><path d="M806 262L560 308H1052Z" fill="#1d0d05" opacity=".25"/><path d="M244 352Q240 326 270 318L780 214Q806 208 832 214L1326 318Q1354 326 1348 352L1326 350L806 250L268 354Z" fill="#f3f7ff"/><path d="M806 208Q820 209 832 214L1326 318Q1354 326 1348 352L1326 350L806 250Z" fill="#c3d2ef"/>`;
    s += rect(700, 160, 62, 96, '#7b6a5e') + rect(740, 160, 22, 96, '#5a4b42') + `<path d="M692 164q0-20 39-20t39 20z" fill="#f3f7ff"/><g class="smoke" fill="#b8c8ea" opacity=".75"><circle cx="736" cy="124" r="15"/><circle cx="752" cy="90" r="22"/><circle cx="744" cy="46" r="29"/></g>`;
    s += `<path d="M-20 720Q200 650 420 690T900 692T1300 700T1620 660V920H-20Z" fill="#dfe8f8"/><path d="M-20 800Q260 730 640 780T1240 760T1620 790V920H-20Z" fill="#f3f7ff"/><path d="M1080 702Q1120 780 1000 920H1290Q1260 780 1232 702Z" fill="#c3d2ef"/><ellipse cx="1150" cy="730" rx="150" ry="34" fill="#ffcf7a" opacity=".5"/><ellipse cx="640" cy="716" rx="180" ry="20" fill="#ffcf7a" opacity=".4"/>`;
    return s + spruce(1420, 860, 6.4, '#1d3f4c', '#eef3fc') + spruce(150, 850, 5.4, '#1d3f4c', '#eef3fc') + spruce(1560, 900, 5, '#1d3f4c', '#eef3fc');
  },
  living() {
    let s = shell({}) + pane(900, 235, 370, 185, 3);
    s += `<path d="M868 205h34q8 130-14 232h-34q14-120 14-232zM1270 205h34q0 120 14 232h-34q-22-102-14-232z" fill="#efe7da"/><path d="M878 205h9q6 130-12 232h-9q16-120 12-232zM1286 205h9q0 120 12 232h-9q-16-120-12-232zM864 290h38v14h-38zM1272 290h40v14h-40zM858 370h36v14h-36zM1280 370h36v14h-36z" fill="#6d7079" opacity=".6"/>`;
    const hill = (x, y, w, h) => `<path d="M${x} ${y + h * .7}q${w * .4} ${-h * .3} ${w} ${-h * .05}v${h * .35}h${-w}z" fill="#c4d0e2"/><circle cx="${x + w * .55}" cy="${y + h * .56}" r="4" fill="#2b170d"/>`;
    s += frame(500, 268, 62, 100, hill(500, 268, 62, 100)) + frame(605, 262, 112, 106, hill(605, 262, 112, 106)) + frame(760, 268, 62, 100, hill(760, 268, 62, 100));
    // corner sofa
    s += rect(470, 474, 850, 90, RED); for (let i = 0; i < 6; i++) s += rect(470 + i * 141, 474, 141, 90, i % 2 ? RED : '#a91d29') + rect(470 + i * 141, 474, 141, 9, RED3) + rect(608 + i * 141, 474, 3, 90, '#5f0d16');
    s += rect(462, 556, 860, 46, RED3) + rect(462, 590, 860, 14, RED2) + rect(462, 604, 860, 62, '#d08a3c') + rect(462, 604, 860, 7, '#e9b06a') + rect(462, 634, 860, 4, '#7d4a1c');
    s += poly([[1150, 556], [1322, 556], [1660, 800], [1660, 930], [1330, 930]], RED3) + poly([[1322, 474], [1322, 556], [1660, 800], [1660, 640]], '#a91d29') + poly([[1150, 556], [1330, 930], [1300, 930], [1150, 604]], RED2) + poly([[1150, 600], [1290, 905], [1290, 960], [1150, 666]], '#a8682a');
    const cush = (x, y, r, a, b, w = 82) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="13" fill="${a}"/>${b}</g>`;
    const birds = '<path d="M-26-20q12-12 24 0M4-14q12-12 22 0M-28 6q12-12 24 0M2 14q12-12 24 0" stroke="#f1ede2" stroke-width="6" fill="none" stroke-linecap="round"/>', stripe = '<path d="M-41-14h82v9h-82zM-41 10h82v9h-82z" fill="#f1ede2" opacity=".75"/>';
    s += cush(545, 536, -9, '#23222a', birds) + cush(632, 541, 8, '#6b7079', '', 76) + cush(1050, 536, -7, '#6b7079', stripe, 78) + cush(1130, 538, 10, '#23222a', birds) + cush(1430, 690, 28, '#23222a', birds, 104);
    // stone fireplace
    s += rect(150, 60, 262, 640, '#b8aa98'); for (let y = 60; y < 420; y += 15) { let x = 150; while (x < 412) { const w = Math.min(28 + rnd() * 64, 412 - x); s += rect(x, y, w - 2, 13, pick(['#cbbda9', '#a99a88', '#d8cbb8', '#94867a', '#bfa98d'])); x += w; } }
    s += rect(138, 420, 288, 26, '#efe6d6') + rect(138, 440, 288, 7, '#a99a88') + rect(150, 446, 262, 254, '#ddd2c1') + rect(186, 474, 190, 146, '#1d0d05') + rect(186, 612, 190, 14, '#5a4b42') + rect(200, 646, 160, 54, '#2b170d');
    s += [0, 1, 2, 3].map(i => `<circle cx="${222 + i * 38}" cy="682" r="17" fill="#c98d4c"/><circle cx="${222 + i * 38}" cy="682" r="8" fill="none" stroke="#8a5529" stroke-width="3"/>`).join('');
    s += glow(281, 560, 330, .85) + `<path d="M222 608l122-16M230 592l108 16" stroke="#7d4a1c" stroke-width="16" stroke-linecap="round"/>` + flame(258, 602, 2.2) + flame(302, 604, 2.8) + flame(280, 604, 3.7) + rect(120, 700, 330, 20, '#94867a');
    s += poly([[470, 690], [1130, 690], [1330, 880], [330, 880]], '#3f4048') + poly([[470, 690], [1130, 690], [1140, 700], [462, 700]], '#565863');
    // table
    s += poly([[600, 820], [622, 820], [622, 905], [600, 905]], '#8a5226') + poly([[1052, 820], [1074, 820], [1074, 905], [1052, 905]], '#8a5226') + `<path d="M640 712H1030Q1050 712 1064 728L1118 804Q1128 826 1100 828H572Q544 826 556 804L606 728Q618 712 640 712Z" fill="#edb869"/><path d="M553 810q-4 34 24 34h520q28 0 24-34q-4 18-21 18H572q-18 0-19-18z" fill="#a8682a"/><ellipse cx="836" cy="766" rx="86" ry="22" fill="#23222a"/>` + candle(812, 768, 40) + candle(842, 774, 56) + candle(868, 766, 34);
    // ball chandelier
    s += line('M690-20V150', '#c78038', 5) + glow(690, 178, 170, .55) + line('M620 190H760M690 140V230M645 220L735 156M645 156L735 220', '#8a5226', 4); for (const [a, b, r] of [[620, 190, 15], [760, 190, 15], [690, 140, 13], [690, 230, 16], [645, 220, 14], [735, 156, 13], [645, 156, 13], [735, 220, 14], [690, 188, 20]]) s += `<circle cx="${a}" cy="${b}" r="${r}" fill="#e9b06a"/><circle cx="${a - r * .3}" cy="${b - r * .3}" r="${f(r * .35)}" fill="#fff0cf"/>`;
    return s;
  },
  kitchen() {
    let s = shell({ floor: ['#a86d33', '#9d642d', '#b3773a'] });
    // opening to the black kitchen
    s += rect(560, 196, 300, 444, '#17181c') + rect(560, 196, 300, 120, '#22242a') + [1, 2, 3].map(i => rect(560 + i * 75, 196, 3, 118, '#0b0c0e')).join('') + rect(560, 316, 300, 94, '#cfd6da') + rect(560, 316, 300, 20, '#fff') + rect(560, 408, 300, 15, '#e3d3bb') + rect(560, 423, 300, 217, '#1d1f24') + [1, 2, 3].map(i => rect(560 + i * 75, 426, 3, 214, '#0b0c0e') ).join('') + [0, 1, 2, 3].map(i => rect(580 + i * 75, 446, 36, 5, '#9aa0a8')).join('');
    s += line('M760 408v-42q0-15 15-15t15 15v6', '#7f868e', 7) + rect(600, 366, 30, 42, '#8a5226') + line('M606 366l-8-24M615 366v-28M623 366l8-22', '#e9b06a', 5) + rect(650, 376, 22, 32, '#7ea5b8') + rect(684, 384, 34, 24, '#fff');
    s += ends(552, 196, 63.4, 7, 34) + ends(868, 196, 63.4, 7, 34);
    s += frame(985, 262, 128, 88, `<path d="M985 318q60-24 128-6v38h-128z" fill="#fff"/><path d="M1020 330q14-16 30-4l10-4-4 12h-34z" fill="#b9722f"/>${spruce(1092, 334, .8, '#33584f', '#fff')}`);
    s += rect(1200, 196, 152, 330, '#1d0d05', ' opacity=".35"') + rect(1190, 188, 152, 330, '#3a3436') + rect(1190, 262, 152, 172, RED) + rect(1190, 188, 152, 9, '#8a5226') + pane(250, 250, 210, 170, 2);
    // long table with benches, towards the viewer
    const bench = q => poly([[q(560), 690], [q(640), 690], [q(420), 960], [q(120), 960]], '#1d0d05', ' opacity=".35"') + poly([[q(566), 672], [q(600), 672], [q(330), 960], [q(190), 960]], '#e0a55b') + poly([[q(566), 672], [q(190), 960], [q(190), 996], [q(566), 688]], '#7d4a1c');
    s += bench(x => x) + bench(x => 1600 - x) + poly([[652, 628], [948, 628], [1168, 960], [432, 960]], '#f4c67c') + [1, 2, 3, 4].map(i => line(`M${652 + i * 59} 628L${432 + i * 147} 960`, '#b9722f', 3, ' opacity=".5"')).join('') + poly([[762, 640], [838, 640], [905, 960], [695, 960]], '#23222a', ' opacity=".9"') + poly([[652, 628], [432, 960], [398, 960], [652, 646]], '#8a5226') + poly([[948, 628], [1168, 960], [1202, 960], [948, 646]], '#8a5226');
    for (const [x, y, k] of [[690, 676, .62], [910, 676, .62], [642, 740, .85], [958, 740, .85], [588, 822, 1.1], [1012, 822, 1.1]]) s += `<ellipse cx="${x}" cy="${y}" rx="${64 * k}" ry="${20 * k}" fill="#1d1f24"/><ellipse cx="${x}" cy="${y - 3}" rx="${50 * k}" ry="${15 * k}" fill="#f1ede2"/><path d="M${x - 14 * k} ${y - 6 * k}l${14 * k} ${-36 * k}l${14 * k} ${36 * k}z" fill="${RED}"/>` + `<path d="M${x + (x < 800 ? 66 : -66) * k} ${y - 4 * k}v${-26 * k}m${-13 * k} ${-34 * k}h${26 * k}q0 ${34 * k} ${-13 * k} ${34 * k}t${-13 * k} ${-34 * k}z" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="2"/>`;
    s += candle(770, 700, 62, .9) + candle(830, 704, 50, .9) + candle(756, 800, 88, 1.25) + candle(846, 806, 70, 1.25) + `<path d="M786 762h34l-6-46h-22z" fill="#9fc0c9" opacity=".85"/><g fill="${RED}"><circle cx="790" cy="700" r="17"/><circle cx="818" cy="696" r="18"/><circle cx="803" cy="680" r="16"/></g><path d="M776 716q-16-14-24-4M830 712q16-18 28-6" stroke="#33584f" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    return s + drum(660, 90, 158, 82, -30) + drum(960, 90, 158, 82, -30);
  },
  sauna() {
    let s = shell({ wall: DARK, ceil: ['#5a3b2a', '#4f3223', '#64432f'], floor: ['#3b3431', '#332d2a', '#403835'], ceilShade: .35 });
    s += glow(560, 470, 420, .6);
    const slats = (a, b, c, d, n, x = '#f0cd96', y = '#e4bb7d') => { let o = ''; const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (let i = 0; i < n; i++) o += poly([m(a, d, i / n), m(b, c, i / n), m(b, c, (i + .9) / n), m(a, d, (i + .9) / n)], i % 2 ? x : y); return poly([a, b, c, d], '#7d4a1c') + o; };
    // backrest, upper bench along the back, lower bench
    s += rect(200, 356, 800, 20, '#e4bb7d') + rect(200, 390, 800, 20, '#d6a869') + slats([170, 500], [1010, 500], [1050, 572], [70, 572], 4) + rect(70, 572, 980, 30, '#c98d4c') + rect(70, 598, 980, 5, '#7d4a1c') + rect(100, 603, 930, 62, '#2b170d') + slats([60, 660], [1050, 660], [1110, 764], [-70, 764], 5) + rect(-70, 764, 1180, 38, '#c98d4c') + rect(-70, 796, 1180, 6, '#7d4a1c') + rect(-40, 802, 1120, 110, '#221510');
    for (const x of [260, 560, 860]) s += rect(x, 802, 22, 110, '#8a5226');
    // rail at the end of the bench
    s += rect(1034, 390, 20, 270, '#e4bb7d') + rect(890, 380, 172, 20, '#f0cd96');
    // bucket and ladle
    s += `<path d="M640 640h112l-14 96q-42 14-84 0z" fill="#aeb6bd"/><path d="M640 640h30l4 100q-14-2-20-4z" fill="#7f868e"/><ellipse cx="696" cy="640" rx="56" ry="14" fill="#e7ebee"/><ellipse cx="696" cy="641" rx="45" ry="9" fill="#4d6f8a"/>` + line('M640 640Q696 548 752 640', '#7f868e', 5) + line('M712 638L610 560', '#e9b06a', 11);
    // heater: caged stones
    const X = 1130, W = 190; s += glow(X + W / 2, 800, 260, .7) + rect(X, 400, W, 470, '#17120f'); for (let y = 420; y < 850; y += 34) for (let x = X + 8; x < X + W - 12; x += 36) s += `<ellipse cx="${f(x + 14 + rnd() * 8)}" cy="${f(y + rnd() * 9)}" rx="${f(17 + rnd() * 5)}" ry="${f(14 + rnd() * 5)}" fill="${y > 700 ? pick(['#8a4a35', '#a4512f', '#6e4438']) : pick(['#7f868e', '#676d75', '#949aa1', '#575c63'])}"/>`;
    for (let i = 0; i <= 6; i++) s += rect(X + i * W / 6 - 2, 400, 4, 470, '#0d0a08'); for (let y = 400; y < 880; y += 52) s += rect(X - 3, y, W + 6, 5, '#0d0a08');
    s += rect(X - 8, 392, W + 16, 14, '#3a3436') + [[-60, 384], [-20, 376], [24, 380], [62, 385]].map(p => `<ellipse cx="${X + W / 2 + p[0]}" cy="${p[1]}" rx="30" ry="21" fill="${pick(['#949aa1', '#7f868e', '#676d75'])}"/>`).join('') + rect(X - 14, 866, W + 28, 16, '#0d0a08');
    s += `<g class="steam" fill="#fff" opacity=".34"><circle cx="1210" cy="330" r="38"/><circle cx="1260" cy="270" r="52"/><circle cx="1170" cy="230" r="62"/><circle cx="1240" cy="160" r="74"/></g>`;
    return s + ends(1430, 150, 70, 7, 36, '#a4713e');
  },
  bedroom() {
    let s = shell({ floor: ['#e9d8bd', '#dfcbab', '#efe1c9'], T: 130 }) + pane(1110, 205, 210, 110, 2, { sky: 'dawn' });
    s += `<path d="M1086 176h262v16h-262z" fill="#8a5226"/><path d="M1092 190h62q4 70-10 142h-60q10-70 8-142zM1282 190h62q-2 70 8 142h-60q-14-70-10-142z" fill="#f6e4dc"/><path d="M1108 192q4 70-6 138M1130 192q4 70-8 138M1298 192q-2 70 8 138M1322 192q-2 70 8 138" stroke="#d9b7ab" stroke-width="4" fill="none"/>`;
    // woven hanging
    s += rect(712, 150, 184, 300, '#1d0d05', ' opacity=".35"') + ['#b3212d', '#e0672a', '#8c1622', '#f0a13a', '#c22d30', '#8c1622', '#e0672a', '#b3212d', '#f0a13a', '#8c1622', '#c22d30', '#e0672a', '#8c1622', '#b3212d'].map((c, i) => rect(708, 142 + i * 21, 184, 21.5, c)).join('') + rect(696, 134, 208, 10, '#8a5226') + Array.from({ length: 19 }, (_, i) => rect(710 + i * 10, 436, 4, 28, '#f3dcc0')).join('');
    for (const x of [560, 1040]) s += glow(x, 390, 250, .95) + `<path d="M${x - 34} 330h68l-14-62h-40z" fill="#1d1f24"/><ellipse cx="${x}" cy="330" rx="34" ry="8" fill="#ffe9b8"/>` + line(`M${x} 270v-20`, '#1d1f24', 9);
    // nightstand
    s += rect(700, 560, 200, 18, '#e9b06a') + rect(712, 578, 176, 150, '#c78038') + rect(728, 596, 144, 52, '#d9974c') + rect(728, 646, 144, 4, '#7d4a1c') + `<circle cx="800" cy="622" r="8" fill="#5b321a"/>` + rect(712, 726, 18, 40, '#a8682a') + rect(870, 726, 18, 40, '#a8682a') + rect(752, 538, 78, 12, RED2) + rect(746, 549, 90, 11, '#f1ede2') + candle(858, 560, 26, .8);
    // two beds
    const bed = q => { const P = (a, c, x = '') => poly(a.map(p => [q(p[0]), p[1]]), c, x); return P([[330, 440], [650, 440], [650, 640], [330, 640]], '#c78038') + P([[330, 440], [650, 440], [650, 456], [330, 456]], '#e9b06a') + P([[340, 520], [640, 520], [662, 582], [300, 582]], '#fbf3e6') + P([[340, 520], [640, 520], [648, 540], [330, 540]], '#fff') + P([[320, 566], [662, 566], [676, 960], [-160, 960], [-60, 800]], RED) + P([[320, 566], [662, 566], [664, 588], [306, 588]], RED3) + P([[662, 566], [690, 610], [724, 960], [676, 960]], RED2) + [640, 716, 800].map(y => line(`M${q(320 - (y - 566) * .9)} ${y}Q${q(500)} ${y + 12} ${q(664)} ${y - 6}`, RED2, 4, ' opacity=".55"')).join(''); };
    return s + bed(x => x) + bed(x => 1600 - x);
  }
};
export const sceneSvg = (id, label) => { seed = 7 + id.length * 31; let b = scenes[id](); if (id === 'living') b = `<g transform="translate(1600 0) scale(-1 1)">${b}</g>`; const ids = [...new Set([...b.matchAll(/clipPath id="(\w+)"/g)].map(m => m[1])), 'warm', 'nightsky', 'dawn', 'vig'], u = s => ids.reduce((a, i) => a.replaceAll(`id="${i}"`, `id="${id}-${i}"`).replaceAll(`url(#${i})`, `url(#${id}-${i})`), s); return `<svg class="scene s-${id}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${u(`<defs>${DEFS}</defs>` + b + (id === 'outside' ? '' : rect(-20, -20, 1640, 940, 'url(#vig)')))}</svg>`; };
