import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
const col = (c) => new THREE.Color(c);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// deterministic random
function mkRand(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/* ------------------------------------------------------------------ */
/* textures                                                            */
/* ------------------------------------------------------------------ */
function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// a tileable-ish noise normal map for fabrics / felt / grips
function noiseNormal(size = 512, strength = 1, freq = 1, seed = 3, mode = 'fuzz') {
  const rnd = mkRand(seed);
  const hgt = new Float32Array(size * size);
  if (mode === 'fuzz') {
    for (let i = 0; i < hgt.length; i++) hgt[i] = rnd();
    // blur a bit
    for (let pass = 0; pass < freq; pass++) {
      const cp = hgt.slice();
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += cp[((y + dy + size) % size) * size + ((x + dx + size) % size)];
        hgt[y * size + x] = s / 9;
      }
    }
  } else if (mode === 'mesh') {
    // engineered mesh: small hexagonal-ish holes
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = (x / size) * 48 * freq, v = (y / size) * 48 * freq;
      const sx = u + (Math.floor(v) % 2) * 0.5;
      const fx = sx - Math.floor(sx) - 0.5, fy = v - Math.floor(v) - 0.5;
      const d = Math.sqrt(fx * fx * 1.6 + fy * fy * 2.2);
      hgt[y * size + x] = smooth(0.22, 0.34, d) * 0.9 + rnd() * 0.1;
    }
  } else if (mode === 'knit') {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = (x / size) * 90 * freq, v = (y / size) * 60 * freq;
      const k = Math.abs(Math.sin(u * Math.PI)) * 0.6 + Math.abs(Math.sin((v + (Math.floor(u) % 2) * 0.5) * Math.PI)) * 0.4;
      hgt[y * size + x] = k * 0.85 + rnd() * 0.15;
    }
  } else if (mode === 'terry') {
    for (let i = 0; i < hgt.length; i++) hgt[i] = rnd() > 0.5 ? 1 : 0;
    for (let pass = 0; pass < 2; pass++) { const cp = hgt.slice(); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += cp[((y + dy + size) % size) * size + ((x + dx + size) % size)]; hgt[y * size + x] = s / 9; } }
  }
  return canvasTex(size, size, (ctx) => {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const h = (xx, yy) => hgt[((yy + size) % size) * size + ((xx + size) % size)];
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength;
      const dy = (h(x, y + 1) - h(x, y - 1)) * strength;
      const n = new THREE.Vector3(-dx, -dy, 1).normalize();
      const i = (y * size + x) * 4;
      img.data[i] = (n.x * 0.5 + 0.5) * 255; img.data[i + 1] = (n.y * 0.5 + 0.5) * 255; img.data[i + 2] = (n.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, { srgb: false, repeat: [1, 1] });
}

/* ------------------------------------------------------------------ */
/* materials                                                           */
/* ------------------------------------------------------------------ */
function paintMat(finish = 'gloss', extra = {}) {
  const base = { vertexColors: true, roughness: 0.38, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12 };
  if (finish === 'matte') Object.assign(base, { roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  if (finish === 'metal') Object.assign(base, { roughness: 0.3, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08 });
  if (finish === 'chameleon') Object.assign(base, { roughness: 0.3, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.9, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 700 });
  return new THREE.MeshPhysicalMaterial({ ...base, ...extra });
}
function plain(color, o = {}) { return new THREE.MeshPhysicalMaterial({ color: col(color), roughness: 0.55, metalness: 0, ...o }); }

// paints vertices of a geometry with a function f(x,y,z)->THREE.Color
function paintGeometry(geo, f) {
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    c.copy(f(pos.getX(i), pos.getY(i), pos.getZ(i)));
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}
// gradient along a coordinate through stops [[t, color], ...]
function gradient(stops) {
  const s = stops.map(([t, c]) => [t, col(c)]);
  return (t) => {
    if (t <= s[0][0]) return s[0][1].clone();
    for (let i = 0; i < s.length - 1; i++) {
      const [t0, c0] = s[i], [t1, c1] = s[i + 1];
      if (t <= t1) return c0.clone().lerp(c1, smooth(t0, t1, t));
    }
    return s[s.length - 1][1].clone();
  };
}

/* ------------------------------------------------------------------ */
/* grip texture                                                        */
/* ------------------------------------------------------------------ */
function gripTexture(color = '#1c1f1e', stripe = 'rgba(255,255,255,0.10)') {
  return canvasTex(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    // spiral overlap lines
    ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 7;
    for (let i = -20; i < 40; i++) { ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(w, i * 64 + 150); ctx.stroke(); }
    ctx.strokeStyle = stripe; ctx.lineWidth = 3;
    for (let i = -20; i < 40; i++) { ctx.beginPath(); ctx.moveTo(0, i * 64 + 8); ctx.lineTo(w, i * 64 + 158); ctx.stroke(); }
    // perforation
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
  });
}

/* ------------------------------------------------------------------ */
/* TENNIS RACKET                                                       */
/* ------------------------------------------------------------------ */
function sePoint(a, b, n, th, cy = 0) {
  const c = Math.cos(th), s = Math.sin(th);
  return V2(a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n));
}
function seTangent(a, b, n, th) {
  const e = 1e-4; const p1 = sePoint(a, b, n, th + e), p0 = sePoint(a, b, n, th - e);
  return p1.sub(p0).normalize();
}

export function racket(p = {}) {
  const L = p.length ?? 68.6;             // cm
  const k = L / 68.6;
  const headArea = p.head ?? 100;          // sq in
  const area = headArea * 6.4516;          // cm2 (outer-ish)
  const ratio = p.ratio ?? 1.36;           // length / width of head
  const n = p.squareness ?? 2.25;
  const B = Math.sqrt(area / (Math.PI * ratio)) + 0.6; // half width (outer)
  const A = B * ratio;                     // half length (outer)
  const w = (p.rail ?? 1.15);              // ring rail width
  const beam = (p.beam ?? 2.3);
  const gripL = 19 * k, shaftTop = 27.5 * k;
  const cy = L - A - 0.2;
  const yApex = shaftTop + 2.6 * k;
  const g = new THREE.Group();

  // ---------- frame outline
  const th0 = THREE.MathUtils.degToRad(-58), th1 = THREE.MathUtils.degToRad(238);
  const shape = new THREE.Shape();
  const sw0 = (p.shaftW ?? 2.8) / 2, sw1 = sw0 * 0.78;
  shape.moveTo(sw0, gripL - 1);
  shape.lineTo(sw1, shaftTop);
  const Pr = sePoint(B, A, n, th0, cy), Tr = seTangent(B, A, n, th0);
  shape.bezierCurveTo(sw1, shaftTop + 4 * k, Pr.x - Tr.x * 5, Pr.y - Tr.y * 5, Pr.x, Pr.y);
  const N = 220;
  for (let i = 1; i <= N; i++) { const t = th0 + (th1 - th0) * (i / N); const q = sePoint(B, A, n, t, cy); shape.lineTo(q.x, q.y); }
  const Pl = sePoint(B, A, n, th1, cy), Tl = seTangent(B, A, n, th1);
  shape.bezierCurveTo(Pl.x + Tl.x * 5, Pl.y + Tl.y * 5, -sw1, shaftTop + 4 * k, -sw1, shaftTop);
  shape.lineTo(-sw0, gripL - 1);
  shape.lineTo(sw0, gripL - 1);

  // string bed hole
  const bed = new THREE.Path();
  const Bi = B - w, Ai = A - w;
  for (let i = 0; i <= 240; i++) { const q = sePoint(Bi, Ai, n, (i / 240) * Math.PI * 2, cy); i ? bed.lineTo(q.x, q.y) : bed.moveTo(q.x, q.y); }
  shape.holes.push(bed);

  // throat opening
  if (!p.closedThroat) {
    const ta = THREE.MathUtils.degToRad(-67), tb = THREE.MathUtils.degToRad(-113);
    const throat = new THREE.Path();
    const Ha = sePoint(B, A, n, ta, cy), Ta = seTangent(B, A, n, ta);
    throat.moveTo(0, yApex);
    throat.bezierCurveTo(0.35, yApex + 2.5 * k, Ha.x - Ta.x * 4, Ha.y - Ta.y * 4, Ha.x, Ha.y + 0.05);
    for (let i = 1; i <= 40; i++) { const t = ta + (tb - ta) * (i / 40); const q = sePoint(B, A, n, t, cy); throat.lineTo(q.x, q.y + 0.05); }
    const Hb = sePoint(B, A, n, tb, cy), Tb = seTangent(B, A, n, tb);
    throat.bezierCurveTo(Hb.x + Tb.x * 4, Hb.y + Tb.y * 4, -0.35, yApex + 2.5 * k, 0, yApex);
    shape.holes.push(throat);
  }

  const bev = 0.42;
  const geo = new THREE.ExtrudeGeometry(shape, { depth: beam - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.28, bevelSegments: 5, curveSegments: 48 });
  geo.translate(0, 0, -(beam - bev * 2) / 2);
  const stops = p.stops || [[0, '#1c1f1e'], [1, '#1c1f1e']];
  const grad = gradient(stops.map(([t, c]) => [t * L, c]));
  const stripe = p.stripe; // {y0,y1,color} in fraction of L — painted on top face only
  paintGeometry(geo, (x, y, z) => {
    let c = grad(y);
    if (p.diag) { const t = (y + x * p.diag.slope) / L; c = gradient(p.diag.stops)(t); }
    if (stripe && Math.abs(z) > beam / 2 - 0.05) {
      const t = y / L; if (t > stripe[0] && t < stripe[1]) c = col(stripe[2]);
    }
    if (p.innerRim && z > -beam / 2) {
      const r = Math.pow(Math.abs(x / Bi), n) + Math.pow(Math.abs((y - cy) / Ai), n);
      if (y > cy - Ai - 0.3 && r < 1.12) c = col(p.innerRim);
    }
    return c;
  });
  const sideColor = p.side;
  const mats = [paintMat(p.finish), sideColor ? new THREE.MeshPhysicalMaterial({ color: col(sideColor), roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, metalness: p.finish === 'metal' ? 0.4 : 0.05 }) : paintMat(p.finish)];
  const frame = new THREE.Mesh(geo, mats);
  g.add(frame);

  // bumper guard
  const bpts = [];
  for (let i = 0; i <= 80; i++) { const t = THREE.MathUtils.degToRad(48 + 84 * (i / 80)); const q = sePoint(B + 0.12, A + 0.12, n, t, cy); bpts.push(new THREE.Vector3(q.x, q.y, 0)); }
  const bumper = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bpts), 120, 0.42, 10), plain(p.bumper ?? '#151716', { roughness: 0.7 }));
  bumper.scale.z = (beam * 0.92) / 0.84;
  g.add(bumper);

  // strings
  const [mains, crosses] = (p.pattern ?? '16x19').split('x').map(Number);
  const sr = (p.gauge ?? 1.3) / 20;
  const sMat = plain(p.strings ?? '#efece2', { roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const sGeo = new THREE.CylinderGeometry(sr, sr, 1, 6, 1);
  const total = mains + crosses;
  const inst = new THREE.InstancedMesh(sGeo, sMat, total);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3();
  const Bs = Bi - 0.1, As = Ai - 0.1;
  let idx = 0;
  const mainSpan = Bs * 0.94, crossSpan = As * 0.93;
  for (let i = 0; i < mains; i++) {
    const x = -mainSpan + (2 * mainSpan * (i + 0.5)) / mains;
    const hy = As * Math.pow(1 - Math.pow(Math.abs(x / Bs), n), 1 / n);
    q4.identity(); s4.set(1, hy * 2, 1); p4.set(x, cy, 0);
    m4.compose(p4, q4, s4); inst.setMatrixAt(idx++, m4);
  }
  for (let j = 0; j < crosses; j++) {
    const y = -crossSpan + (2 * crossSpan * (j + 0.5)) / crosses;
    const hx = Bs * Math.pow(1 - Math.pow(Math.abs(y / As), n), 1 / n);
    q4.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2); s4.set(1, hx * 2, 1); p4.set(0, cy + y, (j % 2 ? 1 : -1) * sr * 0.9);
    m4.compose(p4, q4, s4); inst.setMatrixAt(idx++, m4);
  }
  g.add(inst);

  // handle (octagon)
  const gr = (p.gripR ?? 1.62) * Math.min(1, 0.8 + k * 0.2);
  const handleGeo = new THREE.CylinderGeometry(gr, gr * 1.02, gripL - 1.2, 8, 1);
  const gripTex = gripTexture(p.grip ?? '#1c1f1e', p.gripStripe);
  gripTex.wrapS = gripTex.wrapT = THREE.RepeatWrapping; gripTex.repeat.set(1, 1.5);
  const handle = new THREE.Mesh(handleGeo, new THREE.MeshPhysicalMaterial({ map: gripTex, roughness: 0.8, sheen: 0.4, sheenRoughness: 0.8 }));
  handle.rotation.y = Math.PI / 8;
  handle.position.set(0, (gripL - 1.2) / 2 + 0.7, 0);
  g.add(handle);
  // collar
  const collarGeo = new THREE.CylinderGeometry(sw0 * 0.9, gr * 1.04, 2.2 * k, 8, 1);
  const collar = new THREE.Mesh(collarGeo, paintMat(p.finish, { vertexColors: false, color: col(p.collar ?? stops[0][1]) }));
  collar.rotation.y = Math.PI / 8; collar.position.set(0, gripL - 0.2, 0);
  g.add(collar);
  // butt cap
  const capGeo = new THREE.CylinderGeometry(gr * 1.08, gr * 1.14, 0.9, 8, 1);
  const cap = new THREE.Mesh(capGeo, paintMat(p.finish, { vertexColors: false, color: col(p.cap ?? stops[0][1]) }));
  cap.rotation.y = Math.PI / 8; cap.position.set(0, 0.45, 0);
  g.add(cap);

  const fh = new THREE.Object3D(); fh.name = 'focus-head'; fh.position.set(0, cy, 0); g.add(fh);
  const ft = new THREE.Object3D(); ft.name = 'focus-throat'; ft.position.set(0, shaftTop + 1, 0); g.add(ft);
  const fg = new THREE.Object3D(); fg.name = 'focus-grip'; fg.position.set(0, gripL * 0.55, 0); g.add(fg);
  return g;
}

/* ------------------------------------------------------------------ */
/* PADEL RACKET                                                        */
/* ------------------------------------------------------------------ */
export function padel(p = {}) {
  const g = new THREE.Group();
  const shapeKind = p.shape ?? 'teardrop'; // round | teardrop | diamond
  const W = 26, Hh = 30; // face size
  const cy = 30;
  const outline = [];
  const NN = 200;
  for (let i = 0; i < NN; i++) {
    const t = (i / NN) * Math.PI * 2;
    let x = Math.cos(t) * W / 2, y = Math.sin(t) * Hh / 2;
    // shape modulation: wider at top for diamond/teardrop
    const up = (Math.sin(t) + 1) / 2;
    const widen = shapeKind === 'round' ? 0 : shapeKind === 'teardrop' ? 0.08 : 0.16;
    x *= 1 + widen * (up - 0.5) * 2;
    if (shapeKind === 'diamond') { const s = Math.sin(t); if (s > 0) y *= 1 - 0.06 * Math.pow(Math.abs(Math.cos(t)), 2); }
    outline.push(V2(x, cy + y));
  }
  // join to throat: bottom
  const shape = new THREE.Shape();
  const throatTop = cy - Hh / 2 + 1.5;
  // build outline replacing bottom segment with throat to handle
  const pts = [];
  for (const q of outline) if (!(q.y < throatTop && Math.abs(q.x) < 5)) pts.push(q);
  // sort angle-continuous: find insertion point at bottom
  const bottomIdx = pts.findIndex((q, i) => i > 0 && Math.abs(q.x - pts[i - 1].x) > 3);
  const arr = bottomIdx > 0 ? [...pts.slice(bottomIdx), ...pts.slice(0, bottomIdx)] : pts;
  shape.moveTo(arr[0].x, arr[0].y);
  for (const q of arr) shape.lineTo(q.x, q.y);
  shape.lineTo(-3.4, 15); shape.lineTo(3.4, 15);
  shape.closePath();
  // holes
  const holes = [];
  const rr = 0.62;
  for (let y = cy - Hh / 2 + 6; y < cy + Hh / 2 - 3.5; y += 2.25) {
    for (let x = -W / 2 + 3; x <= W / 2 - 3; x += 2.25) {
      const xx = x + (Math.round((y - cy) / 2.25) % 2 ? 1.125 : 0);
      const ex = xx / (W / 2 - 3.6), ey = (y - cy) / (Hh / 2 - 3.6);
      if (ex * ex + ey * ey < 0.78) holes.push([xx, y]);
    }
  }
  for (const [x, y] of holes) { const h = new THREE.Path(); h.absarc(x, y, rr, 0, Math.PI * 2, true); shape.holes.push(h); }
  // throat opening
  const th = new THREE.Path();
  th.moveTo(0, 17.5); th.bezierCurveTo(1.6, 19, 2.6, 20.5, 2.2, 21.8); th.lineTo(-2.2, 21.8); th.bezierCurveTo(-2.6, 20.5, -1.6, 19, 0, 17.5);
  shape.holes.push(th);

  const depth = 3.6;
  const geo = new THREE.ExtrudeGeometry(shape, { depth: depth - 0.8, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.35, bevelSegments: 4, curveSegments: 24 });
  geo.translate(0, 0, -(depth - 0.8) / 2);
  const faceGrad = gradient(p.stops || [[0, '#1c1f1e'], [1, '#1c1f1e']]);
  paintGeometry(geo, (x, y, z) => {
    let t = (y - 15) / 32;
    if (p.diagonal) t = (y - 15 + x * p.diagonal) / 32;
    let c = faceGrad(t);
    if (p.band && z > 0) { const d = Math.abs((y - cy) + x * (p.band.slope ?? 0.5)); if (d < p.band.w) c = col(p.band.color); }
    if (p.ring && z > 0) { const ex = x / (W / 2), ey = (y - cy) / (Hh / 2); const r = Math.sqrt(ex * ex + ey * ey); if (r > 0.82 && r < 0.9) c = col(p.ring); }
    return c;
  });
  const face = new THREE.Mesh(geo, [paintMat(p.finish ?? 'matte'), new THREE.MeshPhysicalMaterial({ color: col(p.rim ?? '#1c1f1e'), roughness: 0.45, clearcoat: 0.6 })]);
  g.add(face);
  // rim guard tube along top
  const bp = [];
  for (let i = 0; i <= 60; i++) { const t = Math.PI * (0.12 + 0.76 * (i / 60)); let x = Math.cos(t) * (W / 2 + 0.35), y = Math.sin(t) * (Hh / 2 + 0.35); const up = (Math.sin(t) + 1) / 2; const widen = shapeKind === 'round' ? 0 : shapeKind === 'teardrop' ? 0.08 : 0.16; x *= 1 + widen * (up - 0.5) * 2; bp.push(new THREE.Vector3(x, cy + y, 0)); }
  const guard = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bp), 100, 0.55, 10), plain(p.guard ?? '#1c1f1e', { roughness: 0.6 }));
  guard.scale.z = depth / 1.1 * 0.95;
  g.add(guard);
  // handle
  const gr = 1.75;
  const gripTex = gripTexture(p.grip ?? '#1c1f1e');
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(gr, gr, 14, 8), new THREE.MeshPhysicalMaterial({ map: gripTex, roughness: 0.85 }));
  handle.rotation.y = Math.PI / 8; handle.position.set(0, 8.2, 0); g.add(handle);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(gr * 1.12, gr * 1.18, 1.2, 8), plain(p.rim ?? '#1c1f1e', { clearcoat: 1 }));
  cap.rotation.y = Math.PI / 8; cap.position.set(0, 0.6, 0); g.add(cap);
  // wrist cord loop
  const cord = [];
  for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI * 2; cord.push(new THREE.Vector3(Math.sin(t) * 3.2 + 2.6, -4 - Math.cos(t) * 4.5 + 4.5 - 4.5, -1.2)); }
  const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord, true), 80, 0.22, 8, true), plain(p.cord ?? '#1c1f1e', { roughness: 0.9 }));
  cordMesh.position.set(-2.6, 1.4, 0);
  g.add(cordMesh);
  const fh = new THREE.Object3D(); fh.name = 'focus-head'; fh.position.set(0, cy, 0); g.add(fh);
  return g;
}

/* ------------------------------------------------------------------ */
/* BALL                                                                */
/* ------------------------------------------------------------------ */
const seamCache = {};
function seamPoints(bb = 0.28) {
  if (seamCache[bb]) return seamCache[bb];
  const a = 1 - bb, pts = [];
  for (let i = 0; i < 720; i++) {
    const t = (i / 720) * Math.PI * 2;
    pts.push(new THREE.Vector3(a * Math.cos(t) + bb * Math.cos(3 * t), a * Math.sin(t) - bb * Math.sin(3 * t), 2 * Math.sqrt(a * bb) * Math.sin(2 * t)).normalize());
  }
  return (seamCache[bb] = pts);
}
function ballTextures(p) {
  const W = 1024, H = 512;
  const pts = seamPoints();
  const felt = col(p.color ?? '#d6ec3c'), felt2 = col(p.color2 ?? p.color ?? '#d6ec3c'), seam = col(p.seam ?? '#f4f1e6');
  const dot = p.dot ? col(p.dot) : null;
  const rnd = mkRand(11);
  const seamW = 0.072;
  const cosW = Math.cos(seamW * 1.9);
  const data = new Uint8ClampedArray(W * H * 4);
  const hgt = new Float32Array(W * H);
  const dir = new THREE.Vector3();
  for (let j = 0; j < H; j++) {
    const th = (Math.PI * (j + 0.5)) / H;
    for (let i = 0; i < W; i++) {
      const ph = (2 * Math.PI * (i + 0.5)) / W;
      dir.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
      // nearest seam point
      let best = -2, bi = 0;
      for (let k = 0; k < pts.length; k += 3) { const d = pts[k].dot(dir); if (d > best) { best = d; bi = k; } }
      for (let k = Math.max(0, bi - 3); k < Math.min(pts.length, bi + 4); k++) { const d = pts[k].dot(dir); if (d > best) { best = d; bi = k; } }
      const ang = Math.acos(Math.min(1, best));
      const tng = pts[(bi + 1) % pts.length].clone().sub(pts[(bi + pts.length - 1) % pts.length]);
      const side = new THREE.Vector3().crossVectors(pts[bi], tng).dot(dir) > 0;
      let c = (side ? felt : felt2).clone();
      if (dot && side) { const dd = dir.clone().sub(new THREE.Vector3(0, 0, 1)).length(); if (dd < 0.38) c = dot.clone(); }
      const n = (rnd() - 0.5) * 0.09 + Math.sin(i * 0.05 + j * 0.03) * 0.01;
      c.offsetHSL(0, 0, n);
      const sm = 1 - smooth(seamW * 0.75, seamW * 1.15, ang);
      c.lerp(seam, sm);
      const o = (j * W + i) * 4;
      data[o] = c.r * 255; data[o + 1] = c.g * 255; data[o + 2] = c.b * 255; data[o + 3] = 255;
      hgt[j * W + i] = rnd() * 0.5 + (1 - sm) * 0.6 - smooth(seamW * 1.0, seamW * 1.5, ang) * 0.0 + (ang < seamW * 1.6 && ang > seamW * 1.05 ? -0.4 : 0);
    }
  }
  // NOTE: data in linear space from THREE.Color -> convert to sRGB on write
  const map = canvasTex(W, H, (ctx) => {
    const img = ctx.createImageData(W, H);
    // faster explicit conversion
    const toS = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255;
    for (let i = 0; i < W * H; i++) { img.data[i * 4] = toS(data[i * 4] / 255); img.data[i * 4 + 1] = toS(data[i * 4 + 1] / 255); img.data[i * 4 + 2] = toS(data[i * 4 + 2] / 255); img.data[i * 4 + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  });
  const nmap = canvasTex(W, H, (ctx) => {
    const img = ctx.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const h = (x, y) => hgt[Math.min(H - 1, Math.max(0, y)) * W + ((x + W) % W)];
      const dx = (h(i + 1, j) - h(i - 1, j)) * 1.4, dy = (h(i, j + 1) - h(i, j - 1)) * 1.4;
      const n = new THREE.Vector3(-dx, -dy, 1).normalize();
      const o = (j * W + i) * 4;
      img.data[o] = (n.x * 0.5 + 0.5) * 255; img.data[o + 1] = (n.y * 0.5 + 0.5) * 255; img.data[o + 2] = (n.z * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, { srgb: false });
  return { map, nmap };
}
const ballTexCache = {};
export function ball(p = {}) {
  const key = JSON.stringify([p.color, p.color2, p.seam, p.dot]);
  const tx = ballTexCache[key] || (ballTexCache[key] = ballTextures(p));
  const r = p.r ?? 3.35;
  const mat = new THREE.MeshPhysicalMaterial({ map: tx.map, normalMap: tx.nmap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, sheen: 1, sheenRoughness: 0.55, sheenColor: col(p.sheen ?? '#f6ffc0'), metalness: 0 });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 128, 96), mat);
  m.rotation.set(p.rx ?? 0.6, p.ry ?? 0.4, p.rz ?? 0.2);
  return m;
}

/* ------------------------------------------------------------------ */
/* BALL CAN / TUBE                                                     */
/* ------------------------------------------------------------------ */
export function can(p = {}) {
  const g = new THREE.Group();
  const balls = p.balls ?? 4;
  const r = 3.7, len = balls * 6.75 + 1.2;
  const tex = canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = p.body ?? '#f2f0e8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = p.band ?? '#1e4d3a'; ctx.fillRect(0, h * 0.18, w, h * 0.5);
    ctx.fillStyle = p.accent ?? '#d7f24a'; ctx.fillRect(0, h * 0.7, w, h * 0.035);
    ctx.fillRect(0, h * 0.135, w, h * 0.012);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, h * 0.18, w, h * 0.14);
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 96, 1, true), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.28, metalness: p.metal ? 0.6 : 0.1, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }));
  body.rotation.z = Math.PI / 2; g.add(body);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(2.0, r * 2 + 0.5, r * 2 + 0.5, 6, 0.5), plain(p.lid ?? '#1c1f1e', { roughness: 0.4, clearcoat: 0.6 }));
  lid.position.x = len / 2 + 0.5; g.add(lid);
  const lidMesh = lid; lidMesh.geometry = new THREE.CylinderGeometry(r + 0.25, r + 0.25, 1.8, 96); lidMesh.rotation.z = Math.PI / 2;
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.02, r + 0.02, 0.6, 96), plain('#b9b6ad', { metalness: 0.8, roughness: 0.3 }));
  bottom.rotation.z = Math.PI / 2; bottom.position.x = -len / 2 - 0.1; g.add(bottom);
  return g;
}

/* ------------------------------------------------------------------ */
/* STRING COIL (set)                                                   */
/* ------------------------------------------------------------------ */
export function coil(p = {}) {
  const g = new THREE.Group();
  const rnd = mkRand(p.seed ?? 5);
  const loops = p.loops ?? 22;
  const R = p.R ?? 9;
  const gauge = (p.gauge ?? 1.25) / 10;
  const mat = new THREE.MeshPhysicalMaterial({ color: col(p.color ?? '#9aa0a2'), roughness: p.rough ?? 0.32, metalness: p.metal ?? 0.1, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: p.sheen ? 0.6 : 0 });
  const pts = [];
  for (let i = 0; i < loops; i++) {
    const rr = R + (rnd() - 0.5) * 2.6, ox = (rnd() - 0.5) * 1.6, oy = (rnd() - 0.5) * 1.6;
    for (let s = 0; s < 64; s++) {
      const t = (s / 64) * Math.PI * 2 + i * 0.02;
      pts.push(new THREE.Vector3(Math.cos(t) * rr + ox, Math.sin(t) * rr * 0.98 + oy, 0.15 + i * (gauge * 1.1) / loops * 3 + Math.sin(t * 2 + i) * 0.08));
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, loops * 140, gauge * 0.95, 8), mat));
  // tie
  const tie = new THREE.Mesh(new RoundedBoxGeometry(1.4, 2.8, 1.0, 4, 0.35), plain(p.tie ?? '#1c1f1e', { roughness: 0.7 }));
  tie.position.set(R, 0, 0.5); g.add(tie);
  const tie2 = tie.clone(); tie2.position.set(-R, 0, 0.5); g.add(tie2);
  return g;
}

/* ------------------------------------------------------------------ */
/* STRING REEL (200m)                                                  */
/* ------------------------------------------------------------------ */
export function reel(p = {}) {
  const g = new THREE.Group();
  const R = 9.5, core = 5.5, wdt = 6.2;
  const flangeTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = p.flange ?? '#1c1f1e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = p.accent ?? '#d7f24a'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.18, 0, Math.PI * 2); ctx.fill();
  });
  const flMat = new THREE.MeshPhysicalMaterial({ map: flangeTex, roughness: 0.35, clearcoat: 0.8 });
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.5, 96), [plain(p.flange ?? '#1c1f1e', { clearcoat: 0.8 }), flMat, flMat]);
  fl.rotation.x = Math.PI / 2; fl.position.z = wdt / 2; g.add(fl);
  const fl2 = fl.clone(); fl2.position.z = -wdt / 2; g.add(fl2);
  // wound string with grooves
  const woundTex = canvasTex(64, 512, (ctx, w, h) => {
    ctx.fillStyle = p.color ?? '#9aa0a2'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, y, w, 1.2); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y + 2, w, 1); }
  }, { repeat: [24, 1] });
  const wound = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.7, R - 0.7, wdt - 0.5, 128, 1, true), new THREE.MeshPhysicalMaterial({ map: woundTex, roughness: 0.3, clearcoat: 1, metalness: p.metal ?? 0.1 }));
  wound.rotation.x = Math.PI / 2; g.add(wound);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, wdt + 0.6, 48), plain('#0d0f0e'));
  hole.rotation.x = Math.PI / 2; g.add(hole);
  return g;
}

/* ------------------------------------------------------------------ */
/* OVERGRIP rolls                                                      */
/* ------------------------------------------------------------------ */
export function overgripRoll(p = {}) {
  const shape = new THREE.Shape();
  const turns = 9, r0 = 0.9, gap = 0.17, th = 0.09;
  const outer = [], inner = [];
  for (let i = 0; i <= turns * 80; i++) { const t = (i / 80) * Math.PI * 2; const r = r0 + (gap * t) / (Math.PI * 2); outer.push(V2(Math.cos(t) * (r + th), Math.sin(t) * (r + th))); inner.push(V2(Math.cos(t) * r, Math.sin(t) * r)); }
  shape.moveTo(inner[0].x, inner[0].y);
  for (const q of inner) shape.lineTo(q.x, q.y);
  for (let i = outer.length - 1; i >= 0; i--) shape.lineTo(outer[i].x, outer[i].y);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.4, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2, curveSegments: 4 });
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: col(p.color ?? '#f1efe8'), roughness: 0.55, sheen: 0.5, sheenRoughness: 0.6, clearcoat: 0.3 }));
  return m;
}
export function overgrips(p = {}) {
  const g = new THREE.Group();
  const colors = p.colors ?? ['#f1efe8', '#f1efe8', '#f1efe8'];
  const pos = [[-3.2, 0], [3.2, 0.4], [0, 5.4]];
  colors.forEach((c, i) => { const r = overgripRoll({ color: c }); r.position.set(pos[i][0], pos[i][1], 0); g.add(r); });
  if (p.band) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(5.9, 0.25, 8, 64), plain(p.band));
    band.scale.set(1, 1, 3); band.position.set(0, 1.9, 1.2); g.add(band);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* DAMPENER                                                            */
/* ------------------------------------------------------------------ */
export function dampeners(p = {}) {
  const g = new THREE.Group();
  const colors = p.colors ?? ['#d7f24a', '#1e4d3a'];
  colors.forEach((c, i) => {
    const s = new THREE.Shape();
    if (p.style === 'worm') {
      const pts = []; for (let k = 0; k <= 60; k++) { const t = k / 60; pts.push(new THREE.Vector3((t - 0.5) * 9, Math.sin(t * Math.PI * 3) * 0.6, 0)); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, 0.5, 16), plain(c, { roughness: 0.45, clearcoat: 0.6 }));
      m.position.set(0, i * 3 - 1.5, 0.5); g.add(m); return;
    }
    s.absarc(0, 0, 1.6, 0, Math.PI * 2);
    const h = new THREE.Path(); h.absarc(0, 0, 0.45, 0, Math.PI * 2, true); s.holes.push(h);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 6, curveSegments: 48 });
    const m = new THREE.Mesh(geo, plain(c, { roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2 }));
    m.position.set(i * 4.2 - (colors.length - 1) * 2.1, (i % 2) * 1.2, 0);
    g.add(m);
  });
  return g;
}

/* ------------------------------------------------------------------ */
/* WRISTBAND / HEADBAND                                                */
/* ------------------------------------------------------------------ */
export function band(p = {}) {
  const g = new THREE.Group();
  const terry = noiseNormal(256, 3, 1, 9, 'terry');
  terry.repeat.set(p.head ? 30 : 12, 3);
  const R = p.head ? 9 : 4.2, tube = p.head ? 1.1 : 1.5;
  const geo = new THREE.TorusGeometry(R, tube, 32, 128);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: col(p.color ?? '#f5f3ec'), roughness: 1, normalMap: terry, normalScale: new THREE.Vector2(1.2, 1.2), sheen: 1, sheenRoughness: 0.8, sheenColor: col('#ffffff') }));
  m.scale.z = p.head ? 1.6 : 2.2;
  g.add(m);
  if (p.stripe) {
    const s1 = new THREE.Mesh(new THREE.TorusGeometry(R + tube * 0.05, tube * 0.18, 12, 128), plain(p.stripe, { roughness: 0.9 }));
    s1.position.z = tube * 1.05 * m.scale.z * 0.62; s1.scale.z = 0.5; g.add(s1);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* WATER BOTTLE (lathe)                                                */
/* ------------------------------------------------------------------ */
export function bottle(p = {}) {
  const g = new THREE.Group();
  const prof = [[0, 0], [3.4, 0], [3.6, 0.5], [3.6, 16], [3.4, 18], [2.2, 20], [2.0, 21.5]].map(([r, y]) => V2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshPhysicalMaterial({ color: col(p.color ?? '#1e4d3a'), roughness: 0.3, metalness: 0.6, clearcoat: 1 }));
  g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 3, 64), plain(p.cap ?? '#1c1f1e', { roughness: 0.5 }));
  cap.position.y = 23; g.add(cap);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.32, 12, 48), plain(p.cap ?? '#1c1f1e'));
  loop.position.y = 25.2; g.add(loop);
  const bandM = new THREE.Mesh(new THREE.CylinderGeometry(3.63, 3.63, 2.2, 96, 1, true), plain(p.band ?? '#d7f24a', { roughness: 0.35, clearcoat: 1 }));
  bandM.position.y = 9; g.add(bandM);
  g.rotation.z = Math.PI / 2;
  return g;
}

/* ------------------------------------------------------------------ */
/* BAGS                                                                */
/* ------------------------------------------------------------------ */
function zipLine(pts, color = '#141615', r = 0.22) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, r, 8), plain(color, { roughness: 0.6, metalness: 0.2 }));
}
export function racketBag(p = {}) {
  const g = new THREE.Group();
  const Lb = p.len ?? 76, Wb = p.wid ?? 33, Hb = p.h ?? (p.size === 12 ? 34 : p.size === 6 ? 24 : 28);
  const fabric = noiseNormal(512, 1.2, 1, 4, 'knit'); fabric.repeat.set(6, 3);
  const mk = (c, rough = 0.75) => new THREE.MeshPhysicalMaterial({ color: col(c), roughness: rough, normalMap: fabric, normalScale: new THREE.Vector2(0.35, 0.35), sheen: 0.4, sheenRoughness: 0.7, clearcoat: 0.1 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(Lb, Wb, Hb, 10, Math.min(9, Hb * 0.38)), mk(p.color ?? '#1e4d3a'));
  body.position.z = Hb / 2; g.add(body);
  // side panel stripe
  const panel = new THREE.Mesh(new RoundedBoxGeometry(Lb * 0.42, Wb + 0.3, Hb * 0.86, 8, Math.min(8, Hb * 0.34)), mk(p.panel ?? '#1c1f1e', 0.6));
  panel.position.set(Lb * 0.24, 0, Hb / 2); g.add(panel);
  const zpts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; zpts.push(new THREE.Vector3(-Lb / 2 + 6 + t * (Lb - 12), Wb * 0.18, Hb + 0.05 - Math.pow((t - 0.5) * 2, 8) * 3)); }
  g.add(zipLine(zpts, p.zip ?? '#141615'));
  const z2 = zpts.map((v) => v.clone().setY(-Wb * 0.22)); g.add(zipLine(z2, p.zip ?? '#141615'));
  // handle
  const hp = []; for (let i = 0; i <= 30; i++) { const t = i / 30; hp.push(new THREE.Vector3(-9 + t * 18, -1.5 + Math.sin(t * Math.PI) * 4, Hb + 0.8 + Math.sin(t * Math.PI) * 0.4)); }
  const handle = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 60, 0.9, 12), plain(p.handle ?? '#1c1f1e', { roughness: 0.6 }));
  handle.scale.z = 0.6; g.add(handle);
  // patch
  const patch = new THREE.Mesh(new RoundedBoxGeometry(8, 3.2, 0.4, 4, 0.15), plain(p.patch ?? '#d7f24a', { roughness: 0.5 }));
  patch.position.set(-Lb * 0.28, -Wb * 0.05, Hb + 0.1); g.add(patch);
  return g;
}
export function backpack(p = {}) {
  const g = new THREE.Group();
  const fabric = noiseNormal(512, 1.2, 1, 4, 'knit'); fabric.repeat.set(4, 4);
  const mk = (c) => new THREE.MeshPhysicalMaterial({ color: col(c), roughness: 0.78, normalMap: fabric, normalScale: new THREE.Vector2(0.35, 0.35), sheen: 0.4, sheenRoughness: 0.7 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(31, 48, 14, 10, 6), mk(p.color ?? '#1c1f1e')); body.position.z = 7; g.add(body);
  const pocket = new THREE.Mesh(new RoundedBoxGeometry(24, 18, 6, 8, 2.8), mk(p.pocket ?? p.color ?? '#1c1f1e')); pocket.position.set(0, -10, 14); g.add(pocket);
  const top = new THREE.Mesh(new RoundedBoxGeometry(29, 15, 4, 8, 1.9), mk(p.panel ?? '#1e4d3a')); top.position.set(0, 14, 14.2); g.add(top);
  const zp = []; for (let i = 0; i <= 30; i++) { const t = i / 30; zp.push(new THREE.Vector3(-11 + t * 22, -2.4 + Math.sin(t * Math.PI) * 0.8, 17.0)); } g.add(zipLine(zp));
  const zp2 = []; for (let i = 0; i <= 30; i++) { const t = (i / 30) * Math.PI; zp2.push(new THREE.Vector3(Math.cos(t) * 14.2, 14 + Math.sin(t) * 9.4 - 2, 14.4)); } g.add(zipLine(zp2));
  const hp = []; for (let i = 0; i <= 30; i++) { const t = i / 30; hp.push(new THREE.Vector3(-4 + t * 8, 24 + Math.sin(t * Math.PI) * 3.5, 9)); }
  const handle = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 40, 0.7, 10), plain('#141615')); g.add(handle);
  const patch = new THREE.Mesh(new RoundedBoxGeometry(7, 2.6, 0.4, 4, 0.15), plain(p.patch ?? '#d7f24a', { roughness: 0.5 })); patch.position.set(0, -7, 17.2); g.add(patch);
  return g;
}

/* ------------------------------------------------------------------ */
/* SHOE (lying on its side)                                            */
/* ------------------------------------------------------------------ */
function shoeProfile(kind) {
  // side profile in cm, heel at x=0, toe at x=29 (size ~42)
  if (kind === 'sole') return [[0.6, 0.6], [3, 0], [15, 0], [24, 0.1], [27.6, 0.9], [29.3, 2.0], [29.4, 2.6], [27.5, 2.3], [24, 1.2], [15, 1.1], [4, 1.3], [0.4, 1.6], [0, 1.1]];
  if (kind === 'mid') return [[0.4, 1.2], [4, 1.05], [15, 0.95], [24, 1.05], [27.6, 1.8], [29.2, 2.8], [28.8, 3.4], [25.5, 2.8], [18, 2.6], [10, 3.2], [3.5, 3.6], [0.2, 3.6], [-0.2, 2.4]];
  // upper
  return [[0.2, 3.2], [3.2, 2.9], [10, 2.8], [18, 2.6], [25, 2.9], [28.7, 3.3], [29.0, 4.7], [27.4, 6.4], [24, 7.4], [20, 8.6], [16.5, 10.6], [13.6, 12.6], [11.6, 13.2], [8.2, 11.2], [4.6, 11.4], [1.6, 13.4], [0.2, 12.4], [-0.6, 8], [-0.5, 5]];
}
function shapeFrom(pts, smoothIt = true) {
  const s = new THREE.Shape();
  if (smoothIt) {
    const curve = new THREE.SplineCurve(pts.map(([x, y]) => V2(x, y)).concat([V2(pts[0][0], pts[0][1])]));
    const sp = curve.getPoints(200);
    s.moveTo(sp[0].x, sp[0].y); sp.forEach((q) => s.lineTo(q.x, q.y));
  } else { s.moveTo(pts[0][0], pts[0][1]); pts.forEach(([x, y]) => s.lineTo(x, y)); }
  return s;
}
export function shoe(p = {}) {
  const g = new THREE.Group();
  const mesh = noiseNormal(512, 2.2, 1, 5, 'mesh'); mesh.repeat.set(3, 3);
  const upperMat = new THREE.MeshPhysicalMaterial({ color: col(p.upper ?? '#f5f3ec'), roughness: 0.72, normalMap: mesh, normalScale: new THREE.Vector2(0.55, 0.55), sheen: 0.5, sheenRoughness: 0.6 });
  const W = 10;
  const sole = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(shoeProfile('sole')), { depth: W - 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 3, curveSegments: 6 }), plain(p.sole ?? '#1e4d3a', { roughness: 0.75 }));
  g.add(sole);
  const mid = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(shoeProfile('mid')), { depth: W - 1.4, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.5, bevelSegments: 6, curveSegments: 6 }), plain(p.mid ?? '#f7f6f0', { roughness: 0.6 }));
  mid.position.z = 0.1; g.add(mid);
  const upGeo = new THREE.ExtrudeGeometry(shapeFrom(shoeProfile('upper')), { depth: W - 5.2, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.0, bevelSegments: 10, curveSegments: 8 });
  upGeo.translate(0, 0, 2.4);
  // taper toe: scale z near toe and near collar
  const pos = upGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const cz = (W - 0.4) / 2;
    const toeT = smooth(20, 30, x), heelT = 1 - smooth(-1, 4, x);
    const s = 1 - toeT * 0.22 - heelT * 0.12 - smooth(8, 13.5, y) * 0.1;
    pos.setZ(i, cz + (z - cz) * s);
    pos.setY(i, y - toeT * Math.max(0, y - 3) * 0.12);
  }
  upGeo.computeVertexNormals();
  const upper = new THREE.Mesh(upGeo, upperMat); g.add(upper);
  // overlay accent swoop (own abstract graphic)
  const ov = shapeFrom([[6, 4.2], [12, 3.6], [19, 3.8], [25, 4.6], [23.5, 5.6], [18, 6.2], [13, 7.6], [9.5, 9.4], [8, 8.6], [10.5, 6.6], [7, 5.6]]);
  const ovGeo = new THREE.ExtrudeGeometry(ov, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 2, curveSegments: 4 });
  const overlay = new THREE.Mesh(ovGeo, plain(p.accent ?? '#1e4d3a', { roughness: 0.45, clearcoat: 0.5 }));
  overlay.position.z = W - 0.25; g.add(overlay);
  // toe guard
  const tg = shapeFrom([[24.5, 2.8], [28.9, 3.0], [29.2, 4.2], [28.2, 5.4], [26.4, 4.2]]);
  const toe = new THREE.Mesh(new THREE.ExtrudeGeometry(tg, { depth: W - 2.4, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.25, bevelSegments: 5, curveSegments: 4 }), plain(p.toe ?? p.accent ?? '#1c1f1e', { roughness: 0.55 }));
  toe.position.z = 0.8; g.add(toe);
  // heel tab
  const ht = shapeFrom([[-0.7, 6], [1.6, 6.2], [2.0, 13.5], [0.6, 14.2], [-0.5, 12.4]]);
  const heel = new THREE.Mesh(new THREE.ExtrudeGeometry(ht, { depth: W - 4, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 0.3, bevelSegments: 6, curveSegments: 4 }), plain(p.heel ?? p.accent ?? '#1c1f1e', { roughness: 0.5 }));
  heel.position.z = 2; g.add(heel);
  // collar opening (dark)
  const co = shapeFrom([[2.2, 12.6], [5.5, 11.5], [9.5, 11.9], [11.5, 12.9], [9, 13.2], [5, 13.0]]);
  const collar = new THREE.Mesh(new THREE.ExtrudeGeometry(co, { depth: 3.5, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.3, bevelSegments: 4 }), plain('#2a2d2b', { roughness: 0.9 }));
  collar.position.z = 3.2; g.add(collar);
  // laces along instep
  const lacePts = [[12.2, 12.3], [14.3, 10.9], [16.4, 9.6], [18.5, 8.6], [20.6, 7.9]];
  lacePts.forEach(([x, y], i) => {
    const pts = [new THREE.Vector3(x - 0.8, y - 0.9, W - 1.6), new THREE.Vector3(x, y + 0.2, W - 0.5), new THREE.Vector3(x + 0.9, y + 0.5, W - 2.2)];
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.28, 8), plain(p.laces ?? '#f5f3ec', { roughness: 0.8 }));
    g.add(m);
  });
  g.add(new THREE.Mesh()); // spacer
  return g;
}

/* ------------------------------------------------------------------ */
/* APPAREL (flat lay)                                                  */
/* ------------------------------------------------------------------ */
const garmentShapes = {
  tee: [[-11, 0], [11, 0], [11.2, 22], [17, 18], [20.5, 23.5], [12, 31], [5, 32], [3, 30], [0, 29.4], [-3, 30], [-5, 32], [-12, 31], [-20.5, 23.5], [-17, 18], [-11.2, 22]],
  polo: [[-11, 0], [11, 0], [11.2, 22], [17, 18], [20.5, 23.5], [12, 31], [5, 32.4], [0, 30.6], [-5, 32.4], [-12, 31], [-20.5, 23.5], [-17, 18], [-11.2, 22]],
  tank: [[-10.5, 0], [10.5, 0], [10.8, 19], [9.4, 25], [7.2, 30.5], [4, 31.2], [2.6, 27.6], [0, 26.6], [-2.6, 27.6], [-4, 31.2], [-7.2, 30.5], [-9.4, 25], [-10.8, 19]],
  dress: [[-14, 0], [14, 0], [10.2, 24], [10.6, 34], [8.6, 41], [5, 42], [3.2, 38], [0, 37], [-3.2, 38], [-5, 42], [-8.6, 41], [-10.6, 34], [-10.2, 24]],
  shorts: [[-13, 0], [-2, 0], [0, 6], [2, 0], [13, 0], [12, 20], [-12, 20]],
  skirt: [[-15, 0], [15, 0], [10, 17], [-10, 17]],
  hoodie: [[-11.5, 0], [11.5, 0], [11.6, 22], [14.5, 1.5], [19, 2.5], [14.2, 27], [8, 32], [4.2, 33], [0, 30], [-4.2, 33], [-8, 32], [-14.2, 27], [-19, 2.5], [-14.5, 1.5], [-11.6, 22]],
};
export function garment(p = {}) {
  const g = new THREE.Group();
  const kind = p.kind ?? 'tee';
  const knit = noiseNormal(512, 1.4, 1, 6, 'knit'); knit.repeat.set(5, 5);
  const shape = shapeFrom(garmentShapes[kind], kind !== 'shorts' && kind !== 'skirt');
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.9, bevelSegments: 10, curveSegments: 10 });
  // soft fabric wrinkles
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (z > 0.2) pos.setZ(i, z + Math.sin(x * 0.35 + y * 0.12) * 0.18 + Math.sin(y * 0.5 - x * 0.2) * 0.12);
  }
  geo.computeVertexNormals();
  const grad = gradient(p.stops || [[0, p.color ?? '#f5f3ec'], [1, p.color ?? '#f5f3ec']]);
  paintGeometry(geo, (x, y) => {
    let c = grad(y / 34);
    if (p.yoke && y > (p.yokeY ?? 22)) c = col(p.yoke);
    if (p.side && Math.abs(x) > (p.sideX ?? 9.6) && y < 23) c = col(p.side);
    if (p.hem && y < 1.6) c = col(p.hem);
    if (p.chest && x > 4 && x < 8 && y > 22 && y < 25) c = col(p.chest);
    return c;
  });
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.85, normalMap: knit, normalScale: new THREE.Vector2(0.5, 0.5), sheen: 0.6, sheenRoughness: 0.7, sheenColor: col('#ffffff') });
  g.add(new THREE.Mesh(geo, mat));
  const detail = (pts, color, z = 1.5, depth = 0.2) => {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(pts), { depth, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.2, bevelSegments: 3 }), plain(color, { roughness: 0.8, sheen: 0.4 }));
    m.position.z = z; g.add(m); return m;
  };
  const trim = p.trim ?? p.color ?? '#f5f3ec';
  if (kind === 'polo') {
    detail([[-5.2, 32.2], [0, 30.6], [0.3, 27.4], [-2.6, 26.8], [-6.4, 29.6]], trim, 1.55, 0.3);
    detail([[5.2, 32.2], [0, 30.6], [-0.3, 27.4], [2.6, 26.8], [6.4, 29.6]], trim, 1.75, 0.3);
    [27, 24.6].forEach((y) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 24), plain('#f5f3ec', { roughness: 0.3, clearcoat: 1 })); b.rotation.x = Math.PI / 2; b.position.set(0, y, 1.9); g.add(b); });
  }
  if (kind === 'tee' || kind === 'tank' || kind === 'dress') {
    const neck = []; for (let i = 0; i <= 30; i++) { const t = Math.PI * (1 + i / 30); neck.push(new THREE.Vector3(Math.cos(t) * (kind === 'tee' ? 3.4 : 2.9), (kind === 'tee' ? 32 : kind === 'tank' ? 31 : 42) + Math.sin(t) * (kind === 'tee' ? 2.6 : 4.4), 1.35)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neck), 60, 0.32, 8), plain(trim, { roughness: 0.85 })));
  }
  if (kind === 'shorts' || kind === 'skirt') {
    const wb = new THREE.Mesh(new RoundedBoxGeometry(kind === 'skirt' ? 20.6 : 24.4, 2.6, 0.8, 4, 0.35), plain(trim, { roughness: 0.85 }));
    wb.position.set(0, kind === 'skirt' ? 16 : 19, 1.0); g.add(wb);
    if (kind === 'skirt') for (let i = -4; i <= 4; i++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 14.5, 0.1), plain('#000000', { transparent: true, opacity: 0.12 })); pl.position.set(i * 2.6, 7.6, 1.35); pl.rotation.z = -i * 0.045; g.add(pl); }
  }
  if (kind === 'hoodie') {
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 30, 0.2), plain('#1c1f1e', { metalness: 0.4, roughness: 0.4 })); zip.position.set(0, 15, 1.4); g.add(zip);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* TOWEL                                                               */
/* ------------------------------------------------------------------ */
export function towel(p = {}) {
  const g = new THREE.Group();
  const terry = noiseNormal(256, 3, 1, 9, 'terry'); terry.repeat.set(10, 6);
  const m = (c) => new THREE.MeshPhysicalMaterial({ color: col(c), roughness: 1, normalMap: terry, normalScale: new THREE.Vector2(1, 1), sheen: 1, sheenRoughness: 0.8 });
  const t = new THREE.Mesh(new RoundedBoxGeometry(34, 20, 4, 8, 1.8), m(p.color ?? '#f5f3ec')); t.position.z = 2; g.add(t);
  const s = new THREE.Mesh(new RoundedBoxGeometry(34.2, 3, 4.2, 6, 1.2), m(p.stripe ?? '#1e4d3a')); s.position.set(0, -5, 2); g.add(s);
  return g;
}

/* ------------------------------------------------------------------ */
/* GIFT CARD                                                           */
/* ------------------------------------------------------------------ */
export function giftcard(p = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = p.color ?? '#1e4d3a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(245,243,236,0.55)'; ctx.lineWidth = 4;
    ctx.strokeRect(60, 60, w - 120, h - 120);
    ctx.beginPath(); ctx.moveTo(w / 2, 60); ctx.lineTo(w / 2, h - 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, h / 2); ctx.lineTo(w - 60, h / 2); ctx.stroke();
    ctx.fillStyle = '#d7f24a'; ctx.beginPath(); ctx.arc(w * 0.74, h * 0.32, 70, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f5f3ec'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(w * 0.74 - 95, h * 0.32, 80, -0.7, 0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(w * 0.74 + 95, h * 0.32, 80, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
    ctx.fillStyle = '#f5f3ec'; ctx.font = '700 64px sans-serif'; ctx.fillText(p.label ?? '', 100, h - 110);
  });
  const card = new THREE.Mesh(new RoundedBoxGeometry(17, 10.6, 0.25, 4, 0.1), [plain('#f5f3ec'), plain('#f5f3ec'), plain('#f5f3ec'), plain('#f5f3ec'), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, clearcoat: 1 }), plain('#f5f3ec')]);
  g.add(card);
  return g;
}

export const builders = { racket, padel, ball, can, coil, reel, overgrips, dampeners, band, bottle, racketBag, backpack, shoe, garment, towel, giftcard };

/* ------------------------------------------------------------------ */
/* INFLATED heightfield objects (fabric / soft goods)                  */
/* ------------------------------------------------------------------ */
// p: { w, h (cm), H (height cm), mask(ctx,W,H), paint(ctx,W,H), blur, wrinkle, normal, normalRepeat, seed, rough, sheen }
export function inflated(p) {
  const RES = 768;
  const sx = p.w, sy = p.h;
  const mk = () => { const c = document.createElement('canvas'); c.width = RES; c.height = Math.round(RES * sy / sx); return c; };
  const maskC = mk(); const RH = maskC.height;
  const mctx = maskC.getContext('2d');
  mctx.fillStyle = '#000'; mctx.fillRect(0, 0, RES, RH);
  mctx.fillStyle = '#fff'; mctx.strokeStyle = '#fff';
  p.mask(mctx, RES, RH);
  // blurred copy for inflation
  const blurC = mk(); const bctx = blurC.getContext('2d');
  bctx.fillStyle = '#000'; bctx.fillRect(0, 0, RES, RH);
  bctx.filter = `blur(${p.blur ?? 18}px)`; bctx.drawImage(maskC, 0, 0); bctx.filter = 'none';
  // second, wider blur for global dome
  const blur2 = mk(); const b2 = blur2.getContext('2d');
  b2.fillStyle = '#000'; b2.fillRect(0, 0, RES, RH);
  b2.filter = `blur(${(p.blur ?? 18) * 3}px)`; b2.drawImage(maskC, 0, 0); b2.filter = 'none';
  const md = mctx.getImageData(0, 0, RES, RH).data, bd = bctx.getImageData(0, 0, RES, RH).data, bd2 = b2.getImageData(0, 0, RES, RH).data;
  const sample = (arr, u, v) => { const x = Math.min(RES - 1, Math.max(0, Math.round(u * (RES - 1)))), y = Math.min(RH - 1, Math.max(0, Math.round((1 - v) * (RH - 1)))); return arr[(y * RES + x) * 4] / 255; };
  const segX = 260, segY = Math.round(260 * sy / sx);
  const geo = new THREE.PlaneGeometry(sx, sy, segX, segY);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const H = p.H ?? 2;
  const rnd = mkRand(p.seed ?? 3);
  const waves = Array.from({ length: 7 }, () => ({ a: rnd() * Math.PI, f: 0.15 + rnd() * 0.35, ph: rnd() * 6.28, amp: 0.4 + rnd() * 0.6 }));
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const b = sample(bd, u, v), b2v = sample(bd2, u, v);
    let h = Math.max(0, (b - 0.5) * 2);
    h = Math.sqrt(h) * H * 0.75 + Math.max(0, (b2v - 0.45) * 1.8) * H * 0.35;
    const x = pos.getX(i), y = pos.getY(i);
    let wr = 0;
    for (const w of waves) wr += Math.sin((x * Math.cos(w.a) + y * Math.sin(w.a)) * w.f + w.ph) * w.amp;
    h += wr * (p.wrinkle ?? 0.12) * Math.min(1, h / (H * 0.3 + 1e-3));
    pos.setZ(i, h);
  }
  geo.computeVertexNormals();
  const alpha = new THREE.CanvasTexture(maskC); alpha.colorSpace = THREE.NoColorSpace;
  const colorC = mk(); const cctx = colorC.getContext('2d');
  p.paint(cctx, RES, RH);
  const map = new THREE.CanvasTexture(colorC); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const nm = noiseNormal(512, p.normalStrength ?? 1.4, 1, p.seed ?? 6, p.normal ?? 'knit');
  nm.repeat.set(...(p.normalRepeat ?? [sx / 6, sy / 6]));
  const sheenC = col(p.sheenColor ?? '#ffffff');
  const mat = new THREE.MeshPhysicalMaterial({ map, alphaMap: alpha, alphaTest: 0.5, normalMap: nm, normalScale: new THREE.Vector2(0.55, 0.55), roughness: p.rough ?? 0.88, sheen: p.sheen ?? 0.45, sheenRoughness: 0.7, sheenColor: sheenC, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.position.z = p.lift ?? 0.5;
  return m;
}

function pathPts(ctx, pts, W, H, sx, sy, close = true) {
  // pts in cm with origin bottom-left -> canvas px
  ctx.beginPath();
  pts.forEach(([x, y], i) => { const px = (x / sx) * W, py = H - (y / sy) * H; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  if (close) ctx.closePath();
}
function smoothPts(pts, n = 400, closed = true) {
  const c = new THREE.SplineCurve(pts.map(([x, y]) => V2(x, y)).concat(closed ? [V2(pts[0][0], pts[0][1])] : []));
  return c.getPoints(n).map((q) => [q.x, q.y]);
}

// garments as inflated flat-lays
const G2 = {
  tee: { w: 44, h: 36, pts: [[12, 2], [32, 2], [32.2, 22], [37.6, 19], [41.5, 24.2], [34, 32], [27.6, 33.4], [25, 31.2], [22, 30.6], [19, 31.2], [16.4, 33.4], [10, 32], [2.5, 24.2], [6.4, 19], [11.8, 22]], neck: [22, 32.6, 3.4, 2.6] },
  polo: { w: 44, h: 36, pts: [[12, 2], [32, 2], [32.2, 22], [37.6, 19], [41.5, 24.2], [34, 32], [27.4, 33.6], [22, 31.6], [16.6, 33.6], [10, 32], [2.5, 24.2], [6.4, 19], [11.8, 22]] },
  tank: { w: 34, h: 36, pts: [[6.5, 2], [27.5, 2], [27.8, 20], [26.4, 25.5], [24, 31], [20.8, 32], [19.6, 28.6], [17, 27.6], [14.4, 28.6], [13.2, 32], [10, 31], [7.6, 25.5], [6.2, 20]], neck: [17, 31.4, 3.4, 4] },
  dress: { w: 38, h: 46, pts: [[4, 2], [34, 2], [29, 26], [29.4, 35], [27.4, 42], [23.8, 43.4], [22, 39.4], [19, 38.4], [16, 39.4], [14.2, 43.4], [10.6, 42], [8.6, 35], [9, 26]], neck: [19, 42.6, 3.4, 4.8] },
  shorts: { w: 34, h: 26, pts: [[3, 2], [15.2, 2], [17, 8.5], [18.8, 2], [31, 2], [30, 23], [4, 23]], sharp: true },
  skirt: { w: 38, h: 22, pts: [[2.5, 2], [35.5, 2], [29, 19.5], [9, 19.5]], sharp: true },
  hoodie: { w: 48, h: 38, pts: [[12.5, 2], [35.5, 2], [35.6, 23], [38.6, 3], [43.8, 4], [38, 28.4], [31.6, 33.6], [28, 34.6], [24, 31.6], [20, 34.6], [16.4, 33.6], [10, 28.4], [4.2, 4], [9.4, 3], [12.4, 23]] },
  socks: { w: 30, h: 30, pts: [[6, 28], [12, 28], [12, 12], [18, 6], [24, 6], [25.5, 2.6], [18, 1], [8.5, 4.6], [6, 10]] },
  cap: { w: 30, h: 26, pts: [[3, 10], [6, 19], [15, 24], [24, 19], [27, 10], [20, 9.2], [15, 3], [10, 9.2]] },
};
export function garment2(p = {}) {
  const def = G2[p.kind ?? 'tee'];
  const pts = def.sharp ? def.pts : smoothPts(def.pts);
  const base = p.color ?? '#f5f3ec';
  const obj = inflated({
    sheenColor: '#' + col(base).lerp(col('#ffffff'), 0.35).getHexString(), sheen: 0.5,
    w: def.w, h: def.h, H: p.H ?? (p.kind === 'cap' ? 5 : 2.4), blur: p.kind === 'cap' ? 26 : 16, wrinkle: p.wrinkle ?? 0.16, seed: p.seed ?? 4, normal: p.normal ?? 'knit', normalRepeat: [def.w / 3, def.h / 3],
    mask: (ctx, W, H) => { pathPts(ctx, pts, W, H, def.w, def.h); ctx.fill(); },
    paint: (ctx, W, H) => {
      const X = (x) => (x / def.w) * W, Y = (y) => H - (y / def.h) * H;
      ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
      if (p.stops) { const gr = ctx.createLinearGradient(0, H, 0, 0); p.stops.forEach(([t, c]) => gr.addColorStop(t, c)); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
      if (p.side) { ctx.fillStyle = p.side; pathPts(ctx, pts, W, H, def.w, def.h); ctx.save(); ctx.clip(); ctx.fillRect(0, 0, X(def.w * 0.22), H); ctx.fillRect(X(def.w * 0.78), 0, W, H); ctx.restore(); }
      if (p.yoke) { ctx.save(); pathPts(ctx, pts, W, H, def.w, def.h); ctx.clip(); ctx.fillStyle = p.yoke; ctx.fillRect(0, 0, W, Y(p.yokeY ?? def.h * 0.66)); ctx.restore(); }
      if (p.stripe) { ctx.save(); pathPts(ctx, pts, W, H, def.w, def.h); ctx.clip(); ctx.fillStyle = p.stripe; ctx.fillRect(0, Y(p.stripeY ?? def.h * 0.55), W, (p.stripeH ?? 1.2) / def.h * H); ctx.restore(); }
      // seams
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      if (p.kind === 'tee' || p.kind === 'polo' || p.kind === 'hoodie') {
        ctx.beginPath(); ctx.moveTo(X(11.8), Y(22)); ctx.lineTo(X(13.5), Y(31)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(def.w - 11.8), Y(22)); ctx.lineTo(X(def.w - 13.5), Y(31)); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(X(def.w * 0.25), Y(3.2)); ctx.lineTo(X(def.w * 0.75), Y(3.2)); ctx.stroke();
      ctx.setLineDash([]);
      if (def.neck) { const [cx, cy, rx, ry] = def.neck; ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(X(cx), Y(cy), (rx / def.w) * W, (ry / def.h) * H, 0, Math.PI, 2 * Math.PI); ctx.fill(); ctx.strokeStyle = p.trim ?? base; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(X(cx), Y(cy), (rx / def.w) * W, (ry / def.h) * H, 0, 0, Math.PI); ctx.stroke(); }
      if (p.kind === 'polo') {
        ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(X(21.2), Y(31.5), X(1.6), (7 / def.h) * H);
        ctx.fillStyle = '#f5f3ec'; [29.5, 27, 24.5].forEach((y) => { ctx.beginPath(); ctx.arc(X(22), Y(y), 5, 0, 7); ctx.fill(); });
        ctx.fillStyle = p.trim ?? base; pathPts(ctx, [[16.4, 33.8], [22, 31.4], [22.2, 28], [19, 27.6], [15.4, 31]], W, H, def.w, def.h); ctx.fill(); pathPts(ctx, [[27.6, 33.8], [22, 31.4], [21.8, 28], [25, 27.6], [28.6, 31]], W, H, def.w, def.h); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; pathPts(ctx, [[16.4, 33.8], [22, 31.4], [22.2, 28], [19, 27.6], [15.4, 31]], W, H, def.w, def.h); ctx.stroke(); pathPts(ctx, [[27.6, 33.8], [22, 31.4], [21.8, 28], [25, 27.6], [28.6, 31]], W, H, def.w, def.h); ctx.stroke();
      }
      if (p.kind === 'shorts' || p.kind === 'skirt') { ctx.fillStyle = p.trim ?? 'rgba(0,0,0,0.12)'; ctx.fillRect(0, Y(def.h - 3.2 - 2), W, (2.6 / def.h) * H); }
      if (p.kind === 'skirt') { ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(X(19 + i * 1.6), Y(17)); ctx.lineTo(X(19 + i * 2.6), Y(2)); ctx.stroke(); } }
      if (p.kind === 'hoodie') { ctx.fillStyle = '#1c1f1e'; ctx.fillRect(X(23.8), Y(31.4), 4, (29 / def.h) * H); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(X(24), Y(33.4), X(4.2), (2.8 / def.h) * H, 0, Math.PI, 2 * Math.PI); ctx.fill(); }
      if (p.kind === 'socks') { ctx.fillStyle = p.trim ?? '#1e4d3a'; ctx.fillRect(X(6), Y(28), X(6), (2.2 / def.h) * H); ctx.fillRect(X(6), Y(24.8), X(6), (0.8 / def.h) * H); }
      if (p.kind === 'cap') { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(15), Y(24)); ctx.lineTo(X(15), Y(9.5)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(6), Y(19)); ctx.quadraticCurveTo(X(10), Y(12), X(10), Y(9.5)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(24), Y(19)); ctx.quadraticCurveTo(X(20), Y(12), X(20), Y(9.5)); ctx.stroke(); ctx.fillStyle = p.trim ?? base; pathPts(ctx, [[3.2, 10], [10, 9.2], [15, 3], [20, 9.2], [26.8, 10], [20, 8], [15, 2.4], [10, 8]], W, H, def.w, def.h); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.arc(X(15), Y(23.4), 6, 0, 7); ctx.fill(); }
      if (p.patch) { ctx.fillStyle = p.patch; const [px, py] = p.patchAt ?? [def.w * 0.66, def.h * 0.68]; ctx.fillRect(X(px), Y(py), (3 / def.w) * W, (1.4 / def.h) * H); }
    },
  });
  return obj;
}

// shoe v2: inflated upper over extruded sole/midsole
export function shoe2(p = {}) {
  const g = new THREE.Group();
  const W = 10;
  const sole = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(shoeProfile('sole')), { depth: W - 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 3, curveSegments: 6 }), plain(p.sole ?? '#1e4d3a', { roughness: 0.75 }));
  // shoe lies on its side: profile plane = XY seen from camera; depth along Z
  g.add(sole);
  const mid = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(shoeProfile('mid')), { depth: W - 1.4, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.5, bevelSegments: 6, curveSegments: 6 }), new THREE.MeshPhysicalMaterial({ color: col(p.mid ?? '#f7f6f0'), roughness: 0.55, clearcoat: 0.2 }));
  mid.position.z = 0.1; g.add(mid);
  // midsole accent line
  const ml = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom([[3, 2.2], [12, 1.9], [20, 1.95], [25, 2.25], [24.8, 2.55], [20, 2.3], [12, 2.3], [3.1, 2.65]]), { depth: 0.1, bevelEnabled: false }), plain(p.midAccent ?? p.accent ?? '#1e4d3a', { roughness: 0.4 }));
  ml.position.z = W - 0.25 + 0.48; if (p.midline) g.add(ml);
  const up = shoeProfile('upper').map(([x, y]) => [x + 0.8, y]);
  const upPts = smoothPts(up);
  const w = 31, h = 15;
  const upper = inflated({
    w, h, H: 4.4, blur: 26, wrinkle: 0.05, seed: 8, normal: 'mesh', normalRepeat: [6, 3], normalStrength: 2.2, rough: 0.7, sheen: 0.4,
    mask: (ctx, Wc, Hc) => { pathPts(ctx, upPts, Wc, Hc, w, h); ctx.fill(); },
    paint: (ctx, Wc, Hc) => {
      const X = (x) => (x / w) * Wc, Y = (y) => Hc - (y / h) * Hc;
      ctx.fillStyle = p.upper ?? '#f5f3ec'; ctx.fillRect(0, 0, Wc, Hc);
      // toe cap panel
      ctx.fillStyle = p.toe ?? p.panel ?? 'rgba(0,0,0,0.06)'; pathPts(ctx, smoothPts([[22.5, 2.4], [30.2, 3.1], [29.8, 5.6], [27.2, 6.6], [24.2, 5.2]]), Wc, Hc, w, h); ctx.fill();
      // heel counter
      ctx.fillStyle = p.heel ?? p.accent ?? '#1e4d3a'; pathPts(ctx, smoothPts([[0, 2.6], [4.6, 2.6], [5.2, 6.2], [3.6, 10.6], [1.8, 13.2], [0.2, 11.6]]), Wc, Hc, w, h); ctx.fill();
      // accent swoop (own graphic)
      ctx.fillStyle = p.accent ?? '#1e4d3a'; pathPts(ctx, smoothPts([[7, 3.8], [14, 3.2], [21, 3.4], [26.4, 4.4], [24.4, 5.4], [18.6, 5.8], [13.4, 7.6], [10.6, 10.2], [9, 9.2], [11, 6.6]]), Wc, Hc, w, h); ctx.fill();
      if (p.accent2) { ctx.fillStyle = p.accent2; pathPts(ctx, smoothPts([[9.6, 4.6], [16, 4.2], [22, 4.4], [20, 5.0], [14.8, 5.6], [11.2, 7.6], [10.6, 6.4]]), Wc, Hc, w, h); ctx.fill(); }
      // collar shadow
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; pathPts(ctx, smoothPts([[2.6, 12.4], [6, 11.2], [10, 11.6], [12.2, 12.6], [9.6, 13.0], [5.4, 12.9]]), Wc, Hc, w, h); ctx.fill();
      // eyelets
      ctx.fillStyle = p.eyelets ?? '#1c1f1e';
      [[13.2, 11.6], [15.2, 10.2], [17.3, 9.0], [19.4, 8.1], [21.4, 7.4]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(X(x), Y(y), 7, 0, 7); ctx.fill(); });
      // stitch lines
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6;
      pathPts(ctx, smoothPts([[22.5, 2.6], [30, 3.3], [29.6, 5.4], [27, 6.4], [24.2, 5.0]]), Wc, Hc, w, h); ctx.stroke();
      ctx.setLineDash([]);
    },
  });
  upper.position.set(-0.8, 0, W - 1.1);
  upper.geometry.translate(w / 2, h / 2, 0);
  // laces on top edge
  const lacePts = [[13.2, 11.6], [15.2, 10.2], [17.3, 9.0], [19.4, 8.1], [21.4, 7.4]];
  lacePts.forEach(([x, y]) => {
    const pts = [new THREE.Vector3(x - 0.6, y + 0.1, W + 2.4), new THREE.Vector3(x + 0.2, y + 0.9, W + 1.2), new THREE.Vector3(x + 0.9, y + 1.2, W - 0.4)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.26, 8), plain(p.laces ?? '#f5f3ec', { roughness: 0.8 })));
  });
  // body volume under the upper (so shadows look right)
  const vol = new THREE.Mesh(new THREE.ExtrudeGeometry(shapeFrom(shoeProfile('upper')), { depth: W - 1.5, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.0, bevelSegments: 1 }), plain(p.upper ?? '#f5f3ec', { roughness: 0.8 }));
  vol.scale.set(0.985, 0.97, 1); vol.position.set(0.25, 0.1, 0.3); g.add(vol);
  g.add(upper);
  return g;
}

export function bag2(p = {}) {
  const g = new THREE.Group();
  const backpackKind = p.kind === 'backpack';
  const w = backpackKind ? 32 : 78, h = backpackKind ? 46 : 34;
  const H = backpackKind ? 9 : 13;
  const r = backpackKind ? 7 : 12;
  const body = inflated({
    w, h, H, blur: backpackKind ? 30 : 40, wrinkle: 0.05, seed: 2, normal: 'knit', normalRepeat: [w / 4, h / 4], rough: 0.72, sheen: 0.35,
    mask: (ctx, W, Hc) => { const s = W / w; ctx.beginPath(); ctx.roundRect(0.6 * s, 0.6 * s, W - 1.2 * s, Hc - 1.2 * s, r * s); ctx.fill(); },
    paint: (ctx, W, Hc) => {
      const s = W / w;
      ctx.fillStyle = p.color ?? '#1e4d3a'; ctx.fillRect(0, 0, W, Hc);
      if (p.panel) { ctx.fillStyle = p.panel; if (backpackKind) ctx.fillRect(0, Hc * 0.42, W, Hc); else { ctx.beginPath(); ctx.moveTo(W * 0.56, 0); ctx.lineTo(W, 0); ctx.lineTo(W, Hc); ctx.lineTo(W * 0.66, Hc); ctx.closePath(); ctx.fill(); } }
      if (p.stripe) { ctx.fillStyle = p.stripe; if (backpackKind) ctx.fillRect(0, Hc * 0.4, W, 1.2 * s); else { ctx.beginPath(); ctx.moveTo(W * 0.53, 0); ctx.lineTo(W * 0.555, 0); ctx.lineTo(W * 0.655, Hc); ctx.lineTo(W * 0.63, Hc); ctx.closePath(); ctx.fill(); } }
      ctx.strokeStyle = '#121413'; ctx.lineWidth = 0.9 * s; ctx.lineCap = 'round';
      if (backpackKind) { ctx.beginPath(); ctx.arc(W / 2, Hc * 0.52, W * 0.42, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W * 0.18, Hc * 0.66); ctx.lineTo(W * 0.82, Hc * 0.66); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(W * 0.08, Hc * 0.3); ctx.lineTo(W * 0.92, Hc * 0.3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W * 0.08, Hc * 0.72); ctx.lineTo(W * 0.92, Hc * 0.72); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(2.2 * s, 2.2 * s, W - 4.4 * s, Hc - 4.4 * s, (r - 1.6) * s); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = p.patch ?? '#d7f24a'; ctx.fillRect(backpackKind ? W * 0.42 : W * 0.16, backpackKind ? Hc * 0.74 : Hc * 0.46, 7 * s, 2.6 * s);
    },
  });
  g.add(body);
  const pull = (x, y) => { const m = new THREE.Mesh(new RoundedBoxGeometry(1.2, 3.2, 0.5, 3, 0.2), plain('#121413', { metalness: 0.3, roughness: 0.4 })); m.position.set(x, y, H + 0.6); g.add(m); };
  if (backpackKind) { pull(-12, 9); pull(9, -6.2); } else { pull(28, h * 0.2 - 1.5); pull(-24, -h * 0.22); }
  // handle
  const hp = []; for (let i = 0; i <= 30; i++) { const t = i / 30; hp.push(new THREE.Vector3(-8 + t * 16, (backpackKind ? h / 2 - 2 : 0) + Math.sin(t * Math.PI) * 3.6, H + 0.9 + Math.sin(t * Math.PI) * 0.6)); }
  const hm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 60, 0.85, 12), plain(p.handle ?? '#151716', { roughness: 0.6 })); hm.scale.z = 0.7; g.add(hm);
  return g;
}

export function wristband2(p = {}) {
  const g = new THREE.Group();
  const terry = noiseNormal(256, 3, 1, 9, 'terry'); terry.repeat.set(p.head ? 40 : 16, 3);
  const R = p.head ? 9.5 : 4.0, Hh = p.head ? 5 : 7.5, T = p.head ? 0.7 : 1.1;
  const prof = [];
  const rr = T / 2;
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; prof.push(V2(R + rr + Math.cos(a) * rr, Hh / 2 + Math.sin(a) * (Hh / 2))); }
  for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + (i / 12) * Math.PI; prof.push(V2(R + rr + Math.cos(a) * rr, Hh / 2 + Math.sin(a) * (Hh / 2))); }
  const geo = new THREE.LatheGeometry(prof, 128);
  const tex = canvasTex(1024, 256, (ctx, w, h) => { ctx.fillStyle = p.color ?? '#f5f3ec'; ctx.fillRect(0, 0, w, h); if (p.stripe) { ctx.fillStyle = p.stripe; ctx.fillRect(0, h * 0.44, w, h * 0.12); } if (p.patch) { ctx.fillStyle = p.patch; ctx.fillRect(w * 0.47, h * 0.3, w * 0.06, h * 0.4); } });
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 1, normalMap: terry, normalScale: new THREE.Vector2(1.2, 1.2), sheen: 1, sheenRoughness: 0.8, sheenColor: col('#ffffff'), side: THREE.DoubleSide }));
  m.rotation.x = Math.PI / 2;
  g.add(m);
  return g;
}
Object.assign(builders, { inflated, garment2, shoe2, bag2, wristband2 });
