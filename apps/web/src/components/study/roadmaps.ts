import type { Track } from './lessons';
import type { RoadmapIconId } from './roadmap-icons';

// Learning roadmaps: the order to learn things in, drawn as one diagram per role. Unlike tracks they
// have no lessons of their own; a topic that a track already teaches links to that lesson.

export type RoadmapTopic = {
  label: string;
  /** core: learn it. optional: useful, not required. pick: one of the alternatives in this stage. */
  level?: 'core' | 'optional' | 'pick';
  /** A lesson in one of the tracks that teaches this topic. */
  lesson?: { track: Track['id']; slug: string };
};

export type RoadmapLane = { title: string; topics: RoadmapTopic[] };

export type RoadmapStage = {
  title: string;
  /** The stage's illustration. */
  icon: RoadmapIconId;
  /** What you can build once the stage is done. */
  outcome: string;
} & (
  | { topics: RoadmapTopic[] }
  /** Two things learned side by side, drawn as parallel lanes. */
  | { lanes: [RoadmapLane, RoadmapLane] }
);

export type Roadmap = {
  id: 'frontend' | 'backend' | 'fullstack';
  name: string;
  tagline: string;
  accent: string;
  stages: RoadmapStage[];
};

const FRONTEND: Roadmap = {
  id: 'frontend',
  name: 'Frontend',
  tagline: 'From the browser basics to a fast, accessible React app.',
  accent: '#c2410c',
  stages: [
    {
      title: 'How the web works',
      icon: 'globe',
      outcome: 'Explain what happens between typing a URL and seeing the page.',
      topics: [
        { label: 'HTTP and HTTPS' },
        { label: 'DNS and domains' },
        { label: 'How browsers render a page' },
        { label: 'Client vs server' },
        { label: 'Browser DevTools' },
      ],
    },
    {
      title: 'HTML',
      icon: 'document',
      outcome: 'Build a well-structured page with a working form.',
      topics: [
        { label: 'Semantic elements' },
        { label: 'Forms and validation' },
        { label: 'Accessibility basics', lesson: { track: 'design', slug: 'accessibility' } },
        { label: 'SEO basics', level: 'optional' },
      ],
    },
    {
      title: 'CSS',
      icon: 'palette',
      outcome: 'Turn a design mockup into a responsive page.',
      topics: [
        { label: 'Box model' },
        { label: 'Flexbox and Grid', lesson: { track: 'design', slug: 'spacing-grid-layout' } },
        { label: 'Responsive design' },
        { label: 'Typography', lesson: { track: 'design', slug: 'typography' } },
        { label: 'Custom properties', lesson: { track: 'design', slug: 'design-tokens' } },
        { label: 'Tailwind CSS', level: 'optional' },
      ],
    },
    {
      title: 'JavaScript',
      icon: 'braces',
      outcome: 'Make a page interactive and load data from an API.',
      topics: [
        { label: 'Types, functions, scope' },
        { label: 'DOM and events' },
        { label: 'Promises and async/await' },
        { label: 'fetch and JSON' },
        { label: 'ES modules' },
        {
          label: 'Data structures',
          level: 'optional',
          lesson: { track: 'dsa', slug: 'big-o-complexity' },
        },
      ],
    },
    {
      title: 'Tooling',
      icon: 'branch',
      outcome: 'Start a project, share it on GitHub, and keep it formatted.',
      topics: [
        { label: 'Git and GitHub' },
        { label: 'npm / pnpm' },
        { label: 'Vite' },
        { label: 'ESLint and Prettier' },
      ],
    },
    {
      title: 'TypeScript',
      icon: 'type',
      outcome: 'Type a real codebase without fighting the compiler.',
      topics: [
        { label: 'Basic and union types' },
        { label: 'Narrowing' },
        { label: 'Generics' },
        { label: 'Typing API responses' },
      ],
    },
    {
      title: 'A UI framework',
      icon: 'blocks',
      outcome: 'Build a multi-page app out of reusable components.',
      topics: [
        { label: 'React', level: 'pick' },
        { label: 'Vue', level: 'pick' },
        { label: 'Svelte', level: 'pick' },
        { label: 'Angular', level: 'pick' },
        {
          label: 'Components and props',
          lesson: { track: 'design', slug: 'component-architecture' },
        },
        { label: 'State and effects' },
        { label: 'Routing' },
      ],
    },
    {
      title: 'Data and state',
      icon: 'sync',
      outcome: 'Build a dashboard that stays in sync with its API.',
      topics: [
        { label: 'Server state (TanStack Query)' },
        { label: 'Forms and validation (Zod)' },
        { label: 'Global state', level: 'optional' },
        {
          label: 'Loading, empty and error states',
          lesson: { track: 'design', slug: 'states-interaction-motion' },
        },
      ],
    },
    {
      title: 'Testing',
      icon: 'shield',
      outcome: 'Cover the important user flows with tests that run in CI.',
      topics: [
        { label: 'Unit tests (Vitest)' },
        { label: 'Component tests (Testing Library)' },
        { label: 'End-to-end (Playwright)' },
      ],
    },
    {
      title: 'Production',
      icon: 'rocket',
      outcome: 'Ship a fast, accessible app on a meta-framework.',
      topics: [
        { label: 'Next.js' },
        { label: 'Core Web Vitals' },
        { label: 'Accessibility audits', lesson: { track: 'design', slug: 'accessibility' } },
        {
          label: 'Design systems',
          lesson: { track: 'design', slug: 'what-is-a-design-system' },
        },
        { label: 'Deploying (Vercel, Netlify)' },
      ],
    },
  ],
};

const BACKEND: Roadmap = {
  id: 'backend',
  name: 'Backend',
  tagline: 'From your first API to services that stay up under load.',
  accent: '#4d7c0f',
  stages: [
    {
      title: 'Internet and OS basics',
      icon: 'terminal',
      outcome: 'Find your way around a server over SSH.',
      topics: [
        { label: 'HTTP, status codes, headers' },
        { label: 'DNS and TLS' },
        { label: 'Terminal and Linux' },
        { label: 'Processes and threads' },
      ],
    },
    {
      title: 'One language',
      icon: 'braces',
      outcome: 'Write and debug a command-line program comfortably.',
      topics: [
        { label: 'Node.js + TypeScript', level: 'pick' },
        { label: 'Go', level: 'pick' },
        { label: 'Python', level: 'pick' },
        { label: 'Java / Kotlin', level: 'pick' },
        { label: 'Data structures', lesson: { track: 'dsa', slug: 'hash-maps-and-sets' } },
        { label: 'Big-O', lesson: { track: 'dsa', slug: 'big-o-complexity' } },
      ],
    },
    {
      title: 'Tooling',
      icon: 'container',
      outcome: 'Run your app and its database with one command.',
      topics: [{ label: 'Git and GitHub' }, { label: 'Package manager' }, { label: 'Docker' }],
    },
    {
      title: 'Databases',
      icon: 'database',
      outcome: 'Design a schema and write the queries a product needs.',
      topics: [
        { label: 'SQL (PostgreSQL)', lesson: { track: 'architecture', slug: 'databases' } },
        { label: 'Schema design and indexes' },
        { label: 'Transactions' },
        { label: 'ORMs and migrations' },
        { label: 'NoSQL (MongoDB, DynamoDB)', level: 'optional' },
      ],
    },
    {
      title: 'APIs',
      icon: 'plug',
      outcome: 'Build a secure REST API with login.',
      topics: [
        { label: 'REST', lesson: { track: 'architecture', slug: 'api-design' } },
        { label: 'Validation and errors' },
        { label: 'Authentication (sessions, JWT)' },
        { label: 'OAuth 2.0' },
        { label: 'GraphQL / gRPC', level: 'optional' },
      ],
    },
    {
      title: 'Testing',
      icon: 'shield',
      outcome: 'Change code knowing the tests will catch regressions.',
      topics: [
        { label: 'Unit tests' },
        { label: 'Integration tests' },
        { label: 'Contract tests' },
      ],
    },
    {
      title: 'Caching and performance',
      icon: 'bolt',
      outcome: 'Cut response times with a cache that stays correct.',
      topics: [
        { label: 'Redis', lesson: { track: 'architecture', slug: 'caching-and-cdn' } },
        { label: 'HTTP caching and CDNs' },
        { label: 'Query optimisation' },
      ],
    },
    {
      title: 'Async work and messaging',
      icon: 'queue',
      outcome: 'Send emails and process uploads in the background.',
      topics: [
        {
          label: 'Queues and workers',
          lesson: { track: 'architecture', slug: 'async-and-event-driven' },
        },
        { label: 'Events and pub/sub' },
        { label: 'Idempotency and retries' },
      ],
    },
    {
      title: 'Architecture',
      icon: 'layers',
      outcome: 'Explain and defend the structure of your service.',
      topics: [
        {
          label: 'Design principles',
          lesson: { track: 'architecture', slug: 'design-principles' },
        },
        {
          label: 'Clean / hexagonal',
          lesson: { track: 'architecture', slug: 'layered-clean-hexagonal' },
        },
        {
          label: 'Monolith first',
          lesson: { track: 'architecture', slug: 'monolith-modular-monolith-microservices' },
        },
        { label: 'Microservices', level: 'optional' },
      ],
    },
    {
      title: 'Deploy and operate',
      icon: 'cloud',
      outcome: 'Deploy automatically and know when something breaks.',
      topics: [
        { label: 'CI/CD' },
        { label: 'A cloud provider (AWS, GCP)' },
        {
          label: 'Logs, metrics, traces',
          lesson: { track: 'architecture', slug: 'observability-and-decisions' },
        },
        {
          label: 'Scaling and reliability',
          lesson: { track: 'architecture', slug: 'scale-and-reliability' },
        },
        { label: 'Kubernetes', level: 'optional' },
      ],
    },
  ],
};

const FULLSTACK: Roadmap = {
  id: 'fullstack',
  name: 'Full-stack',
  tagline: 'Both sides in parallel, then ship a whole product yourself.',
  accent: '#a21caf',
  stages: [
    {
      title: 'Web foundations',
      icon: 'globe',
      outcome: 'Build a static site with a little JavaScript.',
      topics: [
        { label: 'HTTP and DNS' },
        { label: 'HTML and CSS' },
        { label: 'JavaScript' },
        { label: 'Git and GitHub' },
        { label: 'Terminal' },
      ],
    },
    {
      title: 'Both sides of the app',
      icon: 'split',
      outcome: 'Build a React UI and a separate API with a database.',
      lanes: [
        {
          title: 'Frontend',
          topics: [
            { label: 'TypeScript' },
            { label: 'React' },
            {
              label: 'Components',
              lesson: { track: 'design', slug: 'component-architecture' },
            },
            { label: 'Forms and state' },
          ],
        },
        {
          title: 'Backend',
          topics: [
            { label: 'Node.js' },
            { label: 'PostgreSQL', lesson: { track: 'architecture', slug: 'databases' } },
            { label: 'REST API', lesson: { track: 'architecture', slug: 'api-design' } },
            { label: 'Authentication' },
          ],
        },
      ],
    },
    {
      title: 'Connecting the two',
      icon: 'link',
      outcome: 'Log in on the frontend and see your own data from the API.',
      topics: [
        { label: 'Shared types and API contracts' },
        { label: 'Data fetching and caching' },
        { label: 'Auth end to end (cookies, sessions)' },
        { label: 'CORS' },
        { label: 'File uploads' },
        { label: 'WebSockets', level: 'optional' },
      ],
    },
    {
      title: 'A full-stack framework',
      icon: 'blocks',
      outcome: 'Rebuild the app in one Next.js project.',
      topics: [
        { label: 'Next.js', level: 'pick' },
        { label: 'Remix / React Router', level: 'pick' },
        { label: 'SvelteKit', level: 'pick' },
        { label: 'Server components and actions' },
        { label: 'ORM (Prisma, Drizzle)' },
        { label: 'Shared validation (Zod)' },
      ],
    },
    {
      title: 'Testing',
      icon: 'shield',
      outcome: 'Release a change without clicking through the app by hand.',
      lanes: [
        {
          title: 'Frontend',
          topics: [{ label: 'Component tests' }, { label: 'End-to-end (Playwright)' }],
        },
        {
          title: 'Backend',
          topics: [{ label: 'Integration tests' }, { label: 'Test database' }],
        },
      ],
    },
    {
      title: 'Ship it',
      icon: 'rocket',
      outcome: 'Put a real product online with a custom domain.',
      topics: [
        { label: 'Deploying (Vercel, Fly.io)' },
        { label: 'Environment variables and secrets' },
        { label: 'CI/CD' },
        { label: 'Error tracking' },
        {
          label: 'Caching and CDNs',
          lesson: { track: 'architecture', slug: 'caching-and-cdn' },
        },
      ],
    },
    {
      title: 'Grow into a senior',
      icon: 'trend',
      outcome: 'Lead the design of a feature from database to UI.',
      topics: [
        {
          label: 'System design',
          lesson: { track: 'architecture', slug: 'what-is-software-architecture' },
        },
        {
          label: 'Design systems',
          lesson: { track: 'design', slug: 'what-is-a-design-system' },
        },
        { label: 'AI features', lesson: { track: 'ai', slug: 'calling-an-llm-api' } },
        { label: 'Algorithms', lesson: { track: 'dsa', slug: 'big-o-complexity' } },
      ],
    },
  ],
};

// Shown first in the sidebar, before the tracks. A fixed-length tuple so ROADMAPS[0] is never
// undefined.
export const ROADMAPS: readonly [Roadmap, Roadmap, Roadmap] = [FRONTEND, BACKEND, FULLSTACK];
