export interface DeveloperLink {
  label: string;
  handle: string;
  href: string;
  category: 'primary' | 'code' | 'writing' | 'social';
}

export interface FaqEntry {
  question: string;
  answer: string;
  topic: 'rsvp' | 'developer';
}

export const PRODUCTION_SITE_URL = 'https://flash-alaminnna.vercel.app';

export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.APP_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const trimmed = candidate.trim().replace(/\/+$/, '');
    if (!trimmed || trimmed === 'MY_APP_URL') continue;
    if (trimmed.includes('ais-dev-') || trimmed.includes('ais-pre-')) continue;

    try {
      const withProtocol =
        trimmed.startsWith('http://') || trimmed.startsWith('https://')
          ? trimmed
          : `https://${trimmed}`;
      const parsed = new URL(withProtocol);
      if (parsed.hostname.includes('.')) {
        return parsed.origin;
      }
    } catch {
      continue;
    }
  }

  return PRODUCTION_SITE_URL;
}

export const SEO_KEYWORDS: string[] = [
  'RSVP Speed Reader',
  'RSVP speed reading app',
  'Flash RSVP Speed Reader',
  'Optimal Recognition Point',
  'ORP speed reader',
  'speed reading web app',
  'online speed reader',
  'read faster online',
  'no eye movement reading',
  'Bangla speed reader',
  'Bangla RSVP reader',
  'Bengali speed reading',
  'PDF speed reader',
  'EPUB speed reader',
  'Focus Sound Studio',
  'brown noise for reading',
  'offline PWA speed reader',
  'calm reading tool',
  'Al A Min',
  'Alaminnna',
  'alaminnna.ami.bd',
];

export const DEVELOPER_PROFILE = {
  name: 'Al A Min',
  brand: 'Alaminnna',
  role: 'AI Developer · Full Stack Web Developer · Founder of Alaminnna',
  location: 'Dhaka, Bangladesh',
  status: 'Student / Independent Builder',
  email: 'ikalamin0@gmail.com',
  website: 'https://www.alaminnna.ami.bd/',
  worksUrl: 'https://www.alaminnna.ami.bd/works',
  infoUrl: 'https://www.alaminnna.ami.bd/info',
  contactUrl: 'https://www.alaminnna.ami.bd/contact',
  tagline: 'AI-Powered Full Stack Developer, building modern web experiences from Dhaka, Bangladesh.',
  summary:
    'Al A Min (brand: Alaminnna) is a Bangladeshi AI developer, full stack web developer, and independent builder based in Dhaka. He builds AI-driven software, scalable SaaS platforms, modern web apps, and open-source developer tools.',
  paragraphs: [
    "I'm Al A Min, the founder of Alaminnna — an independent initiative dedicated to crafting AI-driven software, focused productivity apps, developer utilities, and modern web experiences. Balancing university academics in Dhaka with hands-on software engineering, I work end-to-end from calm interface design to production deployment.",
    'I build full-stack web applications and SaaS products with TypeScript, React, Next.js, Node.js, and Python, publish open-source repositories on GitHub and packages on npm, and share engineering notes across Hashnode, DEV Community, Medium, and YouTube.',
    'My guiding principle is building practical, fast, distraction-free tools that solve real everyday problems rather than chasing transient hype — Flash RSVP Speed Reader was designed in that spirit to make deep, focused reading effortless on any screen.',
  ],
  stack: [
    {
      group: 'Frontend',
      items: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Tailwind CSS', 'HTML & CSS'],
    },
    {
      group: 'Backend & Data',
      items: ['Node.js', 'Express.js', 'Python', 'REST APIs', 'MongoDB', 'Firebase & Supabase'],
    },
    {
      group: 'AI & Automation',
      items: ['AI-Assisted Systems', 'OpenAI & Gemini APIs', 'Prompt Engineering', 'Workflow Automation'],
    },
    {
      group: 'Tools & Craft',
      items: ['Git & GitHub', 'Vercel', 'Figma', 'Web Audio & PWA APIs'],
    },
  ],
  links: [
    {
      label: 'Portfolio Website',
      handle: 'alaminnna.ami.bd',
      href: 'https://www.alaminnna.ami.bd/',
      category: 'primary',
    },
    {
      label: 'Selected Works',
      handle: 'alaminnna.ami.bd/works',
      href: 'https://www.alaminnna.ami.bd/works',
      category: 'primary',
    },
    {
      label: 'GitHub',
      handle: 'github.com/alaminnna',
      href: 'https://github.com/alaminnna',
      category: 'code',
    },
    {
      label: 'npm Packages',
      handle: 'npmjs.com/~alaminnna',
      href: 'https://npmjs.com/~alaminnna',
      category: 'code',
    },
    {
      label: 'Stack Overflow',
      handle: 'users/33006113/alaminnna',
      href: 'https://stackoverflow.com/users/33006113/alaminnna',
      category: 'code',
    },
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/alaminnna',
      href: 'https://linkedin.com/in/alaminnna',
      category: 'social',
    },
    {
      label: 'Hashnode Blog',
      handle: 'alaminnna.hashnode.dev',
      href: 'https://alaminnna.hashnode.dev/',
      category: 'writing',
    },
    {
      label: 'DEV Community',
      handle: 'dev.to/alaminnna',
      href: 'https://dev.to/alaminnna',
      category: 'writing',
    },
    {
      label: 'Medium',
      handle: 'medium.com/@Alaminnna',
      href: 'https://medium.com/@Alaminnna',
      category: 'writing',
    },
    {
      label: 'YouTube',
      handle: 'youtube.com/@alaminnna',
      href: 'https://youtube.com/@alaminnna',
      category: 'social',
    },
    {
      label: 'Bluesky',
      handle: 'alaminnna.bsky.social',
      href: 'https://bsky.app/profile/alaminnna.bsky.social',
      category: 'social',
    },
    {
      label: 'Wikidata',
      handle: 'wikidata.org/wiki/Q140965768',
      href: 'https://www.wikidata.org/wiki/Q140965768',
      category: 'social',
    },
  ] satisfies DeveloperLink[],
  extraSameAs: [
    'https://producthunt.com/@alaminnna',
    'https://instagram.com/alaminnna',
    'https://threads.net/@alaminnna',
  ],
};

export const RSVP_FAQ_ITEMS: FaqEntry[] = [
  {
    topic: 'rsvp',
    question: 'What is an RSVP Speed Reader and how does Flash work?',
    answer:
      'RSVP stands for Rapid Serial Visual Presentation. Instead of scanning lines left-to-right with fatiguing eye jumps (saccades), Flash displays one word or short chunk at a time on a single fixed screen position at 100 to 1,200 WPM.',
  },
  {
    topic: 'rsvp',
    question: 'What is Optimal Recognition Point (ORP) alignment?',
    answer:
      'The Optimal Recognition Point is the exact letter slightly left of center where your eye naturally locks to recognize a word fastest. Flash highlights that character in your accent color and pins it to the exact vertical center axis on every single word.',
  },
  {
    topic: 'rsvp',
    question: 'Does Flash support Bangla text, PDF, and EPUB files?',
    answer:
      'Yes. Flash uses Intl.Segmenter with Bangla grapheme cluster rules and ZWJ/ZWNJ conjunct preservation so Bengali যুক্তাক্ষর and vowel signs never split, and lets you drag-and-drop .txt, .md, .html, .pdf, and .epub files offline.',
  },
  {
    topic: 'rsvp',
    question: 'Is my reading data private and does it work offline?',
    answer:
      'Everything runs 100% locally in your browser with localStorage persistence and an installable offline PWA service worker. Your documents, bookmarks, reading stats, and synthesized Web Audio soundscapes never leave your device.',
  },
  {
    topic: 'developer',
    question: 'Who built Flash RSVP Speed Reader?',
    answer:
      'Flash was designed and engineered by Al A Min (brand: Alaminnna), an AI developer, full-stack web developer, and independent builder from Dhaka, Bangladesh. Explore more work at alaminnna.ami.bd.',
  },
  {
    topic: 'developer',
    question: 'What is Alaminnna and what technologies does Al A Min use?',
    answer:
      'Alaminnna is Al A Min’s personal brand and software studio building AI-powered apps, SaaS platforms, and open-source developer tools using TypeScript, React, Next.js, Node.js, Python, Tailwind CSS, and modern web APIs.',
  },
];

export function buildHomeJsonLd(siteUrl = getSiteUrl()) {
  const personId = `${siteUrl}/#developer`;
  const appId = `${siteUrl}/reader#webapp`;
  const websiteId = `${siteUrl}/#website`;
  const readerUrl = `${siteUrl}/reader`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: 'Flash — Calm RSVP Speed Reader',
        url: siteUrl,
        description:
          'Read faster with zero eye movement. Flash is a free, offline-capable RSVP speed reader with Optimal Recognition Point alignment, Bangla support, and Focus Sound Studio.',
        inLanguage: ['en', 'bn'],
        publisher: { '@id': personId },
      },
      {
        '@type': 'WebApplication',
        '@id': appId,
        name: 'Flash — Calm RSVP Speed Reader',
        alternateName: ['Flash RSVP', 'Flash Speed Reader', 'Bangla RSVP Speed Reader'],
        url: readerUrl,
        mainEntityOfPage: siteUrl,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'ProductivityApplication',
        operatingSystem: 'Any (Web, iOS, Android, Desktop PWA)',
        browserRequirements: 'Requires JavaScript and modern HTML5 browser',
        isAccessibleForFree: true,
        inLanguage: ['en', 'bn'],
        keywords: SEO_KEYWORDS.join(', '),
        description:
          'Offline-capable RSVP speed reading web app featuring fixed-axis Optimal Recognition Point (ORP) highlighting, Bangla grapheme clustering, smart linguistic pacing, PDF & EPUB import, and a built-in Web Audio Focus Sound Studio.',
        featureList: [
          'Fixed-axis Optimal Recognition Point (ORP) letter highlighting',
          'Drift-free 100–1200 WPM RSVP timing engine with smart punctuation pauses',
          'Bangla (Bengali) grapheme & conjunct-safe tokenization',
          'Built-in Focus Sound Studio with pink noise, brown noise, rain, and binaural waves',
          'Direct PDF, EPUB, Markdown, HTML, and TXT file parsing',
          'Offline-ready Progressive Web App (PWA) with local privacy',
        ],
        author: { '@id': personId },
        creator: { '@id': personId },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: DEVELOPER_PROFILE.name,
        alternateName: [DEVELOPER_PROFILE.brand, 'AL AMIN'],
        url: DEVELOPER_PROFILE.website,
        email: `mailto:${DEVELOPER_PROFILE.email}`,
        jobTitle: 'AI Developer & Full Stack Web Developer',
        description: DEVELOPER_PROFILE.summary,
        nationality: 'Bangladeshi',
        homeLocation: {
          '@type': 'Place',
          name: DEVELOPER_PROFILE.location,
        },
        knowsAbout: [
          'RSVP Speed Reading',
          'Full Stack Web Development',
          'Artificial Intelligence',
          'TypeScript',
          'React',
          'Next.js',
          'Node.js',
          'Python',
          'Open Source Software',
        ],
        sameAs: [...DEVELOPER_PROFILE.links.map((l) => l.href), ...DEVELOPER_PROFILE.extraSameAs],
      },
      {
        '@type': 'FAQPage',
        mainEntity: RSVP_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildReaderJsonLd(siteUrl = getSiteUrl()) {
  const personId = `${siteUrl}/#developer`;
  const readerUrl = `${siteUrl}/reader`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${readerUrl}#webapp`,
        name: 'Flash — Calm RSVP Speed Reader Workspace',
        url: readerUrl,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'ProductivityApplication',
        operatingSystem: 'Any (Web, iOS, Android, Desktop PWA)',
        isAccessibleForFree: true,
        inLanguage: ['en', 'bn'],
        isPartOf: { '@id': `${siteUrl}/#website` },
        author: { '@id': personId },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Flash RSVP Speed Reader',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Speed Reader',
            item: readerUrl,
          },
        ],
      },
    ],
  };
}
