// Search, sharing and AI details for every page. The build writes these into each page's
// own HTML file, its markdown version, llms.txt, ai.txt and robots.txt (see
// scripts/prerender.mjs and src/md/), and the app keeps the tab title in step as you move
// between pages. Change ORIGIN here once the custom domain is live. Plain data only: the
// Vercel middleware imports this file too.

import { SERVICES, servicePath } from './services.js';

export const ORIGIN = 'https://scalea.vercel.app';

// Who we are, for llms.txt, ai.txt and the Organization JSON-LD.
export const ABOUT = {
  name: 'ACME TECH',
  description:
    'ACME TECH is a digital studio in Kathmandu, Nepal that builds websites, web apps and mobile apps, then grows them with SEO, paid ads and AI search visibility. One team takes a product from first design to launch and ongoing growth, for brands in Nepal and worldwide.',
  locality: 'Kathmandu',
  country: 'NP',
  location: 'Kathmandu, Nepal',
  areaServed: 'Worldwide',
};

// Every public page. `summary` feeds <meta name="ai-summary">: what the page is, for a
// model that has already fetched it. `group` orders llms.txt and llms-full.txt. Service pages
// come from src/services.js.
export const PAGES = {
  '/': {
    title: 'ACME TECH — Web Development, SEO & Digital Growth Agency in Nepal',
    description:
      'ACME TECH builds websites and apps, then grows them with SEO, paid ads and AI search. A Kathmandu digital studio trusted by Mahindra, John Deere and Revolt.',
    summary:
      'Home page of ACME TECH, a Kathmandu digital studio: its five services (build, review, launch, market, AI & GEO), its seven-day process, client list, tools and contact details.',
    group: 'core',
  },
  '/start': {
    title: 'Start a Project — ACME TECH',
    description:
      'Tell us what you’re building. Share your goals, budget and timeline and get a clear plan and estimate from ACME TECH, usually within one working day.',
    summary:
      'Project enquiry page: what happens after you send a brief, the services, budget ranges and timelines you can pick, and how to contact ACME TECH directly.',
    group: 'core',
  },
  '/pricing': {
    title: 'Website & SEO Packages and Pricing — ACME TECH',
    description:
      'Compare ACME TECH’s website and SEO packages: what each one includes, what it costs, and what you save by taking a website and SEO together.',
    summary:
      'Pricing page: three one-time website packages, three monthly SEO packages and a website + SEO bundle, with what each includes and common pricing questions.',
    group: 'core',
  },
  '/careers': {
    title: 'Careers — ACME TECH',
    description:
      'Join a small, senior team in Kathmandu shipping websites, apps and growth campaigns for brands people know. Send us your CV.',
    summary: 'Careers page: what working at ACME TECH is like, current openings (none right now) and how to send a CV.',
    group: 'core',
  },
  ...Object.fromEntries(
    SERVICES.map((s) => [servicePath(s), { title: s.title, description: s.description, summary: s.summary, group: 'services' }])
  ),
  '/privacy': {
    title: 'Privacy Policy — ACME TECH',
    description: 'What ACME TECH collects when you contact us or use this site, how we use it, and the choices you have.',
    group: 'legal',
  },
  '/terms': {
    title: 'Terms of Use — ACME TECH',
    description: 'The terms that apply when you use the ACME TECH website and work with us.',
    group: 'legal',
  },
};

export const NOT_FOUND = {
  title: 'Page not found — ACME TECH',
  description: 'This page doesn’t exist. Head back to the ACME TECH home page.',
};

// Paths no crawler or agent should fetch. robots.txt and ai.txt both read this.
export const PRIVATE_PATHS = ['/api/', '/_md/'];
