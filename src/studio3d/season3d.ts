import * as T from 'three';
import type { Season } from '../lib/season';

// 3D 版的四季：花瓣、雨、楓葉、雪只在房子外面飄，慢慢積在牆頂上；房間裡的那一堆給小球玩（toys.ts）
// 每一種飄落物只用一個 InstancedMesh，整批一次畫完

type Look = { sky: string; count: number; colors: string[]; size: number; speed: [number, number]; sway: number; ridge: number; pile: string };
export const LOOKS: Record<Season, Look> = {
  spring: { sky: '#f8d9e1', count: 110, colors: ['#f9b3c6', '#fbc9d6', '#f48fab'], size: 0.075, speed: [0.35, 0.7], sway: 0.5, ridge: 0.09, pile: '#f7b4c6' },
  summer: { sky: '#a9d8f5', count: 170, colors: ['#ffffff'], size: 0.17, speed: [6, 8], sway: 0, ridge: 0, pile: '#3f9bd8' },
  autumn: { sky: '#f7d6b3', count: 90, colors: ['#d9553f', '#e8953a', '#b8432c'], size: 0.1, speed: [0.4, 0.8], sway: 0.6, ridge: 0.11, pile: '#d9793f' },
  winter: { sky: '#bcd2ec', count: 260, colors: ['#ffffff'], size: 0.035, speed: [0.35, 0.8], sway: 0.22, ridge: 0.17, pile: '#ffffff' },
};

/** 一片花瓣、葉子、雪花或雨滴，大小為 1 */
export function flakeShape(season: Season): T.BufferGeometry {
  if (season === 'winter') return new T.IcosahedronGeometry(1, 0);
  if (season === 'summer') return new T.BoxGeometry(0.05, 1, 0.05);
  const s = new T.Shape();
  if (season === 'spring') {
    s.moveTo(0, -1);
    s.bezierCurveTo(0.95, -0.5, 0.7, 0.7, 0, 0.85);
    s.bezierCurveTo(-0.7, 0.7, -0.95, -0.5, 0, -1);
  } else {
    [[0, 1], [0.25, 0.5], [0.6, 0.65], [0.5, 0.2], [1, 0.1], [0.6, -0.25], [0.7, -0.55], [0.1, -0.45], [0, -1], [-0.1, -0.45], [-0.7, -0.55], [-0.6, -0.25], [-1, 0.1], [-0.5, 0.2], [-0.6, 0.65], [-0.25, 0.5]]
      .forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  }
  return new T.ShapeGeometry(s, 6);
}
export const flakeMat = (season: Season) =>
  season === 'summer' ? new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.6 }) : new T.MeshLambertMaterial({ side: T.DoubleSide });

export function paint(mesh: T.InstancedMesh, colors: string[]) {
  const c = new T.Color();
  for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, c.set(colors[i % colors.length]));
}

/** 牆頂上的一長條堆積，高低不平、兩端收圓 */
function ridgeShape(length: number, height: number, seed: number) {
  const g = new T.PlaneGeometry(length, 0.3, 90, 8).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const across = Math.sqrt(Math.max(0, 1 - (p.getZ(i) / 0.15) ** 2));
    const end = Math.min(1, (length / 2 - Math.abs(x)) / 0.18);
    const bumps = 0.72 + 0.18 * Math.sin(x * 2.3 + seed) + 0.1 * Math.sin(x * 6.1 + seed * 2);
    p.setY(i, height * across * Math.sqrt(Math.max(0, end)) * bumps);
  }
  g.computeVertexNormals();
  return g;
}

export interface Season3D { root: T.Group; update: (dt: number) => void; dispose: () => void }

export function makeSeason(season: Season, small: boolean): Season3D {
  const look = LOOKS[season];
  const root = new T.Group();
  const shape = flakeShape(season);
  const mat = flakeMat(season);
  const count = Math.round(look.count * (small ? 0.5 : 1));
  const flakes = new T.InstancedMesh(shape, mat, count);
  flakes.frustumCulled = false;
  paint(flakes, look.colors);
  root.add(flakes);

  // 房子占的範圍不下，才不會穿過屋內
  const spot = () => {
    for (;;) {
      const x = -7 + Math.random() * 15;
      const z = -7 + Math.random() * 13;
      if (x < -3.7 || x > 3.6 || z < -3.2 || z > 3.1) return [x, z];
    }
  };
  const list = Array.from({ length: count }, () => {
    const [x, z] = spot();
    return { x, y: -3 + Math.random() * 10, z, v: look.speed[0] + Math.random() * (look.speed[1] - look.speed[0]), p: Math.random() * 6 };
  });

  const ridges = new T.Group();
  const pileMat = new T.MeshStandardMaterial({ color: look.pile, roughness: 1 });
  const extra: { dispose: () => void }[] = [];
  if (look.ridge) {
    ridges.position.y = 3.49;
    for (const [len, x, z, turn, seed] of [[6.6, 0, -2.8, 0, 1], [5.3, -3.3, 0.1, Math.PI / 2, 4]] as const) {
      const g = ridgeShape(len, look.ridge, seed);
      const o = new T.Mesh(g, pileMat);
      o.position.set(x, 0, z);
      o.rotation.y = turn;
      o.receiveShadow = true;
      ridges.add(o);
      extra.push(g);
      if (season === 'winter') continue;
      // 春秋在上面再撒一層看得出形狀的花瓣和葉子
      const top = new T.InstancedMesh(shape, mat, 110);
      const m = new T.Object3D();
      for (let i = 0; i < top.count; i++) {
        const across = (Math.random() - 0.5) * 0.26;
        m.position.set((Math.random() - 0.5) * (len - 0.2), look.ridge * Math.sqrt(1 - (across / 0.15) ** 2) * 0.85, across);
        m.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.7, Math.random() * 6);
        m.scale.setScalar(look.size * (0.7 + Math.random() * 0.4));
        m.updateMatrix();
        top.setMatrixAt(i, m.matrix);
      }
      paint(top, look.colors);
      o.add(top);
      extra.push(top);
    }
    root.add(ridges);
  }

  const o = new T.Object3D();
  let t = 0;
  return {
    root,
    update(dt) {
      t += dt;
      ridges.scale.y = 0.45 + 0.55 * (1 - Math.exp(-t / 25)); // 進來後慢慢越積越高
      list.forEach((f, i) => {
        f.y -= f.v * dt;
        if (f.y < -3) { f.y = 7; [f.x, f.z] = spot(); }
        o.position.set(f.x + Math.sin(t * 0.9 + f.p) * look.sway, f.y, f.z + Math.cos(t * 0.7 + f.p) * look.sway * 0.6);
        if (season === 'spring' || season === 'autumn') o.rotation.set(t * 1.3 + f.p, t * 0.9 + f.p * 2, f.p);
        o.scale.setScalar(look.size);
        o.updateMatrix();
        flakes.setMatrixAt(i, o.matrix);
      });
      flakes.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      root.removeFromParent();
      flakes.dispose();
      shape.dispose();
      mat.dispose();
      pileMat.dispose();
      extra.forEach((d) => d.dispose());
    },
  };
}
