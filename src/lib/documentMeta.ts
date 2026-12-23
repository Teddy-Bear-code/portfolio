const HOME = {
  title: 'Teddy Lee - Full-Stack Engineer',
  description:
    'Teddy Lee 的個人作品集網站。Full-Stack Engineer，專注於打造優質的使用者體驗與高效能的系統架構。',
  canonical: 'https://teddylee.pages.dev/',
};

const AI_OFFICE = {
  title: 'Pixel Office Case Study — Teddy Lee',
  description:
    'Teddy’s AI Company Pixel Office 公開示範與案例說明：多代理人治理、核准佇列與像素辦公室儀表板。',
  canonical: 'https://teddylee.pages.dev/ai-office',
};

const STUDIO = {
  title: 'Teddy Lee 的 3D 工作室 - Full-Stack Engineer',
  description: '走進熊老闆的 3D 工作室，點房間裡的物件看 Teddy Lee 的作品、經歷和能力，也可以一頁讀完完整履歷。',
  canonical: 'https://teddylee.pages.dev/3d',
};

function setMetaName(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setMetaProperty(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

export function applyDocumentMeta(path: string) {
  const meta = path === '/ai-office' ? AI_OFFICE : path === '/3d' ? STUDIO : HOME;
  document.title = meta.title;
  setMetaName('description', meta.description);
  setCanonical(meta.canonical);
  setMetaProperty('og:url', meta.canonical);
  setMetaProperty('og:title', meta.title);
  setMetaProperty('og:description', meta.description);
  setMetaName('twitter:title', meta.title);
  setMetaName('twitter:description', meta.description);
}
