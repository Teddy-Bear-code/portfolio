// Profile data for Teddy Lee

export interface Profile {
  name: string;
  nameEn: string;
  nickname: string;
  title: string;
  location: string;
  bio: string;
  avatar?: string;
  logo: string;
  links: {
    github?: string;
    appStore?: string;
    linkedin?: string;
    email?: string; // Public contact email, NOT personal
  };
}

export const profile: Profile = {
  name: 'Teddy Lee',
  nameEn: 'Teddy Lee',
  nickname: 'Teddy',
  title: '全端工程師｜React 19 + NestJS + PostgreSQL',
  location: '台灣',
  bio: '從營運管理轉職的全端工程師，軟體開發年資 1 年 4 個月。個人獨立開發並上架 App Store 的訂閱提醒 App「呱呱帳」。現職於船舶修造業公司，擔任內部 ERP 報價模組 Owner、共同創建 ERP 前端，並獨立完成倉儲 Android App，以及公司官網與 B2B 零件商城。擅長把現場流程轉成有防呆、可維運的系統；熟練 Claude Code／Cursor，用規則、測試與評測把 AI 的速度變成可驗證的品質。',
  logo: '/logo.webp',
  links: {
    github: 'https://github.com/Teddy-Bear-code',
    appStore: 'https://apps.apple.com/tw/app/id6822406484',
    linkedin: '', // Not provided in resume
    email: '', // Not publishing personal email per requirements
  },
};
