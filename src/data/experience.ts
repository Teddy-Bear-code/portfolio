// Work experience data
// NOTE: Content should be updated with actual resume data
// IMPORTANT: Company/client names should be hidden per plan.md requirements

export interface Experience {
  id: string;
  title: string;
  company: string; // Should be generic like "某金融科技公司" to hide actual names
  period: string;
  location?: string;
  description: string[];
  technologies?: string[];
}

export const experiences: Experience[] = [
  {
    id: 'exp1',
    title: 'Full-Stack Engineer',
    company: '某科技公司', // Placeholder - should use generic company name
    period: '2023 - 現在',
    description: [
      '開發並維護前後端系統',
      '優化系統效能與使用者體驗',
      '參與架構設計與技術決策',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'AWS'],
  },
  // TODO: Add more experiences from resume
];
