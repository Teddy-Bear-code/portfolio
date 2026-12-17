// 不健不散的吉祥物「健健」：綁紅白頭巾、冒汗的奶油色海豹，雙手把啞鈴舉過頭
// 造型（頭巾、汗滴、表情）照 App 裡的原圖，畫法改成跟首頁熊熊、呱呱一樣的扁平風格
// 座標以首頁插圖為準，大小約 150×150，用 transform 放到桌子左前方

export function JianJian({ transform }: { transform: string }) {
  return (
    <g className="jj" transform={transform}>
      <defs>
        <clipPath id="jj-body">
          <path d="M75 32 C106 32 121 60 121 94 C121 128 104 146 75 146 C46 146 29 128 29 94 C29 60 44 32 75 32 Z" />
        </clipPath>
      </defs>
      <ellipse cx="75" cy="147" rx="56" ry="6" fill="#9FB9DC" opacity=".55" />
      <path d="M50 136 Q22 133 12 146 Q34 153 58 146 Z" fill="#FFF4DC" stroke="#2E2B42" strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 136 Q128 133 138 146 Q116 153 92 146 Z" fill="#FFF4DC" stroke="#2E2B42" strokeWidth="3" strokeLinejoin="round" />
      <g className="arm">
      <path d="M42 92 Q20 60 28 22 Q37 14 46 22 Q42 54 56 76 Z" fill="#FFF4DC" stroke="#2E2B42" strokeWidth="3" strokeLinejoin="round" />
      <path d="M108 92 Q130 60 122 22 Q113 14 104 22 Q108 54 94 76 Z" fill="#FFF4DC" stroke="#2E2B42" strokeWidth="3" strokeLinejoin="round" />
      <rect x="18" y="13" width="114" height="7" rx="3.5" fill="#8E9AB0" stroke="#2E2B42" strokeWidth="2.5" />
      <rect x="8" y="1" width="14" height="31" rx="4.5" fill="#4E73A8" stroke="#2E2B42" strokeWidth="2.5" />
      <rect x="128" y="1" width="14" height="31" rx="4.5" fill="#4E73A8" stroke="#2E2B42" strokeWidth="2.5" />
      <path d="M12.5 7 v12 M132.5 7 v12" stroke="#93B4E0" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="37" cy="17" rx="10" ry="8.5" fill="#FFF4DC" stroke="#2E2B42" strokeWidth="3" />
      <ellipse cx="113" cy="17" rx="10" ry="8.5" fill="#FFF4DC" stroke="#2E2B42" strokeWidth="3" />
      </g>
      <path d="M75 32 C106 32 121 60 121 94 C121 128 104 146 75 146 C46 146 29 128 29 94 C29 60 44 32 75 32 Z" fill="#FFF4DC" />
      <g clipPath="url(#jj-body)">
      <ellipse cx="118" cy="104" rx="22" ry="62" fill="#F1DFBF" />
      <ellipse cx="72" cy="122" rx="32" ry="24" fill="#FFFAEF" />
      <path d="M20 58 Q75 36 130 58 L130 75 Q75 53 20 75 Z" fill="#E8432E" />
      <path d="M20 66.5 Q75 44.5 130 66.5" stroke="#FFF4DC" strokeWidth="5" fill="none" />
      <path d="M20 58 Q75 36 130 58 M130 75 Q75 53 20 75" stroke="#2E2B42" strokeWidth="2.5" fill="none" />
      </g>
      <path d="M75 32 C106 32 121 60 121 94 C121 128 104 146 75 146 C46 146 29 128 29 94 C29 60 44 32 75 32 Z" fill="none" stroke="#2E2B42" strokeWidth="3.5" />
      <path d="M33 64 L14 55 L18 71 Z" fill="#E8432E" stroke="#2E2B42" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M33 68 L17 80 L28 83 Z" fill="#E8432E" stroke="#2E2B42" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M53 77 L64 80 M97 77 L86 80" stroke="#2E2B42" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="61" cy="90" rx="5.5" ry="7" fill="#1E1C2C" /><circle cx="63" cy="87" r="1.8" fill="#fff" />
      <ellipse cx="89" cy="90" rx="5.5" ry="7" fill="#1E1C2C" /><circle cx="91" cy="87" r="1.8" fill="#fff" />
      <circle cx="47" cy="102" r="6.5" fill="#F2B8B5" opacity=".6" /><circle cx="103" cy="102" r="6.5" fill="#F2B8B5" opacity=".6" />
      <ellipse cx="75" cy="100" rx="5" ry="3.6" fill="#2E2B42" />
      <path d="M66 105 Q70.5 110.5 75 105 Q79.5 110.5 84 105" stroke="#2E2B42" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="105" r="1.3" fill="#2E2B42" /><circle cx="57" cy="101" r="1.3" fill="#2E2B42" /><circle cx="90" cy="105" r="1.3" fill="#2E2B42" /><circle cx="93" cy="101" r="1.3" fill="#2E2B42" />
      <path d="M108 76 Q102 86 108 89 Q114 86 108 76 Z" fill="#4FB4EC" stroke="#2E2B42" strokeWidth="1.5" />
    </g>
  );
}
