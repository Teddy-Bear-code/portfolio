// 首頁 hero 插圖：盔甲熊抱胸站在桌子後面，桌上有筆電、咖啡和呱呱，健健在桌前舉啞鈴
// 由後到前疊成：陰影和熊 → 桌子和小道具 → 呱呱和健健 → 對話框，動畫畫在中間的兩張 canvas 上
// 角色是 3D 模型算出來的去背圖（位置在 heroCharacters.ts，動畫播放在 useCharacterLoop.ts），桌子和小道具的動畫寫在 pages/home.css 的 ab- 區塊
import { BEAR, FROG, SCENE, SEAL, type Character } from './heroCharacters';
import { useCharacterLoop } from './useCharacterLoop';

const VIEW_BOX = `${SCENE.x} ${SCENE.y} ${SCENE.width} ${SCENE.height}`;

function Still({ character, hidden }: { character: Character; hidden: boolean }) {
  return <image href={character.still} {...character.scene} visibility={hidden ? 'hidden' : undefined} />;
}

export function ArmoredBearScene() {
  const { back, front, playing } = useCharacterLoop();
  return (
    <div className="ab" role="img" aria-label="穿盔甲的泰迪熊抱胸站在桌子後面，桌上有筆電、咖啡和呱呱帳的呱呱，不健不散的海豹健健在桌前舉啞鈴 / An armored teddy bear standing arms crossed behind a desk, with a laptop, coffee and Ribbill's green Guagua on the desk, and Sweat You There's seal lifting a dumbbell in front">
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <defs>
          <linearGradient id="ab-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCE4EF" /><stop offset="1" stopColor="#B9C6D8" /></linearGradient>
          <radialGradient id="ab-shadow"><stop offset="0" stopColor="#5F7FAE" stopOpacity=".5" /><stop offset="1" stopColor="#5F7FAE" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx="625" cy="1190" rx="360" ry="30" fill="url(#ab-shadow)" />
        <Still character={BEAR} hidden={playing} />
      </svg>
      <canvas ref={back} aria-hidden="true" />
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <rect x="222" y="946" width="24" height="220" rx="6" fill="#C9A672" />
        <rect x="1004" y="946" width="24" height="262" rx="6" fill="#C9A672" />
        <rect x="196" y="930" width="858" height="34" rx="12" fill="#E2C391" />
        <rect x="196" y="952" width="858" height="14" rx="6" fill="#C9A672" />
        <g transform="translate(330 934) scale(.62) translate(-625 -800)">
          <g className="ab-laptop">
            <rect x="433" y="540" width="384" height="250" rx="26" fill="url(#ab-lid)" stroke="#9FAEC6" strokeWidth="3" />
            <rect x="447" y="554" width="356" height="222" rx="18" fill="none" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="2" />
            <path d="M462 568 Q462 558 474 558 L560 558" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity=".55" fill="none" />
            <circle className="ab-logo" cx="625" cy="665" r="70" fill="#FFF3D1" opacity="0" />
            <image href="/brand/logo-192.png" x="569" y="609" width="112" height="112" />
            <path d="M420 788 L830 788 Q842 788 846 794 L848 800 L402 800 L404 794 Q408 788 420 788Z" fill="#B3BFD2" />
          </g>
        </g>
        <g transform="translate(790 932) scale(1.45) translate(-100 -372)">
          <rect x="80" y="330" width="40" height="42" rx="8" fill="#FFFFFF" /><rect x="100" y="330" width="20" height="42" rx="6" fill="#E9EFF7" />
          <path d="M80 342 q-16 0 -16 12 q0 12 16 12" stroke="#FFFFFF" strokeWidth="6" fill="none" />
          <path className="steam" d="M92 318 q-6 -10 0 -20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path className="steam s2" d="M108 318 q6 -10 0 -20" stroke="#FFFFFF" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        <ellipse cx="962" cy="934" rx="84" ry="7" fill="#A8834F" opacity=".5" />
        <ellipse cx="222" cy="1200" rx="140" ry="16" fill="url(#ab-shadow)" />
        <Still character={FROG} hidden={playing} />
        <Still character={SEAL} hidden={playing} />
      </svg>
      <canvas ref={front} aria-hidden="true" />
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <g className="ab-jjpop" aria-hidden="true">
          <rect x="306" y="980" width="190" height="56" rx="22" fill="#FFFFFF" stroke="#F3B3A6" strokeWidth="3" />
          <text className="zh" x="401" y="1017" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="26" fontWeight="700" fill="#B43A28">今天動了沒？</text>
          <text className="en" x="401" y="1017" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="22" fontWeight="700" fill="#B43A28">Moved today?</text>
        </g>
        <g fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="34" fontWeight="700" aria-hidden="true">
          <text className="ab-fly" x="306" y="742" fill="#45425F">{'{ }'}</text>
          <text className="ab-fly f2" x="336" y="756" fill="#4E73A8">&lt;/&gt;</text>
          <text className="ab-fly f3" x="372" y="748" fill="#9A6A16">;</text>
        </g>
        <g className="ab-done" aria-hidden="true">
          <rect x="112" y="668" width="180" height="64" rx="22" fill="#FFFFFF" stroke="#A6DEB9" strokeWidth="3" />
          <text className="zh" x="202" y="710" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="28" fontWeight="700" fill="#2F5D46">✓ 搞定！</text>
          <text className="en" x="202" y="710" textAnchor="middle" fontFamily="'Noto Sans TC',system-ui,sans-serif" fontSize="28" fontWeight="700" fill="#2F5D46">✓ Done!</text>
        </g>
      </svg>
    </div>
  );
}
