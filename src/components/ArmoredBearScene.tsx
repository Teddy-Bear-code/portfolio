// 首頁 hero 的盔甲熊：坐在辦公椅上用筆電打字（動畫寫在 pages/home.css 的 ab- 區塊）
import { JianJian } from './JianJian';

const B = '/mascot/armored-bear/';

export function ArmoredBearScene() {
  return (
    <svg className="ab" viewBox="100 20 990 1210" role="img" aria-label="穿盔甲的泰迪熊坐在辦公椅上用筆電打字，桌上有咖啡和呱呱帳的綠色小青蛙 / An armored teddy bear sitting in an office chair typing on a laptop, with coffee and a little green frog on the desk and Sweat You There's waving seal mascot beside it">
      <defs>
        <linearGradient id="ab-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCE4EF" /><stop offset="1" stopColor="#B9C6D8" /></linearGradient>
        <radialGradient id="ab-glow" cx="50%" cy="55%" r="50%"><stop offset="0" stopColor="#E9F6FF" stopOpacity=".9" /><stop offset="1" stopColor="#E9F6FF" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="625" cy="1214" rx="300" ry="16" fill="#BCD3EE" />
      <g>
        <rect x="600" y="884" width="50" height="270" fill="#45425F" />
        <path d="M470 1190 L625 1150 L780 1190" stroke="#45425F" strokeWidth="22" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M560 1196 L625 1150 L690 1196" stroke="#3A374F" strokeWidth="18" fill="none" strokeLinecap="round" />
        <circle cx="470" cy="1196" r="15" fill="#2E2B42" /><circle cx="780" cy="1196" r="15" fill="#2E2B42" />
        <circle cx="560" cy="1203" r="13" fill="#2E2B42" /><circle cx="690" cy="1203" r="13" fill="#2E2B42" />
      </g>
      <rect x="292" y="356" width="666" height="520" rx="70" fill="#5B5873" />
      <rect x="314" y="378" width="622" height="476" rx="56" fill="#6B6790" />
      <g className="ab-rig">
        <g className="ab-head">
          <image href={`${B}head.webp`} x="330" y="43" width="603" height="421" />
          <image className="ab-lid" href={`${B}lidL.webp`} x="478" y="260" width="66" height="56" />
          <image className="ab-lid" href={`${B}lidR.webp`} x="699" y="261" width="67" height="56" />
        </g>
        <image href={`${B}body.webp`} x="232" y="412" width="770" height="662" />
      </g>
      <rect x="336" y="840" width="578" height="50" rx="24" fill="#5B5873" />
      <rect x="336" y="840" width="578" height="16" rx="8" fill="#6B6790" />
      <g className="ab-rig">
        <g className="ab-legL"><image href={`${B}legL.webp`} x="386" y="853" width="212" height="307" /></g>
        <g className="ab-legR"><image href={`${B}legR.webp`} x="645" y="853" width="207" height="306" /></g>
        <ellipse className="ab-light" cx="625" cy="420" rx="300" ry="230" fill="url(#ab-glow)" />
        <g className="ab-armL"><image href={`${B}armL.webp`} x="324" y="532" width="189" height="242" /></g>
        <g className="ab-armR"><image href={`${B}armR.webp`} x="740" y="528" width="179" height="246" /></g>
      </g>
      <g className="ab-laptop">
        <rect x="433" y="540" width="384" height="250" rx="26" fill="url(#ab-lid)" stroke="#9FAEC6" strokeWidth="3" />
        <rect x="447" y="554" width="356" height="222" rx="18" fill="none" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="2" />
        <path d="M462 568 Q462 558 474 558 L560 558" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity=".55" fill="none" />
        <circle className="ab-logo" cx="625" cy="665" r="70" fill="#FFF3D1" opacity="0" />
        <image href="/brand/logo-192.png" x="569" y="609" width="112" height="112" />
        <path d="M420 788 L830 788 Q842 788 846 794 L848 800 L402 800 L404 794 Q408 788 420 788Z" fill="#B3BFD2" />
      </g>
      <rect x="222" y="812" width="24" height="402" rx="6" fill="#C9A672" />
      <rect x="1004" y="812" width="24" height="402" rx="6" fill="#C9A672" />
      <rect x="196" y="796" width="858" height="34" rx="12" fill="#E2C391" />
      <rect x="196" y="818" width="858" height="14" rx="6" fill="#C9A672" />
      <g transform="translate(285 798) scale(1.6) translate(-100 -372)">
        <rect x="80" y="330" width="40" height="42" rx="8" fill="#FFFFFF" /><rect x="100" y="330" width="20" height="42" rx="6" fill="#E9EFF7" />
        <path d="M80 342 q-16 0 -16 12 q0 12 16 12" stroke="#FFFFFF" strokeWidth="6" fill="none" />
        <path className="steam" d="M92 318 q-6 -10 0 -20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path className="steam s2" d="M108 318 q6 -10 0 -20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <g transform="translate(975 798) scale(1.6) translate(-458 -371)">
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
      </g>
      <JianJian x={104} y={989} size={260} />
      <g className="ab-jjpop" aria-hidden="true">
        <rect x="150" y="918" width="214" height="60" rx="22" fill="#FFFFFF" stroke="#F3B3A6" strokeWidth="3" />
        <text className="zh" x="257" y="958" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="27" fontWeight="700" fill="#B43A28">今天動了沒？</text>
        <text className="en" x="257" y="958" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="27" fontWeight="700" fill="#B43A28">Moved today?</text>
      </g>
      <g fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="34" fontWeight="700" aria-hidden="true">
        <text className="ab-fly" x="805" y="560" fill="#45425F">{'{ }'}</text>
        <text className="ab-fly f2" x="790" y="590" fill="#4E73A8">&lt;/&gt;</text>
        <text className="ab-fly f3" x="830" y="575" fill="#9A6A16">;</text>
      </g>
      <g className="ab-done" aria-hidden="true">
        <rect x="236" y="430" width="180" height="64" rx="22" fill="#FFFFFF" stroke="#A6DEB9" strokeWidth="3" />
        <text className="zh" x="326" y="472" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="28" fontWeight="700" fill="#2F5D46">✓ 搞定！</text>
        <text className="en" x="326" y="472" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="28" fontWeight="700" fill="#2F5D46">✓ Done!</text>
      </g>
    </svg>
  );
}
