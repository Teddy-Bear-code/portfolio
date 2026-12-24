import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Season } from '../lib/season';
import type { Lang, StopKey, ToyKey } from './content';
import { Kit, clamp, ease } from './kit';
import { LAMP_HIT, STOPS, buildRoom, type Room } from './room';
import { LOOKS, makeSeason, type Season3D } from './season3d';
import { makeToys, type Toys } from './toys';

export type Hero = 'bear' | 'frog' | 'seal';
type HitKey = StopKey | 'lamp';
export interface Insets { top: number; right: number; bottom: number }

export interface StudioOptions {
  lang: Lang;
  season: Season | null;
  /** 0 到 1 */
  onProgress: (p: number) => void;
  onReady: () => void;
  onError: (e: unknown) => void;
  onPick: (key: StopKey) => void;
  onPickNothing: () => void;
  onLamp: () => void;
  /** 滑鼠停在哪個物件上，畫面座標 */
  onHover: (key: StopKey | null, x: number, y: number) => void;
  /** 對話泡泡要跟著的角色 */
  bubble: HTMLElement;
  /** 「拉一下」這類小提示，輪流出現，玩過就不再提示 */
  nudge: HTMLElement;
}
export interface Studio {
  open: (key: StopKey) => void;
  close: () => void;
  setLang: (lang: Lang) => void;
  setNight: (on: boolean) => void;
  setSeason: (s: Season | null) => void;
  setInsets: (i: Insets) => void;
  /** 蓋上完整履歷時暫停，省電 */
  setPaused: (p: boolean) => void;
  dispose: () => void;
}

interface Actor {
  root: T.Group;
  mixer: T.AnimationMixer;
  idle: T.AnimationAction;
  act: T.AnimationAction;
  left: number;
  height: number;
}

const HEROES: Hero[] = ['bear', 'frog', 'seal'];
const TOTAL_BYTES = 3_306_000;
const HOME = { at: [-0.05, 1.32, -0.25] as const, w: 8.3, h: 5, az: 0.62, el: 0.34 };
const FONT_SAMPLE = '呱帳明天要扣工廠與管理職全端程師報價單新增改之前後辦公室核准示範';

const isHero = (k: string): k is Hero => (HEROES as string[]).includes(k);

export function createStudio(canvas: HTMLCanvasElement, opt: StudioOptions): Studio {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.NoToneMapping;

  const cam = new T.PerspectiveCamera(28, 1, 0.3, 80);
  const ctl = new OrbitControls(cam, canvas);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, enablePan: false, rotateSpeed: 0.65, minAzimuthAngle: -0.12, maxAzimuthAngle: 1.45, minPolarAngle: 0.32, maxPolarAngle: 1.53, minDistance: 2.5, maxDistance: 34 });

  const kit = new Kit(opt.lang);
  const actors = {} as Record<Hero, Actor>;
  let room: Room | null = null;
  let dead = false;
  let paused = false;
  let current: StopKey | null = null;
  const seen = new Set<StopKey>();
  let insets: Insets = { top: 90, right: 0, bottom: 90 };
  let shiftX = 0;
  let shiftY = 0;
  let night = 0;
  let nightTo = 0;
  let clock = 0;
  let bounce: { o: T.Object3D; t: number } | null = null;
  let talk: { who: Hero; left: number } | null = null;
  let nextTalk = 2.6;
  let turn = 0;
  let fly: { from: [T.Vector3, T.Spherical]; to: [T.Vector3, T.Spherical]; t: number; d: number } | null = null;
  const pins: { key: StopKey; o: T.Sprite; y: number }[] = [];
  const hits: T.Mesh[] = [];
  const junk: { dispose: () => void }[] = [];
  let toys: Toys | null = null;
  let outside: Season3D | null = null;
  let season = opt.season;
  let toy: { key: ToyKey; id: number; unit: number } | null = null;
  const played = new Set<ToyKey>();
  let lean = 0; // 跑不動時的省電等級，越高畫越少
  let peek = 0; // 手機蓋章時鏡頭靠近桌子，剩幾秒退回
  let nudge = { key: null as ToyKey | null, left: 4 };

  // ---- 載入
  const got: Record<string, number> = {};
  const load = async (name: Hero) => {
    const res = await fetch(`/models/${name}.glb`);
    if (!res.ok || !res.body) throw new Error(`${name}.glb ${res.status}`);
    const reader = res.body.getReader();
    const parts: Uint8Array<ArrayBuffer>[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value as Uint8Array<ArrayBuffer>);
      got[name] = (got[name] ?? 0) + value.length;
      if (!dead) opt.onProgress(clamp(Object.values(got).reduce((a, b) => a + b, 0) / TOTAL_BYTES));
    }
    const gltf = await new GLTFLoader().parseAsync(await new Blob(parts).arrayBuffer(), '');
    const inner = gltf.scene;
    const bounds = new T.Box3();
    inner.updateMatrixWorld(true);
    inner.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const m = o.material as T.MeshStandardMaterial;
      const fur = /_s\d$/.test(m.name);
      o.frustumCulled = false;
      o.castShadow = o.receiveShadow = !fur;
      if (o instanceof T.SkinnedMesh) {
        o.computeBoundingBox();
        bounds.union(o.boundingBox!.clone().applyMatrix4(o.matrixWorld));
      }
    });
    const root = new T.Group();
    inner.position.y = -bounds.min.y;
    const size = new T.Group();
    size.add(inner);
    root.add(size);
    const mixer = new T.AnimationMixer(inner);
    const clip = (n: string) => mixer.clipAction(T.AnimationClip.findByName(gltf.animations, n)!);
    const a: Actor = { root, mixer, idle: clip('Idle'), act: clip('Test'), left: 0, height: bounds.max.y - bounds.min.y };
    a.idle.play();
    actors[name] = a;
  };
  const image = async (url: string) => {
    const t = await new T.TextureLoader().loadAsync(url);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    junk.push(t);
    return t;
  };

  const start = async () => {
    const fonts = Promise.race([document.fonts.load('40px Huninn', FONT_SAMPLE).catch(() => []), new Promise((r) => setTimeout(r, 3000))]);
    const [logo, office] = await Promise.all([image('/brand/logo-192.png'), image('/images/pixel-office-hd.png'), ...HEROES.map(load), fonts]);
    if (dead) return;
    room = buildRoom(kit, logo as T.Texture, office as T.Texture);
    const pm = new T.PMREMGenerator(renderer);
    const env = pm.fromScene(new RoomEnvironment(), 0.04);
    pm.dispose();
    junk.push(env);
    room.scene.environment = env.texture;
    room.scene.environmentIntensity = 0.3;
    for (const h of HEROES) {
      const [height, x, y, z, ry] = room.spots[h];
      const a = actors[h];
      a.root.children[0].scale.setScalar(height / a.height);
      a.root.position.set(x, y, z);
      a.root.rotation.y = ry;
      room.scene.add(a.root);
    }
    addPins(room.scene);
    addHits(room.scene);
    toys = makeToys(room.scene, kit, opt.onLamp, (key) => { played.add(key); });
    dressSeason();
    size();
    const to = view(HOME.at, HOME.w, HOME.h, HOME.az, HOME.el);
    ctl.target.copy(to[0]);
    const s = to[1].clone();
    s.radius *= 1.35;
    s.theta += 0.55;
    cam.position.setFromSpherical(s).add(to[0]);
    fly = { from: [to[0].clone(), s], to, t: 0, d: 1.9 };
    renderer.compile(room.scene, cam);
    opt.onReady();
    renderer.setAnimationLoop(loop);
  };

  // ---- 圓點與點擊範圍
  const pinTex = (done: boolean) => {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d')!;
    g.beginPath();
    g.arc(48, 48, 31, 0, 7);
    g.fillStyle = done ? '#fff' : '#45425f';
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = done ? '#45425f' : '#fff';
    g.stroke();
    if (done) {
      g.lineWidth = 9;
      g.lineCap = g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(35, 49);
      g.lineTo(45, 59);
      g.lineTo(62, 39);
      g.stroke();
    } else {
      g.fillStyle = '#f0c47c';
      g.beginPath();
      g.arc(48, 48, 11, 0, 7);
      g.fill();
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const m = new T.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false });
    junk.push(t, m);
    return m;
  };
  const freshPin = pinTex(false);
  const seenPin = pinTex(true);
  function addPins(scene: T.Scene) {
    for (const [key, s] of Object.entries(STOPS) as [StopKey, (typeof STOPS)[StopKey]][]) {
      const o = new T.Sprite(freshPin);
      o.position.set(...s.pin);
      o.renderOrder = 20;
      scene.add(o);
      pins.push({ key, o, y: s.pin[1] });
    }
  }
  function addHits(scene: T.Scene) {
    const ghost = new T.MeshBasicMaterial({ visible: false });
    const add = (key: HitKey, [w, h, d, x, y, z]: readonly [number, number, number, number, number, number]) => {
      const o = new T.Mesh(new T.BoxGeometry(w, h, d), ghost);
      o.position.set(x, y + h / 2, z);
      o.userData.hot = key;
      o.updateMatrixWorld();
      scene.add(o);
      hits.push(o);
    };
    for (const [key, s] of Object.entries(STOPS) as [StopKey, (typeof STOPS)[StopKey]][]) add(key, s.hit);
    add('lamp', LAMP_HIT);
  }

  /** 換上目前的季節：天空、屋外飄的、牆頂積的、屋裡的小球 */
  function dressSeason() {
    if (!room || !toys) return;
    outside?.dispose();
    outside = null;
    toys.setSeason(season);
    room.setSky(season ? LOOKS[season].sky : '#cfe2f7');
    if (season) {
      outside = makeSeason(season, canvas.clientWidth < 700);
      outside.setNight(night);
      outside.setAmount(1 - lean * 0.4);
      room.scene.add(outside.root);
    }
  }

  // ---- 鏡頭
  function view(at: readonly number[], w: number, h: number, az: number, el: number): [T.Vector3, T.Spherical] {
    const vw = canvas.clientWidth || 1;
    const vh = canvas.clientHeight || 1;
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const fy = clamp((vh - insets.top - insets.bottom) / vh, 0.25, 1);
    const fx = clamp((vw - insets.right) / vw, 0.4, 1);
    const d = Math.max(h / 2 / tan / fy, w / 2 / (tan * (vw / vh)) / fx) + 0.6;
    return [new T.Vector3(...at), new T.Spherical(d, Math.PI / 2 - el, az)];
  }
  function flyTo(to: [T.Vector3, T.Spherical], d = 0.95) {
    fly = { from: [ctl.target.clone(), new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target))], to, t: 0, d };
  }
  function goHome() { flyTo(view(HOME.at, HOME.w, HOME.h, HOME.az, HOME.el)); }
  function goStop(key: StopKey) {
    const f = STOPS[key].focus;
    flyTo(view(f.at, f.size * 0.92, f.size, f.az, f.el));
  }
  function size() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => {
    if (dead) return;
    size();
    if (room) { if (current) goStop(current); else goHome(); }
  });
  ro.observe(canvas);

  // ---- 互動
  const play = (h: Hero) => {
    const a = actors[h];
    a.act.reset().setLoop(T.LoopOnce, 1).fadeIn(0.2).play();
    a.idle.fadeOut(0.2);
    a.left = a.act.getClip().duration - 0.25;
    talk = { who: h, left: 3 };
    nextTalk = 9;
  };
  const ray = new T.Raycaster();
  const pick = (e: PointerEvent): HitKey | null => {
    const b = canvas.getBoundingClientRect();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    // 圓點優先，而且範圍放大到手指好按
    let best: StopKey | null = null;
    let near = 24;
    if (!current) {
      const v = new T.Vector3();
      for (const p of pins) {
        v.copy(p.o.position).project(cam);
        const d = Math.hypot(((v.x + 1) / 2) * b.width - x, ((1 - v.y) / 2) * b.height - y);
        if (d < near) { near = d; best = p.key; }
      }
    }
    if (best) return best;
    ray.setFromCamera(new T.Vector2((x / b.width) * 2 - 1, 1 - (y / b.height) * 2), cam);
    return (ray.intersectObjects(hits, false)[0]?.object.userData.hot as HitKey) ?? null;
  };
  // ---- 玩具：比轉動鏡頭優先，所以搶在 OrbitControls 前面收事件
  const pointer = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    ray.setFromCamera(new T.Vector2((x / b.width) * 2 - 1, 1 - (y / b.height) * 2), cam);
    return { x, y, ray: ray.ray };
  };
  /** 世界座標換成畫面座標；unit 是那個距離下 1 公尺有幾個像素 */
  const screen = (p: T.Vector3) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const unit = h / 2 / Math.tan((cam.fov * Math.PI) / 360) / Math.max(0.1, cam.position.distanceTo(p));
    const q = p.clone().project(cam);
    return { x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h, unit };
  };
  const findToy = (e: PointerEvent) => {
    if (!toys) return null;
    const p = pointer(e);
    const hit = toys.find(p, screen);
    if (!hit) return null;
    // 圓點離手指更近時，還是當作點圓點
    if (!current && pins.some((q) => { const s = screen(q.o.position); return Math.hypot(s.x - p.x, s.y - p.y) < Math.min(24, hit.distance + (hit.key === 'stamp' ? 24 : 0)); })) return null;
    return { key: hit.key, p };
  };
  const toyDown = (e: PointerEvent) => {
    if (toy) { e.stopImmediatePropagation(); return; }
    if (!e.isPrimary || e.button) return;
    const hit = findToy(e);
    if (!hit || !toys) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    toy = { key: hit.key, id: e.pointerId, unit: screen(toys.spot(hit.key)).unit };
    toys.grab(hit.key, hit.p, cam);
    if (hit.key === 'stamp' && !current && canvas.clientWidth < 700) {
      if (peek <= 0) flyTo(view([-0.5, 0.55, 0.5], 1.9, 1.9, 0.45, 0.5), 0.45);
      peek = 3;
    }
    canvas.style.cursor = 'grabbing';
    opt.onHover(null, 0, 0);
  };
  const toyMove = (e: PointerEvent) => {
    if (!toy || e.pointerId !== toy.id) return;
    e.stopImmediatePropagation();
    toys?.move(pointer(e), toy.unit);
  };
  const toyUp = (e: PointerEvent) => {
    if (!toy || e.pointerId !== toy.id) return;
    e.stopImmediatePropagation();
    toy = null;
    toys?.release();
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerdown', toyDown, true);
  canvas.addEventListener('pointermove', toyMove, true);
  canvas.addEventListener('pointerup', toyUp, true);
  canvas.addEventListener('pointercancel', toyUp, true);

  let down: { x: number; y: number; t: number } | null = null;
  const onDown = (e: PointerEvent) => {
    peek = 0;
    down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
    fly = null;
    opt.onHover(null, 0, 0);
  };
  const onUp = (e: PointerEvent) => {
    if (!down || !room) return;
    const tap = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 9 && performance.now() - down.t < 500;
    down = null;
    if (!tap) return;
    const key = pick(e);
    if (key === 'lamp') opt.onLamp();
    else if (key) opt.onPick(key);
    else opt.onPickNothing();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons || !room) return;
    if (findToy(e)) {
      canvas.style.cursor = 'grab';
      opt.onHover(null, 0, 0);
      return;
    }
    const key = pick(e);
    canvas.style.cursor = key ? 'pointer' : 'grab';
    opt.onHover(key === 'lamp' ? null : key, e.clientX, e.clientY);
  };
  const onLeave = () => opt.onHover(null, 0, 0);
  const onCancel = () => { down = null; };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onCancel);
  const onLost = (e: Event) => { e.preventDefault(); if (!dead) opt.onError(new Error('WebGL context lost')); };
  canvas.addEventListener('webglcontextlost', onLost);

  // ---- 每一格
  let last = 0;
  let sum = 0;
  let count = 0;
  let turnShadow = 0;
  let sayWidth = 0;
  let nudgeHalf = 0;
  const v = new T.Vector3();
  function loop(ms: number) {
    const raw = (ms - last) / 1000;
    last = ms;
    if (paused || !room) return;
    // 跑不動就降解析度，先顧順暢
    if (raw < 0.5) {
      sum += raw;
      if (++count === 50) {
        if (sum / 50 > 0.021) {
          if (dpr > 1.1) {
            dpr = Math.max(1.1, dpr * 0.82);
            renderer.setPixelRatio(dpr);
            size();
          } else if (lean < 2) outside?.setAmount(1 - ++lean * 0.4); // 還是慢，就少飄一點
        }
        sum = count = 0;
      }
    }
    frame(Math.min(raw, 0.05), room);
  }
  function frame(dt: number, rm: Room) {
    clock += dt;
    for (const h of HEROES) {
      const a = actors[h];
      if (a.left > 0 && (a.left -= dt) <= 0) {
        a.act.fadeOut(0.25);
        a.idle.reset().fadeIn(0.25).play();
      }
      a.mixer.update(dt);
    }
    rm.tick(clock);
    outside?.update(dt);
    toys?.update(dt);
    if (peek > 0 && !toy && (peek -= dt) <= 0 && !current) goHome();
    if (Math.abs(nightTo - night) > 0.001) {
      night += (nightTo - night) * (1 - Math.exp(-dt * 5));
      if (Math.abs(nightTo - night) <= 0.001) night = nightTo;
      rm.setNight(night);
      outside?.setNight(night);
    }
    if (bounce) {
      bounce.t += dt / 0.55;
      const t = clamp(bounce.t);
      const k = Math.sin(t * Math.PI * 3) * (1 - t) * 0.09;
      bounce.o.scale.set(1 - k * 0.6, 1 + k, 1 - k * 0.6);
      if (t >= 1) bounce = null;
    }
    for (const p of pins) {
      p.o.visible = !current;
      p.o.scale.setScalar(0.025 * (seen.has(p.key) ? 0.82 : 1 + 0.09 * Math.sin(clock * 3 + p.y * 9)));
      p.o.position.y = p.y + 0.025 * Math.sin(clock * 2 + p.y * 7);
    }
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / fly.d);
      const e = ease(fly.t);
      const [a, sa] = fly.from;
      const [b, sb] = fly.to;
      ctl.target.lerpVectors(a, b, e);
      v.setFromSphericalCoords(sa.radius + (sb.radius - sa.radius) * e, sa.phi + (sb.phi - sa.phi) * e, sa.theta + (sb.theta - sa.theta) * e);
      cam.position.copy(ctl.target).add(v);
      if (fly.t >= 1) fly = null;
    }
    ctl.update();
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const k = 1 - Math.exp(-dt * 6);
    shiftX += (insets.right / 2 - shiftX) * k;
    shiftY += ((insets.bottom - insets.top) / 2 - shiftY) * k;
    cam.setViewOffset(w, h, shiftX, shiftY, w, h);
    speak(dt, w, h);
    hint(dt, w);
    // 影子每 3 格更新一次；有東西在動才加快
    if (++turnShadow >= (toy ? 1 : 3)) { turnShadow = 0; renderer.shadowMap.needsUpdate = true; }
    renderer.render(rm.scene, cam);
  }
  /** 小提示一次只出現一個，跟著物件走 */
  function hint(dt: number, w: number) {
    const el = opt.nudge;
    nudge.left -= dt;
    if (nudge.left <= 0 || (nudge.key && played.has(nudge.key))) {
      const rest = (['cord', 'ball'] as const).filter((k) => !played.has(k) && (k !== 'ball' || season));
      const next = rest[(rest.indexOf(nudge.key as (typeof rest)[number]) + 1) % rest.length] ?? null;
      nudge = nudge.key ? { key: null, left: 1.2 } : { key: next, left: 4 };
      if (nudge.key) { el.dataset.of = nudge.key; nudgeHalf = el.offsetWidth / 2; }
    }
    const show = !!nudge.key && !current && !toy && !!toys;
    const on = show ? 'yes' : '';
    if (el.dataset.on !== on) el.dataset.on = on;
    if (!show) return;
    const s = screen(toys!.spot(nudge.key!));
    const half = nudgeHalf;
    const under = nudge.key === 'cord';
    el.style.transform = `translate(${clamp(s.x, half + 8, w - half - 8)}px,${s.y + (under ? 12 : -10)}px) translate(-50%,${under ? 0 : -100}%)`;
  }
  function speak(dt: number, w: number, h: number) {
    if (talk) {
      talk.left -= dt;
      if (talk.left <= 0) talk = null;
    } else if (!current && w >= 600 && (nextTalk -= dt) <= 0) {
      const who = (['frog', 'seal', 'bear'] as const)[turn++ % 3];
      talk = { who, left: 3.2 };
      nextTalk = 5.5;
    }
    const el = opt.bubble;
    // 手機看全景時房間很小，泡泡會蓋住熊的臉，拉近才出現
    if (!talk || (!current && w < 600)) {
      if (el.dataset.on) el.dataset.on = '';
      return;
    }
    const a = actors[talk.who];
    v.copy(a.root.position);
    v.y += room!.spots[talk.who][0] + (current ? 0.04 : 0.36);
    v.project(cam);
    // 寬度換人說話時才量，每格都量會拖慢畫面
    if (el.dataset.who !== talk.who || !sayWidth) { el.dataset.who = talk.who; sayWidth = el.offsetWidth; }
    if (el.dataset.on !== 'yes') el.dataset.on = 'yes';
    const x = clamp(((v.x + 1) / 2) * w - 22, 12, Math.max(12, w - insets.right - sayWidth - 12));
    const y = Math.max(((1 - v.y) / 2) * h, insets.top + 40);
    el.style.transform = `translate(${x}px,${y}px) translateY(-100%)`;
  }

  start().catch((e) => { if (!dead) opt.onError(e); });

  return {
    open(key) {
      current = key;
      seen.add(key);
      pins.find((p) => p.key === key)!.o.material = seenPin;
      if (talk && talk.who !== key) talk = null;
      if (!room) return;
      if (isHero(key)) play(key);
      if (key !== 'bear' && key !== 'seal') {
        if (bounce) bounce.o.scale.setScalar(1);
        bounce = { o: room.items[key], t: 0 };
      }
      goStop(key);
    },
    close() { current = null; if (room) goHome(); },
    setLang(lang) { kit.setLang(lang); sayWidth = 0; nudge = { key: null, left: 1 }; },
    setNight(on) { nightTo = on ? 1 : 0; },
    setSeason(s) {
      if (s === season) return;
      season = s;
      dressSeason();
    },
    setInsets(i) {
      if (i.top === insets.top && i.right === insets.right && i.bottom === insets.bottom) return;
      insets = i;
      if (!room || clock < 0.1) return;
      if (current) goStop(current);
      else if (fly) goHome();
    },
    setPaused(p) { paused = p; },
    dispose() {
      dead = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      ctl.dispose();
      canvas.removeEventListener('pointerdown', toyDown, true);
      canvas.removeEventListener('pointermove', toyMove, true);
      canvas.removeEventListener('pointerup', toyUp, true);
      canvas.removeEventListener('pointercancel', toyUp, true);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onCancel);
      canvas.removeEventListener('webglcontextlost', onLost);
      outside?.dispose();
      toys?.dispose();
      room?.scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as T.MeshStandardMaterial[]) { m.map?.dispose(); m.dispose(); }
      });
      junk.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
