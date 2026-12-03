// Work experience data
// Company/client names are hidden per plan.md requirements

export interface Experience {
  id: string;
  title: string;
  company: string; // Generic name to hide actual company
  period: string;
  location?: string;
  description: string[];
  technologies?: string[];
}

export const experiences: Experience[] = [
  {
    id: 'exp1',
    title: '全端工程師',
    company: '船舶修造業公司', // Company name hidden
    period: '2025年8月 - 現在',
    location: '高雄市小港區',
    description: [
      '入職第 2 個月起頭建立 ERP 前端專案，主導由 Vue 遷移到 React 19 + TypeScript',
      '擔任報價單模組 Owner：從需求訪談、規格、資料表、API、UI 到 PDF 範本一手建立',
      '以量測定位大表格重畫：217 列報價單輸入延遲由 513ms 降至 110ms',
      '重做工番一覽表樞紐：後端一次回傳單據與檔案狀態，前端內嵌 PDF/Excel 檢視器',
      '串接 AWS Bedrock (Claude) 完成名片辨識、AI 檔案庫',
      '獨立開發倉儲 WMS Android App：工牌/物料 QR Code、拍照壓縮與浮水印、領退料、盤點',
      '獨立完成公司官網 + B2B 零件商城，從規格到 AWS staging 部署',
      '個人 420+ 次 commit、約 40 支 Migration、撰寫 19 份計畫/實作文件',
    ],
    technologies: [
      'React 19',
      'NestJS',
      'PostgreSQL',
      'TypeORM',
      'React Native',
      'Expo',
      'AWS',
    ],
  },
  {
    id: 'exp2',
    title: '廠長',
    company: '農產行', // Company name hidden
    period: '2024年8月 - 2025年8月',
    description: [
      '管理 5~8 人，負責生產進度、品質、成本分析',
      '行銷與客戶拓展',
    ],
    technologies: [],
  },
  {
    id: 'exp3',
    title: '品管/檢驗人員',
    company: '金屬製品公司', // Company name hidden
    period: '2024年6月 - 2024年8月',
    description: [
      '原料與成品品管、進出貨檢驗',
      '供應商異常分析',
    ],
    technologies: [],
  },
  {
    id: 'exp4',
    title: '主管特別助理',
    company: '農產行', // Company name hidden
    period: '2023年5月 - 2024年6月；2015年1月 - 2019年4月',
    description: [
      '生產、品質、成本與人力調配',
    ],
    technologies: [],
  },
  {
    id: 'exp5',
    title: '客服人員',
    company: '科技資訊公司', // Company name hidden
    period: '2020年5月 - 2021年5月',
    description: [
      '文字客服、技術問題排除',
      '彙整問題回饋工程與品管',
    ],
    technologies: [],
  },
];
