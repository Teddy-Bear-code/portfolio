import { useEffect, useRef, useState } from 'react';
import { ATLAS, BEAR, FROG, SCENE, SEAL, type Character } from './heroCharacters';

// 首頁插圖裡的三隻 3D 角色（Blender 模型算出來的 4 秒循環動畫，每秒 30 格）
// 影片格式沒有共通的透明背景，所以把畫面疊成上下兩半：上半是顏色、下半是透明度，再用 WebGL 合成
// 三隻共用一支影片，手機只要解碼一次。還沒載入、不能自動播放、或使用者設定「減少動態」時，顯示靜態圖

const VERTEX = `
attribute vec2 corner;
uniform vec4 scene; uniform vec4 atlas; uniform vec4 view; uniform vec2 size;
varying vec2 uv;
void main() {
  vec2 p = (scene.xy + corner * scene.zw - view.xy) / view.zw;
  uv = (atlas.xy + corner * atlas.zw) / size;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D frame; varying vec2 uv;
void main() {
  // 壓縮後純黑純白會有一點誤差，兩端各修掉 2%
  float a = clamp((texture2D(frame, vec2(uv.x, uv.y * 0.5 + 0.5)).r - 0.02) / 0.96, 0.0, 1.0);
  gl_FragColor = vec4(texture2D(frame, vec2(uv.x, uv.y * 0.5)).rgb * a, a);
}`;

/** 回傳把影片目前這一格畫到 canvas 的函式；不支援 WebGL 時回傳 null */
function createPainter(canvas: HTMLCanvasElement, characters: Character[]) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [scene, atlas, view, size] = [at('scene'), at('atlas'), at('view'), at('size')];
  gl.uniform4f(view, SCENE.x, SCENE.y, SCENE.width, SCENE.height);
  gl.uniform2f(size, ATLAS.width, ATLAS.height);

  return (video: HTMLVideoElement) => {
    // 依實際顯示大小決定畫布解析度，最多 2 倍，手機不用多畫看不出來的像素
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const unit = Math.min(canvas.clientWidth / SCENE.width, canvas.clientHeight / SCENE.height) * ratio;
    const w = Math.round(SCENE.width * unit);
    const h = Math.round(SCENE.height * unit);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const c of characters) {
      gl.uniform4f(scene, c.scene.x, c.scene.y, c.scene.width, c.scene.height);
      gl.uniform4f(atlas, c.atlas.x, c.atlas.y, c.atlas.width, c.atlas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
}

/** 播放角色動畫。back 在桌子後面、front 在桌子前面；回傳 true 表示動畫已經在播，可以收起靜態圖 */
export function useCharacterLoop() {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;

    const start = () => {
      if (stop || reduce.matches || !back.current || !front.current) return;
      const painters = [createPainter(back.current, [BEAR]), createPainter(front.current, [FROG, SEAL])];
      if (painters.some((p) => !p)) return;

      const video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      // Safari 播影片要求伺服器支援分段下載，先整支抓下來再播就不受限制，循環時也不會重抓
      const abort = new AbortController();
      let url = '';
      fetch(ATLAS.src, { signal: abort.signal })
        .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
        .then((blob) => {
          if (abort.signal.aborted) return;
          url = URL.createObjectURL(blob);
          video.src = url;
          sync();
        })
        .catch(() => undefined); // 抓不到就一直用靜態圖

      let visible = true;
      let cancelNext = () => {};
      // 影片換到下一格才重畫；舊瀏覽器沒有 requestVideoFrameCallback，就跟著螢幕更新
      const next = () => {
        cancelNext();
        if ('requestVideoFrameCallback' in video) {
          const id = video.requestVideoFrameCallback(draw);
          cancelNext = () => video.cancelVideoFrameCallback(id);
        } else {
          const id = window.requestAnimationFrame(draw);
          cancelNext = () => window.cancelAnimationFrame(id);
        }
      };
      const draw = () => {
        if (video.readyState >= 2) {
          painters.forEach((paint) => paint?.(video));
          setPlaying(true);
        }
        next();
      };
      const sync = () => {
        if (!url) return;
        if (!visible || document.hidden) {
          cancelNext();
          video.pause();
          return;
        }
        next();
        // 省電模式可能擋下自動播放：先留著靜態圖，等使用者碰到畫面再試
        video.play().catch(() => undefined);
      };
      const onTouch = () => video.paused && sync();
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(back.current);
      document.addEventListener('visibilitychange', sync);
      window.addEventListener('pointerdown', onTouch);
      // 瀏覽器收回繪圖資源時退回靜態圖
      const canvases = [back.current, front.current];
      const onLost = () => stop?.();
      canvases.forEach((c) => c.addEventListener('webglcontextlost', onLost));
      stop = () => {
        abort.abort();
        cancelNext();
        canvases.forEach((c) => c.removeEventListener('webglcontextlost', onLost));
        observer.disconnect();
        document.removeEventListener('visibilitychange', sync);
        window.removeEventListener('pointerdown', onTouch);
        video.pause();
        video.removeAttribute('src');
        video.load();
        URL.revokeObjectURL(url);
        setPlaying(false);
        stop = undefined;
      };
    };

    const onPreference = () => (reduce.matches ? stop?.() : start());
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    reduce.addEventListener('change', onPreference);
    return () => {
      window.removeEventListener('load', start);
      reduce.removeEventListener('change', onPreference);
      stop?.();
    };
  }, []);

  return { back, front, playing };
}
