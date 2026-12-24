import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Lang } from './content';

type Color = string | T.Material;
type Draw = (g: CanvasRenderingContext2D, w: number, h: number, lang: Lang) => void;

/** 建場景用的小工具。y 一律是物件底部的高度。 */
export class Kit {
  private mats = new Map<string, T.MeshStandardMaterial>();
  private pictures: { canvas: HTMLCanvasElement; draw: Draw; tex: T.CanvasTexture }[] = [];
  lang: Lang;
  constructor(lang: Lang) { this.lang = lang; }

  mat(color: string, roughness = 0.75): T.MeshStandardMaterial {
    const key = `${color}|${roughness}`;
    let m = this.mats.get(key);
    if (!m) { m = new T.MeshStandardMaterial({ color, roughness }); this.mats.set(key, m); }
    return m;
  }
  mesh(g: T.BufferGeometry, c: Color, x: number, y: number, z: number, parent: T.Object3D): T.Mesh {
    const o = new T.Mesh(g, typeof c === 'string' ? this.mat(c) : c);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  box(p: T.Object3D, w: number, h: number, d: number, c: Color, x: number, y: number, z: number, r = 0.04) {
    return this.mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y + h / 2, z, p);
  }
  cyl(p: T.Object3D, top: number, bottom: number, h: number, c: Color, x: number, y: number, z: number, n = 32) {
    return this.mesh(new T.CylinderGeometry(top, bottom, h, n), c, x, y + h / 2, z, p);
  }
  ball(p: T.Object3D, r: number, c: Color, x: number, y: number, z: number) {
    return this.mesh(new T.SphereGeometry(r, 28, 20), c, x, y, z, p);
  }
  group(p: T.Object3D, x = 0, y = 0, z = 0, ry = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    p.add(g);
    return g;
  }
  plane(p: T.Object3D, w: number, h: number, m: T.Material, x: number, y: number, z: number) {
    const o = this.mesh(new T.PlaneGeometry(w, h), m, x, y, z, p);
    o.castShadow = false;
    return o;
  }
  texture(w: number, h: number, draw: Draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d')!;
    g.textBaseline = 'middle';
    draw(g, w, h, this.lang);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    this.pictures.push({ canvas, draw, tex });
    return tex;
  }
  picture(w: number, h: number, draw: Draw, roughness = 0.7) {
    return new T.MeshStandardMaterial({ map: this.texture(w, h, draw), roughness });
  }
  /** 只重畫一張，內容有變時用 */
  redraw(tex: T.CanvasTexture) {
    const p = this.pictures.find((x) => x.tex === tex);
    if (!p) return;
    p.draw(p.canvas.getContext('2d')!, p.canvas.width, p.canvas.height, this.lang);
    tex.needsUpdate = true;
  }
  /** 換語言時重畫牆上和螢幕上的字 */
  setLang(lang: Lang) {
    this.lang = lang;
    for (const { canvas, draw, tex } of this.pictures) {
      const g = canvas.getContext('2d')!;
      g.clearRect(0, 0, canvas.width, canvas.height);
      draw(g, canvas.width, canvas.height, lang);
      tex.needsUpdate = true;
    }
  }
}

/** 純色零件共用的材質，顏色改記在頂點上，不同顏色也能合併成一個 */
const painted = new Map<number, T.MeshStandardMaterial>();
const paintedMat = (roughness: number) => {
  let m = painted.get(roughness);
  if (!m) { m = new T.MeshStandardMaterial({ vertexColors: true, roughness }); painted.set(roughness, m); }
  return m;
};
const ROUGH = [0.35, 0.55, 0.75, 0.95];
/** 只有顏色和粗糙度的材質回傳合併用的粗糙度，有貼圖、會發光或透明的回傳 null */
const plain = (m: T.Material) => {
  if (!(m instanceof T.MeshStandardMaterial) || m.map || m.emissiveMap || m.transparent || m.metalness || m.side !== T.FrontSide || m.emissive.getHex()) return null;
  return ROUGH.reduce((a, b) => (Math.abs(b - m.roughness) < Math.abs(a - m.roughness) ? b : a));
};

/** 把靜態零件盡量合併，手機少畫很多次 */
export function compact(root: T.Object3D) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const by = new Map<string, T.Mesh[]>();
  const visit = (o: T.Object3D) => {
    if (o !== root && o.userData.live) return;
    if (o instanceof T.Mesh && !o.userData.hot && !Array.isArray(o.material)) {
      const key = `${plain(o.material) ?? o.material.uuid}|${o.castShadow}|${o.receiveShadow}`;
      by.set(key, [...(by.get(key) ?? []), o]);
    }
    o.children.forEach(visit);
  };
  visit(root);
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const rough = plain(list[0].material as T.Material);
    const geos = list.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
      g.clearGroups();
      if (rough !== null) {
        const { r, g: green, b } = (m.material as T.MeshStandardMaterial).color;
        const n = g.attributes.position.count;
        const c = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) c.set([r, green, b], i * 3);
        g.setAttribute('color', new T.BufferAttribute(c, 3));
      }
      return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    });
    const merged = mergeGeometries(geos);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const o = new T.Mesh(merged, rough === null ? list[0].material : paintedMat(rough));
    o.castShadow = list[0].castShadow;
    o.receiveShadow = list[0].receiveShadow;
    root.add(o);
    for (const m of list) {
      m.geometry.dispose();
      const p = m.parent!;
      if (m.children.length) p.add(...m.children.slice());
      p.remove(m);
    }
  }
}

const font = (size: number) => `${size}px Huninn, "Noto Sans TC", "PingFang TC", sans-serif`;
export function rect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, c: string) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
/** 寫字，太長會自動縮小到 max 寬度以內 */
export function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, c: string, align: CanvasTextAlign = 'left', max = Infinity) {
  g.font = font(size);
  const w = g.measureText(s).width;
  if (w > max) g.font = font((size * max) / w);
  g.fillStyle = c;
  g.textAlign = align;
  g.fillText(s, x, y);
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
