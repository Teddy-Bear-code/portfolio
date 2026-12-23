import { useCallback, useEffect, useState } from 'react';

export type Lang = 'zh' | 'en';
const LANG_KEY = 'teddylee.lang';

function initialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    /* storage blocked */
  }
  return 'zh';
}

/** 首頁和 3D 版共用的語言設定，記在瀏覽器裡 */
export function useLang(): [Lang, () => void] {
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant-TW' : 'en';
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* storage blocked */
    }
  }, [lang]);
  return [lang, useCallback(() => setLang((l) => (l === 'zh' ? 'en' : 'zh')), [])];
}
