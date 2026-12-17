import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { JianJian } from '../components/JianJian';
import { AppleLogo } from '../components/AppleLogo';
import { Link } from '../lib/Link';
import { applyDocumentMeta } from '../lib/documentMeta';
import './home.css';

type Lang = 'zh' | 'en';

const LANG_KEY = 'teddylee.lang';

const COPY: Record<Lang, { g: string; h: [string, string, string]; p: string }> = {
  zh: {
    g: '嗨，我是 Teddy，一位全端工程師。',
    h: ['白天寫 ERP，', '晚上做 App，', '從需求做到上線。'],
    p: '寫軟體 1 年 4 個月，之前在工廠和管理職做了將近十年。動手前我會先問清楚：誰要用、在哪裡用、哪一步最容易出錯。前端和後端是我每天在做的事，資料庫設計和效能調校也做得來。',
  },
  en: {
    g: "Hi, I'm Teddy, a full-stack engineer.",
    h: ['ERP by day,', 'apps by night,', 'idea to launch.'],
    p: '1 year 4 months in software, after nearly ten years in factory and management roles. Before I write code, I ask who will use it, where, and which step tends to go wrong. Front end and back end are my daily work, and I handle database design and performance tuning too.',
  },
};

type Block = { key: 'g' | 'h0' | 'h1' | 'h2' | 'p'; text: string; step: number; ms: number };

function blocksFor(lang: Lang): Block[] {
  const c = COPY[lang];
  return [
    { key: 'g', text: c.g, step: 1, ms: 45 },
    { key: 'h0', text: c.h[0], step: 1, ms: 85 },
    { key: 'h1', text: c.h[1], step: 1, ms: 85 },
    { key: 'h2', text: c.h[2], step: 1, ms: 85 },
    { key: 'p', text: c.p, step: 2, ms: 22 },
  ];
}

const chars = (s: string) => Array.from(s);

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** 首頁打字機：一個字一個字打出來，最後留下閃爍的 "_"。減少動態時直接顯示全文。 */
function Typewriter({ lang }: { lang: Lang }) {
  // 換語言時外層用 key 重新掛載，所以每次都從頭打
  const [n, setN] = useState(() => (prefersReducedMotion() ? Number.MAX_SAFE_INTEGER : 0));
  const list = blocksFor(lang);
  const total = list.reduce((a, b) => a + chars(b.text).length, 0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const list = blocksFor(lang);
    const total = list.reduce((a, b) => a + chars(b.text).length, 0);
    let count = 0;
    let timer: number;
    const tick = () => {
      let left = count;
      let cur = list[list.length - 1];
      for (const b of list) {
        const len = chars(b.text).length;
        if (left < len) {
          cur = b;
          break;
        }
        left -= len;
      }
      const len = chars(cur.text).length;
      const next = Math.min(count + cur.step, count - left + len);
      const atEnd = next - (count - left) >= len;
      count = next;
      setN(next);
      if (next < total) timer = window.setTimeout(tick, atEnd ? 280 : cur.ms);
    };
    timer = window.setTimeout(tick, 600);
    return () => window.clearTimeout(timer);
  }, [lang]);

  const done = n >= total;
  let left = n;
  let cursorPlaced = false;
  const parts = {} as Record<Block['key'], { t: string; r: string; c: boolean }>;
  list.forEach((b, i) => {
    const cs = chars(b.text);
    const k = Math.max(0, Math.min(cs.length, left));
    left -= cs.length;
    const here = !cursorPlaced && (k < cs.length || i === list.length - 1);
    if (here) cursorPlaced = true;
    parts[b.key] = { t: cs.slice(0, k).join(''), r: cs.slice(k).join(''), c: here };
  });
  const cursorClass = done ? 'cur done' : 'cur';
  const line = (key: Block['key']) => (
    <>
      {parts[key].t}
      {parts[key].c && <span className={cursorClass}>_</span>}
      <span className="ghost">{parts[key].r}</span>
    </>
  );
  const c = COPY[lang];

  return (
    <>
      <p className="tw" style={{ margin: '0 0 18px', fontSize: '17px', color: '#5B5873' }}>
        <span className="sr">{c.g}</span>
        <span aria-hidden="true">{line('g')}</span>
      </p>
      <h1 className="h tw" style={{ fontSize: 'clamp(38px,5vw,62px)', color: '#2E2B42' }}>
        <span className="sr">{c.h.join(' ')}</span>
        <span className="twl" aria-hidden="true">{line('h0')}</span>
        <span className="twl" aria-hidden="true">{line('h1')}</span>
        <span className="twl" aria-hidden="true">{line('h2')}</span>
      </h1>
      <p className="tw" style={{ margin: '24px 0 0', fontSize: '18px', color: '#4A4762', maxWidth: '520px' }}>
        <span className="sr">{c.p}</span>
        <span aria-hidden="true">{line('p')}</span>
      </p>
    </>
  );
}

function initialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    /* storage blocked */
  }
  return 'zh';
}

export function HomePage() {
  const [lang, setLang] = useState<Lang>(initialLang);
  // 健健的版本先用網址參數 ?jj=a|b|c 切換，給 Teddy 挑
  const [jj] = useState(() => {
    const v = new URLSearchParams(window.location.search).get('jj');
    return v === 'b' || v === 'c' ? v : 'a';
  });

  useEffect(() => {
    applyDocumentMeta('/');
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant-TW' : 'en';
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* storage blocked */
    }
  }, [lang]);

  // 疊卡在螢幕不夠高時，讓卡片底部仍留在畫面內，不會被下一張蓋住看不到
  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>('.pg .pj'));
    if (!cards.length) return;
    const fit = () => {
      const vh = window.innerHeight;
      for (const el of cards) el.style.setProperty('--fit', `${vh - el.offsetHeight - 16}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    cards.forEach((el) => ro.observe(el));
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  const toggleLang = useCallback(() => setLang((l) => (l === 'zh' ? 'en' : 'zh')), []);

  return (
    <div className={`pg lang-${lang}`} style={{ '--ac': '#E8B860' } as CSSProperties}>


      <header className="top">
      <div className="bar">
      <a href="#top" className="h" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '20px' }}>
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true"><circle cx="15" cy="16" r="11" fill="#45425F" /><circle cx="49" cy="16" r="11" fill="#45425F" /><circle cx="32" cy="36" r="24" fill="#45425F" /><path d="M17 12l-4 4 4 4M47 12l4 4-4 4" stroke="#93B4E0" strokeWidth="2.5" fill="none" strokeLinecap="round" /><rect x="22" y="26" width="16" height="4.5" fill="#FDF3E4" /><rect x="27.8" y="26" width="4.5" height="20" fill="#FDF3E4" /><rect x="35" y="42" width="9" height="4" fill="#E8B860" /></svg>
      Teddy Lee</a>
      <nav className="nav"><a href="#work"><span className="zh">作品</span><span className="en">Work</span></a><a href="#skills"><span className="zh">能力</span><span className="en">Skills</span></a><a href="#exp"><span className="zh">經歷</span><span className="en">Experience</span></a></nav>
      <div className="right">
      <a className="ic gh" href="https://github.com/Teddy-Bear-code" target="_blank" rel="noopener" aria-label="GitHub"><svg className="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" /></svg></a>
      <a className="ic ap" href="https://apps.apple.com/tw/app/id6822406484" target="_blank" rel="noopener" aria-label="App Store：呱呱帳 / Ribbill on the App Store"><AppleLogo /></a>
      <button type="button" className="lang" onClick={toggleLang} aria-label="切換語言 / Switch language">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#45425F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5S9.4 5.1 12 2.5z" /></svg>
      <span className="zh">English</span><span className="en">中文</span>
      </button>
      <a href="#contact" className="btn b1 cbtn" style={{ minHeight: '42px', padding: '0 18px', fontSize: '14px' }}><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg><span className="zh">聯絡我</span><span className="en">Contact</span></a>
      </div>
      <span className="prog"></span>
      </div>
      </header>

      <section className="sky" id="top">
      <div className="cloud drift" style={{ width: '180px', height: '44px', left: '4%', top: '84px' }}></div>
      <div className="cloud drift" style={{ width: '120px', height: '30px', left: '40%', top: '110px', opacity: '.6', animationDuration: '80s' }}></div>
      <div className="cloud drift" style={{ width: '220px', height: '52px', right: '4%', top: '210px', opacity: '.7', animationDuration: '70s' }}></div>
      <div className="wrap hero">
      <div>
      <Typewriter key={lang} lang={lang} />
      <div className="fade" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '32px' }}>
      <a href="#work" className="btn b1"><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg><span className="zh">看我的作品</span><span className="en">See my work</span></a>
      <a href="#office" className="btn b2"><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M10 21v-4h4v4" /></svg><span className="zh">逛逛 AI 辦公室</span><span className="en">Visit the AI office</span></a>
      </div>
      </div>

      <div className="art" style={{ position: 'relative', minHeight: '460px' }}>
      <div className="pop" style={{ position: 'absolute', left: '0', top: '18px', zIndex: '2', padding: '14px 18px', borderRadius: '18px', background: '#FFFFFF', boxShadow: '0 18px 30px -18px rgba(69,66,95,.45)', font: '13px/1.9 \'JetBrains Mono\',monospace', color: '#45425F' }}>
      <span className="type">SELECT * FROM ideas</span><br />
      <span className="type t2">WHERE useful = true;</span><br />
      <span className="type t3" style={{ color: '#3F7A55' }}>-- 3 rows, 12ms</span>
      </div>
      <div className="pop" style={{ position: 'absolute', right: '0', top: '150px', zIndex: '2', padding: '12px 16px', borderRadius: '18px 18px 4px 18px', background: '#FFFFFF', color: '#2F5D46', boxShadow: 'inset 0 0 0 2px #A6DEB9,0 14px 26px -16px rgba(47,93,70,.5)', fontSize: '14px', animationDelay: '2.6s' }}><span className="zh">呱！明天要扣 NT$390</span><span className="en">Ribbit! NT$390 due tomorrow</span></div>
      <div className={`pop jjpop jjpop-${jj}`} style={{ position: 'absolute', whiteSpace: 'nowrap', zIndex: '2', padding: '10px 14px', borderRadius: '18px 18px 4px 18px', background: '#FFFFFF', color: '#B43A28', boxShadow: 'inset 0 0 0 2px #F3B3A6,0 14px 26px -16px rgba(180,58,40,.45)', fontSize: '14px', animationDelay: '3.4s' }}><span className="zh">健！今天動了沒？</span><span className="en">Jian! Moved today?</span></div>
      <svg viewBox="0 0 560 502" width="100%" style={{ position: 'absolute', inset: 'auto 0 0 0', height: 'auto' }} role="img" aria-label="一隻耳朵是程式括號的熊坐在筆電後面打字寫程式，旁邊有咖啡、呱呱帳的綠色小青蛙，還有綁著頭巾揮手的不健不散海豹健健 / A bear with code-bracket ears typing behind a laptop, next to coffee, a little green frog and a waving seal in a headband">
      <defs><clipPath id="hd"><circle cx="270" cy="196" r="82" /></clipPath><clipPath id="bd"><path d="M150 430 Q150 270 270 262 Q390 270 390 430Z" /></clipPath></defs>
      <ellipse cx="290" cy="448" rx="276" ry="44" fill="#BCD3EE" />
      <circle cx="470" cy="90" r="46" fill="#FFF3D1" />
      <path d="M150 430 Q150 270 270 262 Q390 270 390 430Z" fill="#45425F" />
      <g clipPath="url(#bd)"><ellipse cx="380" cy="350" rx="80" ry="120" fill="#3A374F" /></g>
      <ellipse cx="270" cy="352" rx="62" ry="58" fill="#FDF3E4" opacity=".9" />
      <circle cx="200" cy="126" r="34" fill="#45425F" /><circle cx="340" cy="126" r="34" fill="#45425F" />
      <path d="M206 112l-14 14 14 14M334 112l14 14-14 14" stroke="#93B4E0" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="270" cy="196" r="82" fill="#45425F" />
      <g clipPath="url(#hd)"><circle cx="330" cy="230" r="80" fill="#3A374F" /></g>
      <path d="M212 150 Q236 122 270 118" stroke="#615D80" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="270" cy="222" rx="42" ry="32" fill="#FDF3E4" />
      <ellipse cx="270" cy="208" rx="11" ry="8" fill="#2E2B42" />
      <path d="M258 228 Q270 238 282 228" stroke="#2E2B42" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="286" y="236" width="14" height="5" rx="2" fill="#E8B860" />
      <ellipse className="blink" cx="238" cy="182" rx="7" ry="9" fill="#1E1C2C" />
      <ellipse className="blink" cx="302" cy="182" rx="7" ry="9" fill="#1E1C2C" />
      <circle cx="222" cy="214" r="10" fill="#F2B8B5" opacity=".55" /><circle cx="318" cy="214" r="10" fill="#F2B8B5" opacity=".55" />
      <rect x="40" y="372" width="490" height="22" rx="8" fill="#E2C391" />
      <rect x="40" y="390" width="490" height="10" rx="4" fill="#C9A672" />
      <ellipse className="glow" cx="270" cy="268" rx="78" ry="12" fill="#EEF8FF" opacity=".75" />
      <g className="tap"><path d="M168 314 Q176 342 206 354" stroke="#2E2B42" strokeWidth="28" fill="none" strokeLinecap="round" /><path d="M168 314 Q176 342 206 354" stroke="#56527A" strokeWidth="22" fill="none" strokeLinecap="round" /><ellipse cx="212" cy="356" rx="20" ry="11" fill="#45425F" /></g>
      <g className="tap r"><path d="M372 314 Q364 342 334 354" stroke="#2E2B42" strokeWidth="28" fill="none" strokeLinecap="round" /><path d="M372 314 Q364 342 334 354" stroke="#56527A" strokeWidth="22" fill="none" strokeLinecap="round" /><ellipse cx="328" cy="356" rx="20" ry="11" fill="#45425F" /></g>
      <rect x="186" y="268" width="168" height="100" rx="12" fill="#C9D3E2" stroke="#A3B1C7" strokeWidth="3" />
      <path d="M196 280 Q196 276 200 276 L236 276" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".8" />
      <circle cx="270" cy="318" r="14" fill="#E8B860" /><path d="M264 318h-4M276 318h4" stroke="#45425F" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="192" y="364" width="156" height="6" rx="3" fill="#8E9AB0" />
      <path d="M174 370 L366 370 Q374 370 376 376 L378 382 L162 382 L164 376 Q166 370 174 370Z" fill="#B3BFD2" />
      <rect x="246" y="377" width="48" height="3" rx="1.5" fill="#97A4BB" />
      <g fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="17" fontWeight="700" aria-hidden="true">
      <text className="fly" x="330" y="270" fill="#45425F">{'{'} {'}'}</text>
      <text className="fly f2" x="300" y="266" fill="#4E73A8">&lt;/&gt;</text>
      <text className="fly f3" x="344" y="276" fill="#9A6A16">;</text>
      </g>
      <g transform={jj === 'c' ? 'translate(36 0)' : undefined}>
      <rect x="80" y="330" width="40" height="42" rx="8" fill="#FFFFFF" /><rect x="100" y="330" width="20" height="42" rx="6" fill="#E9EFF7" />
      <path d="M80 342 q-16 0 -16 12 q0 12 16 12" stroke="#FFFFFF" strokeWidth="6" fill="none" />
      <path className="steam" d="M92 318 q-6 -10 0 -20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path className="steam s2" d="M108 318 q6 -10 0 -20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <JianJian id={jj} pose={jj === 'b' ? 'lift' : 'wave'} transform={jj === 'c' ? 'translate(39 322) scale(.055)' : 'translate(7 367) scale(.14)'} />
      <g className="bob">
      <ellipse cx="458" cy="371" rx="56" ry="6" fill="#C9A672" opacity=".5" />
      <circle cx="440" cy="304" r="8" fill="#E8B860" stroke="#2F5D46" strokeWidth="3" />
      <circle cx="476" cy="304" r="8" fill="#E8B860" stroke="#2F5D46" strokeWidth="3" />
      <path d="M410 370 Q406 310 458 310 Q510 310 506 370 Z" fill="#A6DEB9" stroke="#2F5D46" strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="458" cy="358" rx="30" ry="12" fill="#FDF3E4" />
      <circle cx="442" cy="333" r="4.5" fill="#1E1C2C" /><circle cx="474" cy="333" r="4.5" fill="#1E1C2C" />
      <circle cx="443.5" cy="331.5" r="1.5" fill="#FFFFFF" /><circle cx="475.5" cy="331.5" r="1.5" fill="#FFFFFF" />
      <path d="M447 342 q11 8 22 0" stroke="#2F5D46" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="445" cy="342" r="2.4" fill="#E8B860" /><circle cx="471" cy="342" r="2.4" fill="#E8B860" />
      </g>
      </svg>
      </div>
      </div>

      <div className="wrap" style={{ paddingBottom: '56px' }}>
      <div className="stats">
      <div><p className="big"><span className="cnt t10f0"></span><small><span className="zh">個作品</span><span className="en">projects</span></small></p><p className="cap"><span className="zh">App、ERP、官網、開源工具都有</span><span className="en">Apps, ERP systems, websites and open source</span></p></div>
      <div><p className="big"><span className="cnt t110f513"></span><small>ms</small></p><p className="cap"><span className="zh">大型報價單每打一個字的等待，原本 513ms</span><span className="en">Wait per keystroke on a big quote sheet, down from 513 ms</span></p></div>
      <div><p className="big"><span className="cnt t96f51"></span><small>%</small></p><p className="cap"><span className="zh">AI 寫程式守規矩的比例，306 次實測</span><span className="en">How often AI followed the rules, across 306 test runs</span></p></div>
      <div><p className="big"><span className="cnt t467f0"></span><small><span className="zh">次提交</span><span className="en">commits</span></small></p><p className="cap"><span className="zh">一個人從零做完的 AI 角色互動平台</span><span className="en">On an AI character platform I built alone</span></p></div>
      </div>
      </div>
      </section>

      <section className="sec wrap" id="work">
      <h2 className="h" style={{ fontSize: 'clamp(34px,4vw,52px)' }}><span className="zh">做過的東西</span><span className="en">Things I've built</span></h2>
      <p className="lead"><span className="zh">有已經上架、有人付費的 App，也有公司每天在用的系統。每個作品先用一段話說它解決什麼問題，虛線下面再寫我怎麼做到。</span><span className="en">An app on the store with paying users, systems a company uses every day, and open source tools. Each one starts with the problem it solves; below the dotted line is how I built it.</span></p>

      <div className="stack">

      <article className="pj">
      <div>
      <p className="kind"><span className="zh">獨立開發的手機 App，已上架 App Store</span><span className="en">Indie mobile app, live on the App Store</span></p>
      <h3 className="h"><span className="zh">扣款前，先提醒你一聲。</span><span className="en">A heads-up before every charge.</span></h3>
      <p className="zh">訂閱和分期一多，很容易忘記哪天要扣多少錢。<b>呱呱帳 Ribbill</b> 會在扣款前通知你，打開就知道這個月總共要付多少。不用註冊、不連銀行，資料只存在你的手機裡。</p>
      <p className="en">With enough subscriptions and installments, it's easy to lose track of what gets charged when. <b>Ribbill</b> notifies you before each charge and shows this month's total at a glance. No sign-up and no bank link; your data stays on your phone.</p>
      <p className="deep zh"><b>做法：</b>畫面、手機本機資料庫、訂閱付費、9 種桌面小工具和 6 種語言，都由我一個人完成。iOS 已上架並有付費用戶，Android 正在封閉測試。</p>
      <p className="deep en"><b>How:</b> I built the screens, the on-device database, in-app subscriptions, 9 home-screen widgets and 6 languages myself. Live on iOS with paying users; Android is in closed testing.</p>
      <div className="tag"><span>Expo</span><span>React Native</span><span>SQLite + Drizzle</span><span>RevenueCat</span><span>WidgetKit</span></div>
      <a className="lk" href="https://apps.apple.com/tw/app/id6822406484" target="_blank" rel="noopener"><AppleLogo /><span className="zh">到 App Store 下載呱呱帳</span><span className="en">Get Ribbill on the App Store</span><svg className="ex" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7" /></svg><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      </div>
      <div className="art promos">
      <div className="promo"><img loading="lazy" decoding="async" src="/images/ribbill-promo-lock.jpg" alt="呱呱帳 App Store 宣傳圖：扣款前，呱呱會先叫一聲 / Ribbill App Store image: a heads-up before each charge" width="700" height="1524" /></div>
      <div className="promo mid"><img loading="lazy" decoding="async" src="/images/ribbill-promo-home.jpg" alt="呱呱帳 App Store 宣傳圖：這個月要扣多少，一眼看懂 / Ribbill App Store image: this month's total at a glance" width="700" height="1524" /></div>
      <div className="promo"><img loading="lazy" decoding="async" src="/images/ribbill-promo-trial.jpg" alt="呱呱帳 App Store 宣傳圖：試用到期前，提醒你兩次 / Ribbill App Store image: two reminders before a trial ends" width="700" height="1524" /></div>
      </div>
      </article>

      <article className="pj">
      <div>
      <p className="kind"><span className="zh">公司內部 ERP，共同開發並負責報價模組</span><span className="en">Company ERP, co-developer and owner of the quoting module</span></p>
      <h3 className="h"><span className="zh">把散在 Excel 和紙本的流程，收進同一套系統。</span><span className="en">One system instead of spreadsheets and paper.</span></h3>
      <p className="zh">從詢價、報價、工單到請款，以前分散在各種檔案裡，找一張單要翻很久。我和資深同事一起開發這套系統，前端約一半的程式碼出自我手，報價模組則由我負責到底。</p>
      <p className="en">Quotes, work orders and invoices used to live in scattered files, and finding one took a while. I built this system with a senior colleague: about half the front-end code is mine, and I own the quoting module end to end.</p>
      <p className="deep zh"><b>做法：</b>報價模組從需求訪談、資料表、SQL、API 到畫面和 PDF 範本都是我做的。建立報價時匯率和價格在同一筆交易裡鎖定，舊單金額不會跟著變。</p>
      <p className="deep en"><b>How:</b> for the quoting module I ran the interviews and built the tables, SQL, API, screens and PDF templates. Exchange rates and prices are locked in one transaction when a quote is created, so old quotes never shift.</p>
      <div className="tag"><span>React 19</span><span>TypeScript</span><span>NestJS</span><span>PostgreSQL</span><span>pg_trgm</span></div>
      </div>
      <div className="art" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px', padding: '12px' }}>
      <div style={{ background: '#FFFFFF', borderRadius: '22px', padding: '22px', boxShadow: '0 20px 40px -26px rgba(46,43,66,.5)' }}>
      <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#6E6A88' }}><span className="zh">217 列的報價單，每打一個字要等多久</span><span className="en">Wait per keystroke on a 217-row quote</span></p>
      <p style={{ margin: '0 0 6px', fontSize: '14px' }}><span className="zh">改之前</span><span className="en">Before</span></p>
      <div style={{ height: '18px', borderRadius: '9px', background: '#C9D6E8' }}></div>
      <p style={{ margin: '6px 0 16px', textAlign: 'right' }} className="h">513ms</p>
      <p style={{ margin: '0 0 6px', fontSize: '14px' }}><span className="zh">改之後</span><span className="en">After</span></p>
      <div className="grw" style={{ width: '21%', height: '18px', borderRadius: '9px', background: '#45425F' }}></div>
      <p style={{ margin: '6px 0 0', textAlign: 'right', color: '#45425F' }} className="h"><span className="cnt t110f513"></span>ms</p>
      </div>
      <div className="mini">
      <div><p className="h"><span className="zh">1 筆交易</span><span className="en">1 transaction</span></p><p><span className="zh">建單、匯率、價格一起存</span><span className="en">Quote, rate and price saved together</span></p></div>
      <div><p className="h"><span className="zh">不限筆數</span><span className="en">No cap</span></p><p><span className="zh">模糊搜尋拿掉 100 筆上限</span><span className="en">Fuzzy search past the old 100-row limit</span></p></div>
      <div><p className="h">PDF</p><p><span className="zh">報價單直接在系統裡預覽</span><span className="en">Quotes preview right in the app</span></p></div>
      </div>
      </div>
      </article>

      <article className="pj">
      <div>
      <p className="kind"><span className="zh">公司官網＋B2B 零件商城，獨立開發</span><span className="en">Company website + B2B parts store, built solo</span></p>
      <h3 className="h"><span className="zh">客戶查得到零件，看不到成本。</span><span className="en">Customers see parts, never costs.</span></h3>
      <p className="zh">中、英、日三種語言的官網，加上讓客戶查零件、詢價、看 3D 設備的入口。對外和內部用兩個資料庫，成本和毛利從一開始就不放在對外那一邊。</p>
      <p className="en">A website in Chinese, English and Japanese, plus a portal where customers look up parts, request quotes and view equipment in 3D. Internal and public data live in two separate databases, so costs and margins never reach the public side.</p>
      <p className="deep zh"><b>做法：</b>ERP 裡的料號審核通過才會同步上架。上線前跑完資料庫驗收 101 項、API 驗收 103 項，套件弱點清到 0，並在 CI 加上機密與資安掃描。</p>
      <p className="deep en"><b>How:</b> part numbers sync from the ERP only after approval. Before launch it passed 101 database checks and 103 API checks, dependency vulnerabilities went to zero, and CI runs secret and security scans.</p>
      <div className="tag"><span>React 19</span><span>NestJS</span><span>PostgreSQL RLS</span><span>three.js</span><span>AWS</span></div>
      <a className="lk" href="https://b2b.tmht.tw/" target="_blank" rel="noopener"><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M2.5 12h19M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5S9.4 5.1 12 2.5z" /></svg><span className="zh">打開 b2b.tmht.tw</span><span className="en">Open b2b.tmht.tw</span><svg className="ex" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7" /></svg><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      </div>
      <div className="art" style={{ flexDirection: 'column', gap: '0' }}>
      <div style={{ width: 'min(340px,100%)', padding: '20px', borderRadius: '22px', background: '#F4F7FB' }}><p style={{ margin: '0', fontSize: '13px', color: '#6E6A88' }}><span className="zh">內部資料庫</span><span className="en">Internal database</span></p><p className="h" style={{ fontSize: '22px', marginTop: '4px' }}><span className="zh">型錄、成本、毛利</span><span className="en">Catalog, costs, margins</span></p></div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0', color: '#45425F', fontSize: '14px', textAlign: 'center' }}><svg width="20" height="38" viewBox="0 0 20 38" aria-hidden="true"><path d="M10 0v34M3 27l7 8 7-8" stroke="#45425F" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg><span className="zh">審核通過才同步，成本欄位不會帶過去</span><span className="en">Syncs only after approval; cost fields stay behind</span></div>
      <div style={{ width: 'min(340px,100%)', padding: '20px', borderRadius: '22px', background: '#DCEBFA', boxShadow: 'inset 0 0 0 2px #93B4E0' }}><p style={{ margin: '0', fontSize: '13px', color: '#3E5E87' }}><span className="zh">對外 B2B 資料庫</span><span className="en">Public B2B database</span></p><p className="h" style={{ fontSize: '22px', marginTop: '4px' }}><span className="zh">只有客戶該看的欄位</span><span className="en">Only what customers should see</span></p></div>
      </div>
      </article>

      <article className="pj wide" id="office">
      <div>
      <p className="kind"><span className="zh">個人作品，可以線上試玩</span><span className="en">Personal project with a live demo</span></p>
      <h3 className="h"><span className="zh">一間員工都是 AI 的公司，我當老闆。</span><span className="en">A company staffed by AI, with me as the boss.</span></h3>
      <p className="zh">研發、資安、行銷各由一個 AI 負責，彼此檢查過後才送到我這裡核准。沒有我點頭，誰都不能上線、寄信或合併程式碼。這套流程來自我以前當主管時的做法。</p>
      <p className="en">R&amp;D, security and marketing each have an AI lead. They review each other's work, then send it to me for approval. Nothing ships, gets emailed or merged without my sign-off. The process comes from how I ran teams as a manager.</p>
      </div>
      <div className="side">
      <p className="deep zh"><b>成果：</b>手機上捲動時掉幀的畫面，從 26 格降到 0 格；平板寬度下氣泡與名牌也不再重疊。</p>
      <p className="deep en"><b>Result:</b> dropped frames while scrolling on phones went from 26 to 0; bubbles and nameplates no longer overlap on tablet widths.</p>
      <div className="tag"><span>Multi-agent</span><span>Governance</span><span>Pixel Office</span></div>
      <Link className="lk" to="/ai-office"><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M10 21v-4h4v4" /></svg><span className="zh">進辦公室逛逛</span><span className="en">Walk into the office</span></Link>
      </div>
      <div className="art">
      <div style={{ width: '100%', borderRadius: '18px', overflow: 'hidden', background: '#FDF3E4', boxShadow: '0 26px 50px -24px rgba(0,0,0,.55)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 14px', color: '#5B5873', fontSize: '12px' }}><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#E8B860' }}></i><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#93B4E0' }}></i><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#C9C3E6' }}></i><span style={{ marginLeft: '8px' }}>teddylee.pages.dev/ai-office</span></div>
      <img className="shot" loading="lazy" decoding="async" src="/images/pixel-office-hd.png" alt="Pixel Office 實際畫面：像素風辦公室，十個部門各有一個 AI 員工 / Pixel Office live demo: a pixel-art office with an AI in each of ten departments" width="1374" height="818" />
      </div>
      </div>
      </article>

      <article className="pj">
      <div>
      <p className="kind"><span className="zh">AI 角色互動平台，一個人從零完成</span><span className="en">AI character platform, built alone from scratch</span></p>
      <h3 className="h"><span className="zh">網路斷了，對話也接得回來。</span><span className="en">Chats that pick up after a dropped connection.</span></h3>
      <p className="zh">包含後台、手機 App 和網頁的三端平台，從規劃、畫面、API 到資料庫，全部由我一個人負責。重點是即時對話：網路斷了再連回來，內容會接著出現，不會重複生成，也不會重複扣款。</p>
      <p className="en">A platform with a back end, a mobile app and a website. I handled all of it alone: planning, screens, API and database. The hard part is live chat: after a dropped connection the reply carries on, with no duplicate generation and no double charge.</p>
      <p className="deep zh"><b>做法：</b>82 個資料模型、36 個 API 模組。即時串流用 SSE 加心跳，Redis 存進度快照，斷線後可以接著傳；每個請求帶唯一識別並加鎖，保證只處理一次；內容另外經過多層安全過濾。這個專案不公開畫面，這裡只分享做法。</p>
      <p className="deep en"><b>How:</b> 82 data models and 36 API modules. Streaming runs on SSE with heartbeats, and Redis keeps progress snapshots so a stream can resume. Every request carries a unique key behind a lock, so it runs exactly once. Content passes several layers of safety filtering. Screens aren't public; only the approach is shared here.</p>
      <div className="tag"><span>NestJS</span><span>Prisma</span><span>PostgreSQL</span><span>Redis</span><span>Expo</span><span>Next.js 15</span></div>
      </div>
      <div className="art" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px', padding: '12px' }}>
      <div style={{ background: '#FFFFFF', borderRadius: '22px', padding: '22px', boxShadow: '0 20px 40px -26px rgba(46,43,66,.5)', display: 'grid', gap: '10px', fontSize: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#7FB89A', flex: 'none' }}></i><span><span className="zh">回覆串流中，第 1 到 36 段</span><span className="en">Streaming reply, parts 1 to 36</span></span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#9A4E45' }}><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#E0928A', flex: 'none' }}></i><span><span className="zh">網路中斷，進度先存進 Redis</span><span className="en">Connection lost; progress saved to Redis</span></span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><i style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#7FB89A', flex: 'none' }}></i><span><span className="zh">重新連線，從第 37 段接著傳</span><span className="en">Reconnected; resuming at part 37</span></span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', background: '#F4F7FB', color: '#45425F' }}><b className="h" style={{ fontSize: '18px' }}>1×</b><span><span className="zh">同一個請求只生成、只扣款一次</span><span className="en">One request, one generation, one charge</span></span></div>
      </div>
      <div className="mini">
      <div><p className="h"><span className="cnt t467"></span></p><p><span className="zh">次提交，全部自己寫</span><span className="en">commits, all mine</span></p></div>
      <div><p className="h"><span className="cnt t82"></span></p><p><span className="zh">個資料模型</span><span className="en">data models</span></p></div>
      <div><p className="h"><span className="cnt t36"></span></p><p><span className="zh">個 API 模組</span><span className="en">API modules</span></p></div>
      </div>
      </div>
      </article>

      <article className="pj">
      <div>
      <p className="kind"><span className="zh">開源工具，MIT 授權</span><span className="en">Open source, MIT license</span></p>
      <h3 className="h"><span className="zh">讓 AI 寫程式時守規矩。</span><span className="en">Making AI coding tools follow the rules.</span></h3>
      <p className="zh">AI 寫程式很快，但有時會忽略團隊規範、讀到機密檔案或執行危險指令。<b>AI_Rule</b> 把規範變成會自動擋下來的檢查，裝進專案就能用。</p>
      <p className="en">AI writes code fast, but it sometimes ignores team conventions, reads secret files or runs dangerous commands. <b>AI_Rule</b> turns the rules into automatic checks that block those mistakes, ready to drop into any project.</p>
      <p className="deep zh"><b>做法：</b>306 次實測，日常任務 24 件全部完成。從三個實際專案整理出來，沒有任何外部套件，在三種作業系統上測試。</p>
      <p className="deep en"><b>How:</b> 306 test runs, with all 24 everyday tasks still completed. Distilled from three real projects, zero dependencies, tested on three operating systems.</p>
      <div className="tag"><span>Node.js</span><span>TypeScript</span><span>Git Hooks</span><span>GitHub Actions</span></div>
      <a className="lk" href="https://github.com/Teddy-Bear-code/AI_Rule" target="_blank" rel="noopener"><svg className="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" /></svg><span className="zh">到 GitHub 看原始碼</span><span className="en">See the code on GitHub</span><svg className="ex" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7" /></svg><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      </div>
      <div className="art" style={{ flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', gap: '18px', padding: '12px' }}>
      <p style={{ margin: '0', fontSize: '14px', color: '#6E5A2E' }}><span className="zh">AI 沒犯錯的比例</span><span className="en">Runs where the AI avoided the mistake</span></p>
      <div><div style={{ display: 'flex', justifyContent: 'space-between' }}><span><span className="zh">沒有任何規則</span><span className="en">No rules</span></span><b className="h"><span className="cnt t51"></span>%</b></div><div style={{ height: '26px', borderRadius: '13px', background: 'rgba(69,66,95,.12)', marginTop: '6px' }}><div className="grw" style={{ width: '51%', height: '100%', borderRadius: '13px', background: '#C9B48A' }}></div></div></div>
      <div><div style={{ display: 'flex', justifyContent: 'space-between' }}><span><span className="zh">寫成文字規則</span><span className="en">Written rules</span></span><b className="h"><span className="cnt t85"></span>%</b></div><div style={{ height: '26px', borderRadius: '13px', background: 'rgba(69,66,95,.12)', marginTop: '6px' }}><div className="grw" style={{ width: '85%', height: '100%', borderRadius: '13px', background: '#93B4E0' }}></div></div></div>
      <div><div style={{ display: 'flex', justifyContent: 'space-between' }}><span><span className="zh">加上自動檢查</span><span className="en">Plus automatic checks</span></span><b className="h"><span className="cnt t96"></span>%</b></div><div style={{ height: '26px', borderRadius: '13px', background: 'rgba(69,66,95,.12)', marginTop: '6px' }}><div className="grw" style={{ width: '96%', height: '100%', borderRadius: '13px', background: '#45425F' }}></div></div></div>
      </div>
      </article>
      </div>

      <h3 className="h" style={{ fontSize: '30px', marginTop: '88px' }}><span className="zh">還有這些</span><span className="en">More projects</span></h3>
      <div className="more">
      <div className="mo"><div className="ico"><img src="/images/sweat-icon.jpg" alt="" width="52" height="52" /></div><h4 className="h"><span className="zh">不健不散</span><span className="en">Sweat You There</span></h4><p className="zh">和朋友約好一起運動的 App。誰今天動了、誰還沒動，大家都看得到，互相督促比較不會偷懶。準備上架中。</p><p className="en">An app for friends who agree to work out together. Everyone sees who has moved today, which makes skipping harder. Launching soon.</p></div>
      <div className="mo"><div className="ico" style={{ background: '#FDF3E4' }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#45425F" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" /></svg></div><h4 className="h"><span className="zh">批發進銷存 ERP</span><span className="en">Wholesale inventory ERP</span></h4><p className="zh">給批發商用的進貨、銷貨、庫存系統。單號不跳號、金額不算錯，電腦和手機都能用。</p><p className="en">Purchasing, sales and stock for a wholesaler. Order numbers never skip, totals never drift, and it works on desktop and phone.</p></div>
      <div className="mo"><div className="ico" style={{ background: '#F7E2B2' }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#45425F" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3M21 21h-4M21 14v3" /></svg></div><h4 className="h"><span className="zh">倉儲 WMS App</span><span className="en">Warehouse app</span></h4><p className="zh">倉庫網路不穩也能用。掃 QR Code 領料、拍照簽名，連線恢復後自動補傳。</p><p className="en">Works even when the warehouse Wi-Fi drops. Scan a QR code to pick, sign on screen, and it syncs once back online.</p></div>
      <div className="mo"><div className="ico" style={{ background: '#DCEBFA' }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#45425F" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M4 14h8M9 11l3 3-3 3" /></svg></div><h4 className="h"><span className="zh">萬用轉檔工具</span><span className="en">File converter</span></h4><p className="zh">同事不用再到網路上找來路不明的轉檔網站。支援 63 種格式，點兩下就能轉。</p><p className="en">Coworkers no longer upload files to unknown converter sites. 63 formats, two clicks.</p></div>
      </div>
      </section>

      <section className="sec" id="skills" style={{ background: '#EEF4FB' }}>
      <div className="wrap">
      <h2 className="h" style={{ fontSize: 'clamp(34px,4vw,52px)' }}><span className="zh">我能做的事</span><span className="en">What I do</span></h2>
      <p className="lead"><span className="zh">一個系統從開會討論到上線，中間每一段我都做過。需求規劃、前端和後端是每天待的地方，越往右越深入。</span><span className="en">I've worked every stage of a system, from the first meeting to launch. Planning, front end and back end are where I spend my days; the further right, the deeper it goes.</span></p>
      <div className="ladder">
      <div className="home"><span><span className="zh">每天待的地方</span><span className="en">My daily work</span></span></div>
      <div className="step main" data-home="每天待的地方 / Daily work"><div className="lvl"><i className="on"></i><i></i><i></i><i></i><i></i></div><h4 className="h"><span className="zh">需求與規劃</span><span className="en">Planning</span></h4><p className="zh">訪談使用者、寫規格、排出分階段的計畫</p><p className="en">Interview users, write specs, plan the phases</p></div>
      <div className="step main" data-home="每天待的地方 / Daily work"><div className="lvl"><i className="on"></i><i className="on"></i><i></i><i></i><i></i></div><h4 className="h"><span className="zh">前端</span><span className="en">Front end</span></h4><p className="zh">好懂、好用，資料再多也不卡的畫面</p><p className="en">Clear screens that stay fast with lots of data</p></div>
      <div className="step main" data-home="每天待的地方 / Daily work"><div className="lvl"><i className="on"></i><i className="on"></i><i className="on"></i><i></i><i></i></div><h4 className="h"><span className="zh">後端</span><span className="en">Back end</span></h4><p className="zh">API、權限、排程，規則放在伺服器把關</p><p className="en">APIs, permissions and jobs, with rules enforced on the server</p></div>
      <div className="step"><div className="lvl"><i className="on"></i><i className="on"></i><i className="on"></i><i className="on"></i><i></i></div><h4 className="h"><span className="zh">資料庫設計</span><span className="en">Database design</span></h4><p className="zh">資料表、SQL、交易，資料不重複也不打架</p><p className="en">Tables, SQL and transactions that keep data clean</p></div>
      <div className="step"><div className="lvl"><i className="on"></i><i className="on"></i><i className="on"></i><i className="on"></i><i className="on"></i></div><h4 className="h"><span className="zh">效能優化</span><span className="en">Performance</span></h4><p className="zh">找出慢在哪裡，量測後再改，讓它變快</p><p className="en">Find what's slow, measure, then make it fast</p></div>
      </div>

      <div className="tools">
      <div className="tb fb-card">
      <h4 className="h"><span className="zh">前端＋後端</span><span className="en">Front end + back end</span></h4>
      <p className="zh">畫面和 API 我都寫，所以前後端怎麼接最順，我自己就能決定。表格上百列照樣順、三種語言切換、權限分層、重送也只處理一次，這些都在實際專案裡做過。</p>
      <p className="en">I write both the screens and the API, so I decide how they fit together. Smooth tables with hundreds of rows, three languages, layered permissions and requests that run only once even when resent: all shipped in real projects.</p>
      <div className="tag"><span>React 19</span><span>TypeScript</span><span>Vite</span><span>Tailwind</span><span>Zustand</span><span>React Query</span><span>NestJS</span><span>TypeORM</span><span>Prisma</span><span>JWT / RBAC</span><span>SSE</span></div>
      <pre><span style={{ color: '#93B4E0' }}>@Post</span>(<span style={{ color: '#E8B860' }}>'quotes'</span>){'\n'}<span style={{ color: '#93B4E0' }}>@UseInterceptors</span>(Idempotency){'\n'}<span style={{ color: '#A9A4C6' }}>// 重送也只建立一次 · runs once</span>{'\n'}create(<span style={{ color: '#93B4E0' }}>@Body</span>() dto: CreateQuoteDto) {'{'}{'\n'}  <span style={{ color: '#93B4E0' }}>return</span> this.quotes.createAtomic(dto);{'\n'}{'}'}</pre>
      </div>
      <div className="tb"><h4 className="h"><span className="zh">資料庫設計</span><span className="en">Database design</span></h4><p className="zh">最常用 PostgreSQL。資料表怎麼規劃、兩個人同時下單怎麼不打架、不同系統的資料怎麼對成同一份。</p><p className="en">Mostly PostgreSQL: designing tables, keeping simultaneous orders from colliding, and syncing data across systems.</p><div className="tag" style={{ marginTop: '0' }}><span>PostgreSQL</span><span>SQL</span><span>Migration</span><span>RLS</span><span>Redis</span><span>SQLite</span></div></div>
      <div className="tb"><h4 className="h"><span className="zh">效能優化</span><span className="en">Performance</span></h4><p className="zh">先量測，再動手，改完再量一次。</p><p className="en">Measure first, change, then measure again.</p>
      <ul className="perf"><li><span className="zh">報價單輸入延遲</span><span className="en">Quote typing delay</span><b>513→110ms</b></li><li><span className="zh">手機捲動掉幀</span><span className="en">Dropped frames</span><b>26→0</b></li><li><span className="zh">搜尋筆數上限</span><span className="en">Search row cap</span><b><span className="zh">100→不限</span><span className="en">100→none</span></b></li></ul></div>
      <div className="tb"><h4 className="h"><span className="zh">需求與規劃</span><span className="en">Planning</span></h4><p className="zh">跟使用者開會、寫規格、拆成能分批交付的階段，也會寫操作手冊和跨部門溝通。</p><p className="en">Meeting users, writing specs, splitting work into deliverable phases, plus runbooks and cross-team communication.</p></div>
      <div className="tb"><h4 className="h"><span className="zh">App 與上線</span><span className="en">Apps and shipping</span></h4><p className="zh">從手機小工具、訂閱付費到送審上架，再到伺服器部署和自動化測試。</p><p className="en">From widgets and subscriptions to app review, server deployment and automated pipelines.</p><div className="tag" style={{ marginTop: '0' }}><span>React Native</span><span>Expo</span><span>Docker</span><span>AWS</span><span>GitLab CI</span></div></div>
      </div>
      </div>
      </section>

      <section className="sec wrap" id="exp">
      <h2 className="h" style={{ fontSize: 'clamp(34px,4vw,52px)' }}><span className="zh">一路走來</span><span className="en">Experience</span></h2>
      <div className="xp">
      <div className="xr">
      <p style={{ margin: '0', color: '#6E6A88' }}><span className="zh">2025.08 到現在</span><span className="en">Aug 2025 to now</span></p>
      <div><h4 className="h"><span className="zh">全端工程師，船舶修造業</span><span className="en">Full-stack engineer, shipbuilding and repair</span></h4>
      <ul className="zh"><li>和資深同事一起開發公司 ERP，參與前端從 Vue 改寫成 React 19 + TypeScript</li><li>報價模組負責人，從需求、資料表、API 到畫面都由我完成</li><li>獨立開發公司官網和 B2B 零件商城，支援中、英、日三種語言，從前後端開發到部署在 AWS 雲端都由我一手包辦</li><li>獨立完成倉儲 App，倉庫網路不穩也能掃碼領料</li></ul>
      <ul className="en"><li>Co-developed the company ERP with a senior colleague, including the move from Vue to React 19 + TypeScript</li><li>Owner of the quoting module, from requirements and tables to API and screens</li><li>Built the company website and its B2B parts store on my own, in Chinese, English and Japanese, from front end and back end to deployment on AWS</li><li>Built the warehouse app on my own; it keeps working for QR pick-ups even when the warehouse network drops</li></ul></div>
      </div>
      <div className="xr">
      <p style={{ margin: '0', color: '#6E6A88' }}><span className="zh">2015 到 2025</span><span className="en">2015 to 2025</span></p>
      <div><h4 className="h"><span className="zh">工廠與管理職，將近十年</span><span className="en">Nearly ten years in factory and management roles</span></h4>
      <p className="zh" style={{ margin: '0', color: '#5B5873' }}>當過廠長、品管、主管特助、客服和人資助理，帶過 5 到 8 人的團隊。我學到：系統做得再好，現場的人不用，就沒有價值。</p>
      <p className="en" style={{ margin: '0', color: '#5B5873' }}>Plant manager, quality control, executive assistant, customer support and HR assistant; led a team of 5 to 8. What I learned: a system is only worth something if the people on the floor actually use it.</p></div>
      </div>
      </div>
      </section>

      <section className="wrap" id="contact" style={{ paddingBottom: '72px' }}>
      <div className="cta">
      <div>
      <h2 className="h" style={{ fontSize: 'clamp(32px,4vw,48px)' }}><span className="zh">想找人一起把系統做好？</span><span className="en">Looking for someone to build it right?</span></h2>
      <p style={{ margin: '14px 0 0', color: '#D6D1EC', fontSize: '17px' }}><span className="zh">為了保護隱私，這裡不放電話和 Email。可以到 GitHub、社群找我，或下載呱呱帳試試看。</span><span className="en">For privacy, there's no phone or email here. Find me on GitHub or social media, or try Ribbill.</span></p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
      <a href="https://github.com/Teddy-Bear-code" target="_blank" rel="noopener" className="btn" style={{ background: '#E8B860', color: '#2E2B42' }}><svg className="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" /></svg><span className="zh">到 GitHub 找我</span><span className="en">Find me on GitHub</span><svg className="ex" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7" /></svg><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      <a href="https://apps.apple.com/tw/app/id6822406484" target="_blank" rel="noopener" className="btn" style={{ color: '#FDF3E4', boxShadow: 'inset 0 0 0 1.5px rgba(253,243,228,.5)' }}><AppleLogo /><span className="zh">下載呱呱帳</span><span className="en">Get Ribbill</span><svg className="ex" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7" /></svg><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      </div>
      <div className="soc">
      <span className="zh">也在這裡分享日常</span><span className="en">Also posting here</span>
      <a className="sc" href="https://www.instagram.com/teddybosss.ai/" target="_blank" rel="noopener" title="Instagram @teddybosss.ai"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" /></svg><span className="sr">Instagram @teddybosss.ai</span><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      <a className="sc" href="https://www.threads.com/@teddybosss.ai" target="_blank" rel="noopener" title="Threads @teddybosss.ai"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" /></svg><span className="sr">Threads @teddybosss.ai</span><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      <a className="sc" href="https://www.facebook.com/share/1GBz2xibKp/?mibextid=wwXIfr" target="_blank" rel="noopener" title="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" /></svg><span className="sr"><span className="zh">Facebook 粉絲專頁</span><span className="en">Facebook page</span></span><span className="sr"><span className="zh">（另開新分頁）</span><span className="en"> (opens in a new tab)</span></span></a>
      </div>
      </div>
      <div className="badge"><svg width="132" height="132" viewBox="0 0 64 64" aria-hidden="true"><circle cx="15" cy="16" r="11" fill="#45425F" /><circle cx="49" cy="16" r="11" fill="#45425F" /><circle cx="32" cy="36" r="24" fill="#45425F" /><path d="M17 12l-4 4 4 4M47 12l4 4-4 4" stroke="#93B4E0" strokeWidth="2.5" fill="none" strokeLinecap="round" /><rect x="22" y="26" width="16" height="4.5" fill="#FDF3E4" /><rect x="27.8" y="26" width="4.5" height="20" fill="#FDF3E4" /><rect x="35" y="42" width="9" height="4" fill="#E8B860" /></svg></div>
      </div>
      <p style={{ margin: '28px 0 0', textAlign: 'center', fontSize: '14px', color: '#6E6A88' }}>© 2026 Teddy Lee</p>
      </section>


    </div>
  );
}
