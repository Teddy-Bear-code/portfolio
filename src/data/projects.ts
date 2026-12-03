// Projects data
// NOTE: Content should be updated with actual project data from attached files
// IMPORTANT per plan.md:
// - Company/client names must be hidden (use generic names like "某金融科技公司")
// - Official site link = "AWS staging 已部署" (not actual URLs)
// - NO download counts or metrics
// - For projects without screenshots, use icon/illustration placeholders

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
  images?: string[]; // Paths to images in public/ folder
  demoUrl?: string; // Should be "AWS staging 已部署" per requirements
  githubUrl?: string;
  category: 'app' | 'web' | 'backend' | 'other';
}

export const projects: Project[] = [
  {
    id: 'ribbill',
    name: '呱呱帳',
    nameEn: 'Ribbill',
    tagline: '台灣繳費生活管家',
    description: [
      '一款專為台灣使用者設計的繳費管理 App',
      '支援多種台灣本地繳費方式與帳單管理',
      '提供 iOS Widget 功能，方便快速查看帳單狀態',
    ],
    role: 'Full-Stack Developer',
    period: '2024',
    technologies: ['React Native', 'TypeScript', 'iOS Widgets', 'Backend API'],
    highlights: [
      '實作 iOS Widget 整合',
      '設計並開發完整的帳單管理系統',
      '針對台灣使用者優化使用體驗',
    ],
    images: ['/images/01.png', '/images/02.png', '/images/05.png'], // Ribbill screenshots
    demoUrl: 'AWS staging 已部署', // Per plan.md requirements
    category: 'app',
  },
  {
    id: 'project2',
    name: '專案範例',
    tagline: '專案簡述',
    description: [
      '專案詳細描述',
      '解決的問題與提供的價值',
    ],
    role: 'Developer',
    period: '2024',
    technologies: ['React', 'Node.js'],
    highlights: [
      '主要成就與貢獻',
    ],
    category: 'web',
  },
  // TODO: Add more projects from attached files
  // Remember: NO company names, NO actual URLs, NO download counts
];

export const getProjectsByCategory = (category: Project['category']) => {
  return projects.filter(p => p.category === category);
};

export const getFeaturedProjects = () => {
  // Return featured/highlighted projects
  return projects.slice(0, 3);
};
