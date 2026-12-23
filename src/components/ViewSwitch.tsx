import type { MouseEvent } from 'react';
import { navigate } from '../lib/navigate';
import type { Lang } from '../lib/useLang';
import { saveView, supports3D, type ViewMode } from '../lib/viewMode';
import './view-switch.css';

const HREF: Record<ViewMode, string> = { standard: '/', '3d': '/3d' };

/** 「一般 / 3D」切換，會記住選擇。裝置跑不動 3D 時不顯示。 */
export function ViewSwitch({ mode, lang }: { mode: ViewMode; lang: Lang }) {
  if (!supports3D()) return null;
  const go = (to: ViewMode) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    saveView(to);
    navigate(HREF[to]);
  };
  return (
    <div className="vsw" role="group" aria-label={lang === 'zh' ? '切換網站版本' : 'Switch site version'}>
      {(['standard', '3d'] as const).map((m) => (
        <a key={m} href={HREF[m]} onClick={go(m)} aria-current={m === mode ? 'page' : undefined}>
          {m === '3d' ? '3D' : lang === 'zh' ? '一般' : 'Classic'}
        </a>
      ))}
    </div>
  );
}
