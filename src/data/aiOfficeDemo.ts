/** Fictional demo content for the public Pixel Office showcase. */

export interface DemoAgent {
  id: string;
  name: string;
  roleLabel: string;
  color: string;
  bubbles: string[];
  pendingKey?: 'approvals' | 'review-copy' | 'security-review';
}

export interface DemoRoom {
  id: string;
  code: string;
  nameZh: string;
  nameEn: string;
  accent: string;
  agents: DemoAgent[];
  badge?: { label: string; tone: 'wait' | 'block' | 'ok' };
}

export interface DemoTask {
  id: string;
  title: string;
  status: 'todo' | 'doing' | 'review' | 'done';
  owner: string;
}

export interface ApprovalItem {
  id: string;
  title: string;
  from: string;
  summary: string;
  taskId: string;
  nextStatus: DemoTask['status'];
}

export const DEMO_CLIENT = 'Demo Skincare Co.';

export const DEMO_PROJECTS = [
  { id: 'D001', name: 'Demo 電商官網', progress: 68 },
  { id: 'D002', name: 'Demo 會員後台', progress: 24 },
];

export const DEMO_TICKER = [
  `[Demo] 行銷部：完成 ${DEMO_CLIENT} 首頁文案草稿（等待複審）`,
  `[Demo] 資安部：結帳流程風險檢查完成，標出待決項目`,
  `[Demo] 研發部：優化動畫效能，捲動更順`,
  `[Demo] 總經理室：追蹤 D001 進度 68%`,
  `[Demo] 財務部：Demo 報價金額標為 TBD，未對外發送`,
  `[Demo] 品管部：複審通過「Draft landing page copy」`,
];

export const DEMO_TASKS: DemoTask[] = [
  {
    id: 'D001-T01',
    title: 'Draft landing page copy',
    status: 'review',
    owner: '行銷部',
  },
  {
    id: 'D001-T02',
    title: 'Security review of checkout flow',
    status: 'doing',
    owner: '資安部',
  },
  {
    id: 'D001-T03',
    title: 'Polish status ticker',
    status: 'done',
    owner: '研發部',
  },
  {
    id: 'D002-T01',
    title: 'Sketch membership FAQ',
    status: 'todo',
    owner: '業務部',
  },
  {
    id: 'D001-T04',
    title: 'Mobile layout check',
    status: 'doing',
    owner: '品管部',
  },
];

export const DEMO_APPROVALS: ApprovalItem[] = [
  {
    id: 'AQ-01',
    title: 'Landing page copy v2',
    from: '行銷部 → 品管部複審',
    summary: 'Demo Skincare Co. 首頁三句主文案（虛構示範）',
    taskId: 'D001-T01',
    nextStatus: 'done',
  },
  {
    id: 'AQ-02',
    title: 'Checkout threat notes',
    from: '資安部 → 研發部複審',
    summary: '結帳流程風險清單；未定價欄位維持 TBD',
    taskId: 'D001-T02',
    nextStatus: 'review',
  },
];

export const DEMO_ROOMS: DemoRoom[] = [
  {
    id: 'r00',
    code: '00',
    nameZh: '董事長室',
    nameEn: 'Chairman',
    accent: '#b45309',
    badge: { label: '公文匣', tone: 'wait' },
    agents: [
      {
        id: 'teddy',
        name: 'Teddy Lee',
        roleLabel: '董事長',
        color: '#fbbf24',
        bubbles: ['審核示範公文匣', '等待複審結果', '示範資料，非正式營運'],
        pendingKey: 'approvals',
      },
    ],
  },
  {
    id: 'r01',
    code: '01',
    nameZh: '總經理室',
    nameEn: 'GM',
    accent: '#1d4ed8',
    agents: [
      {
        id: 'gm-bot',
        name: 'GM Bot',
        roleLabel: '總經理',
        color: '#60a5fa',
        bubbles: ['追蹤 D001 進度 68%', '整理本週優先序', '等你確認方向'],
      },
    ],
  },
  {
    id: 'r02',
    code: '02',
    nameZh: '研發部',
    nameEn: 'R&D',
    accent: '#047857',
    agents: [
      {
        id: 'rd-alpha',
        name: 'RD Alpha',
        roleLabel: '研發',
        color: '#34d399',
        bubbles: ['優化動畫效能', '捲動更順暢', '減少背景負擔'],
      },
      {
        id: 'rd-beta',
        name: 'RD Beta',
        roleLabel: '研發',
        color: '#6ee7b7',
        bubbles: ['手機版面檢查', '平板氣泡不重疊', '各寬度都清楚'],
      },
    ],
  },
  {
    id: 'r03',
    code: '03',
    nameZh: 'IT 維運',
    nameEn: 'IT Ops',
    accent: '#334155',
    agents: [
      {
        id: 'ops',
        name: 'Ops Keeper',
        roleLabel: '維運',
        color: '#94a3b8',
        bubbles: ['Demo 環境健康檢查', '狀態正常', '僅本機示範'],
      },
    ],
  },
  {
    id: 'r04',
    code: '04',
    nameZh: '行銷部',
    nameEn: 'Marketing',
    accent: '#be185d',
    badge: { label: '等複審', tone: 'wait' },
    agents: [
      {
        id: 'mkt',
        name: 'MKT Spark',
        roleLabel: '行銷',
        color: '#f472b6',
        bubbles: ['Draft landing page copy', '等待複審', '不自行核准上線'],
        pendingKey: 'review-copy',
      },
    ],
  },
  {
    id: 'r05',
    code: '05',
    nameZh: '業務部',
    nameEn: 'Sales',
    accent: '#c2410c',
    agents: [
      {
        id: 'sales',
        name: 'Sales Nova',
        roleLabel: '業務',
        color: '#fb923c',
        bubbles: ['整理 Demo 客戶 FAQ', '價格欄位標 TBD', '不對外發訊息'],
      },
    ],
  },
  {
    id: 'r06',
    code: '06',
    nameZh: '財務部',
    nameEn: 'Finance',
    accent: '#365314',
    agents: [
      {
        id: 'fin',
        name: 'Fin Ledger',
        roleLabel: '財務',
        color: '#a3e635',
        bubbles: ['示範報價金額 TBD', '不做真實匯款', '記錄未決項目'],
      },
    ],
  },
  {
    id: 'r07',
    code: '07',
    nameZh: '品管部',
    nameEn: 'QA',
    accent: '#6d28d9',
    agents: [
      {
        id: 'qa',
        name: 'QA Lens',
        roleLabel: '品管',
        color: '#c4b5fd',
        bubbles: ['複審文案品質', '手機版面檢查', '等待複審完成'],
      },
    ],
  },
  {
    id: 'r08',
    code: '08',
    nameZh: '資安部',
    nameEn: 'Security',
    accent: '#991b1b',
    badge: { label: '進行中', tone: 'ok' },
    agents: [
      {
        id: 'sec',
        name: 'Sec Guard',
        roleLabel: '資安',
        color: '#f87171',
        bubbles: ['Security review of checkout', '未核准不得上線', '風險項先標出'],
        pendingKey: 'security-review',
      },
    ],
  },
  {
    id: 'r09',
    code: '09',
    nameZh: '數據成長',
    nameEn: 'Growth',
    accent: '#0e7490',
    agents: [
      {
        id: 'growth',
        name: 'Growth Pulse',
        roleLabel: '成長',
        color: '#22d3ee',
        bubbles: ['示範漏斗假設', '整理待驗證問題', '結果交複審'],
      },
    ],
  },
];
