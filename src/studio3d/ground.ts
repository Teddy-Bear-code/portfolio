import * as T from 'three';
import type { Season } from '../lib/season';
import { Kit, compact } from './kit';

// 房子外面的院子：草地、樹、踏腳石和籬笆，跟著季節換，晚上會點燈
// 樹蔭、房子的影子和踏腳石旁的花草都畫在同一張地面貼圖上，植物合併成一個，整個院子只多畫幾次

/** 院子地面的高度，也是房間底座的底部 */
export const GROUND_Y = -0.33;
const RADIUS = 30;

type Look = { grass: string; dots: string[]; leaf: string[]; bush: string; rock: string; path: string; flower: string[]; lights: string[] };
const LOOK: Record<Season, Look> = {
  spring: { grass: '#bfdca6', dots: ['#acd092', '#d2ebba', '#f9d3de'], leaf: ['#f6bccd', '#fad2dc', '#efaabd'], bush: '#a3cf98', rock: '#c0c3cd', path: '#ddd6c8', flower: ['#ffffff', '#f48fab', '#ffd97a'], lights: ['#ffd9a0', '#ffc6d3'] },
  summer: { grass: '#a5d392', dots: ['#90c57f', '#b9e0a6', '#9bcd89'], leaf: ['#79c081', '#8fcd92', '#69b273'], bush: '#7fc286', rock: '#bcc0cc', path: '#dcd6c6', flower: ['#ffffff', '#ffe08a', '#a9c3ea'], lights: ['#e9ff9a'] },
  autumn: { grass: '#e0c48d', dots: ['#d1ad6f', '#e6b06a', '#d98d5c'], leaf: ['#e8a25f', '#df8455', '#efbd6c'], bush: '#dba061', rock: '#c1bdbb', path: '#dccfb8', flower: ['#d96a4c', '#e8a04a', '#c25a3c'], lights: ['#ffc56e', '#ffa44f'] },
  winter: { grass: '#f7faff', dots: ['#e6eef9', '#ffffff', '#edf3fb'], leaf: ['#74a894', '#6a9e8a'], bush: '#fdfeff', rock: '#dfe6f0', path: '#d3dcea', flower: [], lights: ['#ffd27a', '#ff8f7d', '#8fd0ff', '#a8e6b0'] },
};
/** 樹：x、z、大小。只種在房子後面和兩側後方，轉動房間時才不會擋住裡面 */
const TREES: [number, number, number][] = [[-5.3, -3.4, 1.65], [-2.4, -5.3, 1.85], [1.5, -5.5, 1.65], [5, -4.9, 1.75], [-6.4, 0.5, 1.3], [-8.4, -2.6, 1.6], [8.4, -6, 1.7]];
const LAMPS: [number, number][] = [[-4.3, 3.2], [4.5, -2.5], [-0.9, 4.1]];

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export interface Ground { root: T.Group; update: (dt: number) => void; setNight: (n: number) => void; dispose: () => void }

export function makeGround(k: Kit, season: Season, small: boolean): Ground {
  const look = LOOK[season];
  const winter = season === 'winter';
  const root = new T.Group();
  const props = k.group(root);
  const junk: { dispose: () => void }[] = [];
  const r = rng(17);
  const glow: { x: number; y: number; z: number; s: number; c: string }[] = [];

  // ---- 植物和小東西
  const Y = GROUND_Y;
  const lump = (x: number, y: number, z: number, s: number, c: string, flat = 1) => {
    k.mesh(new T.SphereGeometry(s, s > 0.3 ? 14 : 8, s > 0.3 ? 9 : 5), c, x, y, z, props).scale.y = flat;
  };
  const pine = (x: number, z: number, s: number, lit: boolean) => {
    k.cyl(props, 0.09 * s, 0.12 * s, 0.5 * s, '#93704f', x, Y, z, 10);
    [[0.85, 1.05, 0.35], [0.66, 0.9, 0.95], [0.45, 0.8, 1.5]].forEach(([w, h, y], i) => {
      k.mesh(new T.ConeGeometry(w * s, h * s, 16), look.leaf[i % 2], x, Y + (y + h / 2) * s, z, props);
      k.mesh(new T.ConeGeometry(w * s * 0.74, h * s * 0.72, 16), '#fdfeff', x, Y + (y + h * 0.66 + 0.02) * s, z, props);
      if (lit) for (let q = 0; q < 9 - i * 2; q++) {
        const a = (q / (9 - i * 2)) * 6.283 + i;
        glow.push({ x: x + Math.cos(a) * w * s * 0.97, y: Y + (y + 0.05) * s, z: z + Math.sin(a) * w * s * 0.97, s: 0.055, c: look.lights[q % look.lights.length] });
      }
    });
  };
  const tree = (x: number, z: number, s: number, i: number) => {
    if (winter) { pine(x, z, s, i !== 5); return; }
    k.cyl(props, 0.09 * s, 0.14 * s, 1.1 * s, '#a07a56', x, Y, z, 10);
    [[0, 1.65, 0, 0.72], [0.5, 1.4, 0.15, 0.5], [-0.48, 1.45, -0.1, 0.52], [0.05, 1.35, 0.42, 0.48], [0.1, 2.12, -0.05, 0.46]]
      .forEach(([a, b, d, q], j) => lump(x + a * s, Y + b * s, z + d * s, q * s, look.leaf[(j + i) % 3]));
    // 春天樹下掛紙燈籠，秋天掛小燈
    if (season !== 'summer') for (const [a, b, d] of [[0.62, 0.78, 0.3], [-0.38, 0.7, 0.3], [0.12, 0.62, 0.6]]) {
      k.cyl(props, 0.009, 0.009, 0.42 * s, '#8a7a6a', x + a * s, Y + b * s, z + d * s, 5);
      glow.push({ x: x + a * s, y: Y + b * s, z: z + d * s, s: season === 'spring' ? 0.12 : 0.075, c: look.lights[i % 2] });
    }
  };
  TREES.forEach(([x, z, s], i) => tree(x, z, s, i));
  for (const [x, z, s] of [[-4.5, 1.9, 1.05], [4.5, 1.5, 0.95], [-3.4, 4.5, 0.85], [0.2, 4.4, 0.75], [5.9, 3.2, 1], [-6.6, 3.6, 1.1]]) {
    lump(x, Y + 0.16 * s, z, 0.36 * s, look.bush, 0.82);
    lump(x + 0.34 * s, Y + 0.11 * s, z + 0.1 * s, 0.25 * s, look.bush, 0.82);
    lump(x - 0.3 * s, Y + 0.1 * s, z + 0.14 * s, 0.21 * s, look.bush, 0.82);
  }
  for (const [x, z, s] of [[-4.1, 2.75, 0.2], [4.35, 2.5, 0.24], [3.1, 5.6, 0.17]]) k.mesh(new T.DodecahedronGeometry(s, 0), look.rock, x, Y + s * 0.35, z, props).rotation.set(x, z, 1);
  const stones = Array.from({ length: 8 }, (_, i) => [1.75 + i * 0.32 + Math.sin(i * 1.4) * 0.14, 3.4 + i * 0.8]);
  stones.forEach(([x, z], i) => { k.cyl(props, 0.33 + (i % 3) * 0.04, 0.4, 0.05, look.path, x, Y - 0.01, z, 22).scale.z = 0.82; });
  const fence = k.group(props, -5.6, Y, 4.6, -0.16);
  for (let i = 0; i < 8; i++) k.box(fence, 0.1, 0.55 + (i % 2) * 0.05, 0.05, '#fffaf0', i * 0.31, 0, 0, 0.022);
  for (const y of [0.13, 0.35]) k.box(fence, 2.35, 0.07, 0.035, '#fffaf0', 1.08, y, -0.03, 0.014);
  for (const [x, z] of LAMPS) {
    k.cyl(props, 0.035, 0.05, 1.15, '#45425f', x, Y, z, 10);
    k.cyl(props, 0.13, 0.05, 0.05, '#45425f', x, Y + 1.13, z, 14);
    k.mesh(new T.ConeGeometry(0.17, 0.12, 14), '#45425f', x, Y + 1.44, z, props);
    glow.push({ x, y: Y + 1.28, z, s: 0.115, c: '#ffd98c' });
  }
  if (winter) {
    // 雪人
    const m = k.group(props, 5.15, Y, -0.75, 0.75);
    const part = (s: number, y: number) => k.ball(m, s, '#fdfeff', 0, y, 0);
    part(0.42, 0.34); part(0.3, 0.93); part(0.21, 1.37);
    k.mesh(new T.ConeGeometry(0.04, 0.22, 10), '#ee7f2d', 0, 1.36, 0.29, m).rotation.x = Math.PI / 2;
    for (const x of [-0.075, 0.075]) k.ball(m, 0.026, '#2f2c46', x, 1.43, 0.19);
    for (const y of [0.88, 1.02]) k.ball(m, 0.028, '#2f2c46', 0, y, 0.29);
    k.mesh(new T.TorusGeometry(0.2, 0.055, 10, 24), '#e4574c', 0, 1.19, 0, m).rotation.x = Math.PI / 2;
    k.box(m, 0.09, 0.3, 0.05, '#e4574c', 0.12, 0.9, 0.24, 0.02).rotation.z = 0.15;
  } else {
    for (let i = 0; i < 44; i++) {
      const a = r() * 6.283, d = 4.2 + r() * 4.6, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.abs(x) < 3.7 && Math.abs(z) < 3.2) continue;
      lump(x, Y + 0.04, z, 0.07, look.flower[i % 3], 0.6);
    }
    if (season === 'autumn') for (const [x, z, s] of [[4.7, 0.2, 0.3], [5.2, 0.45, 0.21], [-3.9, 3.9, 0.23]]) { // 南瓜
      for (let q = 0; q < 6; q++) lump(x + Math.cos(q * 1.047) * s * 0.42, Y + s * 0.62, z + Math.sin(q * 1.047) * s * 0.42, s * 0.62, q % 2 ? '#e88a3a' : '#de7a30');
      k.cyl(props, 0.03, 0.045, 0.13, '#7a8a4a', x, Y + s * 1.15, z, 8);
    }
  }
  props.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = false; });
  compact(props);
  // 院子占的畫面大，改用最省的打光方式
  const matte = new T.MeshLambertMaterial({ vertexColors: true });
  props.children.forEach((o) => { if (o instanceof T.Mesh && (o.material as T.Material).vertexColors) o.material = matte; });
  junk.push(matte);

  // ---- 地面：中間是實色，越遠越透明，自然融進天空，看不到邊界
  const px = small ? 1024 : 2048;
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d')!;
  const at = (v: number) => ((v / RADIUS + 1) / 2) * px;
  const unit = px / 2 / RADIUS;
  g.fillStyle = look.grass;
  g.fillRect(0, 0, px, px);
  for (let i = 0; i < 2200; i++) {
    const a = r() * 6.283, d = Math.pow(r(), 0.7) * 18;
    g.globalAlpha = 0.14 + r() * 0.2;
    g.fillStyle = look.dots[i % 3];
    g.beginPath();
    g.ellipse(at(Math.cos(a) * d), at(Math.sin(a) * d), (0.1 + r() * 0.4) * unit, (0.06 + r() * 0.2) * unit, r() * 3, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  const shade = (x: number, z: number, w: number, d: number, strong: number) => {
    g.save();
    g.translate(at(x), at(z));
    g.scale(w * unit, d * unit);
    const s = g.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    s.addColorStop(0, `rgba(66,62,104,${strong})`);
    s.addColorStop(0.55, `rgba(66,62,104,${strong * 0.5})`);
    s.addColorStop(1, 'rgba(66,62,104,0)');
    g.fillStyle = s;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  // 房子底座四周的暗影，方形往外暈開
  for (let i = 0; i < 14; i++) {
    const o = 0.08 + i * 0.1;
    g.fillStyle = 'rgba(66,62,104,.045)';
    g.beginPath();
    g.roundRect(at(-3.35 - o - 0.25), at(-2.85 - o), (6.7 + o * 2 + 0.25) * unit, (5.7 + o * 2) * unit, (0.2 + o) * unit);
    g.fill();
  }
  TREES.forEach(([x, z, s]) => shade(x - 0.15, z - 0.1, 1.35 * s, 1.2 * s, winter ? 0.26 : 0.34));
  stones.forEach(([x, z]) => shade(x, z, 0.62, 0.5, 0.2));
  LAMPS.forEach(([x, z]) => shade(x, z, 0.3, 0.26, 0.3));
  if (winter) shade(5.1, -0.8, 0.85, 0.75, 0.3);
  g.globalCompositeOperation = 'destination-in';
  const f = g.createRadialGradient(px / 2, px / 2, px * 0.2, px / 2, px / 2, px / 2 - 2);
  f.addColorStop(0, '#000');
  f.addColorStop(0.5, 'rgba(0,0,0,.6)');
  f.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = f;
  g.fillRect(0, 0, px, px);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const grass = new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false });
  const moonlit = new T.Color('#5c659e');
  const lawn = new T.Mesh(new T.CircleGeometry(RADIUS, 64), grass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = Y;
  lawn.renderOrder = -3;
  root.add(lawn);
  junk.push(tex, grass);

  // ---- 晚上的燈、螢火蟲和地上的光暈
  const bulbGeo = new T.SphereGeometry(1, 10, 8);
  const bulbMat = new T.MeshBasicMaterial({ toneMapped: false });
  const bulbs = new T.InstancedMesh(bulbGeo, bulbMat, glow.length);
  const o = new T.Object3D();
  glow.forEach((b, i) => {
    o.position.set(b.x, b.y, b.z);
    o.scale.setScalar(b.s);
    o.updateMatrix();
    bulbs.setMatrixAt(i, o.matrix);
    bulbs.setColorAt(i, new T.Color(b.c));
  });
  root.add(bulbs);
  const haloC = document.createElement('canvas');
  haloC.width = haloC.height = 64;
  const hg = haloC.getContext('2d')!;
  const hr = hg.createRadialGradient(32, 32, 0, 32, 32, 32);
  hr.addColorStop(0, 'rgba(255,255,255,1)');
  hr.addColorStop(0.35, 'rgba(255,255,255,.4)');
  hr.addColorStop(1, 'rgba(255,255,255,0)');
  hg.fillStyle = hr;
  hg.fillRect(0, 0, 64, 64);
  const halo = new T.CanvasTexture(haloC);
  const poolMat = new T.MeshBasicMaterial({ map: halo, color: '#ffc46b', transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const pools = k.group(root);
  for (const [x, z] of LAMPS) {
    const p = k.plane(pools, 3.6, 3.6, poolMat, x, Y + 0.012, z);
    p.rotation.x = -Math.PI / 2;
    p.receiveShadow = false;
  }
  compact(pools);
  pools.children.forEach((p) => { p.renderOrder = -1; }); // 群組本身不能設，否則會搶在草地前面畫
  // 燈泡外面的一圈光
  const haloGeo = new T.BufferGeometry();
  haloGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(glow.flatMap((b) => [b.x, b.y, b.z])), 3));
  const auraMat = new T.PointsMaterial({ map: halo, color: '#ffcf86', size: 1, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const aura = new T.Points(haloGeo, auraMat);
  root.add(aura);
  const flies = season === 'summer' ? 46 : 0;
  const dust = new T.BufferGeometry();
  const where = new Float32Array(flies * 3);
  for (let i = 0; i < flies; i++) {
    const a = r() * 6.283, d = 4.5 + r() * 2.6;
    where.set([Math.cos(a) * d, Y + 0.25 + r() * 1.3, Math.sin(a) * d], i * 3);
  }
  dust.setAttribute('position', new T.BufferAttribute(where, 3));
  const flyMat = new T.PointsMaterial({ map: halo, color: '#e9ff8a', size: 0.36, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const fly = new T.Points(dust, flyMat);
  fly.frustumCulled = false;
  root.add(fly);
  // 星星只在鏡頭拉近、看得到天空時出現
  const sky = new T.BufferGeometry();
  const stars = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) {
    const a = r() * 6.283, y = 0.04 + r() * 0.8, q = Math.sqrt(1 - y * y);
    stars.set([Math.cos(a) * q * 60, y * 60, Math.sin(a) * q * 60], i * 3);
  }
  sky.setAttribute('position', new T.BufferAttribute(stars, 3));
  const starMat = new T.PointsMaterial({ color: '#fff3cf', size: 2, sizeAttenuation: false, transparent: true, depthWrite: false });
  const starry = new T.Points(sky, starMat);
  root.add(starry);
  junk.push(auraMat, bulbs, bulbMat, halo, poolMat, flyMat, starMat);

  let t = 0;
  let night = 0;
  return {
    root,
    update(dt) {
      if (!flies || night < 0.05) return;
      t += dt;
      fly.rotation.y = Math.sin(t * 0.13) * 0.25;
      fly.position.y = Math.sin(t * 0.9) * 0.12;
      flyMat.opacity = night * (0.6 + 0.4 * Math.sin(t * 2.2));
    },
    setNight(n) {
      night = n;
      bulbMat.color.setScalar(0.82 + 0.35 * n);
      grass.color.set('#ffffff').lerp(moonlit, n);
      matte.color.setScalar(1.22 + 0.75 * n); // 晚上補一點光，樹才不會黑成一片
      poolMat.opacity = 0.55 * n;
      auraMat.opacity = (winter ? 0.3 : 0.5) * n;
      starMat.opacity = n;
      flyMat.opacity = n;
      aura.visible = pools.visible = starry.visible = fly.visible = n > 0.01;
    },
    dispose() {
      root.removeFromParent();
      root.traverse((q) => { if (q instanceof T.Mesh || q instanceof T.Points) q.geometry.dispose(); });
      junk.forEach((d) => d.dispose());
    },
  };
}
