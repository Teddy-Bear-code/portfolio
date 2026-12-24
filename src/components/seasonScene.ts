import type { Season } from '../lib/season';

// 首屏的四季效果：花瓣、雨、楓葉、雪從天空飄下，堆在 SQL 泡泡上，兩顆小球可以拖和甩
// back 畫飄落的東西（在文字和熊後面），front 畫堆積、小球和水花（在最前面）
// 省效能：首屏捲出畫面就停；沒人碰的時候每秒 30 格，front 也只留泡泡上面那一小塊

type Look = { count: number; max: number; add: number; pile: string; colors: string[] };
const LOOK: Record<Season, Look> = {
  spring: { count: 30, max: 14, add: 0.6, pile: '#F7AFC2', colors: ['#F9B3C6', '#FBC9D6', '#F48FAB'] },
  summer: { count: 60, max: 9, add: 0, pile: '#1673B5', colors: ['#FFFFFF'] },
  autumn: { count: 24, max: 14, add: 0.7, pile: '#D9662F', colors: ['#D9553F', '#E8953A', '#B8432C'] },
  winter: { count: 90, max: 16, add: 0.5, pile: '#FFFFFF', colors: ['#FFFFFF'] },
};
const COL = 3; // 堆積高度每 3px 一格
const GRAVITY = 1000;

type Flake = { x: number; y: number; r: number; v: number; p: number; color: string };
type Ball = { x: number; y: number; vx: number; vy: number; r: number; a: number; rest: number };
type Bit = { x: number; y: number; vx: number; vy: number; r: number; p: number; wet: boolean; color: string };
type Options = { sky: HTMLElement; ledge: HTMLElement; floor: HTMLElement; back: HTMLCanvasElement; front: HTMLCanvasElement; handles: HTMLElement[]; season: Season; still: boolean };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function startSeason({ sky, ledge, floor, back, front, handles, season, still }: Options): () => void {
  const b2d = back.getContext('2d');
  const f2d = front.getContext('2d');
  if (!b2d || !f2d) return () => undefined;
  const look = LOOK[season];
  const wet = season === 'summer';
  const leafy = season === 'spring' || season === 'autumn';
  const leaf = new Path2D(
    season === 'spring'
      ? 'M0-1C.9-.6.7.6 0 1C-.7.6-.9-.6 0-1Z'
      : 'M0-1L.25-.5.6-.65.5-.2 1-.1.6.25.7.55.1.45 0 1-.1.45-.7.55-.6.25-1-.1-.5-.2-.6-.65-.25-.5Z',
  );

  let W = 0, H = 0; // 畫布大小
  let L = 0, R = 0, T = 0; // 泡泡的左、右、上緣
  let FL = 0, FR = 0, FY = 0; // 數字列的左、右、上緣
  const rad = 18; // 泡泡圓角
  let h: number[] = []; // 每一格堆多高
  let w: number[] = []; // 水面每一格的上下速度（只有夏天用）
  let flakes: Flake[] = [];
  let bits: Bit[] = [];
  let balls: Ball[] = [];
  let held: Ball | null = null;

  const pick = () => look.colors[Math.floor(Math.random() * look.colors.length)];
  const newFlake = (y: number): Flake => ({
    x: Math.random() * W,
    y,
    r: leafy ? 5 + Math.random() * 3 : 1 + Math.random() * 1.8,
    v: wet ? 430 + Math.random() * 160 : 28 + Math.random() * 36,
    p: Math.random() * 6,
    color: pick(),
  });
  const newBall = (k: number, y = T - 50): Ball => ({ x: L + (R - L) * k, y, vx: 0, vy: 0, r: 12 + k * 3, a: 0, rest: 0 });
  /** 泡泡上緣在 x 位置的高度，兩端照圓角往下彎 */
  const top = (x: number) => {
    const d = Math.min(x - L, R - x);
    return d >= rad ? T : T + rad - Math.sqrt(Math.max(0, rad * rad - (rad - d) ** 2));
  };
  const col = (x: number) => clamp(Math.floor((x - L) / COL), 0, h.length - 1);
  const addBit = (x: number, y: number, vx: number, vy: number, r: number, isWet = false) => {
    if (bits.length < 80) bits.push({ x, y, vx, vy, r, p: Math.random() * 6, wet: isWet, color: pick() });
  };
  const splash = (x: number, y: number, power: number) => {
    for (let i = 0; i < 8; i++) addBit(x + (Math.random() - 0.5) * 24, y, (Math.random() - 0.5) * 220, -80 - Math.random() * power, 1.5 + Math.random() * 1.6, true);
  };

  /** 元素相對首屏的位置。用 offset 量，不受進場縮放動畫影響 */
  const place = (el: HTMLElement) => {
    let x = 0, y = 0;
    for (let n: HTMLElement | null = el; n && n !== sky; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { x, y };
  };
  /** 把畫布擺到首屏的 (x, y)，畫的時候仍用首屏座標 */
  const fit = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, ratio: number, x: number, y: number, width: number, height: number) => {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, -x * ratio, -y * ratio);
  };
  /** 小球離開泡泡時 front 要蓋住整個首屏，其他時候只留一小塊 */
  let wide = false;
  const fitFront = (full: boolean) => {
    wide = full;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    if (full) fit(front, f2d, ratio, 0, 0, W, H);
    else fit(front, f2d, ratio, Math.floor(L) - 8, Math.floor(T) - 64, Math.ceil(R - L) + 16, 90);
  };
  const layout = () => {
    const at = place(ledge);
    const base = place(floor);
    const width = sky.clientWidth;
    const height = Math.round(base.y);
    const oldL = L, oldT = T;
    L = at.x;
    R = L + ledge.offsetWidth;
    T = at.y;
    FL = base.x;
    FR = FL + floor.offsetWidth;
    FY = base.y;
    if (width !== W || height !== H) {
      W = width;
      H = height;
      fit(back, b2d, 1, 0, 0, W, H);
      flakes = Array.from({ length: Math.round(look.count * (W < 700 ? 0.5 : 1)) }, () => newFlake(Math.random() * H));
    }
    const n = Math.ceil((R - L) / COL);
    if (h.length !== n) {
      h = Array.from({ length: n }, (_, i) => h[i] ?? (wet ? 6 : 7 + Math.sin(i / 7) * 1.5));
      w = h.map(() => 0);
    }
    if (!balls.length) balls = [newBall(0.25), newBall(0.72)];
    else for (const b of balls) { b.x += L - oldL; b.y += T - oldT; }
    fitFront(wide);
    paintFront();
  };

  const shape = (c: CanvasRenderingContext2D, x: number, y: number, r: number, p: number, color: string) => {
    c.save();
    c.translate(x, y);
    c.rotate(p * 1.3);
    c.scale(r, r * (0.55 + 0.45 * Math.abs(Math.cos(p))));
    c.fillStyle = color;
    c.fill(leaf);
    c.restore();
  };
  const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };

  function paintBack(c: CanvasRenderingContext2D) {
    c.clearRect(0, 0, W, H);
    if (wet) {
      c.strokeStyle = 'rgba(255,255,255,.85)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (const f of flakes) { c.moveTo(f.x, f.y); c.lineTo(f.x + 1.6, f.y - 15); }
      c.stroke();
    } else if (leafy) for (const f of flakes) shape(c, f.x, f.y, f.r, f.p, f.color);
    else {
      c.fillStyle = '#FFFFFF';
      for (const f of flakes) dot(c, f.x, f.y, f.r);
    }
  }

  /** 春：花球、夏：西瓜、秋：柿子、冬：雪球 */
  function paintBall(c: CanvasRenderingContext2D, r: number) {
    if (season === 'spring') {
      c.fillStyle = '#F48FAB'; dot(c, 0, 0, r);
      c.fillStyle = '#FCD3DE';
      for (let i = 0; i < 5; i++) dot(c, Math.cos(i * 1.257) * r * 0.5, Math.sin(i * 1.257) * r * 0.5, r * 0.33);
      c.fillStyle = '#FFD15C'; dot(c, 0, 0, r * 0.22);
    } else if (season === 'summer') {
      c.fillStyle = '#4FAE5C'; dot(c, 0, 0, r);
      c.strokeStyle = '#1F6B3A'; c.lineWidth = r * 0.17;
      for (const k of [0.12, 0.55, 0.88]) { c.beginPath(); c.ellipse(0, 0, r * k, r * 0.92, 0, 0, 7); c.stroke(); }
    } else if (season === 'autumn') {
      c.fillStyle = '#EE7F2D'; dot(c, 0, 0, r);
      c.fillStyle = '#5D7A3A'; c.translate(0, -r * 0.5);
      for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.ellipse(r * 0.27, 0, r * 0.3, r * 0.15, 0, 0, 7); c.fill(); }
    } else {
      c.fillStyle = '#FFFFFF'; dot(c, 0, 0, r);
      c.strokeStyle = '#A9BFE0'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(0, 0, r - 0.7, 0, 7); c.stroke();
      c.beginPath(); c.arc(0, 0, r * 0.55, 0, 1.2); c.stroke();
    }
  }

  function paintFront() {
    const c = f2d!;
    const n = h.length;
    c.clearRect(0, 0, W, H);
    const pile = () => {
      const edge = (i: number) => Math.min(i, n - 1 - i);
      c.beginPath();
      for (let i = 2; i < n - 2; i++) { const x = L + i * COL; c.lineTo(x, top(x) - h[i] * clamp((edge(i) - 2) / 6, 0, 1)); }
      for (let i = n - 3; i >= 2; i--) { const x = L + i * COL; c.lineTo(x, top(x) + Math.min(3, h[i]) * clamp((edge(i) - 2) / 6, 0, 1)); }
      c.closePath();
      c.fillStyle = look.pile;
      c.fill();
      if (season === 'winter') { c.strokeStyle = '#A9BFE0'; c.lineWidth = 1.2; c.stroke(); }
    };
    const drawBalls = () => balls.forEach((b, i) => {
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.a);
      paintBall(c, b.r);
      c.restore();
      if (handles[i]) handles[i].style.transform = `translate(${b.x}px,${b.y}px)`;
    });
    if (wet) {
      drawBalls();
      c.globalAlpha = 0.8; pile(); c.globalAlpha = 1;
    } else {
      pile();
      if (leafy) for (let i = 6; i < n - 6; i += 3) if (h[i] > 2.5) {
        const x = L + i * COL;
        shape(c, x, top(x) - h[i] * (0.35 + 0.06 * ((i * 7) % 10)), 5.5, i * 1.7, look.colors[i % 3]);
      }
      drawBalls();
    }
    for (const b of bits) {
      if (leafy && !b.wet) shape(c, b.x, b.y, b.r, b.p, b.color);
      else { c.fillStyle = '#FFFFFF'; dot(c, b.x, b.y, b.r); }
    }
  }

  function fall(dt: number) {
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.v * dt;
      f.p += dt;
      f.x += wet ? -50 * dt : Math.sin(f.p) * (leafy ? 32 : 14) * dt;
      if (f.y > H) { flakes[i] = newFlake(-9); continue; }
      if (f.x <= L + 6 || f.x >= R - 6) continue;
      const y = top(f.x), k = col(f.x);
      if (f.y > y - h[k] && f.y < y + (wet ? 20 : 10)) {
        if (wet) w[k] -= 16;
        else for (let j = -2; j <= 2; j++) if (h[k + j] !== undefined) h[k + j] = Math.min(look.max, h[k + j] + (look.add * (3 - Math.abs(j))) / 3);
        flakes[i] = newFlake(-9);
      }
    }
  }

  /** 夏天是會起波紋的水面，其他季節把太陡的地方慢慢抹平 */
  function settle(dt: number) {
    const n = h.length;
    if (!wet) {
      for (let i = 1; i < n; i++) {
        const d = h[i] - h[i - 1];
        if (Math.abs(d) > 1) { const m = (Math.abs(d) - 1) * 0.2 * Math.sign(d); h[i] -= m; h[i - 1] += m; }
      }
      return;
    }
    let sum = 0;
    for (let i = 0; i < n; i++) w[i] = (w[i] + ((h[i - 1] ?? h[i]) + (h[i + 1] ?? h[i]) - 2 * h[i]) * 900 * dt) * Math.exp(-2.2 * dt);
    for (let i = 0; i < n; i++) { h[i] = clamp(h[i] + w[i] * dt, 0, 22); sum += h[i]; }
    const up = (look.max - sum / n) * dt * 0.7;
    for (let i = 0; i < n; i++) h[i] = Math.max(0, h[i] + up);
  }

  function roll(b: Ball, i: number, dt: number) {
    const before = b.y;
    b.vy += GRAVITY * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.5; }
    if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.5; }

    if (b.x > L + 3 && b.x < R - 3) {
      const y = top(b.x), k = col(b.x);
      const ground = y - (wet ? 1 : h[k] * 0.5) - b.r;
      if (b.y >= ground && before < y + 6) {
        b.y = ground;
        if (b.vy > 110) {
          if (wet) {
            for (let j = -3; j <= 3; j++) if (w[k + j] !== undefined) w[k + j] -= b.vy * 0.3;
            splash(b.x, y - h[k], b.vy * 0.4);
          } else if (leafy) for (let q = 0; q < 4; q++) addBit(b.x, y - h[k], (Math.random() - 0.5) * 240, -60 - Math.random() * 80, 5);
          b.vy *= -0.3;
        } else b.vy = 0;
        b.vx = (b.vx + (b.x < L + rad ? -1 : b.x > R - rad ? 1 : 0) * 240 * dt) * Math.exp(-1.1 * dt);
        b.a += (b.vx * dt) / b.r;
        if (Math.abs(b.vx) > 12) {
          const k0 = col(b.x - b.r * 0.6), k1 = col(b.x + b.r * 0.6);
          if (wet) w[b.vx > 0 ? k1 : k0] += Math.abs(b.vx) * 0.2;
          else {
            let got = 0;
            for (let j = k0; j <= k1; j++) { const e = Math.max(0, h[j] - 1) * 0.35; h[j] -= e; got += e * COL; }
            if (season === 'autumn') { if (got > 5 && Math.random() < 0.5) addBit(b.x, y - 6, -b.vx * 0.4 + (Math.random() - 0.5) * 80, -70 - Math.random() * 60, 5); }
            else b.r = Math.min(26, Math.sqrt(b.r * b.r + got / Math.PI)); // 花球和雪球越滾越大
          }
        }
        return;
      }
    }
    // 掉到下面的數字列：彈一下，停兩秒再從天上回來
    if (b.x > FL && b.x < FR && b.y >= FY - b.r) {
      b.y = FY - b.r;
      b.vy = b.vy > 110 ? -b.vy * 0.35 : 0;
      b.vx *= Math.exp(-1.4 * dt);
      b.a += (b.vx * dt) / b.r;
      b.rest += dt;
    }
    if (b.rest > 2.5 || b.y > H + 60) balls[i] = newBall(0.2 + Math.random() * 0.6, -30);
  }

  let last = 0, frame = 0, id = 0, visible = false;
  const loop = (now: number) => {
    id = requestAnimationFrame(loop);
    const loose = bits.length > 0 || balls.some((b) => b === held || Math.abs(b.vx) + Math.abs(b.vy) > 20 || b.y > T || b.y < T - 60);
    if (!loose && now - last < 30) return;
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    if (loose !== wide) fitFront(loose);
    fall(dt);
    settle(dt / 2); // 分兩小步算，水面才不會抖成鋸齒
    settle(dt / 2);
    bits = bits.filter((b) => {
      const light = leafy && !b.wet;
      b.vy += (light ? 170 : 700) * dt;
      if (light) { b.vx *= Math.exp(-1.5 * dt); b.vy = Math.min(b.vy, 90); }
      b.p += dt * 4;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      return b.y < H;
    });
    balls.forEach((b, i) => { if (b !== held) roll(b, i, dt); });
    const [p, q] = balls;
    const dx = q.x - p.x, dist = Math.hypot(dx, q.y - p.y) || 1, over = p.r + q.r - dist;
    if (over > 0) {
      const push = ((dx / dist || 1) * over) / 2;
      if (p !== held) p.x -= push;
      if (q !== held) q.x += push;
      const t = p.vx; p.vx = q.vx * 0.8; q.vx = t * 0.8;
    }
    paintBack(b2d);
    frame++;
    if (loose || wet || frame % 6 === 0) paintFront();
  };
  const play = () => {
    cancelAnimationFrame(id);
    if (!visible || still) return;
    last = performance.now();
    id = requestAnimationFrame(loop);
  };

  const off = new AbortController();
  const on = { signal: off.signal };
  if (!still) handles.forEach((el, i) => {
    let t = 0;
    const pos = (e: PointerEvent) => { const r = sky.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      held = balls[i];
      held.vx = held.vy = held.rest = 0;
      t = performance.now();
    }, on);
    el.addEventListener('pointermove', (e) => {
      if (!held || held !== balls[i]) return;
      const now = performance.now(), d = Math.max(8, now - t) / 1000, p = pos(e);
      held.vx = held.vx * 0.6 + ((p.x - held.x) / d) * 0.4;
      held.vy = held.vy * 0.6 + ((p.y - held.y) / d) * 0.4;
      held.x = p.x;
      held.y = p.y;
      t = now;
    }, on);
    const drop = () => {
      if (!held || held !== balls[i]) return;
      const k = performance.now() - t > 100 ? 0 : 1; // 停住再放手就不甩
      held.vx = clamp(held.vx * k, -900, 900);
      held.vy = clamp(held.vy * k, -900, 900);
      held = null;
    };
    el.addEventListener('pointerup', drop, on);
    el.addEventListener('pointercancel', drop, on);
  });

  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); });
  io.observe(back);
  const ro = new ResizeObserver(layout);
  ro.observe(sky);
  ro.observe(ledge);
  layout();
  if (still) { balls.forEach((b) => { b.y = T - h[col(b.x)] * 0.5 - b.r; }); paintFront(); }
  return () => { cancelAnimationFrame(id); io.disconnect(); ro.disconnect(); off.abort(); };
}
