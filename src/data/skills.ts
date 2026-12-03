// Skills data for the portfolio

export interface SkillCategory {
  category: string;
  skills: string[];
}

export const skills: SkillCategory[] = [
  {
    category: '前端開發',
    skills: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'shadcn/ui',
      'Zustand',
      'React Query',
      'i18next',
      'three.js',
    ],
  },
  {
    category: '後端開發',
    skills: [
      'NestJS',
      'Node.js',
      'TypeORM',
      'Prisma',
      'REST API',
      'OpenAPI/Swagger',
      'JWT/RBAC',
    ],
  },
  {
    category: '資料庫',
    skills: [
      'PostgreSQL',
      'PostgreSQL RLS',
      'pg_trgm',
      'Redis/Bull',
      'SQLite',
      'Drizzle ORM',
    ],
  },
  {
    category: '行動 App',
    skills: [
      'React Native',
      'Expo',
      'App Store 上架',
      'RevenueCat',
      'iOS WidgetKit',
      'Android Glance',
      'PWA',
    ],
  },
  {
    category: 'DevOps／雲端',
    skills: [
      'Docker',
      'Nginx',
      'GitLab CI/CD',
      'GitHub Actions',
      'AWS (CloudFront/EC2/RDS/S3/SES)',
      'AWS Bedrock',
    ],
  },
  {
    category: '測試與工具',
    skills: [
      'Jest',
      'Vitest',
      'Playwright',
      'fast-check',
      'Git',
      'Claude Code',
      'Cursor',
    ],
  },
  {
    category: '非技術',
    skills: [
      '需求訪談',
      '規格與分期規劃',
      'Runbook/技術文件',
      '跨部門溝通',
    ],
  },
];
