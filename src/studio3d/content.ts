// 3D 版的介紹內容。文字、數字與連結都和首頁一致，改首頁時記得一起改。
export type Lang = 'zh' | 'en';
export type StopKey =
  | 'bear' | 'exp' | 'skill' | 'frog' | 'erp' | 'b2b' | 'office'
  | 'chat' | 'rule' | 'seal' | 'whole' | 'wms' | 'conv' | 'contact';

/** 房間裡可以動手玩的東西 */
export type ToyKey = 'cord' | 'stamp' | 'ball';

export interface Entry {
  kind: string;
  title: string;
  /** 滑鼠移到物件上時顯示的短名稱 */
  label: string;
  text?: string[];
  images?: { src: string; alt: string; w: number; h: number }[];
  stats?: [value: string, caption: string][];
  bars?: { title: string; rows: [name: string, value: string, percent: number][] };
  jobs?: { when: string; title: string; items: string[] }[];
  groups?: { title: string; text: string; tags?: string[] }[];
  how?: string;
  tags?: string[];
  links?: [name: string, href: string][];
}

/** 「帶我逛一圈」的順序 */
export const TOUR: StopKey[] = ['bear', 'exp', 'skill', 'frog', 'erp', 'b2b', 'office', 'chat', 'rule', 'seal', 'whole', 'wms', 'conv', 'contact'];
export const WORKS: StopKey[] = ['frog', 'erp', 'b2b', 'office', 'chat', 'rule', 'seal', 'whole', 'wms', 'conv'];

const GITHUB = 'https://github.com/Teddy-Bear-code';
const RIBBILL = 'https://apps.apple.com/tw/app/id6822406484';
const SWEAT = 'https://apps.apple.com/tw/app/id6845892898';
const SOCIAL: [string, string][] = [
  ['Instagram', 'https://www.instagram.com/teddybosss.ai/'],
  ['Threads', 'https://www.threads.com/@teddybosss.ai'],
  ['Facebook', 'https://www.facebook.com/share/1GBz2xibKp/?mibextid=wwXIfr'],
];
const FULLSTACK = ['React 19', 'TypeScript', 'Vite', 'Tailwind', 'Zustand', 'React Query', 'NestJS', 'TypeORM', 'Prisma', 'JWT / RBAC', 'SSE'];
const DATABASE = ['PostgreSQL', 'SQL', 'Migration', 'RLS', 'Redis', 'SQLite'];
const SHIPPING = ['React Native', 'Expo', 'Docker', 'AWS', 'GitLab CI'];
const promo = (alts: [string, string, string]) =>
  ['lock', 'home', 'trial'].map((n, i) => ({ src: `/images/ribbill-promo-${n}.jpg`, alt: alts[i], w: 700, h: 1524 }));
const office = (alt: string) => [{ src: '/images/pixel-office-hd.png', alt, w: 1374, h: 818 }];

export const CONTENT: Record<Lang, Record<StopKey, Entry>> = {
  zh: {
    bear: {
      kind: '全端工程師，台灣', title: '嗨，我是 Teddy', label: '認識我',
      text: ['白天寫 ERP，晚上做 App，從需求做到上線。寫軟體 1 年 4 個月，之前在工廠和管理職做了將近十年。', '動手前我會先問清楚：誰要用、在哪裡用、哪一步最容易出錯。前端和後端是我每天在做的事，資料庫設計和效能調校也做得來。'],
      stats: [['10', '個作品'], ['110ms', '報價單輸入延遲，原本 513ms'], ['96%', 'AI 守規矩的比例，306 次實測'], ['467', '次提交，一人完成的平台']],
      links: [['GitHub', GITHUB]],
    },
    exp: {
      kind: '經歷', title: '一路走來', label: '經歷',
      jobs: [
        { when: '2025.08 到現在', title: '全端工程師，船舶修造業', items: ['和資深同事一起開發公司 ERP，參與前端從 Vue 改寫成 React 19 + TypeScript', '報價模組負責人，從需求、資料表、API 到畫面都由我完成', '獨立開發公司官網和 B2B 零件商城，支援中、英、日三種語言，從前後端開發到部署在 AWS 雲端都由我一手包辦', '獨立完成倉儲 App，倉庫網路不穩也能掃碼領料'] },
        { when: '2015 到 2025', title: '工廠與管理職，將近十年', items: ['當過廠長、品管、主管特助、客服和人資助理', '帶過 5 到 8 人的團隊', '我學到：系統做得再好，現場的人不用，就沒有價值'] },
      ],
    },
    skill: {
      kind: '能力', title: '我能做的事', label: '能力',
      text: ['一個系統從開會討論到上線，中間每一段我都做過。'],
      groups: [
        { title: '需求與規劃', text: '跟使用者開會、寫規格、拆成能分批交付的階段，也會寫操作手冊和跨部門溝通。' },
        { title: '前端＋後端', text: '畫面和 API 我都寫。表格上百列照樣順、三種語言切換、權限分層、重送也只處理一次，這些都在實際專案裡做過。', tags: FULLSTACK },
        { title: '資料庫設計', text: '最常用 PostgreSQL。資料表怎麼規劃、兩個人同時下單怎麼不打架、不同系統的資料怎麼對成同一份。', tags: DATABASE },
        { title: '效能優化', text: '先量測，再動手，改完再量一次。報價單輸入延遲 513→110ms，手機捲動掉幀 26→0。' },
        { title: 'App 與上線', text: '從手機小工具、訂閱付費到送審上架，再到伺服器部署和自動化測試。', tags: SHIPPING },
      ],
    },
    frog: {
      kind: '獨立開發的手機 App，已上架 App Store', title: '呱呱帳 Ribbill', label: '呱呱帳',
      text: ['訂閱和分期一多，很容易忘記哪天要扣多少錢。呱呱帳會在扣款前通知你，打開就知道這個月總共要付多少。不用註冊、不連銀行，資料只存在你的手機裡。'],
      images: promo(['呱呱帳宣傳圖：扣款前，呱呱會先叫一聲', '呱呱帳宣傳圖：這個月要扣多少，一眼看懂', '呱呱帳宣傳圖：試用到期前，提醒你兩次']),
      stats: [['9 種', '桌面小工具'], ['6 種', '語言']],
      how: '畫面、手機本機資料庫、訂閱付費、桌面小工具和多語言，都由我一個人完成。iOS 已上架並有付費用戶，Android 正在封閉測試。',
      tags: ['Expo', 'React Native', 'SQLite + Drizzle', 'RevenueCat', 'WidgetKit'], links: [['到 App Store 下載', RIBBILL]],
    },
    erp: {
      kind: '公司內部 ERP，共同開發並負責報價模組', title: '公司 ERP', label: '公司 ERP',
      text: ['從詢價、報價、工單到請款，以前分散在 Excel 和紙本，找一張單要翻很久。我和資深同事一起開發這套系統，前端約一半的程式碼出自我手，報價模組則由我負責到底。'],
      bars: { title: '217 列的報價單，每打一個字要等多久', rows: [['改之前', '513ms', 100], ['改之後', '110ms', 21]] },
      stats: [['1 筆交易', '建單、匯率、價格一起存'], ['不限筆數', '模糊搜尋拿掉 100 筆上限']],
      how: '報價模組從需求訪談、資料表、SQL、API 到畫面和 PDF 範本都是我做的。建立報價時匯率和價格在同一筆交易裡鎖定，舊單金額不會跟著變。',
      tags: ['React 19', 'TypeScript', 'NestJS', 'PostgreSQL', 'pg_trgm'],
    },
    b2b: {
      kind: '公司官網＋B2B 零件商城，獨立開發', title: '客戶查得到零件，看不到成本', label: '官網＋B2B 商城',
      text: ['中、英、日三種語言的官網，加上讓客戶查零件、詢價、看 3D 設備的入口。對外和內部用兩個資料庫，成本和毛利從一開始就不放在對外那一邊。'],
      stats: [['101 項', '資料庫驗收'], ['103 項', 'API 驗收'], ['0', '套件弱點']],
      how: 'ERP 裡的料號審核通過才會同步上架。上線前跑完資料庫和 API 驗收，並在 CI 加上機密與資安掃描。',
      tags: ['React 19', 'NestJS', 'PostgreSQL RLS', 'three.js', 'AWS'], links: [['打開 b2b.tmht.tw', 'https://b2b.tmht.tw/']],
    },
    office: {
      kind: '個人作品，可以線上試玩', title: '一間員工都是 AI 的公司，我當老闆', label: 'AI 辦公室',
      text: ['研發、資安、行銷各由一個 AI 負責，彼此檢查過後才送到我這裡核准。沒有我點頭，誰都不能上線、寄信或合併程式碼。這套流程來自我以前當主管時的做法。'],
      images: office('Pixel Office 實際畫面：像素風辦公室，十個部門各有一個 AI 員工'),
      stats: [['26→0', '手機捲動時的掉幀數']], tags: ['Multi-agent', 'Governance', 'Pixel Office'], links: [['進辦公室逛逛', '/ai-office']],
    },
    chat: {
      kind: 'AI 角色互動平台，一個人從零完成', title: '網路斷了，對話也接得回來', label: 'AI 角色互動平台',
      text: ['包含後台、手機 App 和網頁的三端平台，從規劃、畫面、API 到資料庫，全部由我一個人負責。網路斷了再連回來，內容會接著出現，不會重複生成，也不會重複扣款。'],
      stats: [['467', '次提交，全部自己寫'], ['82', '個資料模型'], ['36', '個 API 模組']],
      how: '即時串流用 SSE 加心跳，Redis 存進度快照，斷線後可以接著傳；每個請求帶唯一識別並加鎖，保證只處理一次；內容另外經過多層安全過濾。這個專案不公開畫面，這裡只分享做法。',
      tags: ['NestJS', 'Prisma', 'PostgreSQL', 'Redis', 'Expo', 'Next.js 15'],
    },
    rule: {
      kind: '開源工具，MIT 授權', title: 'AI_Rule：讓 AI 寫程式時守規矩', label: 'AI_Rule',
      text: ['AI 寫程式很快，但有時會忽略團隊規範、讀到機密檔案或執行危險指令。AI_Rule 把規範變成會自動擋下來的檢查，裝進專案就能用。'],
      bars: { title: 'AI 沒犯錯的比例', rows: [['沒有任何規則', '51%', 51], ['寫成文字規則', '85%', 85], ['加上自動檢查', '96%', 96]] },
      how: '306 次實測，日常任務 24 件全部完成。從三個實際專案整理出來，沒有任何外部套件，在三種作業系統上測試。',
      tags: ['Node.js', 'TypeScript', 'Git Hooks', 'GitHub Actions'], links: [['到 GitHub 看原始碼', `${GITHUB}/AI_Rule`]],
    },
    seal: {
      kind: '手機 App，已上架 App Store', title: '不健不散', label: '不健不散',
      text: ['和朋友約好一起運動的 App。誰今天動了、誰還沒動，大家都看得到，互相督促比較不會偷懶。'],
      links: [['到 App Store 下載', SWEAT], ['官網', 'https://sweatyouthere.app']],
    },
    whole: { kind: '給批發商用的系統', title: '批發進銷存 ERP', label: '批發進銷存 ERP', text: ['進貨、銷貨、庫存都在同一套系統。單號不跳號、金額不算錯，電腦和手機都能用。'] },
    wms: { kind: '公司內部 App，獨立完成', title: '倉儲 WMS App', label: '倉儲 WMS App', text: ['倉庫網路不穩也能用。掃 QR Code 領料、拍照簽名，連線恢復後自動補傳。'] },
    conv: { kind: '公司內部工具', title: '萬用轉檔工具', label: '萬用轉檔工具', text: ['同事不用再到網路上找來路不明的轉檔網站，點兩下就能轉。'], stats: [['63 種', '支援格式']] },
    contact: {
      kind: '聯絡', title: '想找人一起把系統做好？', label: '聯絡我',
      text: ['為了保護隱私，這裡不放電話和 Email。可以到 GitHub、社群找我，或下載呱呱帳試試看。'], links: [['GitHub', GITHUB], ...SOCIAL],
    },
  },
  en: {
    bear: {
      kind: 'Full-stack engineer, Taiwan', title: "Hi, I'm Teddy", label: 'About me',
      text: ['ERP by day, apps by night, idea to launch. 1 year 4 months in software, after nearly ten years in factory and management roles.', 'Before I write code, I ask who will use it, where, and which step tends to go wrong. Front end and back end are my daily work, and I handle database design and performance tuning too.'],
      stats: [['10', 'projects'], ['110ms', 'per keystroke on a big quote, down from 513 ms'], ['96%', 'of 306 test runs where AI followed the rules'], ['467', 'commits on a platform I built alone']],
      links: [['GitHub', GITHUB]],
    },
    exp: {
      kind: 'Experience', title: 'How I got here', label: 'Experience',
      jobs: [
        { when: 'Aug 2025 to now', title: 'Full-stack engineer, shipbuilding and repair', items: ['Co-developed the company ERP with a senior colleague, including the move from Vue to React 19 + TypeScript', 'Owner of the quoting module, from requirements and tables to API and screens', 'Built the company website and its B2B parts store on my own, in Chinese, English and Japanese, from front end and back end to deployment on AWS', 'Built the warehouse app on my own; it keeps working for QR pick-ups even when the warehouse network drops'] },
        { when: '2015 to 2025', title: 'Nearly ten years in factory and management roles', items: ['Plant manager, quality control, executive assistant, customer support and HR assistant', 'Led a team of 5 to 8', 'What I learned: a system is only worth something if the people on the floor actually use it'] },
      ],
    },
    skill: {
      kind: 'Skills', title: 'What I do', label: 'Skills',
      text: ["I've worked every stage of a system, from the first meeting to launch."],
      groups: [
        { title: 'Planning', text: 'Meeting users, writing specs, splitting work into deliverable phases, plus runbooks and cross-team communication.' },
        { title: 'Front end + back end', text: 'I write both the screens and the API. Smooth tables with hundreds of rows, three languages, layered permissions and requests that run only once even when resent: all shipped in real projects.', tags: FULLSTACK },
        { title: 'Database design', text: 'Mostly PostgreSQL: designing tables, keeping simultaneous orders from colliding, and syncing data across systems.', tags: DATABASE },
        { title: 'Performance', text: 'Measure first, change, then measure again. Quote typing delay 513→110 ms, dropped frames on phones 26→0.' },
        { title: 'Apps and shipping', text: 'From widgets and subscriptions to app review, server deployment and automated pipelines.', tags: SHIPPING },
      ],
    },
    frog: {
      kind: 'Indie mobile app, live on the App Store', title: 'Ribbill', label: 'Ribbill',
      text: ["With enough subscriptions and installments, it's easy to lose track of what gets charged when. Ribbill notifies you before each charge and shows this month's total at a glance. No sign-up and no bank link; your data stays on your phone."],
      images: promo(['Ribbill App Store image: a heads-up before each charge', "Ribbill App Store image: this month's total at a glance", 'Ribbill App Store image: two reminders before a trial ends']),
      stats: [['9', 'home-screen widgets'], ['6', 'languages']],
      how: 'I built the screens, the on-device database, in-app subscriptions, widgets and translations myself. Live on iOS with paying users; Android is in closed testing.',
      tags: ['Expo', 'React Native', 'SQLite + Drizzle', 'RevenueCat', 'WidgetKit'], links: [['Get it on the App Store', RIBBILL]],
    },
    erp: {
      kind: 'Company ERP, co-developer and owner of the quoting module', title: 'Company ERP', label: 'Company ERP',
      text: ['Quotes, work orders and invoices used to live in spreadsheets and paper, and finding one took a while. I built this system with a senior colleague: about half the front-end code is mine, and I own the quoting module end to end.'],
      bars: { title: 'Wait per keystroke on a 217-row quote', rows: [['Before', '513ms', 100], ['After', '110ms', 21]] },
      stats: [['1 transaction', 'quote, rate and price saved together'], ['No cap', 'fuzzy search past the old 100-row limit']],
      how: 'For the quoting module I ran the interviews and built the tables, SQL, API, screens and PDF templates. Exchange rates and prices are locked in one transaction when a quote is created, so old quotes never shift.',
      tags: ['React 19', 'TypeScript', 'NestJS', 'PostgreSQL', 'pg_trgm'],
    },
    b2b: {
      kind: 'Company website + B2B parts store, built solo', title: 'Customers see parts, never costs', label: 'Website + B2B store',
      text: ['A website in Chinese, English and Japanese, plus a portal where customers look up parts, request quotes and view equipment in 3D. Internal and public data live in two separate databases, so costs and margins never reach the public side.'],
      stats: [['101', 'database checks'], ['103', 'API checks'], ['0', 'dependency vulnerabilities']],
      how: 'Part numbers sync from the ERP only after approval. It passed every database and API check before launch, and CI runs secret and security scans.',
      tags: ['React 19', 'NestJS', 'PostgreSQL RLS', 'three.js', 'AWS'], links: [['Open b2b.tmht.tw', 'https://b2b.tmht.tw/']],
    },
    office: {
      kind: 'Personal project with a live demo', title: 'A company staffed by AI, with me as the boss', label: 'AI office',
      text: ["R&D, security and marketing each have an AI lead. They review each other's work, then send it to me for approval. Nothing ships, gets emailed or merged without my sign-off. The process comes from how I ran teams as a manager."],
      images: office('Pixel Office live demo: a pixel-art office with an AI in each of ten departments'),
      stats: [['26→0', 'dropped frames while scrolling on phones']], tags: ['Multi-agent', 'Governance', 'Pixel Office'], links: [['Walk into the office', '/ai-office']],
    },
    chat: {
      kind: 'AI character platform, built alone from scratch', title: 'Chats that pick up after a dropped connection', label: 'AI character platform',
      text: ['A platform with a back end, a mobile app and a website. I handled all of it alone: planning, screens, API and database. After a dropped connection the reply carries on, with no duplicate generation and no double charge.'],
      stats: [['467', 'commits, all mine'], ['82', 'data models'], ['36', 'API modules']],
      how: "Streaming runs on SSE with heartbeats, and Redis keeps progress snapshots so a stream can resume. Every request carries a unique key behind a lock, so it runs exactly once. Content passes several layers of safety filtering. Screens aren't public; only the approach is shared here.",
      tags: ['NestJS', 'Prisma', 'PostgreSQL', 'Redis', 'Expo', 'Next.js 15'],
    },
    rule: {
      kind: 'Open source, MIT license', title: 'AI_Rule: making AI coding tools follow the rules', label: 'AI_Rule',
      text: ['AI writes code fast, but it sometimes ignores team conventions, reads secret files or runs dangerous commands. AI_Rule turns the rules into automatic checks that block those mistakes, ready to drop into any project.'],
      bars: { title: 'Runs where the AI avoided the mistake', rows: [['No rules', '51%', 51], ['Written rules', '85%', 85], ['Plus automatic checks', '96%', 96]] },
      how: '306 test runs, with all 24 everyday tasks completed. Distilled from three real projects, no external packages, tested on three operating systems.',
      tags: ['Node.js', 'TypeScript', 'Git Hooks', 'GitHub Actions'], links: [['See the code on GitHub', `${GITHUB}/AI_Rule`]],
    },
    seal: {
      kind: 'Mobile app, live on the App Store', title: 'Sweat You There', label: 'Sweat You There',
      text: ['An app for friends who agree to work out together. Everyone sees who has moved today, which makes skipping harder.'],
      links: [['Get it on the App Store', SWEAT], ['Website', 'https://sweatyouthere.app']],
    },
    whole: { kind: 'Built for a wholesaler', title: 'Wholesale inventory ERP', label: 'Wholesale ERP', text: ['Purchasing, sales and stock in one system. Order numbers never skip, totals never drift, and it works on desktop and phone.'] },
    wms: { kind: 'Company app, built solo', title: 'Warehouse app', label: 'Warehouse app', text: ['Works even when the warehouse Wi-Fi drops. Scan a QR code to pick, sign on screen, and it syncs once back online.'] },
    conv: { kind: 'Internal company tool', title: 'File converter', label: 'File converter', text: ['Coworkers no longer upload files to unknown converter sites. Two clicks and it is done.'], stats: [['63', 'formats']] },
    contact: {
      kind: 'Contact', title: 'Looking for someone to build it right?', label: 'Contact',
      text: ["For privacy, there's no phone or email here. Find me on GitHub or social media, or try Ribbill."], links: [['GitHub', GITHUB], ...SOCIAL],
    },
  },
};

export const UI = {
  zh: { standard: '一般', view: '切換網站版本', tour: '帶我逛一圈', resume: '完整履歷', prev: '上一個', next: '下一個', close: '關閉', works: '做過的東西', how: '做法：', hint: '拖曳轉動房間，點圓點看作品', loading: '正在佈置工作室', failed: '3D 工作室沒有載入成功', failedText: '可以重新整理再試一次，或回到一般版，內容是一樣的。', back: '回到一般版', night: '關燈', day: '開燈', scene: '熊老闆的 3D 工作室，拖曳可以旋轉', newTab: '（另開新分頁）', bubbles: { bear: '✓ 搞定！', frog: '呱！明天要扣 NT$390', seal: '今天動了沒？' }, toys: { cord: '拉一下', stamp: '按住蓋章', ball: '抓起來丟' } },
  en: { standard: 'Classic', view: 'Switch site version', tour: 'Show me around', resume: 'Full résumé', prev: 'Back', next: 'Next', close: 'Close', works: "Things I've built", how: 'How: ', hint: 'Drag to turn the room, tap a dot to look closer', loading: 'Setting up the studio', failed: "The 3D studio didn't load", failedText: 'Refresh to try again, or go back to the classic site. The content is the same.', back: 'Back to the classic site', night: 'Lights off', day: 'Lights on', scene: "The bear's 3D studio. Drag to rotate", newTab: ' (opens in a new tab)', bubbles: { bear: '✓ Done!', frog: 'Ribbit! NT$390 due tomorrow', seal: 'Moved today?' }, toys: { cord: 'Pull me', stamp: 'Hold to stamp', ball: 'Pick me up and throw' } },
} satisfies Record<Lang, unknown>;
