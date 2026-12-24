import { useEffect, useRef } from 'react';
import type { Season } from '../lib/season';
import './micro.css';

/** 首屏四季效果。程式等整頁載入完才下載，不拖慢首屏；ledge、floor 是堆積和落地的元素 id */
export function SeasonSky({ season, ledge, floor }: { season: Season; ledge: string; floor: string }) {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const one = useRef<HTMLDivElement>(null);
  const two = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    const start = () => {
      import('./seasonScene').then(({ startSeason }) => {
        const sky = back.current?.parentElement;
        const ledgeEl = document.getElementById(ledge);
        const floorEl = document.getElementById(floor);
        if (gone || !sky || !ledgeEl || !floorEl || !back.current || !front.current || !one.current || !two.current) return;
        stop = startSeason({
          sky, ledge: ledgeEl, floor: floorEl, back: back.current, front: front.current, handles: [one.current, two.current], season,
          still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        });
      }).catch(() => undefined); // 只是裝飾，下載失敗就不顯示
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      gone = true;
      window.removeEventListener('load', start);
      stop?.();
    };
  }, [season, ledge, floor]);

  return (
    <>
      <canvas ref={back} className="sn-back" aria-hidden="true" />
      <canvas ref={front} className="sn-front" aria-hidden="true" />
      <div ref={one} className="sn-ball" aria-hidden="true" />
      <div ref={two} className="sn-ball" aria-hidden="true" />
    </>
  );
}
