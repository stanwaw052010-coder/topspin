import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as M from './models.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

function buildScene(job) {
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = job.view?.env ?? 0.85;

  const group = new THREE.Group();
  const items = Array.isArray(job.items) ? job.items : [{ kind: job.kind, params: job.params || {} }];
  for (const it of items) {
    const builder = M.builders[it.kind];
    if (!builder) throw new Error('unknown kind ' + it.kind);
    const obj = builder(it.params || {});
    const holder = new THREE.Group();
    holder.add(obj);
    if (it.rot) holder.rotation.set(...it.rot.map((d) => THREE.MathUtils.degToRad(d)), it.order || 'ZYX');
    if (it.scale) holder.scale.setScalar(it.scale);
    if (it.mirror) holder.scale.x *= -1;
    holder.updateMatrixWorld(true);
    // drop to ground
    const bb = new THREE.Box3().setFromObject(holder);
    holder.position.z -= bb.min.z;
    if (it.pos) { holder.position.x += it.pos[0]; holder.position.y += it.pos[1]; holder.position.z += it.pos[2] || 0; }
    group.add(holder);
  }
  const v = job.view || {};
  if (v.rot) group.rotation.set(...v.rot.map((d) => THREE.MathUtils.degToRad(d)), v.order || 'ZYX');
  group.updateMatrixWorld(true);
  let bb = new THREE.Box3().setFromObject(group);
  group.position.z -= bb.min.z;
  const c = bb.getCenter(new THREE.Vector3());
  group.position.x -= c.x; group.position.y -= c.y;
  if (v.offset) { group.position.x += v.offset[0]; group.position.y += v.offset[1]; }
  group.updateMatrixWorld(true);
  bb = new THREE.Box3().setFromObject(group);
  scene.add(group);

  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.userData.noReceive; } });

  // shadow catcher
  if ((v.shadow ?? 0.2) > 0) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: v.shadow ?? 0.2 }));
    ground.receiveShadow = true;
    ground.userData.noReceive = false;
    scene.add(ground);
  }

  const key = new THREE.DirectionalLight(0xffffff, v.key ?? 1.25);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  const size = bb.getSize(new THREE.Vector3());
  const ext = Math.max(size.x, size.y) * 0.9 + 20;
  Object.assign(key.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 800 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 2;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xfff6e8, v.fill ?? 0.35);
  fill.position.set(60, -40, 80);
  scene.add(fill);

  return { scene, group, bb, key };
}

window.renderJob = async (job) => {
  const v = job.view || {};
  const [W, H] = v.size || [1200, 1200];
  renderer.setSize(W, H, false);
  const { scene, bb, key } = buildScene(job);
  const fov = v.fov ?? 20;
  const cam = new THREE.PerspectiveCamera(fov, W / H, 1, 5000);
  const size = bb.getSize(new THREE.Vector3());
  const margin = v.margin ?? 0.12;
  const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const hx = size.x / 2, hy = size.y / 2;
  let d = Math.max(hy / t, hx / (t * (W / H))) * (1 + margin) + size.z;
  d /= v.zoom ?? 1;
  const tilt = THREE.MathUtils.degToRad(v.tilt ?? 0);
  const look = new THREE.Vector3(v.look?.[0] ?? 0, v.look?.[1] ?? 0, size.z * 0.4);
  if (v.focus) {
    let f = null; scene.traverse((o) => { if (o.name === v.focus && !f) f = o; });
    if (f) { const wp = new THREE.Vector3(); f.getWorldPosition(wp); look.set(wp.x + (v.focusOffset?.[0] ?? 0), wp.y + (v.focusOffset?.[1] ?? 0), wp.z); }
  }
  cam.position.set(look.x, look.y - d * Math.sin(tilt), look.z + d * Math.cos(tilt));
  cam.up.set(0, 1, 0);
  cam.lookAt(look);

  const lightDir = new THREE.Vector3(...(v.light || [-0.32, 0.5, 1.3])).normalize();
  const lightDist = 400;
  const passes = v.passes ?? 24;
  const soft = v.soft ?? 0.2;
  const acc = new Float32Array(W * H * 4);
  const px = new Uint8Array(W * H * 4);
  const gl = renderer.getContext();
  // stable pseudo random
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < passes; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * soft;
    const jitter = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
    const dir = lightDir.clone().add(jitter).normalize();
    key.position.copy(dir.multiplyScalar(lightDist));
    key.target.position.set(0, 0, 0);
    const jx = rnd() - 0.5, jy = rnd() - 0.5;
    cam.setViewOffset(W, H, jx, jy, W, H);
    renderer.render(scene, cam);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let k = 0; k < px.length; k++) acc[k] += px[k];
  }
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const ctx = out.getContext('2d');
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const si = ((H - 1 - y) * W + x) * 4, di = (y * W + x) * 4;
      const a = acc[si + 3] / passes;
      const inv = a > 0 ? 255 / a : 0;
      img.data[di] = Math.min(255, (acc[si] / passes) * inv);
      img.data[di + 1] = Math.min(255, (acc[si + 1] / passes) * inv);
      img.data[di + 2] = Math.min(255, (acc[si + 2] / passes) * inv);
      img.data[di + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); const m = Array.isArray(o.material) ? o.material : [o.material]; m.forEach((mm) => { for (const k in mm) if (mm[k] && mm[k].isTexture) mm[k].dispose(); mm.dispose(); }); } });
  return out.toDataURL('image/png');
};
window.ready = true;
