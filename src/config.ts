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
  subtitle: 'Full-Stack & AI Engineer · Systems',
  exploringLine: 'EXPLORING: AI SYSTEMS · BLOCKCHAIN',

  /** Typed headlines cycled in the hero SVG (SMIL animation). */
  typedLines: [
    "Hi, I'm Soham Chitimali",
    'Full-Stack & AI Engineer',
    'Building Voice AI & Microservices',
  ],

  /** Links used for the custom SVG tiles and README. */
  links: {
    portfolio: 'https://sohamchitimali.pages.dev/',
    resume:
      'https://github.com/sohamchitimali/sohamchitimali/releases/latest/download/Soham_Chitimali_Resume.pdf',
    github: 'https://github.com/sohamchitimali',
    linkedin: 'https://www.linkedin.com/in/sohamchitimali',
    leetcode: 'https://www.leetcode.com/sohamchitimali',
    credly: 'https://www.credly.com/users/sohamchitimali/badges/credly',
    email: 'mailto:sohamchitimalipro@gmail.com',
  },

  /** Featured repos in exact display order. */
  featuredRepos: [
    {
      nameWithOwner: 'sohamchitimali/habition',
      fallbackDescription:
        'Social habit & accountability platform with Spring Boot microservices, transactional outbox & Meilisearch.',
      fallbackLanguage: { name: 'Java', color: '#b07219' },
    },
    {
      nameWithOwner: 'sohamchitimali/mindcare',
      fallbackDescription:
        'AI mental health tracking app with custom spaCy NER, VADER risk scoring, Gemini summaries & Convex.',
      fallbackLanguage: { name: 'Python', color: '#3572A5' },
    },
    {
      nameWithOwner: 'sohamchitimali/fintalk',
      fallbackDescription:
        'Voice-driven multilingual fintech AI across 23 languages using AWS Bedrock, Textract, Whisper & FastAPI.',
      fallbackLanguage: { name: 'TypeScript', color: '#3178c6' },
    },
    {
      nameWithOwner: 'sohamchitimali/sohamchitimali-portfolio',
      fallbackDescription:
        'Interactive developer portfolio hosted on Cloudflare Pages.',
      fallbackLanguage: { name: 'TypeScript', color: '#3178c6' },
    },
  ] satisfies FeaturedRepoConfig[],

  /** Core technical skills aligned with resume (no Rust). */
  loadout: [
    {
      category: 'LANGUAGES',
      jp: '言語',
      items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'SQL'],
    },
    {
      category: 'WEB & DATA',
      jp: 'ウェブ',
      items: [
        'React',
        'Node.js',
        'FastAPI',
        'Spring Boot',
        'PostgreSQL',
        'MongoDB',
        'Convex',
      ],
    },
    {
      category: 'GENAI & ML',
      jp: '生成AI',
      items: [
        'RAG',
        'Google ADK',
        'Langfuse',
        'AWS Bedrock',
        'Gemini API',
        'ChromaDB',
        'NLP',
      ],
    },
    {
      category: 'CLOUD & OPS',
      jp: 'インフラ',
      items: ['GCP (GKE)', 'AWS', 'Docker', 'CI/CD', 'Linux', 'Git'],
    },
  ],
} as const
