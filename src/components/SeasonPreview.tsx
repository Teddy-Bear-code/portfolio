import { useEffect, useRef } from 'react';
import { SEASONS, type Season } from '../lib/season';
import './micro.css';

/** 試玩用：切換季節、看每秒格數。只有設了 VITE_SEASON_PREVIEW 才會出現，正式版不會有 */
export function SeasonPreview({ season, onPick, canHide = true }: { season: Season | null; onPick: (s: Season | null) => void; canHide?: boolean }) {
  const out = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    let id = 0, n = 0, from = performance.now();
    const count = (now: number) => {
      n++;
      if (now - from > 1000) {
        if (out.current) out.current.textContent = `${Math.round((n * 1000) / (now - from))} fps`;
        n = 0;
        from = now;
      }
      id = requestAnimationFrame(count);
    };
    id = requestAnimationFrame(count);
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="sn-pick" role="group" aria-label="預覽季節">
      {SEASONS.map((s, i) => <button key={s} type="button" aria-pressed={s === season} onClick={() => onPick(s)}>{'春夏秋冬'[i]}</button>)}
      {canHide && <button type="button" aria-pressed={!season} onClick={() => onPick(null)}>關</button>}
      <output ref={out} aria-live="off" />
    </div>
  );
}
