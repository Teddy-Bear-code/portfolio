// 不健不散的吉祥物「健健」：一隻綁紅白頭巾的胖海豹，畫法照 App 裡的原圖
// 圖是畫在 1024×1024 的座標裡，放進首頁插圖時再用 transform 縮放、定位

const O = '#2E2B42';
const CREAM = '#FFF4DC';
const BODY =
  'M300 880 C215 872 196 735 246 650 C206 560 222 420 272 332 C332 232 452 196 540 200 C662 206 762 282 790 402 C802 472 792 540 780 600 C842 682 852 792 802 852 C762 886 500 892 300 880 Z';

type Pose = 'wave' | 'lift';

export function JianJian({ pose, transform, id }: { pose: Pose; transform: string; id: string }) {
  const clip = `jjc-${id}`;
  return (
    <g className={`jj jj-${pose}`} transform={transform}>
      <defs>
        <clipPath id={clip}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <ellipse cx="520" cy="890" rx="340" ry="34" fill="#45425F" opacity=".14" />
      <path d="M262 736 C200 714 112 702 86 738 C70 764 122 782 172 786 C102 796 50 822 70 852 C96 882 200 872 292 862 Z" fill={CREAM} stroke={O} strokeWidth="30" strokeLinejoin="round" />
      <path d={BODY} fill={CREAM} />
      <g clipPath={`url(#${clip})`}>
        <path d="M600 900 C760 880 820 760 790 620 C840 720 830 860 760 900Z" fill="#F1DDBA" />
        <path d="M200 392 Q440 236 740 206 L750 306 Q450 330 220 500 Z" fill="#E8432E" />
        <path d="M206 430 Q448 282 744 246 L746 270 Q450 304 214 456 Z" fill={CREAM} />
        <path d="M200 392 Q440 236 740 206 M750 306 Q450 330 220 500" fill="none" stroke={O} strokeWidth="22" strokeLinecap="round" />
      </g>
      <path d={BODY} fill="none" stroke={O} strokeWidth="30" strokeLinejoin="round" />
      <path d="M300 872 C292 800 308 748 344 736 C384 726 418 790 436 868" fill={CREAM} stroke={O} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M344 448 q-26 40 0 54 q26 -14 0 -54z" fill="#4FB4EC" />
      <path d="M444 398 L498 420M642 372 L688 350" stroke={O} strokeWidth="22" strokeLinecap="round" />
      <circle cx="466" cy="464" r="38" fill={O} />
      <circle cx="676" cy="410" r="38" fill={O} />
      <circle cx="478" cy="450" r="13" fill="#FFFFFF" />
      <circle cx="688" cy="396" r="13" fill="#FFFFFF" />
      <path d="M578 446 q18 -14 36 -6 q4 20 -18 28 q-20 -4 -18 -22z" fill={O} />
      <path d="M596 470 q-6 32 -50 26 M596 470 q20 30 56 4" fill="none" stroke={O} strokeWidth="18" strokeLinecap="round" />
      <path d="M568 494 q28 56 62 -6 q-30 12 -62 6z" fill="#F27C6A" stroke={O} strokeWidth="14" strokeLinejoin="round" />
      <g fill={O}>
        <circle cx="398" cy="522" r="10" />
        <circle cx="428" cy="522" r="10" />
        <circle cx="720" cy="462" r="10" />
        <circle cx="746" cy="456" r="10" />
      </g>
      {pose === 'wave' ? (
        <>
          <g className="arm">
            <path d="M770 612 C800 522 830 432 870 390 C910 358 944 400 922 452 C902 522 862 582 822 642 Z" fill={CREAM} stroke={O} strokeWidth="30" strokeLinejoin="round" />
          </g>
          <path d="M880 300 l-18 52 M942 318 l-42 34" stroke={O} strokeWidth="20" strokeLinecap="round" />
        </>
      ) : (
        <g className="arm">
          <path d="M774 612 C800 520 820 420 846 380 C880 340 924 370 906 420 C886 500 852 570 820 640 Z" fill={CREAM} stroke={O} strokeWidth="30" strokeLinejoin="round" />
          <g transform="rotate(-20 880 367)">
            <rect x="800" y="356" width="160" height="22" rx="8" fill="#8C93A8" stroke={O} strokeWidth="12" />
            <rect x="790" y="310" width="40" height="110" rx="14" fill="#5BB8E8" stroke={O} strokeWidth="14" />
            <rect x="930" y="310" width="40" height="110" rx="14" fill="#5BB8E8" stroke={O} strokeWidth="14" />
          </g>
        </g>
      )}
    </g>
  );
}
