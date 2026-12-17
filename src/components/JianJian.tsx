import { useEffect, useState } from 'react';

// 不健不散的吉祥物「健健」：直接用 App 裡的原圖（綁紅白頭巾、冒汗、揮手的奶油色海豹）
// 動態版是 App 本身的揮手動畫縮小後的檔案；使用者設定「減少動態」時改用第一格靜態圖
// 座標以首頁插圖為準，放在桌子左前方，海豹本體約 150 寬

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduce;
}

export function JianJian({ x, y, size }: { x: number; y: number; size: number }) {
  const reduce = useReducedMotion();
  return (
    <g className="jj">
      <ellipse cx={x + size * 0.48} cy={y + size * 0.83} rx={size * 0.34} ry={size * 0.045} fill="#9FB9DC" opacity=".7" />
      <image href={reduce ? '/brand/jianjian-still.webp' : '/brand/jianjian-wave.webp'} x={x} y={y} width={size} height={size} />
    </g>
  );
}
