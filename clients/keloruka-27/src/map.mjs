// A plain distance map: the cabin in the middle, rings at 100 m and 200 m.
export const places = [['shop', 100, 150], ['food', 200, 196], ['rental', 200, 236], ['eturinne', 200, 274], ['kelorinne', 200, 314], ['bus', 200, 356]]
  .map(([id, m, deg], i) => { const a = deg * Math.PI / 180, r = m * 1.25; return { id, m, n: i + 1, x: Math.round(320 + r * Math.cos(a)), y: Math.round(330 + r * Math.sin(a)) }; });
export const mapSvg = label => `<svg class="map" viewBox="0 0 640 640" role="img" aria-label="${label}">
<circle cx="320" cy="330" r="250" class="ring"/><circle cx="320" cy="330" r="125" class="ring"/>
<text x="320" y="485" class="dist">100 m</text><text x="320" y="610" class="dist">200 m</text>
${places.map(p => `<path class="way" data-p="${p.id}" pathLength="1" d="M320 330L${p.x} ${p.y}"/>`).join('')}
<path class="cabin" d="M286 356V326L320 298L354 326V356Z"/>
${places.map(p => `<g class="dot" data-p="${p.id}"><circle cx="${p.x}" cy="${p.y}" r="23"/><text x="${p.x}" y="${p.y + 8}">${p.n}</text></g>`).join('')}</svg>`;
