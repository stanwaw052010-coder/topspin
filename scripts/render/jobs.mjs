// Generates render jobs from the product catalogue + editorial art.
import { seedProducts } from '../../lib/data/products.ts';

const OUT = 'public/img/p/';
const A = 'public/img/art/';
const S = 1200;
const view = (o = {}) => ({ size: [S, S], passes: 22, ...o });
const jobs = [];
const add = (out, spec) => jobs.push({ out, ...spec });

function racketParams(p) {
  const l = p.look || {};
  const sp = p.specs;
  return { ...l, head: sp.head, length: l.length ?? sp.length, pattern: l.pattern ?? sp.pattern, beam: l.beamD ?? 2.3 };
}

for (const p of seedProducts) {
  const l = p.look || {};
  const f = (i) => `${OUT}${p.slug}-${i}.webp`;
  switch (p.type) {
    case 'tennis-racket':
    case 'junior-racket': {
      const rp = racketParams(p);
      add(f(1), { kind: 'racket', params: rp, view: view({ rot: [0, 0, -36], margin: 0.06 }) });
      if (p.type === 'tennis-racket') {
        add(f(2), { items: [{ kind: 'racket', params: rp, rot: [0, 64, 0] }], view: view({ rot: [0, 0, -28], tilt: 34, margin: 0.08 }) });
        add(f(3), { kind: 'racket', params: rp, view: view({ rot: [0, 0, -36], focus: 'focus-head', zoom: 1.9, tilt: 28 }) });
        add(f(4), { items: [{ kind: 'racket', params: rp, rot: [0, 0, 0] }, { kind: 'ball', params: {}, pos: [15, 24, 0] }, { kind: 'ball', params: { rx: 2, ry: 1 }, pos: [19.5, 29.5, 0] }], view: view({ rot: [0, 0, -50], margin: 0.08 }) });
      } else {
        add(f(2), { items: [{ kind: 'racket', params: rp }, { kind: 'ball', params: {}, pos: [13, 20, 0] }], view: view({ rot: [0, 0, -50], margin: 0.08 }) });
      }
      break;
    }
    case 'padel-racket':
      add(f(1), { kind: 'padel', params: l, view: view({ rot: [0, 0, -24], margin: 0.08 }) });
      add(f(2), { items: [{ kind: 'padel', params: l, rot: [0, 58, 0] }], view: view({ rot: [0, 0, -18], tilt: 34, margin: 0.1 }) });
      add(f(3), { items: [{ kind: 'padel', params: l }, { kind: 'ball', params: {}, pos: [19, 10, 0] }, { kind: 'ball', params: { rx: 1.4 }, pos: [21, 17, 0] }], view: view({ rot: [0, 0, -40], margin: 0.08 }) });
      break;
    case 'string-set':
      add(f(1), { kind: 'coil', params: l, view: view({ margin: 0.14 }) });
      add(f(2), { kind: 'coil', params: { ...l, seed: 9 }, view: view({ tilt: 42, zoom: 1.25 }) });
      break;
    case 'string-reel':
      add(f(1), { kind: 'reel', params: { ...l, metal: 0.1 }, view: view({ tilt: 36, margin: 0.18 }) });
      add(f(2), { items: [{ kind: 'reel', params: l }, { kind: 'coil', params: { ...l, R: 7, loops: 12 }, pos: [17, -6, 0] }], view: view({ tilt: 24, margin: 0.12 }) });
      break;
    case 'balls':
    case 'padel-balls': {
      if (p.specs.count === 72) {
        add(f(1), { items: [0, 1, 2].map((i) => ({ kind: 'can', params: l, pos: [0, i * 8.2, 0] })).concat([{ kind: 'ball', params: {}, pos: [20, -6, 0] }, { kind: 'ball', params: { rx: 2 }, pos: [24, 1, 0] }]), view: view({ rot: [0, 0, 18], margin: 0.1 }) });
      } else {
        add(f(1), { items: [{ kind: 'can', params: { ...l, balls: p.specs.count } }, { kind: 'ball', params: {}, pos: [4, -9, 0] }, { kind: 'ball', params: { rx: 2.2, ry: 0.4 }, pos: [11.2, -8, 0] }], view: view({ rot: [0, 0, 18], margin: 0.12 }) });
      }
      add(f(2), { items: [{ kind: 'ball', params: {}, pos: [0, 0, 0] }, { kind: 'ball', params: { rx: 2.1, ry: 1.1 }, pos: [6.9, 0.6, 0] }, { kind: 'ball', params: { rx: 0.7, rz: 2 }, pos: [3.4, 5.9, 0] }], view: view({ tilt: 20, margin: 0.4 }) });
      break;
    }
    case 'stage-balls':
      add(f(1), { items: [{ kind: 'ball', params: l, pos: [0, 0, 0] }, { kind: 'ball', params: { ...l, rx: 2.1, ry: 1.1 }, pos: [6.9, 0.6, 0] }, { kind: 'ball', params: { ...l, rx: 0.7, rz: 2 }, pos: [3.4, 5.9, 0] }], view: view({ tilt: 20, margin: 0.4 }) });
      add(f(2), { kind: 'ball', params: { ...l, rx: 1.2, ry: 2.4 }, view: view({ margin: 0.9, tilt: 10 }) });
      break;
    case 'shoes':
      add(f(1), { kind: 'shoe2', params: l, view: view({ rot: [0, 0, 4], margin: 0.1 }) });
      add(f(2), { items: [{ kind: 'shoe2', params: l, rot: [0, 0, 0] }, { kind: 'shoe2', params: l, mirror: true, pos: [3, -13, 0] }], view: view({ rot: [0, 0, -14], tilt: 18, margin: 0.1 }) });
      break;
    case 'polo': case 'tee': case 'shorts': case 'skirt': case 'dress': case 'hoodie': case 'socks':
      add(f(1), { kind: 'garment2', params: l, view: view({ margin: 0.1 }) });
      add(f(2), { kind: 'garment2', params: { ...l, seed: 11 }, view: view({ rot: [0, 0, -7], zoom: 1.9, tilt: 22 }) });
      break;
    case 'racket-bag': case 'backpack':
      add(f(1), { kind: 'bag2', params: l, view: view({ tilt: 18, margin: 0.1, rot: [0, 0, p.type === 'backpack' ? 0 : -8] }) });
      add(f(2), { kind: 'bag2', params: l, view: view({ tilt: 44, margin: 0.1, rot: [0, 0, p.type === 'backpack' ? 18 : 24] }) });
      break;
    case 'overgrip':
      add(f(1), { kind: 'overgrips', params: l, view: view({ tilt: 26, margin: 0.18 }) });
      add(f(2), { kind: 'overgrips', params: l, view: view({ tilt: 52, zoom: 1.35, rot: [0, 0, 40] }) });
      break;
    case 'dampener':
      add(f(1), { kind: 'dampeners', params: l, view: view({ tilt: 22, margin: 0.5 }) });
      add(f(2), { kind: 'dampeners', params: l, view: view({ tilt: 48, margin: 0.4, rot: [0, 0, 30] }) });
      break;
    case 'wristband':
      add(f(1), { items: [{ kind: 'wristband2', params: l }, { kind: 'wristband2', params: l, pos: [10.5, -3, 0] }], view: view({ tilt: 34, margin: 0.18 }) });
      add(f(2), { kind: 'wristband2', params: l, view: view({ tilt: 60, margin: 0.3 }) });
      break;
    case 'headband':
      add(f(1), { kind: 'wristband2', params: l, view: view({ tilt: 30, margin: 0.14 }) });
      add(f(2), { kind: 'wristband2', params: l, view: view({ tilt: 62, margin: 0.14 }) });
      break;
    case 'bottle':
      add(f(1), { kind: 'bottle', params: l, view: view({ rot: [0, 0, 28], margin: 0.14 }) });
      add(f(2), { kind: 'bottle', params: l, view: view({ rot: [0, 0, -12], tilt: 30, margin: 0.14 }) });
      break;
    case 'towel':
      add(f(1), { kind: 'towel', params: l, view: view({ tilt: 24, margin: 0.12, rot: [0, 0, -10] }) });
      add(f(2), { kind: 'towel', params: l, view: view({ tilt: 48, margin: 0.1, rot: [0, 0, 20] }) });
      break;
    case 'gift-card':
      add(f(1), { items: [{ kind: 'giftcard', params: { label: '' }, rot: [0, 0, -10] }], view: view({ margin: 0.12 }) });
      add(f(2), { items: [{ kind: 'giftcard', params: { color: '#1c1f1e' }, rot: [0, 0, 14], pos: [6, 4, 0] }, { kind: 'giftcard', params: {}, rot: [0, 0, -8] }, { kind: 'ball', params: {}, pos: [-9, -8, 0] }], view: view({ margin: 0.1 }) });
      break;
    default:
      console.warn('no renderer for', p.type, p.slug);
  }
}

/* ---------- editorial art ---------- */
const brandRacket = { stops: [[0, '#0f241b'], [0.5, '#1e4d3a'], [0.62, '#1e4d3a'], [0.66, '#d7f24a'], [0.7, '#1e4d3a'], [1, '#24563f']], finish: 'gloss', grip: '#f2f0e8', gripStripe: 'rgba(0,0,0,0.1)', strings: '#f1efe8', bumper: '#0f241b', cap: '#d7f24a' };
add(A + 'hero-racket.webp', { kind: 'racket', params: brandRacket, view: { size: [1800, 1800], passes: 32, rot: [0, 0, -38], margin: 0.04, shadow: 0.32, soft: 0.16 } });
add(A + 'hero-ball.webp', { kind: 'ball', params: { rx: 0.9, ry: 0.2, rz: 0.5 }, view: { size: [800, 800], passes: 32, margin: 0.06, shadow: 0 } });
add(A + 'ball-shadowless-2.webp', { kind: 'ball', params: { rx: 2.4, ry: 1.2, rz: 0.1 }, view: { size: [600, 600], passes: 24, margin: 0.06, shadow: 0 } });
add(A + 'stringbed.webp', { kind: 'racket', params: { ...brandRacket, strings: '#d7f24a', pattern: '16x19' }, view: { size: [1600, 1200], passes: 28, rot: [0, 0, -20], focus: 'focus-head', zoom: 2.9, tilt: 34, shadow: 0.3 } });
add(A + 'finder-trio.webp', { items: [
  { kind: 'racket', params: seedProducts.find((p) => p.slug === 'wilson-blade-98-16x19-v9').look, rot: [0, 0, 22], pos: [-22, 0, 0] },
  { kind: 'racket', params: seedProducts.find((p) => p.slug === 'babolat-pure-aero-2023').look, rot: [0, 0, 0], pos: [0, 4, 3] },
  { kind: 'racket', params: seedProducts.find((p) => p.slug === 'head-speed-mp-2024').look, rot: [0, 0, -22], pos: [22, 0, 6] },
], view: { size: [1600, 1400], passes: 26, margin: 0.06, shadow: 0.28 } });
add(A + 'padel-hero.webp', { items: [
  { kind: 'padel', params: seedProducts.find((p) => p.slug === 'bullpadel-vertex-04').look, rot: [0, 0, -28] },
  { kind: 'padel', params: seedProducts.find((p) => p.slug === 'nox-ml10-pro-cup').look, rot: [0, 0, 24], pos: [24, 6, 4] },
  { kind: 'ball', params: {}, pos: [10, -26, 0] }, { kind: 'ball', params: { rx: 2 }, pos: [17, -24, 0] },
], view: { size: [1600, 1400], passes: 26, margin: 0.06, shadow: 0.28 } });
add(A + 'kids-hero.webp', { items: [
  { kind: 'racket', params: { ...seedProducts.find((p) => p.slug === 'babolat-bfly-21').look, length: 53.3 }, rot: [0, 0, -30] },
  { kind: 'ball', params: { color: '#d8432f', color2: '#e3c624' }, pos: [16, -12, 0] },
  { kind: 'ball', params: { color: '#e9822a', color2: '#e3c624', rx: 2 }, pos: [23.5, -9, 0] },
  { kind: 'ball', params: { color: '#d6ec3c', dot: '#2fa04b', rx: 1 }, pos: [19, -4, 0] },
], view: { size: [1400, 1400], passes: 26, margin: 0.08, shadow: 0.26 } });
add(A + 'season-flatlay.webp', { items: [
  { kind: 'racket', params: seedProducts.find((p) => p.slug === 'wilson-pro-staff-97-v14').look, rot: [0, 0, -62], pos: [-6, 8, 0] },
  { kind: 'shoe2', params: seedProducts.find((p) => p.slug === 'asics-gel-resolution-9').look, rot: [0, 0, 12], pos: [38, -8, 0] },
  { kind: 'garment2', params: seedProducts.find((p) => p.slug === 'nike-court-advantage-polo').look, rot: [0, 0, -8], pos: [-44, -12, 0] },
  { kind: 'ball', params: {}, pos: [18, 20, 0] }, { kind: 'ball', params: { rx: 2 }, pos: [25, 22, 0] },
  { kind: 'overgrips', params: { colors: ['#f2f0e8', '#d7f24a', '#1e4d3a'] }, pos: [46, 20, 0] },
], view: { size: [2000, 1250], passes: 26, margin: 0.04, shadow: 0.26 } });
add(A + 'strings-trio.webp', { items: [
  { kind: 'coil', params: { color: '#2fa04b', seed: 3 }, pos: [-12, 0, 0] },
  { kind: 'coil', params: { color: '#a5abae', seed: 4 }, pos: [8, 6, 0.5] },
  { kind: 'coil', params: { color: '#e6dcc2', seed: 5 }, pos: [4, -12, 1] },
], view: { size: [1400, 1200], passes: 24, margin: 0.08, tilt: 18, shadow: 0.24 } });
add(A + 'clubs-box.webp', { items: [0, 1, 2, 3].map((i) => ({ kind: 'can', params: { band: '#1e4d3a', accent: '#d7f24a', body: '#f2f0e8' }, pos: [0, i * 8.2, 0] })).concat([[20, -2], [26.5, 0], [22, 5.5], [29, 6], [24.5, 11.5]].map(([x, y], i) => ({ kind: 'ball', params: { rx: i, ry: i * 0.7 }, pos: [x, y, 0] }))), view: { size: [1600, 1200], passes: 24, rot: [0, 0, 14], margin: 0.08, shadow: 0.26 } });
add(A + 'gift-duo.webp', { items: [{ kind: 'giftcard', params: { color: '#1c1f1e' }, rot: [0, 0, 14], pos: [6, 4, 0] }, { kind: 'giftcard', params: {}, rot: [0, 0, -8] }], view: { size: [1200, 1000], passes: 24, margin: 0.08 } });
add(A + 'grip-macro.webp', { kind: 'racket', params: brandRacket, view: { size: [1400, 1000], passes: 24, rot: [0, 0, -70], focus: 'focus-throat', zoom: 2.4, tilt: 36 } });

export { jobs };
