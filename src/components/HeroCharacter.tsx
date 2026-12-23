import { useEffect, useState } from 'react';

// 首頁插圖裡的 3D 角色：Blender 模型算出來的去背圖
// 熊的動畫檔比較大，手機寬度改用小一號的版本
// 先顯示靜態圖，頁面載入完才換成 4 秒循環的動畫；使用者設定「減少動態」時只用靜態圖
const DIR = '/mascot/3d/';

export type CharacterName = 'bear' | 'frog' | 'seal';

export function HeroCharacter({ name, x, y, width, height }: { name: CharacterName; x: number; y: number; width: number; height: number }) {
  const [loop, setLoop] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    const load = () => {
      if (mq.matches || cancelled) return;
      const small = name === 'bear' && window.matchMedia('(max-width: 700px)').matches;
      const src = `${DIR}${name}-loop${small ? '-s' : ''}.webp`;
      const img = new Image();
      img.onload = () => {
        if (!cancelled && !mq.matches) setLoop(src);
      };
      img.src = src;
    };
    const onChange = () => (mq.matches ? setLoop(null) : load());
    if (document.readyState === 'complete') load();
    else window.addEventListener('load', load, { once: true });
    mq.addEventListener('change', onChange);
    return () => {
      cancelled = true;
      window.removeEventListener('load', load);
      mq.removeEventListener('change', onChange);
    };
  }, [name]);

  return <image href={loop ?? `${DIR}${name}.webp`} x={x} y={y} width={width} height={height} />;
}
