import * as T from 'three';
import type { StopKey } from './content';
import { Kit, compact, rect, text } from './kit';

type V3 = [number, number, number];
export interface Stop {
  /** 圓點的位置 */
  pin: V3;
  /** 鏡頭：對準哪裡、畫面要容納多高、水平角度、俯角 */
  focus: { at: V3; size: number; az: number; el: number };
  /** 看不見的點擊範圍：寬高深與底部中心 */
  hit: [number, number, number, number, number, number];
}

const W = 6.4;
const D = 5.4;
const H = 3.5;
const L = -W / 2;
const B = -D / 2;

export const STOPS: Record<StopKey, Stop> = {
  bear: { pin: [0.4, 2.72, -1.3], focus: { at: [0.4, 1.62, -1.2], size: 2.9, az: 0.3, el: 0.14 }, hit: [1.2, 2.3, 0.8, 0.4, 0.9, -1.35] },
  frog: { pin: [1.6, 1.85, -0.45], focus: { at: [1.3, 1.3, -0.5], size: 1.95, az: 0.26, el: 0.2 }, hit: [0.95, 0.8, 0.6, 1.3, 0.98, -0.5] },
  seal: { pin: [-1.75, 1.42, 1.25], focus: { at: [-1.75, 0.65, 1.2], size: 2.3, az: 0.45, el: 0.2 }, hit: [1.25, 1.2, 1.1, -1.75, 0, 1.25] },
  exp: { pin: [-3.1, 2.98, -0.33], focus: { at: [-3.1, 2.35, -0.33], size: 2.3, az: 1.2, el: 0.1 }, hit: [0.15, 1.1, 2.6, L + 0.1, 1.85, -0.33] },
  erp: { pin: [2.05, 3.12, -2.6], focus: { at: [2.05, 2.36, -2.6], size: 2.2, az: 0.12, el: 0.08 }, hit: [2, 1.3, 0.2, 2.05, 1.72, B + 0.1] },
  office: { pin: [-2.55, 2.02, -2], focus: { at: [-2.55, 1.1, -2.05], size: 2.3, az: 0.4, el: 0.16 }, hit: [0.95, 1.85, 0.75, -2.6, 0, -2.05] },
  chat: { pin: [0.44, 3.34, -2.6], focus: { at: [0.44, 2.85, -2.6], size: 1.9, az: 0.4, el: 0.02 }, hit: [1.05, 0.8, 0.25, 0.44, 2.5, B + 0.1] },
  rule: { pin: [-3.1, 3.12, 1.68], focus: { at: [-3.1, 2.45, 1.6], size: 2.1, az: 1.15, el: 0.1 }, hit: [0.2, 1.05, 0.95, L + 0.1, 1.95, 1.68] },
  whole: { pin: [1.5, 1.55, -2.3], focus: { at: [1.56, 1.2, -2.35], size: 1.35, az: 0.3, el: 0.4 }, hit: [0.56, 0.5, 0.4, 1.51, 0.95, -2.38] },
  conv: { pin: [2.12, 1.68, -2.3], focus: { at: [2.12, 1.15, -2.35], size: 1.4, az: -0.08, el: 0.26 }, hit: [0.6, 0.55, 0.5, 2.12, 0.95, -2.38] },
  b2b: { pin: [2.78, 1.7, -2.3], focus: { at: [2.72, 1.2, -2.35], size: 1.4, az: -0.32, el: 0.24 }, hit: [0.55, 0.65, 0.5, 2.78, 0.95, -2.38] },
  wms: { pin: [2.65, 1.15, -0.95], focus: { at: [2.62, 0.48, -0.8], size: 1.8, az: 0.68, el: 0.3 }, hit: [0.65, 1.05, 1.2, 2.65, 0, -0.8] },
  skill: { pin: [-0.15, 0.78, 1.75], focus: { at: [-0.05, 0.3, 1.75], size: 1.6, az: 0.45, el: 0.36 }, hit: [1.1, 0.7, 0.7, -0.1, 0, 1.75] },
  contact: { pin: [1.45, 1.08, 2.15], focus: { at: [1.45, 0.6, 2.1], size: 1.6, az: 0.25, el: 0.26 }, hit: [0.7, 0.95, 0.7, 1.45, 0, 2.15] },
};
export const LAMP_HIT = [0.65, 2.1, 0.6, 2.85, 0, 0.45] as const;

/** 固定亂數，木紋每次都長一樣 */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const wood = (base: string, dark: string, light: string, seed: number) => (g: CanvasRenderingContext2D, w: number, h: number) => {
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const y = r() * h;
    const a = 2 + r() * 7;
    g.strokeStyle = r() > 0.45 ? dark : light;
    g.globalAlpha = 0.05 + r() * 0.13;
    g.lineWidth = 0.8 + r() * 2.4;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= w; x += w / 8) g.lineTo(x, y + Math.sin(x / (w / 5) + i) * a);
    g.stroke();
  }
  g.globalAlpha = 1;
};

export interface Room {
  scene: T.Scene;
  items: Record<StopKey, T.Object3D>;
  /** 角色站的位置：高度、座標、面向 */
  spots: { bear: [number, ...V3, number]; frog: [number, ...V3, number]; seal: [number, ...V3, number] };
  tick: (t: number) => void;
  /** 0 白天，1 晚上 */
  setNight: (k: number) => void;
  /** 白天的天空顏色，跟著季節換 */
  setSky: (color: string) => void;
}

export function buildRoom(k: Kit, logo: T.Texture, office: T.Texture): Room {
  const scene = new T.Scene();
  const skyDay = new T.Color('#cfe2f7');
  const skyNight = new T.Color('#2f2d4d');
  const bg = skyDay.clone();
  scene.background = bg;

  const hemi = new T.HemisphereLight('#ffffff', '#e8cfae', 1.35);
  const sun = new T.DirectionalLight('#fff3e0', 1.85);
  sun.position.set(4.5, 7, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -5.2, right: 5.2, top: 5.2, bottom: -5.2, near: 0.5, far: 22 });
  sun.shadow.mapSize.setScalar(window.innerWidth < 700 ? 1024 : 2048); // 手機畫面小，看不出差別
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 4;
  const lampLight = new T.PointLight('#ffc873', 0, 7, 1.6);
  lampLight.position.set(2.85, 1.75, 0.6);
  const screenLight = new T.PointLight('#9fc4ff', 0, 3.4, 1.6);
  screenLight.position.set(-2.1, 1.3, -1.1);
  scene.add(hemi, sun, lampLight, screenLight);

  const fixed = k.group(scene);
  const items = {} as Record<StopKey, T.Object3D>;
  const item = (key: StopKey, x = 0, y = 0, z = 0, ry = 0, parent: T.Object3D = scene) => {
    const g = k.group(parent, x, y, z, ry);
    g.userData.live = true;
    items[key] = g;
    return g;
  };
  const glow: { m: T.MeshStandardMaterial; day: number; night: number }[] = [];
  const glowing = (m: T.MeshStandardMaterial, day: number, night: number) => {
    m.emissiveIntensity = day;
    glow.push({ m, day, night });
    return m;
  };
  /** 物件腳邊的柔和暗影，讓東西看起來真的放在地上 */
  const softTex = k.texture(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(60,40,40,.55)');
    r.addColorStop(0.55, 'rgba(60,40,40,.2)');
    r.addColorStop(1, 'rgba(60,40,40,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, w);
  });
  const softMat = new T.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, toneMapped: false });
  const soft = (x: number, z: number, w: number, d: number, y = 0.026) => {
    const o = k.plane(fixed, w, d, softMat, x, y, z);
    o.rotation.x = -Math.PI / 2;
    o.receiveShadow = false;
    o.renderOrder = 1;
  };

  // ---- 地板與牆
  k.box(fixed, W + 0.2, 0.3, D + 0.2, '#d9ab74', 0, -0.32, 0, 0.06);
  const plank = [0, 1, 2].map((i) => k.picture(1024, 96, wood(['#e9c292', '#e3b985', '#edca9d'][i], '#a9763f', '#fff0d6', 11 + i * 7), 0.62));
  const rows = 10;
  const r = rng(5);
  for (let i = 0; i < rows; i++) {
    const z = B + D / rows / 2 + (i * D) / rows;
    const cut = 1.6 + r() * 3.2;
    [[0, cut], [cut, W - cut]].forEach(([a, len], j) => k.box(fixed, len - 0.012, 0.02, D / rows - 0.014, plank[(i + j * 2) % 3], L + a + len / 2, 0, z, 0.004));
  }
  const wall = k.mat('#fbf1e0', 0.92);
  const side = k.mat('#bdd0ec', 0.92);
  k.box(fixed, W + 0.2, H, 0.2, wall, 0, 0, B - 0.1, 0.04);
  k.box(fixed, 0.2, H, D + 0.2, side, L - 0.1, 0, 0, 0.04);
  // 半高護牆板
  k.box(fixed, W, 0.92, 0.035, '#f3e4cb', 0, 0, B + 0.015, 0.01);
  k.box(fixed, W, 0.05, 0.07, '#fffaf0', 0, 0.92, B + 0.03, 0.015);
  k.box(fixed, 0.035, 0.92, D, '#a9c0e2', L + 0.015, 0, 0, 0.01);
  k.box(fixed, 0.07, 0.05, D, '#fffaf0', L + 0.03, 0.92, 0, 0.015);
  for (let i = 1; i < 11; i++) k.box(fixed, 0.018, 0.8, 0.012, '#e6d3b3', L + (i * W) / 11, 0.12, B + 0.034, 0.004);
  for (let i = 1; i < 9; i++) k.box(fixed, 0.012, 0.8, 0.018, '#98b1d8', L + 0.034, 0.12, B + (i * D) / 9, 0.004);
  k.box(fixed, W, 0.13, 0.05, '#fffaf0', 0, 0.02, B + 0.035, 0.012);
  k.box(fixed, 0.05, 0.13, D, '#fffaf0', L + 0.035, 0.02, 0, 0.012);

  // ---- 書桌（熊與呱呱）
  const deskTop = k.picture(1024, 340, wood('#dcae72', '#8f5f2c', '#ffe9c4', 41), 0.55);
  const desk = k.group(fixed, 0.45, 0, -0.55);
  k.box(desk, 2.9, 0.1, 1, deskTop, 0, 0.88, 0, 0.04);
  k.box(desk, 2.6, 0.1, 0.8, '#c4935a', 0, 0.79, 0, 0.02);
  for (const x of [-1.33, 1.33]) for (const z of [-0.4, 0.4]) k.cyl(desk, 0.06, 0.042, 0.8, '#c4935a', x, 0, z, 16);
  soft(0.45, -0.55, 3.7, 1.9);
  soft(0.45, -1.35, 1.9, 1.3, 0.027);
  const lap = k.group(desk, -0.75, 0.98, 0.02, 0.06);
  k.box(lap, 0.95, 0.045, 0.6, '#c4cbd8', 0, 0, -0.1, 0.02);
  const lid = k.group(lap, 0, 0.04, 0.2);
  k.box(lid, 0.95, 0.62, 0.035, k.mat('#d5dbe6', 0.35), 0, 0, 0, 0.017);
  lid.rotation.x = 0.14;
  const logoMat = new T.MeshStandardMaterial({ map: logo, transparent: true, roughness: 0.6 });
  k.plane(lid, 0.26, 0.26, logoMat, 0, 0.31, 0.0185);
  const mug = k.group(desk, 0.3, 0.98, 0.24);
  k.cyl(mug, 0.095, 0.085, 0.2, k.mat('#ffffff', 0.3), 0, 0, 0);
  k.cyl(mug, 0.082, 0.082, 0.004, '#7a4c2c', 0, 0.199, 0);
  k.mesh(new T.TorusGeometry(0.06, 0.02, 10, 22), k.mat('#ffffff', 0.3), -0.11, 0.1, 0, mug);
  const steam = [0, 1, 2].map(() => {
    const o = k.mesh(new T.SphereGeometry(0.03, 10, 10), new T.MeshBasicMaterial({ color: '#fff', transparent: true }), 0, 0, 0, k.group(scene, 0.75, 1.2, -0.31));
    o.castShadow = o.receiveShadow = false;
    return o;
  });
  // 便條紙與筆
  k.box(desk, 0.2, 0.03, 0.2, '#ffe08a', -0.08, 0.98, 0.3, 0.006).rotation.y = 0.2;
  const pencil = k.cyl(desk, 0.012, 0.012, 0.26, '#e4574c', 0.02, 0.91, 0.38, 8);
  pencil.rotation.set(Math.PI / 2, 0, 0.9);
  // 呱呱旁邊的手機
  const phone = item('frog', 1.03, 0.98, -0.75, 0.2);
  const ph = 0.55;
  k.box(phone, ph * 0.52, ph, 0.036, k.mat('#2f2c46', 0.3), 0, 0, 0, 0.018);
  const screen = k.texture(512, 1000, (g, w, h, lang) => {
    g.fillStyle = '#e9f8ef';
    g.fillRect(0, 0, w, h);
    rect(g, 176, 26, 160, 36, 18, '#24483a');
    text(g, lang === 'zh' ? '呱呱帳' : 'Ribbill', w / 2, 150, 84, '#24583f', 'center');
    rect(g, 40, 240, 432, 250, 40, '#fff');
    text(g, lang === 'zh' ? '明天要扣' : 'Due tomorrow', 80, 310, 46, '#4a7a62');
    text(g, 'NT$390', 80, 410, 96, '#24583f');
    ['#a5e3bf', '#f6d27a', '#f3b6a5'].forEach((c, i) => {
      rect(g, 40, 540 + i * 140, 432, 112, 30, '#fff');
      rect(g, 64, 560 + i * 140, 72, 72, 20, c);
      rect(g, 164, 574 + i * 140, 190, 18, 9, '#cfe5d8');
      rect(g, 164, 606 + i * 140, 110, 14, 7, '#e2efe7');
    });
  });
  k.plane(phone, ph * 0.47, ph * 0.93, glowing(new T.MeshStandardMaterial({ map: screen, emissive: '#fff', emissiveMap: screen, roughness: 0.4 }), 0.1, 0.55), 0, ph / 2, 0.0185);
  // 大公仔不跟著物件彈跳，所以熊與健健的 item 是空群組，由引擎換成角色
  item('bear');
  item('seal');

  // ---- 健身角落
  const gym = k.group(fixed, -1.95, 0, 1);
  const mat = k.picture(512, 540, (g, w, h) => {
    g.fillStyle = '#e4574c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff';
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(26, 26, w - 52, h - 52, 26);
    g.stroke();
  }, 0.95);
  k.box(gym, 1.9, 0.045, 2, '#cf463c', 0, 0.02, 0.1, 0.02);
  k.plane(gym, 1.84, 1.94, mat, 0, 0.0665, 0.1).rotation.x = -Math.PI / 2;
  soft(-1.75, 1.25, 1.7, 1.6, 0.069);
  const dumbbell = (p: T.Object3D, s: number, c: string, x: number, y: number, z: number, ry: number) => {
    const g = k.group(p, x, y, z, ry);
    const a = k.cyl(g, 0.05 * s, 0.05 * s, 0.5 * s, k.mat('#b9bfca', 0.3), 0, 0, 0, 12);
    a.rotation.z = Math.PI / 2;
    a.position.y = 0;
    for (const q of [-1, 1]) {
      const b = k.cyl(g, 0.16 * s, 0.16 * s, 0.16 * s, k.mat(c, 0.55), q * 0.24 * s, 0, 0, 24);
      b.rotation.z = Math.PI / 2;
      b.position.y = 0;
    }
  };
  const rack = k.group(gym, -0.95, 0, -0.15, Math.PI / 2);
  for (const x of [-0.62, 0.62]) k.box(rack, 0.08, 0.75, 0.3, '#45425f', x, 0, 0, 0.02);
  for (const y of [0.28, 0.62]) {
    k.box(rack, 1.3, 0.05, 0.3, '#5b5780', 0, y, 0, 0.02);
    [-0.38, 0, 0.38].forEach((x, i) => dumbbell(rack, 0.55 + (y < 0.5 ? 0.12 : 0), ['#2f8f57', '#f0c47c', '#4a6fd0'][i], x, y + 0.14, 0, Math.PI / 2));
  }
  const kettle = k.group(gym, 0.62, 0.07, -0.62);
  k.ball(kettle, 0.17, k.mat('#45425f', 0.4), 0, 0.16, 0);
  k.mesh(new T.TorusGeometry(0.09, 0.028, 12, 24), k.mat('#45425f', 0.4), 0, 0.34, 0, kettle);

  // ---- 經歷相框與盾牌（左牆）
  const exp = item('exp', L + 0.05, 1.95, -0.33, Math.PI / 2);
  const frame = (x: number, m: T.Material) => {
    k.box(exp, 1.29, 0.98, 0.06, '#a87443', x, -0.07, 0, 0.02);
    k.box(exp, 1.19, 0.88, 0.02, '#fffaf0', x, -0.02, 0.028, 0.006);
    k.plane(exp, 1.08, 0.77, m, x, 0.42, 0.0395);
  };
  const year = (a: string, zh: string, en: string, back: string, ink: string) =>
    k.picture(616, 440, (g, w, h, lang) => {
      g.fillStyle = back;
      g.fillRect(0, 0, w, h);
      text(g, a, w / 2, 170, 96, ink, 'center', w - 50);
      text(g, lang === 'zh' ? zh : en, w / 2, 300, 58, ink, 'center', w - 50);
    });
  frame(0.67, year('2015–2025', '工廠與管理職', 'Factory & management', '#fdf3e4', '#45425f'));
  frame(-0.67, year('2025.08', '全端工程師', 'Full-stack engineer', '#45425f', '#fdf3e4'));
  const shield = item('rule', L + 0.06, 2, 1.68, Math.PI / 2);
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.42, 0.18, -0.45, 0.5, -0.42, 0.82);
  s.quadraticCurveTo(-0.15, 0.8, 0, 0.95);
  s.quadraticCurveTo(0.15, 0.8, 0.42, 0.82);
  s.bezierCurveTo(0.45, 0.5, 0.42, 0.18, 0, 0);
  const shieldGeo = (depth: number) => new T.ExtrudeGeometry(s, { depth, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 20 });
  k.mesh(shieldGeo(0.05), k.mat('#efb64a', 0.4), 0, 0, 0, shield);
  const inner = k.mesh(shieldGeo(0.05), k.mat('#3f9a66', 0.45), 0, 0.055, 0.03, shield);
  inner.scale.set(0.87, 0.87, 1);
  k.box(shield, 0.09, 0.26, 0.04, '#fff', -0.13, 0.36, 0.115, 0.02).rotation.z = 0.75;
  k.box(shield, 0.09, 0.46, 0.04, '#fff', 0.08, 0.34, 0.115, 0.02).rotation.z = -0.6;

  // ---- 窗戶：雲會慢慢飄，晚上看得到星星
  const win = k.group(fixed, -1.7, 1.55, B + 0.02);
  const winTex = (night: boolean) =>
    k.texture(512, 256, (g, w, h) => {
      const c = g.createLinearGradient(0, 0, 0, h);
      c.addColorStop(0, night ? '#1d1f47' : '#8fc4f3');
      c.addColorStop(1, night ? '#4b4a86' : '#dff0fd');
      g.fillStyle = c;
      g.fillRect(0, 0, w, h);
      if (night) {
        const q = rng(9);
        g.fillStyle = '#fff6d8';
        for (let i = 0; i < 46; i++) g.fillRect(q() * w, q() * h * 0.85, 2.4, 2.4);
        g.beginPath();
        g.arc(150, 74, 24, 0, 7);
        g.fill();
      } else {
        g.fillStyle = '#fff';
        for (const [x, y, rad] of [[70, 120, 24], [100, 105, 34], [135, 122, 26], [270, 190, 20], [298, 178, 28], [326, 192, 20], [410, 90, 20], [436, 78, 27], [462, 92, 19]]) {
          g.beginPath();
          g.arc(x, y, rad, 0, 7);
          g.fill();
        }
      }
    });
  const view = (tex: T.Texture, z: number) => {
    tex.wrapS = T.RepeatWrapping;
    tex.repeat.x = 0.52;
    const m = new T.MeshBasicMaterial({ map: tex, transparent: true });
    const o = k.plane(win, 1.34, 1.29, m, 0, 0.725, z);
    o.receiveShadow = false;
    return m;
  };
  k.box(win, 1.5, 1.45, 0.1, '#fffdf7', 0, 0, 0, 0.04);
  const dayView = view(winTex(false), 0.0535);
  const nightView = view(winTex(true), 0.055);
  k.box(win, 0.05, 1.3, 0.03, '#fffdf7', 0, 0.08, 0.065, 0.01);
  k.box(win, 1.34, 0.05, 0.03, '#fffdf7', 0, 0.7, 0.065, 0.01);
  k.box(win, 1.7, 0.08, 0.26, '#fffdf7', 0, -0.06, 0.09, 0.03);
  k.cyl(win, 0.025, 0.025, 2, '#c4935a', 0, 0.5, 0.17, 12).rotation.z = Math.PI / 2;
  // 旋轉後以中心為準
  win.children[win.children.length - 1].position.y = 1.56;
  for (const q of [-1, 1]) {
    for (let i = 0; i < 4; i++) k.cyl(win, 0.05, 0.065, 1.56, i % 2 ? '#f2b7ab' : '#eea497', q * (0.93 - i * 0.075), 0.02, 0.15 + (i % 2) * 0.02, 14);
    k.ball(win, 0.045, '#c4935a', q * 1.02, 1.56, 0.17);
  }
  const plant = (p: T.Object3D, x: number, y: number, z: number, size: number) => {
    const g = k.group(p, x, y, z);
    g.scale.setScalar(size);
    k.cyl(g, 0.17, 0.13, 0.26, '#f3efe6', 0, 0, 0);
    k.cyl(g, 0.15, 0.15, 0.01, '#6d4a32', 0, 0.255, 0);
    for (let i = 0; i < 9; i++) {
      const h = k.group(g, 0, 0.24, 0, i * 0.72);
      const l = k.mesh(new T.SphereGeometry(0.2, 14, 10), i % 2 ? '#57a56f' : '#3f8f5c', 0.12, 0.16 + 0.055 * (i % 3), 0, h);
      l.scale.set(0.4, 1.15, 0.14);
      l.rotation.z = -0.5;
    }
  };
  plant(win, 0.42, 0.02, 0.12, 0.65);

  // ---- ERP 螢幕
  const erp = item('erp', 2.05, 1.75, B + 0.04);
  k.box(erp, 1.95, 1.22, 0.09, k.mat('#2f2c46', 0.35), 0, 0, 0, 0.05);
  const erpTex = k.texture(1100, 660, (g, w, h, lang) => {
    const zh = lang === 'zh';
    g.fillStyle = '#eef3fa';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#45425f';
    g.fillRect(0, 0, 150, h);
    for (let i = 0; i < 6; i++) rect(g, 36, 130 + i * 74, 78, 18, 9, i === 1 ? '#f0c47c' : '#77738f');
    text(g, zh ? '報價單' : 'Quotes', 190, 62, 52, '#2f2c46');
    rect(g, w - 210, 34, 170, 56, 28, '#45425f');
    text(g, zh ? '＋ 新增' : '+ New', w - 125, 64, 30, '#fff', 'center');
    rect(g, 190, 120, 410, 160, 24, '#fff');
    text(g, zh ? '改之前' : 'Before', 220, 162, 32, '#77738f');
    text(g, '513ms', 220, 230, 72, '#a8a5ba');
    rect(g, 630, 120, 430, 160, 24, '#dff3e6');
    text(g, zh ? '改之後' : 'After', 660, 162, 32, '#3b7a59');
    text(g, '110ms', 660, 230, 72, '#24704a');
    for (let i = 0; i < 5; i++) {
      rect(g, 190, 312 + i * 66, 870, 52, 12, i % 2 ? '#e2eaf5' : '#fff');
      rect(g, 214, 330 + i * 66, 190 + ((i * 53) % 90), 16, 8, '#b6c0d4');
      rect(g, 560, 330 + i * 66, 120, 16, 8, '#c9d2e2');
      rect(g, 900, 324 + i * 66, 130, 28, 14, ['#a5e3bf', '#f6d27a', '#a5e3bf', '#f3b6a5', '#a5e3bf'][i]);
    }
  });
  k.plane(erp, 1.83, 1.1, glowing(new T.MeshStandardMaterial({ map: erpTex, emissive: '#fff', emissiveMap: erpTex, roughness: 0.35 }), 0.1, 0.5), 0, 0.61, 0.0475);

  // ---- 矮櫃：資料夾、印表機、地球儀
  const cab = k.group(fixed, 2.1, 0, B + 0.34);
  k.box(cab, 1.9, 0.07, 0.54, deskTop, 0, 0.88, 0, 0.03);
  k.box(cab, 1.84, 0.8, 0.48, '#f7f1e6', 0, 0.09, 0, 0.03);
  for (const x of [-0.8, 0.8]) for (const z of [-0.17, 0.17]) k.cyl(cab, 0.03, 0.022, 0.1, '#c4935a', x, 0, z, 12);
  for (const x of [-0.455, 0.455]) k.box(cab, 0.84, 0.68, 0.03, '#ecdfc6', x, 0.15, 0.24, 0.015);
  for (const x of [-0.12, 0.12]) k.ball(cab, 0.032, k.mat('#e0a94f', 0.35), x, 0.5, 0.275);
  soft(2.1, B + 0.45, 2.3, 0.95);
  const files = item('whole', 1.51, 0.95, B + 0.34);
  ['#e4574c', '#f0c47c', '#4a6fd0', '#63bd78'].forEach((c, i) => {
    const x = -0.19 + i * 0.125;
    k.box(files, 0.11, 0.4, 0.28, c, x, 0, 0, 0.012);
    k.box(files, 0.07, 0.1, 0.01, '#fff', x, 0.22, 0.141, 0.003);
    k.cyl(files, 0.02, 0.02, 0.012, '#45425f', x, 0.09, 0.142, 14).rotation.x = Math.PI / 2;
  });
  const printer = item('conv', 2.12, 0.95, B + 0.34);
  k.box(printer, 0.58, 0.24, 0.36, k.mat('#dfe4ed', 0.5), 0, 0, 0, 0.05);
  k.box(printer, 0.42, 0.03, 0.2, '#45425f', 0, 0.235, -0.04, 0.01);
  k.box(printer, 0.32, 0.3, 0.012, '#fff', 0, 0.23, -0.1, 0.004).rotation.x = -0.25;
  const label = k.picture(200, 90, (g, w, h) => {
    rect(g, 0, 0, w, h, 0, '#e4574c');
    text(g, 'PDF', w / 2, h / 2 + 3, 62, '#fff', 'center');
  });
  const sheet = k.group(printer, 0, 0, 0);
  sheet.userData.live = true;
  k.box(sheet, 0.32, 0.01, 0.26, '#fff', 0, 0.055, 0.24, 0.003);
  k.plane(sheet, 0.16, 0.072, label, 0, 0.067, 0.29).rotation.x = -Math.PI / 2;
  k.box(printer, 0.05, 0.03, 0.02, '#63bd78', 0.2, 0.15, 0.18, 0.005);
  const globe = item('b2b', 2.78, 0.95, B + 0.34);
  k.cyl(globe, 0.13, 0.15, 0.04, '#a87443', 0, 0, 0);
  k.cyl(globe, 0.02, 0.02, 0.12, '#a87443', 0, 0.04, 0, 10);
  const earth = k.group(globe, 0, 0.36, 0);
  earth.userData.live = true;
  k.ball(earth, 0.2, k.mat('#5aa9e0', 0.35), 0, 0, 0);
  const q = rng(33);
  for (let i = 0; i < 16; i++) {
    const a = q() * 6.28;
    const e = (q() - 0.5) * 2;
    const rad = 0.045 + q() * 0.05;
    const n = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
    const o = k.mesh(new T.SphereGeometry(rad, 14, 10), k.mat('#6cc48a', 0.6), n.x * 0.195, n.y * 0.195, n.z * 0.195, earth);
    o.lookAt(earth.getWorldPosition(new T.Vector3()));
    o.scale.z = 0.24;
  }
  k.mesh(new T.TorusGeometry(0.235, 0.014, 10, 44, 4), k.mat('#efb64a', 0.35), 0, 0.36, 0, globe).rotation.z = 1.2;

  // ---- AI 辦公室機台
  const arcade = item('office', -2.6, 0, -2.05, 0.35);
  const purple = k.mat('#6f5bb5', 0.5);
  k.box(arcade, 0.86, 1.02, 0.62, purple, 0, 0, 0, 0.05);
  k.box(arcade, 0.86, 1.72, 0.34, purple, 0, 0, -0.14, 0.05);
  for (const x of [-0.42, 0.42]) k.box(arcade, 0.05, 1.8, 0.66, '#5a479c', x, 0, -0.01, 0.02);
  k.box(arcade, 0.86, 0.24, 0.5, '#f0b04c', 0, 1.55, -0.05, 0.04);
  k.box(arcade, 0.62, 0.5, 0.02, '#5a479c', 0, 0.28, 0.31, 0.01);
  k.box(arcade, 0.18, 0.2, 0.02, '#2f2c46', 0, 0.42, 0.325, 0.02);
  k.box(arcade, 0.03, 0.09, 0.02, '#f0c47c', 0, 0.475, 0.335, 0.005);
  const play = k.plane(arcade, 0.74, 0.46, new T.MeshBasicMaterial({ map: office, toneMapped: false }), 0, 1.27, 0.036);
  play.receiveShadow = false;
  k.ball(arcade, 0.05, k.mat('#e4574c', 0.3), -0.22, 1.13, 0.16);
  k.cyl(arcade, 0.012, 0.012, 0.09, '#2f2c46', -0.22, 1.02, 0.16, 8);
  [[0.05, '#8fdcf5'], [0.18, '#f0c47c'], [0.31, '#63bd78']].forEach(([x, c]) => k.cyl(arcade, 0.04, 0.04, 0.025, c as string, x as number, 1.015, 0.16, 18));
  const sign = k.texture(420, 96, (g, w, h, lang) => {
    rect(g, 0, 0, w, h, 0, '#f0b04c');
    text(g, lang === 'zh' ? 'AI 辦公室' : 'AI OFFICE', w / 2, h / 2 + 3, 66, '#45425f', 'center', w - 30);
  });
  k.plane(arcade, 0.7, 0.16, glowing(new T.MeshStandardMaterial({ map: sign, emissive: '#fff', emissiveMap: sign }), 0.15, 0.8), 0, 1.67, 0.202);
  soft(-2.6, -2.0, 1.4, 1.2);

  // ---- 對話泡泡燈
  const bubble = item('chat', 0.44, 2.66, B + 0.06);
  const blue = glowing(new T.MeshStandardMaterial({ color: '#4a63c8', emissive: '#4a63c8', roughness: 0.4 }), 0.12, 0.75);
  const bs = new T.Shape();
  bs.moveTo(-0.33, 0);
  bs.lineTo(-0.36, -0.17);
  bs.lineTo(-0.15, 0);
  bs.lineTo(0.33, 0);
  bs.absarc(0.33, 0.17, 0.17, -Math.PI / 2, 0, false);
  bs.lineTo(0.5, 0.39);
  bs.absarc(0.33, 0.39, 0.17, 0, Math.PI / 2, false);
  bs.lineTo(-0.33, 0.56);
  bs.absarc(-0.33, 0.39, 0.17, Math.PI / 2, Math.PI, false);
  bs.lineTo(-0.5, 0.17);
  bs.absarc(-0.33, 0.17, 0.17, Math.PI, Math.PI * 1.5, false);
  k.mesh(new T.ExtrudeGeometry(bs, { depth: 0.05, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 }), blue, 0, 0, 0, bubble);
  const dotMat = glowing(new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff' }), 0.25, 0.9);
  const dots = [-0.24, 0, 0.24].map((x) => {
    const o = k.ball(bubble, 0.068, dotMat, x, 0.28, 0.07);
    o.userData.live = true;
    return o;
  });

  // ---- 倉儲紙箱
  const boxes = item('wms', 2.65, 0, -1.05);
  const code = k.picture(144, 144, (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 144, 144);
    g.fillStyle = '#2f2c46';
    const n = rng(77);
    for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) if (n() > 0.5) g.fillRect(12 + x * 11, 12 + y * 11, 11, 11);
    for (const [x, y] of [[12, 12], [89, 12], [12, 89]]) {
      rect(g, x - 2, y - 2, 48, 48, 0, '#fff');
      rect(g, x, y, 42, 42, 6, '#2f2c46');
      rect(g, x + 7, y + 7, 28, 28, 4, '#fff');
      rect(g, x + 14, y + 14, 14, 14, 2, '#2f2c46');
    }
  });
  for (const [x, y, z, w, ry] of [[0, 0, 0, 0.52, 0.1], [0.02, 0, 0.58, 0.46, -0.12], [0.02, 0.52, 0.12, 0.42, 0.3]]) {
    const g = k.group(boxes, x, y, z, ry);
    k.box(g, w, w, w, k.mat('#d8a566', 0.9), 0, 0, 0, 0.015);
    k.box(g, 0.09, w + 0.008, w + 0.008, '#f3dfb8', 0, -0.004, 0, 0.008);
    k.plane(g, 0.17, 0.17, code, w * 0.27, w * 0.3, w / 2 + 0.006);
  }
  soft(2.67, -0.78, 1.1, 1.6);

  // ---- 工具箱（能力）
  const tools = item('skill', -0.15, 0, 1.75, 0.45);
  k.box(tools, 0.82, 0.34, 0.42, k.mat('#e4574c', 0.4), 0, 0.02, 0, 0.05);
  k.box(tools, 0.86, 0.07, 0.46, k.mat('#c33d30', 0.4), 0, 0.34, 0, 0.03);
  k.box(tools, 0.12, 0.1, 0.03, k.mat('#f0c47c', 0.35), 0, 0.27, 0.22, 0.01);
  for (const x of [-0.2, 0.2]) k.box(tools, 0.05, 0.14, 0.05, '#45425f', x, 0.4, 0, 0.015);
  k.box(tools, 0.5, 0.05, 0.06, '#45425f', 0, 0.53, 0, 0.02);
  const wrench = k.group(tools, 0.62, 0.05, 0.2, 0.5);
  const steel = k.mat('#b9bfca', 0.3);
  k.box(wrench, 0.09, 0.04, 0.46, steel, 0, 0, 0, 0.015);
  k.mesh(new T.TorusGeometry(0.085, 0.032, 10, 24, 4.6), steel, 0, 0.02, -0.29, wrench).rotation.set(Math.PI / 2, 0, 0.1);
  soft(-0.05, 1.77, 1.5, 0.95);

  // ---- 休息區：地毯、沙發、小桌電話、立燈
  const rug = k.picture(512, 512, (g, w) => {
    g.fillStyle = '#8fb2e8';
    g.fillRect(0, 0, w, w);
    [[0.42, '#fdf3e4'], [0.34, '#8fb2e8'], [0.3, '#fdf3e4']].forEach(([rad, c]) => {
      g.fillStyle = c as string;
      g.beginPath();
      g.arc(w / 2, w / 2, w * (rad as number), 0, 7);
      g.fill();
    });
    const n = rng(4);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = n() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(60,70,120,.07)';
      g.fillRect(n() * w, n() * w, 3, 3);
    }
  }, 1);
  k.cyl(fixed, 1, 1, 0.03, '#8fb2e8', 2.05, 0.02, 1.35, 64);
  const rugTop = k.mesh(new T.CircleGeometry(0.99, 64), rug, 2.05, 0.0515, 1.35, fixed);
  rugTop.rotation.x = -Math.PI / 2;
  rugTop.castShadow = false;
  soft(2.33, 1.42, 1.7, 1.6, 0.054);
  const sofa = k.group(fixed, 2.35, 0, 1.45, -0.75);
  const yellow = k.mat('#e9b94f', 0.95);
  k.box(sofa, 0.95, 0.24, 0.8, k.mat('#dda83c', 0.95), 0, 0.13, 0, 0.09);
  k.box(sofa, 0.68, 0.2, 0.68, yellow, 0, 0.31, 0.06, 0.09);
  k.box(sofa, 1, 0.68, 0.24, yellow, 0, 0.32, -0.34, 0.11);
  for (const x of [-0.44, 0.44]) {
    k.box(sofa, 0.2, 0.42, 0.8, yellow, x, 0.18, 0.02, 0.095);
    for (const z of [-0.3, 0.32]) k.cyl(sofa, 0.03, 0.02, 0.14, '#8a5f3a', x * 0.9, 0.02, z, 12);
  }
  k.box(sofa, 0.42, 0.38, 0.14, k.mat('#fdf3e4', 1), 0.05, 0.5, -0.12, 0.07).rotation.x = -0.3;
  const tel = item('contact', 1.45, 0, 2.15);
  k.cyl(tel, 0.32, 0.32, 0.05, '#fffdf7', 0, 0.55, 0, 40);
  k.cyl(tel, 0.035, 0.035, 0.55, '#c4935a', 0, 0, 0, 12);
  k.cyl(tel, 0.2, 0.22, 0.03, '#c4935a', 0, 0.02, 0, 30);
  const red = k.mat('#e4574c', 0.3);
  const handset = k.mat('#c33d30', 0.3);
  const body = k.group(tel, 0, 0.6, 0, 0.5);
  k.box(body, 0.34, 0.12, 0.26, red, 0, 0, 0, 0.05);
  k.box(body, 0.18, 0.07, 0.14, red, 0, 0.1, 0, 0.03);
  const dial = k.group(body, 0, 0.115, 0.095);
  dial.rotation.x = 0.75;
  k.cyl(dial, 0.08, 0.08, 0.02, '#fff', 0, 0, 0, 28);
  k.cyl(dial, 0.032, 0.032, 0.026, red, 0, 0, 0, 20);
  for (let i = 0; i < 9; i++) k.cyl(dial, 0.011, 0.011, 0.023, '#45425f', Math.cos(i * 0.62) * 0.056, 0, Math.sin(i * 0.62) * 0.056, 10);
  k.box(body, 0.44, 0.06, 0.09, handset, 0, 0.2, -0.02, 0.03);
  for (const x of [-0.18, 0.18]) k.box(body, 0.1, 0.07, 0.11, handset, x, 0.15, -0.02, 0.03);
  soft(1.45, 2.15, 0.8, 0.8);
  const lamp = k.group(fixed, 2.85, 0, 0.45);
  k.cyl(lamp, 0.2, 0.22, 0.05, k.mat('#45425f', 0.4), 0, 0.02, 0);
  k.cyl(lamp, 0.022, 0.022, 1.75, k.mat('#45425f', 0.4), 0, 0.05, 0, 12);
  const shade = glowing(new T.MeshStandardMaterial({ color: '#fdf3e4', emissive: '#ffcf80', side: T.DoubleSide }), 0.12, 1);
  k.mesh(new T.CylinderGeometry(0.17, 0.3, 0.34, 40, 1, true), shade, 0, 1.85, 0, lamp);
  soft(2.85, 0.45, 0.7, 0.7);

  // ---- 牆上的小東西：時鐘走真的時間、層板與書
  const clock = k.group(scene, -0.5, 2.9, B + 0.04);
  k.cyl(clock, 0.2, 0.2, 0.05, '#45425f', 0, 0, 0, 40).rotation.x = Math.PI / 2;
  clock.children[0].position.y = 0;
  const face = k.mesh(new T.CircleGeometry(0.17, 40), '#fffdf7', 0, 0, 0.027, clock);
  face.castShadow = false;
  const hand = (len: number, w: number, c: string, z: number) => {
    const g = k.group(clock, 0, 0, z);
    k.box(g, w, len, 0.006, c, 0, -0.012, 0, 0.003);
    return g;
  };
  const hours = hand(0.095, 0.02, '#2f2c46', 0.032);
  const mins = hand(0.14, 0.014, '#2f2c46', 0.037);
  const secs = hand(0.145, 0.006, '#e4574c', 0.042);

  compact(fixed);
  for (const g of Object.values(items)) compact(g);

  const night = new T.Color();
  let dark = 0;
  const room: Room = {
    scene,
    items,
    spots: { bear: [2.3, 0.4, 0.02, -1.35, 0.28], frog: [0.66, 1.55, 0.98, -0.45, 0.35], seal: [1.12, -1.75, 0.067, 1.25, 0.5] },
    tick(t) {
      steam.forEach((o, i) => {
        const p = (t * 0.35 + i / 3) % 1;
        o.position.set(Math.sin(p * 6 + i) * 0.03, p * 0.4, 0);
        (o.material as T.MeshBasicMaterial).opacity = 0.55 * (1 - p) * Math.min(1, p * 6);
        o.scale.setScalar(0.6 + p);
      });
      earth.rotation.y = t * 0.45;
      dots.forEach((o, i) => { o.position.y = 0.28 + Math.max(0, Math.sin(t * 3 - i * 0.7)) * 0.06; });
      sheet.position.z = Math.min(0, ((t * 0.25) % 2) - 0.3) * 0.7;
      dayView.map!.offset.x = t * 0.006;
      const now = new Date();
      const m = now.getMinutes() + now.getSeconds() / 60;
      secs.rotation.z = (-now.getSeconds() / 60) * Math.PI * 2;
      mins.rotation.z = (-m / 60) * Math.PI * 2;
      hours.rotation.z = (-(now.getHours() + m / 60) / 12) * Math.PI * 2;
    },
    setSky(color) {
      skyDay.set(color);
      bg.copy(skyDay).lerp(skyNight, dark);
    },
    setNight(n) {
      dark = n;
      bg.copy(skyDay).lerp(skyNight, n);
      hemi.intensity = 1.35 - 0.88 * n;
      hemi.color.copy(night.set('#ffffff')).lerp(new T.Color('#8f9be8'), n);
      hemi.groundColor.set('#e8cfae').lerp(new T.Color('#6a5a8c'), n);
      sun.intensity = 1.85 - 1.45 * n;
      sun.color.set('#fff3e0').lerp(new T.Color('#9db4ff'), n);
      lampLight.intensity = 9 * n;
      screenLight.intensity = 0.7 * n;
      nightView.opacity = n;
      for (const g of glow) g.m.emissiveIntensity = g.day + (g.night - g.day) * n;
    },
  };
  room.setNight(0);
  return room;
}
