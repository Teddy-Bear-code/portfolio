import * as T from 'three';
import type { Season } from '../lib/season';
import type { ToyKey } from './content';
import { clamp, compact, text, type Kit } from './kit';
import { GROUND_Y } from './ground';
import { LOOKS, flakeMat, flakeShape, paint } from './season3d';

// 房間裡三個可以動手玩的東西：立燈拉繩、按住才蓋的核准章、可以抓起來丟的季節小球
// 引擎負責把指標換成射線，這裡只管物件本身

export interface Pointer { x: number; y: number; ray: T.Ray }
export interface Toys {
  /** 指標按到哪個玩具；distance 是離中心幾個像素 */
  find: (p: Pointer, screen: (v: T.Vector3) => { x: number; y: number; unit: number }) => { key: ToyKey; distance: number } | null;
  grab: (key: ToyKey, p: Pointer, cam: T.Camera) => void;
  move: (p: Pointer, unit: number) => void;
  release: () => void;
  /** 玩具現在的位置 */
  spot: (key: ToyKey) => T.Vector3;
  setSeason: (s: Season) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

const FLOOR = 0.02;
const LEFT = -3.2, BACK = -2.7, RIGHT = 3.3, FRONT = 2.8;
const PILE = new T.Vector3(0.62, FLOOR, 1.98);
const PILE_R = 0.36;
const HOLD = 0.7; // 按住幾秒才蓋下去
const ROPE = 0.4;
/** 小球會撞到的家具：x、y、z 的範圍 */
const SOLID: [number, number, number, number, number, number][] = [
  [-1, 1.9, 0.79, 0.98, -1.05, -0.05], [-0.95, -0.03, 0.98, 1.6, -0.95, -0.25], [0, 0.8, 0, 2.2, -1.7, -1.15],
  [1.15, 3.05, 0, 1.4, -2.65, -2.07], [-3.05, -2.15, 0, 1.8, -2.4, -1.7], [-2.2, -1.3, 0, 1.1, 0.95, 1.6],
  [-3.15, -2.7, 0, 0.8, 0.2, 1.5], [2.38, 2.95, 0, 0.95, -1.35, -0.2], [1.9, 2.85, 0, 0.9, 1, 1.9],
  [-0.6, 0.3, 0, 0.55, 1.5, 2], [1.15, 1.75, 0, 0.8, 1.85, 2.45], [2.75, 2.95, 0, 2.2, 0.35, 0.55],
  [-3.3, 3.3, GROUND_Y, -0.06, -2.8, 2.8], [1.3, 1.8, 0.98, 1.6, -0.7, -0.2], [-1, -0.14, 0, 0.5, 0.18, 0.84],
];

export function makeToys(scene: T.Scene, k: Kit, onCord: () => void): Toys {

  // ---- 立燈拉繩
  const anchor = new T.Vector3(2.78, 1.74, 0.575);
  const cord = k.group(scene, anchor.x, anchor.y, anchor.z);
  const rope = k.cyl(cord, 0.012, 0.012, 1, '#c08a3e', 0, -1, 0, 8);
  const knob = k.ball(cord, 0.068, k.mat('#e8b04a', 0.35), 0, -ROPE, 0);
  const pull = { x: 0, y: 0, vx: 0, vy: 0, held: false, startX: 0, startY: 0, moved: false };
  const drawCord = () => {
    knob.position.set(pull.x, -ROPE - pull.y, 0);
    const len = Math.hypot(pull.x, ROPE + pull.y);
    const lean = Math.atan2(pull.x, ROPE + pull.y);
    rope.scale.y = len;
    rope.rotation.z = lean;
    rope.position.set(pull.x / 2, -(ROPE + pull.y) / 2, 0);
  };
  drawCord();

  // ---- 核准章
  const TOP = 0.46;
  const table = k.group(scene, -0.57, FLOOR, 0.51, 0.22);
  k.box(table, 0.84, 0.05, 0.6, '#c4935a', 0, TOP - 0.05, 0, 0.025);
  for (const x of [-0.34, 0.34]) for (const z of [-0.22, 0.22]) k.cyl(table, 0.03, 0.022, TOP - 0.05, '#a87443', x, 0, z, 12);
  let no = 1;
  const paperTex = k.texture(520, 380, (g, w, h, lang) => {
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, w, h);
    text(g, lang === 'zh' ? '報價單' : 'Quote', 34, 54, 50, '#2e2b42');
    g.fillStyle = '#cdd8e8';
    [110, 156, 202].forEach((y, i) => g.fillRect(34, y, i === 2 ? 230 : 452, 18));
    text(g, `${lang === 'zh' ? '示範' : 'Demo'} ${String(no).padStart(3, '0')}`, 34, 326, 34, '#6e6a88');
  });
  const paper = k.group(table, -0.12, TOP, 0);
  k.box(paper, 0.54, 0.012, 0.4, '#e9e3d2', 0, 0, 0, 0.004);
  k.plane(paper, 0.52, 0.38, new T.MeshStandardMaterial({ map: paperTex, roughness: 0.9 }), 0, 0.0135, 0).rotation.x = -Math.PI / 2;
  const sealTex = k.texture(256, 256, (g, w, _h, lang) => {
    g.clearRect(0, 0, w, w);
    g.strokeStyle = '#c8452f';
    g.lineWidth = 15;
    g.beginPath();
    g.arc(w / 2, w / 2, 112, 0, 7);
    g.stroke();
    text(g, lang === 'zh' ? '核准' : 'APPROVED', w / 2, w / 2 + 4, lang === 'zh' ? 88 : 40, '#c8452f', 'center', 186);
  });
  const seal = k.plane(paper, 0.17, 0.17, new T.MeshStandardMaterial({ map: sealTex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), 0.14, 0.0155, 0.07);
  seal.rotation.x = -Math.PI / 2;
  seal.visible = false;
  const stamp = k.group(table, 0.29, TOP, 0.02);
  k.cyl(stamp, 0.095, 0.095, 0.022, '#c8452f', 0, 0, 0, 32);
  k.cyl(stamp, 0.105, 0.105, 0.055, '#6d4a34', 0, 0.02, 0, 32);
  k.cyl(stamp, 0.034, 0.055, 0.14, k.mat('#a8764a', 0.45), 0, 0.07, 0, 24);
  k.ball(stamp, 0.068, k.mat('#8a5a3c', 0.4), 0, 0.25, 0);
  // 會動的紙和章各自合併，桌子本體也合成一個
  paper.userData.live = stamp.userData.live = true;
  seal.userData.live = true;
  compact(table);
  compact(paper);
  compact(stamp);
  const rest = stamp.position.clone();
  const target = new T.Vector3(paper.position.x + 0.14, TOP + 0.014, 0.07);
  const reach = new T.Box3(new T.Vector3(-1.02, 0.3, 0.12), new T.Vector3(-0.12, 0.85, 0.9));
  const ink = { hold: false, p: 0, done: 0 };

  // ---- 季節小球
  let season: Season | null = null;
  const ballRoot = k.group(scene);
  type Ball = { o: T.Group; v: T.Vector3; r: number; idle: number };
  let balls: Ball[] = [];
  let held: Ball | null = null;
  const plane = new T.Plane();
  const offset = new T.Vector3();
  const into = new T.Vector3();
  let mound: T.Mesh | null = null;
  let bits: T.InstancedMesh | null = null;
  let seasonJunk: { dispose: () => void }[] = [];
  const bitList = Array.from({ length: 40 }, () => ({ p: new T.Vector3(0, -9, 0), v: new T.Vector3(), life: 0, spin: Math.random() * 6 }));
  let nextBit = 0;
  const ring: T.Mesh[] = [];

  const skin = (s: Season) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    const fill = (color: string) => { g.fillStyle = color; g.fillRect(0, 0, 256, 128); };
    const dot = (x: number, y: number, r: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    if (s === 'winter') {
      fill('#ffffff');
      for (let i = 0; i < 14; i++) dot((i * 71) % 256, 18 + ((i * 37) % 92), 5 + (i % 3) * 3, '#dbe7f6');
    } else if (s === 'spring') {
      fill('#f48fab');
      for (let i = 0; i < 12; i++) {
        const x = 21 + (i % 6) * 42.6 + (i > 5 ? 21 : 0), y = i > 5 ? 86 : 42;
        for (let q = 0; q < 5; q++) dot(x + Math.cos(q * 1.257) * 10, y + Math.sin(q * 1.257) * 10, 8, '#fde3ea');
        dot(x, y, 5, '#ffd15c');
      }
    } else if (s === 'summer') {
      fill('#57b665');
      g.strokeStyle = '#1f6b3a';
      g.lineWidth = 11;
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        for (let y = 0; y <= 128; y += 8) g.lineTo(16 + i * 32 + Math.sin(y * 0.22 + i) * 5, y);
        g.stroke();
      }
    } else fill('#ee7f2d');
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const drop = (b: Ball, i: number) => {
    b.o.position.set(PILE.x - 0.12 + i * 0.3, 2.6 + i * 0.5, PILE.z + 0.1 - i * 0.2);
    b.v.set(0, 0, 0);
    b.idle = 0;
  };
  const burst = (at: T.Vector3, n: number, power: number) => {
    for (let i = 0; i < n; i++) {
      const b = bitList[nextBit++ % bitList.length];
      b.p.copy(at);
      b.v.set((Math.random() - 0.5) * power, (0.5 + Math.random() * 0.6) * power, (Math.random() - 0.5) * power);
      b.life = 1.6;
    }
    if (season === 'summer') {
      const r = ring.find((x) => !x.visible);
      if (r) { r.visible = true; r.userData.t = 0; r.position.set(at.x, FLOOR + 0.022, at.z); }
    }
  };
  const inPile = (p: T.Vector3) => Math.hypot(p.x - PILE.x, p.z - PILE.z) < PILE_R;

  const near = new T.Vector3();
  const spin = new T.Quaternion();
  const axis = new T.Vector3();
  function collide(b: Ball, bounce: number) {
    const p = b.o.position;
    if (p.x < LEFT + b.r && p.z < FRONT) { p.x = LEFT + b.r; b.v.x = Math.abs(b.v.x) * bounce; }
    if (p.z < BACK + b.r && p.x < RIGHT) { p.z = BACK + b.r; b.v.z = Math.abs(b.v.z) * bounce; }
    for (const [x0, x1, y0, y1, z0, z1] of SOLID) {
      near.set(clamp(p.x, x0, x1), clamp(p.y, y0, y1), clamp(p.z, z0, z1));
      const d = near.distanceTo(p);
      if (d >= b.r) continue;
      if (d < 1e-4) { p.y = y1 + b.r; b.v.y = Math.max(0, b.v.y); continue; }
      axis.subVectors(p, near).divideScalar(d);
      p.addScaledVector(axis, b.r - d);
      const hit = b.v.dot(axis);
      if (hit < 0) b.v.addScaledVector(axis, -hit * (1 + (hit < -0.5 ? bounce : 0)));
    }
  }
  function roll(b: Ball, i: number, dt: number) {
    const p = b.o.position;
    // 停下來的球不再算物理，只計時
    if (b.idle > 0.6) {
      b.idle += dt;
      if (b.idle > (p.y < 0 ? 3 : 8) && (p.z < 0 || p.y > 0.6 || p.y < 0)) { b.r = 0.15; drop(b, i); }
      return;
    }
    b.v.y -= 9 * dt;
    p.addScaledVector(b.v, dt);
    collide(b, 0.45);
    const onFloor = p.x < RIGHT && p.z < FRONT;
    if (onFloor && p.y < FLOOR + b.r && p.y > FLOOR - b.r) {
      const speed = -b.v.y;
      p.y = FLOOR + b.r;
      b.v.y = speed > 0.7 ? speed * 0.42 : 0;
      const flat = Math.hypot(b.v.x, b.v.z);
      if (inPile(p)) {
        if (speed > 1.2) burst(new T.Vector3(p.x, FLOOR + 0.06, p.z), 9, 1.6);
        if (flat > 0.25) {
          if (Math.random() < dt * 14) burst(new T.Vector3(p.x, FLOOR + 0.06, p.z), 2, 1);
          if (season === 'winter' || season === 'spring') b.r = Math.min(0.24, b.r + flat * dt * 0.035); // 雪球和花球越滾越大
        }
      }
      const slow = Math.exp(-0.9 * dt);
      b.v.x *= slow;
      b.v.z *= slow;
    }
    // 丟出房間外就落在院子裡，在草地上滾一下
    if (!onFloor && p.y < GROUND_Y + b.r) {
      p.y = GROUND_Y + b.r;
      b.v.y = b.v.y < -0.9 ? -b.v.y * 0.35 : 0;
      const drag = Math.exp(-1.8 * dt);
      b.v.x *= drag;
      b.v.z *= drag;
    }
    axis.set(b.v.z, 0, -b.v.x);
    const turn = axis.length();
    if (turn > 0.01) b.o.quaternion.premultiply(spin.setFromAxisAngle(axis.divideScalar(turn), (turn * dt) / b.r));
    b.o.scale.setScalar(b.r);
    b.idle = b.v.lengthSq() < 0.01 ? b.idle + dt : 0;
    // 滾到院子裡或卡在看不到的地方太久，就從上面再掉一顆
    if (Math.hypot(p.x, p.z) > 14 || (b.idle > (p.y < 0 ? 3 : 8) && (p.z < 0 || p.y > 0.6 || p.y < 0))) { b.r = 0.15; drop(b, i); }
  }

  function clearSeason() {
    held = null;
    balls.forEach((b) => b.o.removeFromParent());
    balls = [];
    ring.splice(0).forEach((r) => r.removeFromParent());
    mound?.removeFromParent();
    bits?.removeFromParent();
    mound = bits = null;
    seasonJunk.forEach((d) => d.dispose());
    seasonJunk = [];
  }
  function setSeason(s: Season) {
    clearSeason();
    season = s;
    const look = LOOKS[s];
    const wet = s === 'summer';
    // 地上的那一堆；夏天是一灘水
    const g = new T.SphereGeometry(PILE_R, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const m = new T.MeshStandardMaterial({ color: look.pile, roughness: wet ? 0.08 : 1, transparent: wet, opacity: wet ? 0.8 : 1 });
    mound = k.mesh(g, m, PILE.x, FLOOR, PILE.z, ballRoot);
    mound.scale.set(1, wet ? 0.03 : 0.16, 0.86);
    mound.castShadow = false;
    const shape = flakeShape(s);
    const leafMat = flakeMat(s);
    bits = new T.InstancedMesh(wet ? new T.IcosahedronGeometry(1, 0) : shape, leafMat, bitList.length);
    bits.frustumCulled = false;
    paint(bits, look.colors);
    ballRoot.add(bits);
    seasonJunk.push(g, m, shape, leafMat, bits, bits.geometry);
    if (s === 'spring' || s === 'autumn') {
      const top = new T.InstancedMesh(shape, leafMat, 90);
      const o = new T.Object3D();
      for (let i = 0; i < top.count; i++) {
        const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * PILE_R * 1.12;
        o.position.set(PILE.x + Math.cos(a) * d, FLOOR + 0.012 + 0.07 * Math.sqrt(Math.max(0, 1 - (d / PILE_R) ** 2)), PILE.z + Math.sin(a) * d * 0.86);
        o.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.6, Math.random() * 6);
        o.scale.setScalar(look.size * 0.8);
        o.updateMatrix();
        top.setMatrixAt(i, o.matrix);
      }
      paint(top, look.colors);
      top.frustumCulled = false;
      mound.userData.top = top;
      ballRoot.add(top);
      seasonJunk.push(top, { dispose: () => top.removeFromParent() });
    }
    if (wet) {
      const rg = new T.RingGeometry(0.88, 1, 40).rotateX(-Math.PI / 2);
      seasonJunk.push(rg);
      for (let i = 0; i < 3; i++) {
        const rm = new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false });
        const r = new T.Mesh(rg, rm);
        r.visible = false;
        ballRoot.add(r);
        ring.push(r);
        seasonJunk.push(rm);
      }
    }
    const tex = skin(s);
    const bg = new T.SphereGeometry(1, 28, 20);
    const bm = new T.MeshStandardMaterial({ map: tex, roughness: s === 'summer' || s === 'autumn' ? 0.35 : 0.9 });
    seasonJunk.push(tex, bg, bm);
    balls = [0, 1].map((i) => {
      const o = k.group(ballRoot);
      k.mesh(bg, bm, 0, 0, 0, o);
      if (s === 'autumn') {
        const lg = new T.SphereGeometry(1, 12, 8);
        seasonJunk.push(lg);
        for (let q = 0; q < 4; q++) {
          const leaf = k.mesh(lg, '#5d7a3a', Math.cos(q * 1.571) * 0.3, 0.95, Math.sin(q * 1.571) * 0.3, o);
          leaf.scale.set(q % 2 ? 0.17 : 0.33, 0.07, q % 2 ? 0.33 : 0.17);
        }
        k.mesh(lg, '#6d4a34', 0, 1.02, 0, o).scale.set(0.08, 0.14, 0.08);
      }
      const b: Ball = { o, v: new T.Vector3(), r: 0.16, idle: 0 };
      o.scale.setScalar(b.r);
      drop(b, i);
      return b;
    });
    bitList.forEach((b) => { b.life = 0; });
  }

  let using: ToyKey | null = null;
  const world = new T.Vector3();
  const spot = (key: ToyKey) => {
    if (key === 'cord') return knob.getWorldPosition(world);
    if (key === 'stamp') return world.set(-0.4, 0.86, 0.5);
    const b = balls[0];
    return b ? world.copy(b.o.position).setY(b.o.position.y + b.r) : world.copy(PILE);
  };
  const toWorld = new T.Vector3();

  return {
    spot,
    setSeason,
    find(p, screen) {
      let best: { key: ToyKey; distance: number } | null = null;
      const at = screen(knob.getWorldPosition(world));
      const d = Math.hypot(at.x - p.x, at.y - p.y);
      if (d < 26) best = { key: 'cord', distance: d };
      balls.forEach((b) => {
        const s = screen(world.copy(b.o.position));
        const q = Math.hypot(s.x - p.x, s.y - p.y);
        if (q < Math.max(20, b.r * s.unit + 6) && (!best || q < best.distance)) best = { key: 'ball', distance: q };
      });
      if (!best && p.ray.intersectsBox(reach)) best = { key: 'stamp', distance: 0 };
      return best;
    },
    grab(key, p, cam) {
      using = key;
      if (key === 'cord') Object.assign(pull, { held: true, moved: false, startX: p.x, startY: p.y, vx: 0, vy: 0 });
      else if (key === 'stamp') { if (!ink.done) ink.hold = true; }
      else {
        // 抓離射線最近的那一顆，沿著面向鏡頭的平面移動
        held = balls.reduce((a, b) => (p.ray.distanceToPoint(a.o.position) < p.ray.distanceToPoint(b.o.position) ? a : b));
        cam.getWorldDirection(into);
        plane.setFromNormalAndCoplanarPoint(into, held.o.position);
        offset.set(0, 0, 0);
        if (p.ray.intersectPlane(plane, toWorld)) offset.subVectors(held.o.position, toWorld);
        into.setY(0).normalize();
        held.v.set(0, 0, 0);
        held.idle = 0;
        held.o.userData.time = performance.now();
      }
    },
    move(p, unit) {
      if (using === 'cord') {
        const dx = p.x - pull.startX;
        const dy = p.y - pull.startY;
        if (Math.hypot(dx, dy) > 6) pull.moved = true;
        pull.x = clamp((dx / unit) * 0.5, -0.2, 0.2);
        const far = dy / unit;
        pull.y = far > 0 ? 0.45 * (1 - Math.exp(-far / 0.45)) : Math.max(far * 0.4, -0.08); // 越拉越緊
      } else if (using === 'ball' && held && p.ray.intersectPlane(plane, toWorld)) {
        toWorld.add(offset);
        toWorld.set(clamp(toWorld.x, LEFT + held.r, 4.5), clamp(toWorld.y, FLOOR + held.r, 3.3), clamp(toWorld.z, BACK + held.r, 4));
        const now = performance.now();
        const dt = Math.max(8, now - held.o.userData.time) / 1000;
        held.o.userData.time = now;
        axis.subVectors(toWorld, held.o.position).divideScalar(dt);
        held.v.lerp(axis, 0.4);
        held.o.position.copy(toWorld);
        axis.copy(held.v);
        collide(held, 0);
        held.v.copy(axis.lengthSq() > held.v.lengthSq() ? held.v : axis);
      }
    },
    release() {
      if (using === 'cord') {
        if (!pull.moved || pull.y > 0.1) {
          if (!pull.moved) pull.vy = 2.2;
          onCord();
        }
        pull.held = false;
      } else if (using === 'stamp') ink.hold = false;
      else if (held) {
        if (performance.now() - held.o.userData.time > 100) held.v.set(0, 0, 0); // 停住再放手就不丟
        held.v.addScaledVector(into, Math.max(0, held.v.y) * 0.55); // 往上甩等於往房間裡面丟
        held.v.clampLength(0, 6.5);
        held = null;
      }
      using = null;
    },
    update(dt) {
      if (!pull.held && (pull.x || pull.y || pull.vx || pull.vy)) {
        for (let i = 0; i < 2; i++) {
          const h = dt / 2;
          pull.vx += (-pull.x * 240 - pull.vx * 6) * h;
          pull.vy += (-pull.y * 380 - pull.vy * 9) * h;
          pull.x += pull.vx * h;
          pull.y += pull.vy * h;
        }
        if (Math.abs(pull.x) + Math.abs(pull.y) < 0.002 && Math.abs(pull.vx) + Math.abs(pull.vy) < 0.03) pull.x = pull.y = pull.vx = pull.vy = 0;
      }
      drawCord();

      // 章：按住時抬起、移過去、最後一下壓到紙上
      if (ink.done) {
        ink.done += dt;
        ink.p = Math.max(0, 1 - Math.max(0, ink.done - 0.18) / 0.35);
        table.scale.y = 1 - 0.05 * Math.sin(Math.min(1, ink.done / 0.22) * Math.PI);
        const away = clamp((ink.done - 1.6) / 0.3); // 舊單收走，換新的一張
        const back = clamp((ink.done - 1.95) / 0.3);
        if (away >= 1 && seal.visible) { seal.visible = false; no++; k.redraw(paperTex); }
        paper.position.y = TOP + (back > 0 ? (1 - back) * 0.3 : away * 0.3);
        paper.scale.setScalar(Math.max(0.001, back > 0 ? back : 1 - away));
        if (back >= 1) ink.done = 0;
      } else {
        ink.p = clamp(ink.p + (ink.hold ? dt / HOLD : -dt / 0.2));
        if (ink.p >= 1 && ink.hold) {
          ink.done = 0.001;
          ink.hold = false;
          seal.visible = true;
          seal.rotation.z = Math.random() * 0.5 - 0.15;
          navigator.vibrate?.(25);
        }
      }
      const slide = clamp(ink.p / 0.7);
      const press = clamp((ink.p - 0.82) / 0.18);
      stamp.position.lerpVectors(rest, target, slide * slide * (3 - 2 * slide));
      stamp.position.y += 0.2 * Math.sin((Math.min(slide, 0.62) * Math.PI) / 1.24) * (1 - press * press);

      balls.forEach((b, i) => { if (b !== held) roll(b, i, dt); });
      if (balls.length === 2 && balls[0].o.position.distanceTo(balls[1].o.position) < balls[0].r + balls[1].r) {
        const [a, b] = balls;
        axis.subVectors(b.o.position, a.o.position).normalize();
        const over = a.r + b.r - a.o.position.distanceTo(b.o.position);
        if (a !== held) a.o.position.addScaledVector(axis, -over / 2);
        if (b !== held) b.o.position.addScaledVector(axis, over / 2);
        a.idle = b.idle = 0;
        const gap = b.v.dot(axis) - a.v.dot(axis);
        if (gap < 0) { a.v.addScaledVector(axis, gap * 0.85); b.v.addScaledVector(axis, -gap * 0.85); }
      }
      if (bits) bits.visible = bitList.some((b) => b.life > 0);
      if (bits?.visible && season) {
        const light = season === 'spring' || season === 'autumn';
        const size = light ? LOOKS[season].size * 0.8 : 0.024;
        bitList.forEach((b, i) => {
          if (b.life > 0) {
            b.life -= dt;
            b.v.y -= (light ? 2.4 : 7) * dt;
            if (light) b.v.multiplyScalar(Math.exp(-1.6 * dt));
            b.p.addScaledVector(b.v, dt);
            if (b.p.y < FLOOR + 0.02) { b.p.y = FLOOR + 0.02; b.v.set(0, 0, 0); }
          }
          bitDummy.position.copy(b.p);
          bitDummy.rotation.set(b.spin + b.life * 4, b.spin * 2 + b.life * 3, 0);
          bitDummy.scale.setScalar(b.life > 0 ? size * Math.min(1, b.life * 3) : 0);
          bitDummy.updateMatrix();
          bits!.setMatrixAt(i, bitDummy.matrix);
        });
        bits.instanceMatrix.needsUpdate = true;
      }
      for (const r of ring) {
        if (!r.visible) continue;
        r.userData.t += dt;
        const p = r.userData.t / 0.9;
        r.scale.setScalar(0.08 + p * 0.3);
        (r.material as T.MeshBasicMaterial).opacity = 0.8 * (1 - p);
        if (p >= 1) r.visible = false;
      }
    },
    dispose() { clearSeason(); },
  };
}
const bitDummy = new T.Object3D();
