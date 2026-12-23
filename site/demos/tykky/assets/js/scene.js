// Hotelli Tykky: the opening scene. One winter night, drawn live with three.js.
// start(canvas, {portrait}) returns {set(progress), size(), run(bool)}
import * as T from './vendor/three.min.js';
T.ColorManagement.enabled = false;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};

/* ---------- the place ---------- */
const HOTEL = { x: 0, z: -84 }, LAKE = { x: 44, z: -50, rx: 27, rz: 21 }, SAUNA = { x: 53, z: -73 }, AVANTO = { x: 45, z: -55 };
const FELLS = [[-150, -350, 78, 120, 70], [30, -430, 104, 150, 80], [215, -340, 66, 110, 75], [-330, -300, 60, 110, 90], [390, -300, 58, 120, 90]];
let backHill = 0;
function H(x, z) {
  let h = noise(x * .045 + 9, z * .045) * 5 + noise(x * .13, z * .13 + 4) * 1.3 - 2.4;
  const flat = (cx, cz, rx, rz, to, e = .55) => { const d = Math.hypot((x - cx) / rx, (z - cz) / rz); h = mix(to, h, smooth(1, 1 + e, d)); };
  flat(0, 8, 23, 17, 0, .7);
  flat(HOTEL.x, HOTEL.z + 5, 21, 15, 1.4, .8);
  flat(SAUNA.x, SAUNA.z, 6, 5, .5, .8);
  flat(LAKE.x, LAKE.z, LAKE.rx, LAKE.rz, -.9, .28);
  if (backHill) h += backHill * smooth(-1.5, -6, z) * smooth(-30, -14, z) * smooth(22, 10, Math.abs(x));
  for (const [a, b, c, sx, sz] of FELLS) h += c * Math.exp(-(((x - a) / sx) ** 2) - ((z - b) / sz) ** 2) * (.9 + .2 * noise(x * .03, z * .03));
  return h;
}

/* ---------- light through the night ---------- */
// t, zenith, middle, horizon, light on snow, shade on snow, fog
const DAY = [
  [0, '#5f83cf', '#c9b1e0', '#ffc3ac', '#fff1ea', '#8b9ade', '#f0bfc8'],
  [.16, '#4a6cc4', '#a99bd8', '#ffae9f', '#f6dfe8', '#7484d2', '#dba6c4'],
  [.32, '#1c3489', '#4860b8', '#c98fc4', '#aab4ee', '#3f52ac', '#7f7cc6'],
  [.5, '#0b1547', '#1c2d78', '#4c56ab', '#6f80d2', '#212f7a', '#38459a'],
  [.66, '#060b2b', '#0e1c52', '#23407d', '#5a76bd', '#16235f', '#1e3570'],
  [1, '#060b2b', '#0e1c52', '#23407d', '#5a76bd', '#16235f', '#1e3570'],
].map(r => [r[0], ...r.slice(1).map(c => new T.Color(c))]);

const U = {
  uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uHor: { value: new T.Color() },
  uLight: { value: new T.Color() }, uShade: { value: new T.Color() }, uFog: { value: new T.Color() },
  uSun: { value: new T.Vector3(-.62, .34, .55).normalize() }, uTime: { value: 20 }, uAur: { value: 0 }, uStars: { value: 0 },
  uLit: { value: 0 }, uLamp: { value: 0 }, uFire: { value: 0 }, uAO: { value: null }, uRes: { value: 1 },
  uL: { value: [new T.Vector3(-6, 4, HOTEL.z + 10), new T.Vector3(6, 4, HOTEL.z + 10), new T.Vector3(SAUNA.x - 2, 3, SAUNA.z + 5), new T.Vector3(AVANTO.x - 3, 1, AVANTO.z + 1), new T.Vector3(0, 11, HOTEL.z + 11)] },
  uLi: { value: [0, 0, 0, 0, 0] },
};

const COMMON = `
uniform vec3 uTop,uMid,uHor,uLight,uShade,uFog,uSun; uniform float uTime,uAur,uStars,uLit,uLamp,uFire;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 skyBase(vec3 d){float y=max(d.y,0.);
 float g=exp(-pow((d.x+.35)*1.1,2.))*.55+.45;
 vec3 c=mix(mix(uFog,uHor,g),uMid,smoothstep(0.,.24,y)); return mix(c,uTop,smoothstep(.16,.72,y));}
vec3 dither(vec3 c,vec2 p){return c+(h21(p+fract(uTime))-.5)*.022;}`;

const VERT = `
attribute vec3 color; attribute float aIdx; varying vec3 vC,vN,vW; varying vec2 vUv; varying float vI;
void main(){ mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.); vW=w.xyz; vN=mat3(m)*normal; vC=color; vUv=uv; vI=aIdx; gl_Position=projectionMatrix*viewMatrix*w; }`;

const FRAG = `
varying vec3 vC,vN,vW; varying vec2 vUv; varying float vI; uniform sampler2D uAO; uniform vec3 uL[5]; uniform float uLi[5];
void main(){ vec3 N=normalize(vN); vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; vec3 base=vC;
#ifdef GROUND
 vec2 q=(vW.xz-vec2(-100.,-130.))/vec2(200.,200.); vec3 ao=vec3(1.);
 if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) ao=texture2D(uAO,vec2(q.x,1.-q.y)).rgb;
 float n1=vn(vW.xz*1.7)+.5*vn(vW.xz*4.3); N=normalize(N+vec3(vn(vW.xz*1.3)-.5,0.,vn(vW.zx*1.3+7.)-.5)*.34*exp(-dist*.02));
#endif
#ifdef WOOD
 float pl=fract(vW.y/.42); base*=.74+.36*smoothstep(0.,.28,pl)*smoothstep(1.,.7,pl); base*=.9+.2*vn(vec2(vW.x*.6+vW.z,vW.y*9.));
#endif
#ifdef PLANK
 float pl=fract(vW.x/.5); base*=.86+.18*smoothstep(0.,.12,pl)*smoothstep(1.,.9,pl); base*=.92+.16*vn(vec2(vW.x*7.,vW.y*.7));
#endif
 float d=dot(N,uSun); vec3 li=mix(uShade,uLight,smoothstep(-.25,.85,d));
 li+=(uMid-uShade)*.35*max(N.y,0.);
#ifdef GROUND
 li=mix(uShade*.82,li,ao.r); base*=mix(.86,1.,ao.g);
#endif
 vec3 c=base*li;
 c+=base*uHor*.35*pow(1.-max(dot(N,V),0.),3.);
 for(int i=0;i<5;i++){ vec3 D=uL[i]-vW; float r=length(D); D/=r; float w=.3+.7*max(dot(N,D),0.); c+=base*vec3(1.,.62,.24)*uLi[i]*w/(1.+r*r*.035); }
 float aur=.6+.4*sin(vW.x*.05+uTime*.25); c+=base*vec3(.08,.62,.42)*uAur*aur*max(N.y,0.)*.42;
#ifdef GROUND
 vec2 g=floor(vW.xz*9.); float s=h21(g); c+=vec3(1.)*step(.9965,s)*exp(-dist*.05)*(.5+.5*sin(uTime*2.+s*900.+dist*3.))*.55*ao.r;
#endif
 float f=1.-exp(-pow(dist*.0036,1.3)); vec3 dir=-V; dir.y=max(dir.y,0.)*.6; c=mix(c,skyBase(dir),clamp(f,0.,.86));
 gl_FragColor=vec4(dither(c,gl_FragCoord.xy),1.); }`;

const mat = (defs = {}) => new T.ShaderMaterial({ uniforms: U, defines: defs, vertexShader: COMMON + VERT, fragmentShader: COMMON + FRAG });

/* ---------- geometry helpers ---------- */
function paint(g, fn) { // fn(pos, normal) -> Color; also adds aIdx + uv
  const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = fn(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('aIdx', new T.BufferAttribute(new Float32Array(p.count), 1));
  return g;
}
const flatCol = c => { const k = new T.Color(c); return () => k; };
const SNOW = '#f7f8ff', RED = '#c22e1d', DARK = '#5b1613';
const box = (w, h, d, x, y, z, c, r) => { const g = new T.BoxGeometry(w, h, d); if (r) g.rotateX(r); g.translate(x, y, z); return paint(g, flatCol(c)); };
function mound(w, h, d, x, y, z, seed = 1, ex = .55, ez = .6) { // a pillow of heavy snow
  const g = new T.SphereGeometry(1, 48, 26), p = g.attributes.position, sq = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = noise(a * 2.2 + seed * 7 + 20, c * 2.2 + 20) - .5;
    p.setXYZ(i, x + sq(a, ex) * w / 2 * (1 + n * .08), y + (b > 0 ? sq(b, .8) * h * (1 + n * .5) : sq(b, .9) * h * .32 * (1 + n * 1.6)), z + sq(c, ez) * d / 2 * (1 + n * .1));
  }
  g.computeVertexNormals(); return paint(g, flatCol(SNOW));
}
const merge = a => T.mergeGeometries(a.map(g => g.index ? g.toNonIndexed() : g));

/* ---------- tykky: a spruce buried in snow ---------- */
function tree(seed, seg, rows, bend) {
  const R = rng(seed), tiers = 4 + Math.floor(R() * 3), pts = [], o1 = R() * 50, fat = .9 + R() * .3;
  for (let i = 0; i <= rows; i++) {
    const y = i / rows, k = y ** .92 * tiers + .15, f = k - Math.floor(k);
    let r = (.225 * (1 - y) ** .85 + .036) * (.62 + .46 * Math.sin(Math.PI * (.12 + .88 * (1 - f)) ** .62) + .1 * (1 - f)) * fat; // each tier is a drooping pillow
    if (y > .9) r *= Math.sqrt(Math.max(0, 1 - ((y - .9) / .1) ** 2));
    pts.push(new T.Vector2(Math.max(r, .0004), y));
  }
  const g = new T.LatheGeometry(pts, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), r = Math.hypot(x, z);
    const ca = Math.cos(a), sa = Math.sin(a), n = noise(ca * 1.5 + o1 + y * 2, sa * 1.5 + y * 8 + 30) - .5, m = noise(ca * 2.8 + o1, sa * 2.8 + y * 15 + 60) - .5;
    const q = r * (1 + n * .5 + m * .42), dy = (n * .035 + m * .02) * (r > .02 ? 1 : 0), b = bend * Math.max(0, y - .45) ** 2;
    p.setXYZ(i, ca * q + b, y + dy - b * .4, sa * q);
  }
  g.computeVertexNormals();
  const N = g.attributes.normal, row = rows + 1; // hide the seam of the lathe
  for (let i = 0; i < row; i++) { const j = seg * row + i, v = [0, 1, 2].map(k => N.array[i * 3 + k] + N.array[j * 3 + k]), l = Math.hypot(...v) || 1; v.forEach((c, k) => { N.array[i * 3 + k] = N.array[j * 3 + k] = c / l; }); }
  const s = new T.Color(SNOW), d = new T.Color('#33507c'), k = new T.Color();
  return paint(g, (x, y, z, nx, ny) => k.copy(s).lerp(d, smooth(-.02, -.6, ny) * .92));
}

/* ---------- letters ---------- */
export const GLYPH = {
  T: { p: [[0, 7], [5, 7], [5, 5.25], [3.4, 5.25], [3.4, 0], [1.6, 0], [1.6, 5.25], [0, 5.25]], s: [[0, 5, 7]] },
  Y: { p: [[0, 7], [1.95, 7], [2.65, 4.75], [3.35, 7], [5.3, 7], [3.55, 2.9], [3.55, 0], [1.75, 0], [1.75, 2.9]], s: [[0, 1.95, 7], [3.35, 5.3, 7]] },
  K: { p: [[0, 7], [1.8, 7], [1.8, 4.45], [3.15, 7], [5.2, 7], [3.3, 3.65], [5.35, 0], [3.25, 0], [1.8, 2.7], [1.8, 0], [0, 0]], s: [[0, 1.8, 7], [3.15, 5.2, 7]] },
};
function letter(ch, x, y, z, s, seed) {
  const G = GLYPH[ch], sh = new T.Shape(G.p.map(([a, b]) => new T.Vector2(a * s, b * s))), depth = 1.9 * s;
  const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 });
  g.translate(x, y, z - depth / 2); const a = paint(g, flatCol(RED));
  const caps = G.s.map(([u, v, h], i) => mound((v - u) * s + .5, 1.05 * s * (v - u > 3 ? 1.15 : .95), depth + .6, x + (u + v) / 2 * s, y + h * s, z, seed + i));
  if (ch === 'K') caps.push(mound(1.1 * s, .5 * s, depth + .1, x + 2.15 * s, y + 4.35 * s, z, seed + 5));
  if (ch === 'Y') caps.push(mound(1 * s, .5 * s, depth + .1, x + 2.65 * s, y + 4.75 * s, z, seed + 5));
  caps.push(mound(6 * s, .9 * s, depth + 3, x + 2.6 * s, y - .25, z + .5, seed + 9));
  return { wood: a, caps };
}

/* ---------- glow sprites, smoke, snowfall ---------- */
const POINT_V = `attribute float aS; attribute float aK; uniform float uRes; varying float vK,vA; `;
function glows(list) { // [x,y,z,size,kind] kind 0..12 window, 20 lamp, 21 fire
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(list.flatMap(l => l.slice(0, 3))), 3));
  g.setAttribute('aS', new T.BufferAttribute(new Float32Array(list.map(l => l[3])), 1));
  g.setAttribute('aK', new T.BufferAttribute(new Float32Array(list.map(l => l[4])), 1));
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: COMMON + POINT_V + `void main(){vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float d=-v.z; gl_PointSize=min(aS*uRes*projectionMatrix[1][1]/d,900.);
      float on=aK<19.?smoothstep(aK,aK+1.,uLit):(aK<20.5?uLamp:uFire); vA=on*smoothstep(3.,16.,d)*exp(-d*.004); vK=aK;}`,
    fragmentShader: COMMON + `varying float vK,vA; void main(){float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.6); gl_FragColor=vec4(vec3(1.,.63,.26)*a*vA*.55,1.);}` });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; return p;
}
function smoke(src, n = 34) {
  const pos = [], s = [], k = []; src.forEach(([x, y, z, size], j) => { for (let i = 0; i < n; i++) { pos.push(x, y, z); s.push(size); k.push(i / n + j * 10); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aS', new T.BufferAttribute(new Float32Array(s), 1)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(k), 1));
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: COMMON + POINT_V + `void main(){float ph=fract(aK),j=floor(aK/10.+.001); float l=fract(ph*1.+uTime*.045+j*.13); vec3 p=position;
      p.y+=l*aS*7.; p.x+=l*l*aS*2.6+sin(l*7.+ph*30.+uTime*.3)*aS*.22*l; p.z+=cos(l*6.+ph*50.)*aS*.2*l; vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v;
      gl_PointSize=min((.35+l*1.9)*aS*uRes*projectionMatrix[1][1]/-v.z,700.); vA=smoothstep(0.,.08,l)*pow(1.-l,1.4)*uFire; vK=0.;}`,
    fragmentShader: COMMON + `varying float vK,vA; void main(){float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,r); vec3 c=mix(uLight,uFog,.35)*1.05; gl_FragColor=vec4(c,a*a*vA*.2);}` });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 3; return p;
}
function snowfall(n) {
  const R = rng(5), pos = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { pos.set([R() * 60, R() * 40, R() * 60], i * 3); s[i] = .05 + R() * .09; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aS', new T.BufferAttribute(s, 1)); g.setAttribute('aK', new T.BufferAttribute(s, 1));
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: COMMON + POINT_V + `void main(){vec3 b=vec3(60.,40.,60.); vec3 p=position; p.y-=uTime*(1.1+aS*9.); p.x+=uTime*.6+sin(uTime*.7+position.z)*.6; p.z+=cos(uTime*.5+position.x)*.5;
      p=mod(p-cameraPosition+b*.5,b)-b*.5+cameraPosition; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float d=-v.z; gl_PointSize=max(aS*uRes*projectionMatrix[1][1]/d,1.2); vA=smoothstep(1.,4.,d)*smoothstep(30.,16.,d); vK=0.;}`,
    fragmentShader: COMMON + `varying float vK,vA; void main(){float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(mix(uLight,vec3(1.),.45),smoothstep(1.,.3,r)*vA*.8);}` });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; return p;
}

/* ---------- hotel ---------- */
const WX = [-9, -4.2, 4.2, 9], ROWS = [2.9, 6.5, 10.7]; // window columns and floors
function windowQuad(w, h, x, y, z, idx) {
  const g = new T.PlaneGeometry(w, h); g.translate(x, y, z); paint(g, flatCol('#ffffff')); g.attributes.aIdx.array.fill(idx); return g;
}
function hotel(scene, glow) {
  const { x: X, z: Z } = HOTEL, y0 = 1.3, wood = [], trim = [], snow = [], glass = [], W = 25, D = 11, F = Z + D / 2;
  wood.push(box(W, 7.8, D, X, y0 + 3.6, Z, RED));
  // gable prism
  const s = new T.Shape([[-D / 2 - .2, 0], [D / 2 + .2, 0], [0, 7.6]].map(a => new T.Vector2(...a))); const pr = new T.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
  pr.rotateY(Math.PI / 2); pr.translate(X - W / 2, y0 + 7.5, Z); wood.push(paint(pr, flatCol(RED)));
  // roof snow slabs
  const slope = Math.atan2(7.6, D / 2), len = Math.hypot(7.6, D / 2) + 1.5;
  for (const sg of [1, -1]) {
    const g = mound(W + 2.6, .8, len + 1, 0, 0, 0, 3 + sg, .16, .3), p = g; p.rotateX(sg * slope); p.translate(X, y0 + 7.5 + 3.55, Z + sg * (D / 4 + .2)); p.computeVertexNormals(); snow.push(p);
  }
  snow.push(mound(W + 2.8, 1, 3.4, X, y0 + 15.05, Z, 8, .16, .7));
  let i = 0;
  const frame = (w, h, x, y, z) => { for (const [a, b, c, d] of [[w + .5, .22, 0, h / 2 + .1], [w + .5, .22, 0, -h / 2 - .1], [.22, h + .4, -w / 2 - .1, 0], [.22, h + .4, w / 2 + .1, 0], [.1, h, 0, 0], [w, .1, 0, h * .12]]) trim.push(box(a, b, .22, x + c, y + d, z + .06, '#f4ecec')); };
  ROWS.forEach((y, r) => WX.forEach(x => {
    if (r < 2) { glass.push(windowQuad(2, 2.1, X + x, y0 + y - 1, F + .06, i)); frame(2, 2.1, X + x, y0 + y - 1, F + .06); snow.push(mound(2.7, .3, .8, X + x, y0 + y - 2.12, F + .25, x)); glow.push([X + x, y0 + y - 1, F + .6, 7, i]); }
    else { // glass gable dormers: the Latva rooms
      const zf = F + .5, yb = y0 + 8.1, w = 3.3, h = 2.5, pk = 2.3;
      const sh = new T.Shape([[-w / 2 - .25, 0], [w / 2 + .25, 0], [w / 2 + .25, h], [0, h + pk], [-w / 2 - .25, h]].map(a => new T.Vector2(...a)));
      const b = new T.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: false }); b.translate(X + x, yb, zf - 5); wood.push(paint(b, flatCol(DARK)));
      const gs = new T.Shape([[-w / 2, .2], [w / 2, .2], [w / 2, h], [0, h + pk - .35], [-w / 2, h]].map(a => new T.Vector2(...a))), gg = new T.ExtrudeGeometry(gs, { depth: .02, bevelEnabled: false });
      const q = gg.attributes.position, uv = new Float32Array(q.count * 2); for (let k = 0; k < q.count; k++) uv.set([(q.getX(k) + w / 2) / w, q.getY(k) / (h + pk)], k * 2);
      gg.setAttribute('uv', new T.BufferAttribute(uv, 2)); gg.translate(X + x, yb, zf + .03); paint(gg, flatCol('#fff')); gg.attributes.aIdx.array.fill(i); glass.push(gg);
      trim.push(box(.12, h + pk - .4, .16, X + x, yb + (h + pk) / 2 - .1, zf + .08, '#f4ecec'), box(w, .12, .16, X + x, yb + h - .1, zf + .08, '#f4ecec'), box(w + .5, .2, .3, X + x, yb + .1, zf + .1, '#f4ecec'));
      for (const sg of [1, -1]) { const a = Math.atan2(pk, w / 2 + .25), g = mound(Math.hypot(pk, w / 2) + 1, .55, 5.6, 0, 0, 0, x + sg); g.rotateZ(-sg * a); g.translate(X + x + sg * (w / 4 + .15), yb + h + pk / 2 + .12, zf - 2.3); g.computeVertexNormals(); snow.push(g); }
      glow.push([X + x, yb + 2, zf + .7, 10, i]);
    }
    i++;
  }));
  // door and porch
  glass.push(windowQuad(1.5, 2.7, X, y0 + 1.45, F + .06, 1.5)); frame(1.5, 2.7, X, y0 + 1.45, F + .06);
  wood.push(box(4.4, .3, 3, X, y0 + 3.7, F + 1.5, DARK), box(.26, 3.6, .26, X - 1.9, y0 + 1.8, F + 2.7, DARK), box(.26, 3.6, .26, X + 1.9, y0 + 1.8, F + 2.7, DARK));
  snow.push(mound(5.2, 1, 3.8, X, y0 + 3.95, F + 1.5, 4)); glow.push([X, y0 + 3, F + 2.8, 6, 20]);
  wood.push(box(1.7, 4.4, 1.7, X + 6.6, y0 + 15, Z - 1, '#6b2a22')); snow.push(mound(2.3, .7, 2.3, X + 6.6, y0 + 17.2, Z - 1, 6));
  snow.push(mound(W + 4, 1.1, 3, X - 1, y0 - .35, F + .2, 11));
  add(scene, wood, { WOOD: 1 }); add(scene, trim); add(scene, snow); addGlass(scene, glass);
}
const add = (scene, arr, d) => { const m = new T.Mesh(merge(arr), mat(d)); scene.add(m); return m; };
function addGlass(scene, arr) {
  const m = new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: COMMON + VERT, fragmentShader: COMMON + `varying vec3 vC,vN,vW; varying vec2 vUv; varying float vI;
   void main(){ vec3 R=reflect(normalize(vW-cameraPosition),vec3(0.,0.,1.)); R.y=abs(R.y)+.12; vec3 dark=skyBase(normalize(R))*.55; if(vI>50.){ vec3 e=normalize(vW-cameraPosition); e.y=abs(e.y)+.05*vn(vW.xz*3.+uTime*.6); dark=skyBase(e)*.42+vec3(.05,.4,.28)*uAur*.4; dark+=vec3(1.,.6,.25)*uFire*.35*smoothstep(1.8,0.,abs(vW.x-43.4+.5*vn(vW.xz*4.+uTime)))*smoothstep(0.,1.,vn(vec2(vW.x*2.,vW.z*9.-uTime*.8))); }
    float on=vI>50.?0.:vI>19.?uFire:smoothstep(vI,vI+1.,uLit); float cur=smoothstep(.26,.16,abs(vUv.x-.5)*-1.+.5)*.42; float fold=.9+.1*sin(vUv.x*70.);
    vec3 w=mix(vec3(1.,.52,.16),vec3(1.,.86,.5),smoothstep(1.1,.1,length((vUv-vec2(.5,.35))*vec2(1.,.9)))); w*=(1.-cur*.6*fold); w*=.93+.07*sin(uTime*1.7+vI*9.);
    gl_FragColor=vec4(dither(mix(dark,w,on),gl_FragCoord.xy),1.);}` });
  scene.add(new T.Mesh(merge(arr), m));
}

function sauna(scene, glow) {
  const { x: X, z: Z } = SAUNA, wood = [], snow = [], glass = [], y0 = .4, F = Z + 2.6;
  wood.push(box(7, 3, 5.2, X, y0 + 1.5, Z, '#6d2a1e'));
  const s = new T.Shape([[-3.5, 0], [3.5, 0], [0, 2.3]].map(a => new T.Vector2(...a))), g = new T.ExtrudeGeometry(s, { depth: 5.2, bevelEnabled: false }); g.translate(X, y0 + 3, Z - 2.6); wood.push(paint(g, flatCol('#6d2a1e')));
  for (const sg of [1, -1]) { const a = Math.atan2(2.3, 3.5), m = mound(5, .95, 7, 0, 0, 0, sg + 2); m.rotateZ(-sg * a); m.translate(X + sg * 1.85, y0 + 4.35, Z + .2); m.computeVertexNormals(); snow.push(m); }
  wood.push(box(.9, 2.6, .9, X + 1.6, y0 + 5.6, Z - 1, '#4a2620')); snow.push(mound(1.3, .4, 1.3, X + 1.6, y0 + 6.9, Z - 1, 3));
  glass.push(windowQuad(1.5, 1.3, X - 1.8, y0 + 1.7, F + .05, 20), windowQuad(1.1, 2.1, X + 1.2, y0 + 1.1, F + .05, 20)); glow.push([X - 1.8, y0 + 1.7, F + .5, 6, 21], [X + 1.2, y0 + 1.2, F + .5, 6, 21]);
  snow.push(mound(8.6, .5, 6.6, X, y0 - .35, Z, 7, .3, .3));
  // the hole in the ice, with a jetty and ladder
  const { x: a, z: b } = AVANTO; wood.push(box(1.7, .22, 9, a, -.45, b - 6.5, '#7a5a4c'));
  for (const q of [-.45, .45]) wood.push(box(.1, 1.5, .1, a + q, .1, b - 2.2, '#d9d5dc')); wood.push(box(.95, .1, .1, a, .8, b - 2.2, '#d9d5dc'));
  const w = new T.PlaneGeometry(5, 4.2); w.rotateX(-Math.PI / 2); w.translate(a, -.9, b); paint(w, flatCol('#fff')); w.attributes.aIdx.array.fill(99); glass.push(w);
  for (const [dx, dz, ww, dd] of [[0, -2.3, 6, 1], [0, 2.3, 6, 1], [-2.7, 0, 1, 5], [2.7, 0, 1, 5]]) snow.push(mound(ww, .42, dd, a + dx, -.86, b + dz, dx + dz));
  add(scene, wood, { WOOD: 1 }); add(scene, snow); addGlass(scene, glass);
}
// lanterns from the front door to the sauna
const PATH = new T.CatmullRomCurve3([[0, 0, -74], [6, 0, -67], [16, 0, -66], [28, 0, -72], [40, 0, -74], [47, 0, -69]].map(a => new T.Vector3(...a)));
function lanterns(scene, glow) {
  const arr = [], hot = [];
  for (let i = 1; i < 9; i++) { const p = PATH.getPoint(i / 9), q = PATH.getTangent(i / 9), x = p.x - q.z * 1.5, z = p.z + q.x * 1.5, y = H(x, z); arr.push(box(.14, 1.3, .14, x, y + .6, z, '#3a2024')); hot.push(windowQuad(.34, .44, x, y + 1.42, z + .02, 20)); arr.push(box(.5, .12, .5, x, y + 1.72, z, SNOW)); glow.push([x, y + 1.42, z + .2, 4.6, 20]); }
  add(scene, arr); addGlass(scene, hot);
}

/* ---------- ground shading: tree shade, ski tracks, footpaths ---------- */
function groundMap(trees) {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / 200, X = x => (x + 100) * k, Y = z => (z + 130) * k;
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  const shade = (x, z, rx, rz, a) => { g.save(); g.translate(X(x), Y(z)); g.rotate(-.72); g.scale(rx * k, rz * k); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(0,0,0,${a})`); r.addColorStop(.45, `rgba(0,0,0,${a * .55})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const t of trees) { shade(t.x + t.s * .28, t.z - t.s * .25, t.s * .62, t.s * .26, .75); shade(t.x, t.z, t.s * .3, t.s * .3, .55); }
  shade(HOTEL.x, HOTEL.z - 2, 26, 18, .6); shade(SAUNA.x, SAUNA.z, 8, 7, .7);
  const line = (pts, off, w, col) => { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], 0, p[1]))); for (let i = 0; i <= 160; i++) { const p = cv.getPoint(i / 160), q = cv.getTangent(i / 160); g[i ? 'lineTo' : 'moveTo'](X(p.x - q.z * off), Y(p.z + q.x * off)); } g.stroke(); };
  const ski = [[17, 40], [18.5, 20], [16, 4], [10, -14], [-7, -34], [-9, -52], [-3, -68]]; line(ski, 0, 1.6, 'rgba(60,60,60,.12)'); line(ski, -.28, .16, 'rgba(0,0,0,.55)'); line(ski, .28, .16, 'rgba(0,0,0,.55)');
  const foot = []; for (let i = 0; i <= 12; i++) { const p = PATH.getPoint(i / 12); foot.push([p.x, p.z]); } line(foot, 0, 1.7, 'rgba(40,40,40,.28)'); line(foot, .1, .7, 'rgba(0,0,0,.25)');
  const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t;
}

const SKY_F = COMMON + `varying vec3 vD;
vec3 aurora(vec3 d){ if(d.y<.02) return vec3(0.); vec3 acc=vec3(0.); float t=1.28+.36*sin(uTime*.045);
 for(int i=0;i<30;i++){ float fi=float(i)/30.; vec2 p=d.xz/(d.y+.12)*(.62+fi*.62); p.x+=.55; p=mat2(.97,.24,-.24,.97)*p;
  // two long curtains that fold as they cross the sky
  float fold=vn(vec2(p.x*.7+t,1.))*1.9+vn(vec2(p.x*1.9-t*1.6,5.))*.65+vn(vec2(p.x*4.6+t*2.,9.))*.2;
  float a=abs(p.y+1.05+fold*.95+p.x*.12), b=abs(p.y+3.1+fold*1.25-p.x*.3);
  float r=exp(-a*a*42.)+.75*exp(-b*b*16.);
  float ray=.35+.9*vn(vec2(p.x*8.+fold*5.,t*7.))*vn(vec2(p.x*21.+fold*9.,t*3.+4.))*1.9;
  r*=ray*(.45+.85*vn(vec2(p.x*.8-t*2.,12.)));
  vec3 col=mix(vec3(.16,1.,.5),mix(vec3(.1,.72,.85),vec3(.86,.25,.72),smoothstep(.4,.95,fi)),smoothstep(.12,.62,fi));
  acc+=col*r*exp(-fi*2.1)*smoothstep(0.,.06,fi+.015); }
 return (1.-exp(-acc*.3))*smoothstep(.02,.16,d.y); }
void main(){ vec3 d=normalize(vD); vec3 c=skyBase(d);
 if(uStars>.01&&d.y>0.){ vec2 p=d.xz/(d.y+.35)*42.; vec2 i=floor(p),f=fract(p)-.5; float s=h21(i); vec2 o=(vec2(h21(i+7.),h21(i+13.))-.5)*.7; float b=step(.86,s)*smoothstep(.09*(.4+s*s*.8),0.,length(f-o)); c+=vec3(.85,.9,1.)*b*uStars*(.55+.45*sin(uTime*(1.+s*3.)+s*90.))*smoothstep(0.,.25,d.y); }
 if(uAur>.01) { vec3 a=aurora(d)*uAur; c+=a; }
 gl_FragColor=vec4(dither(c,gl_FragCoord.xy),1.); }`;

/* ---------- the film ---------- */
export function start(canvas, { portrait = false, lite = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .3, 900);
  let dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75);
  backHill = portrait ? 7.6 : 0;

  // letters
  const wood = [], caps = [];
  const put = (str, x, y, z, s, gap, seed) => { const wid = str.length * 5.25 * s + (str.length - 1) * gap; let cx = x - wid / 2; [...str].forEach((ch, i) => { const l = letter(ch, cx, y, z + (i % 2 ? .5 : -.4), s, seed + i * 3); wood.push(l.wood); caps.push(...l.caps); cx += 5.25 * s + gap; }); };
  if (portrait) { put('TY', -1.2, 7.7, -9, 1.12, 1.0, 1); put('KKY', 0, 0, 5, .98, .75, 20); } else put('TYKKY', 0, 0, 6, 1, 1.05, 1);
  add(scene, wood, { PLANK: 1 }); add(scene, caps);

  // the trees
  const R = rng(77), near = [], far = [], keep = [];
  const shots = portrait
    ? { pos: [[0, 6.5, 50], [0, 9, 30], [2, 19, 6], [-6, 13, -28], [-3, 8.5, -46], [15, 6, -44], [31, 4.6, -45], [26, 3.2, -34], [16, 4.4, -32], [9, 9, -62], [4.2, 11.6, -72.6]], look: [[0, 7.6, 0], [0, 8, -6], [0, 6, -60], [0, 8, -84], [0, 8, -84], [30, 3, -72], [50, 2.5, -68], [8, 18, -84], [1, 21, -84], [4, 12, -84], [4.2, 11.6, -84]] }
    : { pos: [[0, 4.6, 43], [-3, 6, 30], [-4, 13.5, 7], [-9, 10, -28], [-5, 7, -48], [14, 5.5, -46], [30, 3.6, -48], [27, 2.6, -31], [21, 3.2, -30], [9, 9, -62], [4.2, 11.6, -72.6]], look: [[0, 5.6, 0], [0, 5, -6], [0, 5, -60], [2, 7.5, -84], [2, 7.5, -84], [34, 3, -74], [52, 2.6, -70], [4, 14, -84], [0, 16.5, -84], [4, 12, -84], [4.2, 11.6, -84]] };
  const T_ = [0, .07, .17, .28, .38, .47, .57, .68, .8, .92, 1];
  const pc = new T.CatmullRomCurve3(shots.pos.map(a => new T.Vector3(...a)), false, 'centripetal'), lc = new T.CatmullRomCurve3(shots.look.map(a => new T.Vector3(...a)), false, 'centripetal');
  for (let i = 0; i <= 90; i++) { const p = pc.getPoint(i / 90); keep.push([p.x, p.z, p.y < 7 ? 6 : 4.2]); }
  const free = (x, z, s) => {
    if (Math.hypot(x / 25, (z - 10) / 15) < 1 && z > -7) return false;
    if (z > 12 && Math.abs(x) < 17 + (z - 12) * .1) return false;
    if (Math.abs(x) < 19 - Math.max(0, z - HOTEL.z - 14) * .12 && z < HOTEL.z + 46 && z > HOTEL.z - 9) return false;
    if (Math.hypot((x - LAKE.x) / (LAKE.rx + 3), (z - LAKE.z) / (LAKE.rz + 3)) < 1) return false;
    if (Math.hypot(x - SAUNA.x, z - SAUNA.z) < 9) return false;
    if (portrait && Math.abs(x) < 9 && z > -16 && z < 0) return false;
    for (let i = 0; i <= 12; i++) { const p = PATH.getPoint(i / 12); if (Math.hypot(x - p.x, z - p.z) < 3.2) return false; }
    for (const [a, b, r] of keep) if (Math.hypot(x - a, z - b) < r) return false;
    if (x > 6 && x < 30 && z > -70 && z < -34) return false; // the view from the lake to the hotel
    return true;
  };
  const NN = lite ? 230 : 460, NF = lite ? 1300 : 2900;
  for (let i = 0, n = 0; n < NN && i < 9000; i++) {
    const x = (R() - .5) * 150 + 10, z = 34 - R() * 140, s = 4.5 + R() ** 1.6 * 7.5; if (!free(x, z, s) || noise(x * .07 + 3, z * .07) < .33) continue;
    if (near.some(t => Math.hypot(t.x - x, t.z - z) < (t.s + s) * .13)) continue; near.push({ x, z, s }); n++;
  }
  // two frames of trees at the sides of the opening shot
  if (!portrait) for (const [x, z, s] of [[-21, 11, 11.5], [-25.5, 5, 9], [22.5, 5, 12.5], [27, 13, 10], [-18.6, 24, 7.5], [20, 25, 6], [-30, 18, 12]]) near.push({ x, z, s });
  else for (const [x, z, s] of [[-11.5, 3, 9], [11.8, 0, 11], [-10, 22, 6], [10, 20, 4.6], [-13, -7, 14], [12.5, -9, 15]]) near.push({ x, z, s });
  for (let i = 0, n = 0; n < NF && i < 60000; i++) {
    const a = (R() - .5) * 2.3, r = 60 + R() ** .8 * 330, x = Math.sin(a) * r, z = 20 - Math.cos(a) * r, s = 5 + R() * 6; if (z > -100 && Math.abs(x - 10) < 78) continue; const h = H(x, z); if (h > 16 + noise(x * .04, z * .04) * 26 || noise(x * .035, z * .035) < .3) continue; far.push({ x, z, s: s * (1 - h / 130) }); n++;
  }
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Sc = new T.Vector3(), tm = mat();
  const plant = (list, geos) => geos.forEach((g, gi) => { const l = list.filter((_, i) => i % geos.length === gi), m = new T.InstancedMesh(g, tm, l.length); l.forEach((t, i) => { E.set((R() - .5) * .08, R() * 6.3, (R() - .5) * .08); const w = t.s * (.85 + R() * .4); m.setMatrixAt(i, M.compose(P.set(t.x, H(t.x, t.z) - .25, t.z), Q.setFromEuler(E), Sc.set(w, t.s, w))); }); m.frustumCulled = false; scene.add(m); });
  // full detail only for trees the camera passes close to
  const set = (sg, rw) => [tree(3, sg, rw, 0), tree(8, sg, rw, .15), tree(15, sg, rw, .4), tree(21, sg, rw, 0), tree(34, sg, rw, .25)];
  const close = t => keep.some(([a, b]) => Math.hypot(t.x - a, t.z - b) < 17);
  plant(near.filter(close), lite ? set(16, 40) : set(24, 54)); plant(near.filter(t => !close(t)), lite ? set(11, 24) : set(14, 32));
  plant(far, [tree(5, 9, 18, 0), tree(9, 9, 18, .2), tree(12, 9, 18, 0)]);

  // ground
  U.uAO.value = groundMap(near);
  const gnd = (w, d, sx, sz, cx, cz, dy, hole) => {
    const g = new T.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = H(x, z) + dy; if (hole && x > -84 && x < 84 && z < 54 && z > -114) y -= 9; if (Math.abs(x - AVANTO.x) < 2.3 && Math.abs(z - AVANTO.z) < 2) y -= 1.2; p.setY(i, y); }
    g.computeVertexNormals(); scene.add(new T.Mesh(paint(g, flatCol(SNOW)), mat({ GROUND: 1 })));
  };
  gnd(190, 190, lite ? 170 : 260, lite ? 170 : 260, 0, -30, 0, false); gnd(1300, 760, 200, 120, 0, -330, -.25, true);

  const glow = []; hotel(scene, glow); sauna(scene, glow); lanterns(scene, glow); scene.add(glows(glow));
  scene.add(smoke([[HOTEL.x + 6.6, 18.6, HOTEL.z - 1, 1.7], [SAUNA.x + 1.6, 7.5, SAUNA.z - 1, 1.25], [AVANTO.x, -.7, AVANTO.z, .6]], lite ? 22 : 34)); scene.add(snowfall(lite ? 700 : 1500));
  const sky = new T.Mesh(new T.SphereGeometry(800, 32, 20), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, vertexShader: `varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww;}`, fragmentShader: SKY_F })); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);

  let goal = 0, cur = 0, on = false, raf = 0, last = 0, slow = 0, mx = 0, my = 0, tx = 0, ty = 0, first = true, wide = 1, ready = null;
  const at = new T.Vector3(), to = new T.Vector3();
  const warp = t => { let i = 0; while (i < T_.length - 2 && t > T_[i + 1]) i++; const f = (t - T_[i]) / (T_[i + 1] - T_[i]); return (i + f) / (T_.length - 1); };
  function frame(t) { // t 0..1: where we are in the night
    let i = 0; while (i < DAY.length - 2 && t > DAY[i + 1][0]) i++; const a = DAY[i], b = DAY[i + 1], f = smooth(a[0], b[0], t);
    ['uTop', 'uMid', 'uHor', 'uLight', 'uShade', 'uFog'].forEach((n, k) => U[n].value.copy(a[k + 1]).lerp(b[k + 1], f));
    U.uLit.value = smooth(.22, .42, t) * 13; U.uLamp.value = smooth(.3, .44, t); U.uFire.value = mix(.35, 1, smooth(.2, .45, t)); U.uAur.value = smooth(.6, .72, t) * (1 - smooth(.88, .97, t) * .5); U.uStars.value = smooth(.4, .62, t);
    const L = U.uLi.value, w = smooth(.24, .42, t), fl = 1 + Math.sin(U.uTime.value * 7) * .04 + Math.sin(U.uTime.value * 11.3) * .03; L[0] = .95 * w; L[1] = .95 * w; L[2] = 1.5 * smooth(.3, .45, t) * fl; L[3] = .3 * smooth(.35, .5, t); L[4] = .45 * w;
    const u = warp(clamp(t)); pc.getPoint(u, at); lc.getPoint(u, to); const damp = 1 - smooth(.86, 1, t);
    cam.position.set(at.x + mx * 1.1 * damp, Math.max(at.y - my * .5 * damp, H(at.x, at.z) + 1.4), at.z); cam.lookAt(to); renderer.render(scene, cam);
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h;
    // keep the letters inside the frame on any screen
    const need = portrait ? 20 : 36, d = portrait ? 45 : 37, v = 2 * Math.atan(need / 2 / d / cam.aspect) * 180 / Math.PI; cam.fov = clamp(v, portrait ? 40 : 33, portrait ? 58 : 52); cam.updateProjectionMatrix(); U.uRes.value = h * dpr / 2; if (!on) frame(cur);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; U.uTime.value += dt;
    cur += (goal - cur) * (1 - Math.exp(-dt * 6.5)); mx += (tx - mx) * dt * 2.5; my += (ty - my) * dt * 2.5; frame(cur); api.cur = cur; api.on && api.on(cur);
    if (dt > .036) slow++; else slow = Math.max(0, slow - .5); if (slow > 24 && dpr > .8) { dpr = Math.max(.8, dpr * .8); slow = 0; size(); }
    if (first) { first = false; ready && ready(); }
  }
  const api = { cur: 0, info: renderer.info, on: null, size, set(p, jump) { goal = clamp(p); if (jump) { cur = goal; if (!on) frame(cur); } }, tick(s) { U.uTime.value = s; frame(cur); }, look(x, y) { tx = x; ty = y; }, ready(fn) { ready = fn; }, run(v) { if (v === on) return; on = v; if (v) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); } };
  size(); return api;
}
