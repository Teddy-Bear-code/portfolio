import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SeasonPreview } from '../components/SeasonPreview';
import { ViewSwitch } from '../components/ViewSwitch';
import { Link } from '../lib/Link';
import { applyDocumentMeta } from '../lib/documentMeta';
import { currentSeason, isNight, type Season } from '../lib/season';
import { useLang } from '../lib/useLang';
import { EntryView } from '../studio3d/EntryView';
import { CONTENT, TOUR, UI, WORKS, type StopKey } from '../studio3d/content';
import { createStudio, type Studio } from '../studio3d/engine';
import './studio.css';

const WIDE = '(min-width: 900px)';

const Cross = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" /></svg>
);

export default function StudioPage() {
  const [lang, toggleLang] = useLang();
  const [stop, setStop] = useState<StopKey | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [progress, setProgress] = useState(0);
  const [night, setNight] = useState(() => isNight());
  const [season, setSeason] = useState<Season>(() => currentSeason());
  const [touched, setTouched] = useState(false);
  const [hover, setHover] = useState<{ key: StopKey; x: number; y: number } | null>(null);
  const [resume, setResume] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const studio = useRef<Studio | null>(null);
  const firstLang = useRef(lang);
  const first = useRef({ season, night });
  // 卡片收起時的淡出動畫期間，內容要留著
  const [shown, setShown] = useState<StopKey>('bear');
  const t = UI[lang];

  const open = useCallback((key: StopKey) => {
    setShown(key);
    setStop(key);
    setTouched(true);
    setHover(null);
    studio.current?.open(key);
  }, []);
  const close = useCallback(() => {
    setStop(null);
    studio.current?.close();
  }, []);

  useEffect(() => {
    applyDocumentMeta('/3d');
    document.documentElement.classList.add('in-studio');
    return () => document.documentElement.classList.remove('in-studio');
  }, []);

  useEffect(() => {
    let s: Studio;
    const failed = (e: unknown) => {
      console.error(e);
      setState('failed');
    };
    try {
      s = createStudio(canvas.current!, {
        lang: firstLang.current,
        ...first.current,
        bubble: bubble.current!,
        onProgress: setProgress,
        onReady: () => setState('ready'),
        onError: failed,
        onPick: open,
        onPickNothing: () => setStop((k) => { if (k) studio.current?.close(); return null; }),
        onLamp: () => setNight((n) => !n),
        onHover: (key, x, y) => setHover((h) => (key ? { key, x, y } : h && null)),
      });
    } catch (e) {
      failed(e);
      return;
    }
    studio.current = s;
    return () => {
      studio.current = null;
      s.dispose();
    };
  }, [open]);

  useEffect(() => studio.current?.setLang(lang), [lang]);
  useEffect(() => studio.current?.setNight(night), [night]);
  useEffect(() => studio.current?.setSeason(season), [season]);
  // 頁面開著時也照台灣時間換日夜和季節。訪客自己開關過燈，就保留到下一次天亮或天黑
  useEffect(() => {
    let was = { season: currentSeason(), night: isNight() };
    const id = window.setInterval(() => {
      const now = { season: currentSeason(), night: isNight() };
      if (now.night !== was.night) setNight(now.night);
      if (now.season !== was.season) setSeason(now.season);
      was = now;
    }, 20_000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => studio.current?.setPaused(resume), [resume]);

  // 告訴鏡頭哪些地方被介面蓋住，讓主角留在看得到的範圍中央
  useLayoutEffect(() => {
    const tell = () => {
      const wide = window.matchMedia(WIDE).matches;
      const head = top.current!.offsetHeight + (touched ? 0 : 34);
      if (stop && wide) studio.current?.setInsets({ top: head, right: card.current!.offsetWidth + 28, bottom: 20 });
      else studio.current?.setInsets({ top: head, right: 0, bottom: stop ? card.current!.offsetHeight + 16 : dock.current!.offsetHeight });
    };
    tell();
    window.addEventListener('resize', tell);
    return () => window.removeEventListener('resize', tell);
  }, [stop, lang, touched, state]);

  useEffect(() => { body.current?.scrollTo(0, 0); }, [shown, lang]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !dialog.current?.open) close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);
  useEffect(() => {
    if (resume && !dialog.current!.open) dialog.current!.showModal();
  }, [resume]);

  const step = (d: number) => open(TOUR[(TOUR.indexOf(shown) + d + TOUR.length) % TOUR.length]);
  const all = CONTENT[lang];

  return (
    <div className={`st${night ? ' night' : ''}`}>
      <canvas ref={canvas} role="img" aria-label={t.scene} />
      <div ref={bubble} className="say" data-on="" aria-hidden="true">
        {(['bear', 'frog', 'seal'] as const).map((h) => <span key={h} data-of={h}>{t.bubbles[h]}</span>)}
      </div>
      {import.meta.env.VITE_SEASON_PREVIEW && <SeasonPreview season={season} onPick={(s) => s && setSeason(s)} canHide={false} />}
      {hover && !stop && <div className="tip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">{all[hover.key].label}</div>}

      <header ref={top}>
        <div className="sbar">
          <Link to="/3d" className="brand" aria-label="Teddy Lee">
            <img src="/brand/logo-128.png" alt="" width="36" height="36" /><span>Teddy Lee</span>
          </Link>
          <div className="right">
            <ViewSwitch mode="3d" lang={lang} />
            <button type="button" className="round" onClick={toggleLang} aria-label="切換語言 / Switch language">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5S9.4 5.1 12 2.5z" /></svg>
            </button>
          </div>
        </div>
      </header>
      {state === 'ready' && !touched && <p className="hint">{t.hint}</p>}

      <div ref={dock} className="dock" inert={state !== 'ready' || (!!stop && !window.matchMedia(WIDE).matches)} data-off={state !== 'ready' || !!stop || undefined}>
        <button type="button" className="main" onClick={() => open(TOUR[0])}>{t.tour}</button>
        <button type="button" onClick={() => setResume(true)}>{t.resume}</button>
        <button type="button" className="round" aria-pressed={night} aria-label={night ? t.day : t.night} onClick={() => setNight(!night)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {night ? <><circle cx="12" cy="12" r="4.4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></> : <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z" />}
          </svg>
        </button>
      </div>

      <section ref={card} className="card" inert={!stop} data-off={!stop || undefined} aria-live="polite">
        <button type="button" className="round x" onClick={close} aria-label={t.close}><Cross /></button>
        <div ref={body} className="txt" tabIndex={0}><EntryView entry={all[shown]} lang={lang} level={2} /></div>
        <div className="steps">
          <button type="button" onClick={() => step(-1)}>{t.prev}</button>
          <span>{TOUR.indexOf(shown) + 1} / {TOUR.length}</span>
          <button type="button" onClick={() => step(1)}>{t.next}</button>
        </div>
      </section>

      <dialog ref={dialog} className="cv" aria-label={t.resume} onClose={() => setResume(false)} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {resume && (
          <>
            <button type="button" className="round x" onClick={() => dialog.current!.close()} aria-label={t.close}><Cross /></button>
            <div className="txt">
              <section className="intro"><EntryView entry={all.bear} lang={lang} level={2} /></section>
              <section><EntryView entry={all.exp} lang={lang} level={2} /></section>
              <section className="works">
                <h2>{t.works}</h2>
                {WORKS.map((k) => <article key={k}><EntryView entry={all[k]} lang={lang} level={3} /></article>)}
              </section>
              <section><EntryView entry={all.skill} lang={lang} level={2} /></section>
              <section><EntryView entry={all.contact} lang={lang} level={2} /></section>
            </div>
          </>
        )}
      </dialog>

      <div className="load" data-off={state === 'ready' || undefined} role="status">
        {state === 'failed' ? (
          <>
            <b>{t.failed}</b><p>{t.failedText}</p><Link to="/" className="go">{t.back}</Link>
          </>
        ) : (
          <>
            <img src="/brand/logo-192.png" alt="" width="84" height="84" /><b>{t.loading}</b>
            <div className="meter"><i style={{ width: `${Math.round(progress * 100)}%` }} /></div>
          </>
        )}
      </div>
    </div>
  );
}
