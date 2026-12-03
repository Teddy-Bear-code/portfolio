// Skills data for the portfolio
// NOTE: Content should be updated with actual resume data

export interface SkillCategory {
  category: string;
  skills: string[];
}

export const skills: SkillCategory[] = [
  {
    category: '前端開發',
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'HTML/CSS'],
  },
  {
    category: '後端開發',
    skills: ['Node.js', 'Python', 'FastAPI', 'RESTful API', 'Database'],
  },
  {
    category: '雲端與部署',
    skills: ['AWS', 'Cloudflare', 'Docker', 'CI/CD'],
  },
  {
    category: '開發工具',
    skills: ['Git', 'GitHub', 'VS Code', 'npm/yarn'],
  },
];
