// Projects data
// IMPORTANT per plan.md:
// - Company/client names must be hidden
// - Official site link = "AWS staging 已部署" (not actual URLs)
// - NO download counts
// - NO AI 角色互動平台

export interface Project {
  id: string;
  name: string;
  nameEn?: string;
  tagline: string;
  description: string[];
  role: string;
  period: string;
  technologies: string[];
  highlights: string[];
  images?: string[];
  demoUrl?: string;
  internalUrl?: string;
  githubUrl?: string;
  category: 'app' | 'web' | 'backend' | 'tool';
  featured?: boolean;
}

export const projects: Project[] = [
  // 0. Teddy's AI Company — Pixel Office (Featured showcase)
  {
    id: 'ai-office',
    name: "Teddy's AI Company",
    nameEn: 'Pixel Office',
    tagline: '多代理人「AI 公司」像素辦公室儀表板（公開示範）',
    description: [
      '把多個 AI 編排成董事長室、總經理室、研發、資安、行銷等部門，以共享雲端資料夾作為共用辦公室',
      '跨 AI 複審、老闆公文匣核准、任務卡／看板／儀表板狀態同步，並記錄坑洞與硬性護欄',
      '公開頁為虛構資料的互動示範；真實系統為私人環境',
    ],
    role: '設計與實作',
    period: '2026年',
    technologies: [
      'React 19',
      'TypeScript',
      'CSS transform 動畫',
      'Multi-agent orchestration',
      'Shared cloud folder',
    ],
    highlights: [
      '治理：不同 AI 複審後才進老闆核准佇列；禁止未核准部署／發訊息／merge',
      '手機 modal 捲動情境（每 2 秒取樣）：smooth 25→59、janky 26→0、背景重繪 12.8→0.9 / s',
      '平板版面修正氣泡與名牌重疊；示範尊重 prefers-reduced-motion',
      '組織設計取材自約十年營運與商業管理經驗',
    ],
    internalUrl: '/ai-office',
    category: 'web',
    featured: true,
  },

  // 1. 呱呱帳 (Featured)
  {
    id: 'ribbill',
    name: '呱呱帳',
    nameEn: 'Ribbill',
    tagline: '台灣繳費生活管家 - 訂閱與固定支出提醒',
    description: [
      '扣款前，呱呱會先叫一聲。訂閱、雙月水電、分期和美元 SaaS 常常扣了才發現',
      '隱私優先：不連銀行、不用註冊、資料只存在本機',
      '最懂台灣帳單：雙月水電、預估金額，支援繁中/日/簡中/英/西/韓六語系',
      'iOS 1.0.0 已上架 App Store（需 iOS 18 以上），Google Play 仍在封閉測試',
    ],
    role: '獨立開發',
    period: '2026年10月 - 現在',
    technologies: [
      'Expo SDK 57',
      'React Native',
      'TypeScript',
      'SQLite + Drizzle',
      'RevenueCat',
      'iOS WidgetKit',
      'Android Glance',
    ],
    highlights: [
      '自寫通知 reconciler（確定性 ID + 差異排程），避開 iOS 64 筆排程上限',
      '原生桌面 Widget：iOS 6 種尺寸（含鎖定畫面）、Android 3 種',
      '98 個 Jest 測試檔，GitLab CI 串起 lint、型別、權限白名單與 OTA 閘門',
      'Pro 年訂 NT$290、終身 NT$690、14 天免費試用，上線後已有付費用戶',
    ],
    images: ['/images/01.png', '/images/02.png', '/images/05.png'],
    demoUrl: 'https://apps.apple.com/tw/app/id6822406484',
    category: 'app',
    featured: true,
  },

  // 2. 企業 ERP（Featured）
  {
    id: 'enterprise-erp',
    name: '企業 ERP 營運管理系統',
    tagline: '船舶修造業從詢價到請款的全流程管理',
    description: [
      '船舶修造業從詢價、報價、工單、領退料到出貨請款，原本分散在 Excel 與紙本',
      '入職第 2 個月起頭建立 ERP 前端，完成 Vue → React 19 + TypeScript 遷移',
      '擔任報價單模組 Owner，涵蓋送審/核准/駁回、客戶回簽、轉工單、版本歷程',
    ],
    role: '團隊協作 - 前端共同創建者、報價模組 Owner',
    period: '2025年9月 - 現在',
    technologies: [
      'React 19',
      'NestJS',
      'PostgreSQL',
      'TypeORM',
      'Redis/Bull',
      'AWS Bedrock',
      'PWA',
    ],
    highlights: [
      '報價原子化建立與匯率凍結，避免舊報價金額漂移',
      '217 列報價單輸入延遲由 513ms 降至 110ms',
      '工番樞紐內嵌 Excel/PDF 檢視器（保留底色、框線、合併儲存格）',
      'Bedrock 名片辨識與 AI 檔案庫（部門共享、404 防探測）',
      '全域搜尋改為聚合概覽 + 分頁明細，導入 pg_trgm 解除 100 筆截斷',
      '個人 420+ 次 commit、約 40 支 Migration',
    ],
    category: 'web',
    featured: true,
  },

  // 3. 公司官網 + B2B 商城（Featured）
  {
    id: 'company-website',
    name: '公司官網 + B2B 零件商城',
    tagline: '三語官網與 B2B 客戶零件詢價平台',
    description: [
      '公司需要對外的三語官網，以及讓 B2B 客戶查零件、詢價、看設備的入口',
      '型錄與客戶拆成兩個資料庫並以 RLS 控管，成本、毛利等欄位在 B2B 庫根本不存在',
      '支援中/英/日、零件型錄、3D 設備檢視、對話式詢價與會員開通',
    ],
    role: '獨立開發',
    period: '2026年9月 - 現在',
    technologies: [
      'React 19',
      'Vite 7',
      'Tailwind 4',
      'NestJS 12',
      'PostgreSQL 16',
      'three.js',
      'AWS',
      'Docker',
    ],
    highlights: [
      'DB 驗收 101 項、API 驗收 103 項',
      'RLS 與「欄位不存在」的資料邊界、冪等詢價、限流、CSP',
      '健康檢查失敗自動回退與維護頁',
      'S3 上傳改用原生 SHA256 驗證，修正「自己的雜湊跟自己比」',
      '串接 ERP 料號審核，形成「內網料號 → 審核 → 官網上架」單一資料來源',
    ],
    demoUrl: 'AWS staging 已部署',
    category: 'web',
    featured: true,
  },

  // 4. 批發進銷存 ERP
  {
    id: 'wholesale-erp',
    name: '批發進銷存與帳務 ERP',
    tagline: '小型批發進銷存、應收應付與損益計算',
    description: [
      '小型批發每日叫貨、出貨、宅配月結與損益計算',
      'LINE 叫貨訊息與不同客戶售價容易算錯、對不上',
      '27 張表、約 112 個 API、18 支 Migration、70 個單元測試檔',
    ],
    role: '獨立開發',
    period: '2026年11月 - 現在',
    technologies: [
      'NestJS 12',
      'TypeORM',
      'PostgreSQL 16',
      'React 19',
      'PWA',
      'Docker',
    ],
    highlights: [
      '全域冪等 interceptor、advisory lock 不跳號單號',
      '列鎖 + 樂觀鎖、decimal 金額、已結帳單據鎖定',
      'AES-256 加密備份、還原與 migration 回滾演練',
      'Phase 0~11 功能完成，正式切換尚未做',
    ],
    category: 'backend',
  },

  // 5. AI_Rule
  {
    id: 'ai-rule',
    name: 'AI_Rule',
    tagline: 'AI 協作規則範本 - 把規範變成程式強制',
    description: [
      'AI 寫程式工具常不照專案規範走，成效難以衡量，也容易外洩機密或做危險操作',
      '7 支執行期 hook + git hooks 把規範變成程式強制',
      '以 Claude Code 實測 207 次，AI 沒犯錯比例由無規則 40% → 加上程式防護 100%',
    ],
    role: '作者與維護者',
    period: '2026年11月 - 現在',
    technologies: [
      'Node.js',
      'TypeScript',
      'GitHub Actions',
      'Git Hooks',
    ],
    highlights: [
      '規則分層：4 條最高原則 + 7 條 FORBIDDEN + 8 份自動載入規則',
      '7 支執行期 hook：機密攔截、危險操作詢問、開工前檢查、完成前 Code Review',
      '信任階梯：strict → ladder L1~L3 → auto',
      '已導入 4 個專案（呱呱帳、個人 ERP、ai-game、官網）',
      'MIT 授權開源，10 天迭代 v1.0.0 → v1.28.0',
    ],
    githubUrl: 'https://github.com/Teddy-Bear-code/AI_Rule',
    category: 'tool',
  },

  // Small cards
  {
    id: 'wms-app',
    name: '倉儲 WMS Android App',
    tagline: '倉庫現場領退料、盤點作業 App',
    description: [
      '工牌/物料 QR Code、拍照自動壓縮與浮水印、Skia 電子簽名',
      'Domain/Application/Infrastructure 分層 + FSM 狀態機',
      'Offline Queue，確保斷網或中斷後能回到正確步驟',
    ],
    role: '獨立開發',
    period: '2026年1月 - 2026年6月',
    technologies: [
      'Expo',
      'React Native',
      'Zustand',
      'Drizzle',
      'Vitest',
    ],
    highlights: [
      'APK 內網自動更新與版本回退',
      '以 Vitest 撰寫單元與中斷情境測試',
      '規範違規由 47 項降到 0',
    ],
    category: 'app',
  },

  {
    id: 'converter-tool',
    name: '萬用轉檔工具',
    tagline: '支援 63 種格式的本機轉檔工具',
    description: [
      '以 Python/FastAPI 開發本機轉檔工具',
      '63 種格式轉換、PDF 合併與範本擷取',
      '打包成執行檔供公司同事使用',
    ],
    role: '獨立開發',
    period: '2026年2月 - 2026年11月',
    technologies: [
      'Python',
      'FastAPI',
      'PyInstaller',
    ],
    highlights: [
      '支援 63 種格式互轉',
      'PDF 範本擷取管線',
      '打包成無主控台 exe',
    ],
    category: 'tool',
  },
];

export const getProjectsByCategory = (category: Project['category']) => {
  return projects.filter((p) => p.category === category);
};

export const getFeaturedProjects = () => {
  return projects.filter((p) => p.featured);
};
