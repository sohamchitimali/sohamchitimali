export type FeaturedRepoConfig = {
  nameWithOwner: string
  fallbackDescription: string
  fallbackLanguage: { name: string; color: string }
}

export const PROFILE_CONFIG = {
  username: 'sohamchitimali',
  displayName: 'Soham Chitimali',
  japaneseName: 'ソハム・チティマリ',
  sectorLabel: 'SECTOR-01 // 19.07°N 72.87°E',
  subtitle: 'Full-Stack & AI Engineer · Systems × Anime × Clean UI',

  /** Typed headlines cycled in the hero SVG (SMIL animation). */
  typedLines: [
    "Hi, I'm Soham Chitimali",
    'Full-Stack & AI Engineer',
    'Building Voice AI & Microservices',
    'Clean Code · Anime · Topography',
  ],

  /** Links used for the custom SVG buttons and README. */
  links: {
    portfolio: 'https://sohamchitimali.pages.dev',
    resume: 'https://github.com/sohamchitimali/sohamchitimali/releases/latest/download/resume.pdf',
    github: 'https://github.com/sohamchitimali',
    linkedin: 'https://linkedin.com/in/sohamchitimali',
    email: 'mailto:sohamchitimalipro@gmail.com',
  },

  /** Featured repos rendered as 2-column HUD pin cards. */
  featuredRepos: [
    {
      nameWithOwner: 'sohamchitimali/fintalk',
      fallbackDescription:
        'Multilingual voice-first AI financial assistant across English & 22 Indian languages (AWS Bedrock + Whisper).',
      fallbackLanguage: { name: 'TypeScript', color: '#3178c6' },
    },
    {
      nameWithOwner: 'sohamchitimali/habition',
      fallbackDescription:
        'Gamified social habit-tracking platform with Spring Boot microservices, real-time chat & Meilisearch.',
      fallbackLanguage: { name: 'TypeScript', color: '#3178c6' },
    },
    {
      nameWithOwner: 'devTejaSrinivas/mental-health-AI',
      fallbackDescription:
        'KalRav — AI/NLP platform for continuous mental health monitoring, sentiment tracking & insights.',
      fallbackLanguage: { name: 'JavaScript', color: '#f1e05a' },
    },
    {
      nameWithOwner: 'sohamchitimali/portfolio',
      fallbackDescription:
        'Anime × Topographic interactive developer portfolio hosted on Cloudflare Pages.',
      fallbackLanguage: { name: 'TypeScript', color: '#3178c6' },
    },
  ] satisfies FeaturedRepoConfig[],

  /** Tech stack groups displayed on the Loadout card. */
  loadout: [
    {
      category: 'LANGUAGES',
      jp: '言語',
      items: ['TypeScript', 'JavaScript', 'Java', 'Python', 'SQL'],
    },
    {
      category: 'FRONTEND',
      jp: 'フロント',
      items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'HTML/CSS'],
    },
    {
      category: 'BACKEND & AI',
      jp: 'バックエンド',
      items: ['Node.js', 'Express', 'Spring Boot', 'FastAPI', 'AWS Bedrock'],
    },
    {
      category: 'DATA & CLOUD',
      jp: 'インフラ',
      items: ['PostgreSQL', 'MongoDB', 'Meilisearch', 'Cloudflare', 'Docker'],
    },
  ],
} as const
