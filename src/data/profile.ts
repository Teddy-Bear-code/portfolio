// Profile data for 李翰濰 (Teddy)
// NOTE: Content should be updated with actual resume data

export interface Profile {
  name: string;
  nameEn: string;
  title: string;
  location: string;
  bio: string;
  avatar?: string;
  links: {
    github?: string;
    linkedin?: string;
    email?: string; // Public contact email, NOT personal
  };
}

export const profile: Profile = {
  name: '李翰濰',
  nameEn: 'Teddy Lee',
  title: 'Full-Stack Engineer',
  location: '台灣',
  bio: '熱愛開發的全端工程師，專注於打造優質的使用者體驗與高效能的系統架構。',
  links: {
    github: 'https://github.com/username', // TODO: Update with actual GitHub
    linkedin: '', // TODO: Update if available
    email: '', // TODO: Use public contact email only, NOT personal resume email
  },
};
