import type { Track } from './types';

export const DESIGN_TRACK: Track = {
  id: 'design',
  name: 'Design System',
  tagline:
    'From visual basics to tokens, components and governance: how to build a design system that designers and developers both use.',
  accent: '#f472b6',
  lessons: [
    {
      slug: 'what-is-a-design-system',
      title: 'What is a design system',
      summary:
        'You will understand what parts make up a design system, how it differs from a style guide or a component library, and when a team really needs one.',
      blocks: [
        {
          kind: 'p',
          text: "A design system is a set of agreed design decisions, plus the tools and process that help a whole team apply them in the same way. It is not just a nice Figma file. It is not just a folder of components in code. It is a shared 'source of truth', so designers, developers and product managers speak the same language when they build an interface.",
        },
        {
          kind: 'p',
          text: 'Think of Lego. Every brick has a standard size and connects by fixed rules. Anyone can build with them, and the result still fits together. A design system does the same for software screens.',
        },
        { kind: 'h', text: 'The parts of a design system' },
        {
          kind: 'diagram',
          layout: 'hub',
          caption: 'A design system is more than a component library',
          center: { label: 'Design system' },
          around: [
            { label: 'Principles', detail: 'how we decide' },
            { label: 'Tokens', detail: 'named values' },
            { label: 'Components', detail: 'reusable UI' },
            { label: 'Patterns', detail: 'common flows' },
            { label: 'Docs', detail: 'when and how' },
            { label: 'Governance', detail: 'who changes it' },
          ],
        },
        {
          kind: 'list',
          items: [
            "Principles: a few short statements, such as 'clear over clever', that settle debates when no specific rule exists.",
            'Design tokens: the smallest design values, given names. Colours, font sizes, spacing, corner radius. For example `color.action.primary` instead of a hard-coded hex value.',
            'Components: reusable building blocks such as Button, Input or Modal, with their states and behaviour built in.',
            'Patterns: proven ways to combine components for a repeated problem, such as a sign-up form, a filtered list, or a delete confirmation.',
            'Documentation: when to use something, when not to, with good and bad examples.',
            'Governance: who may change the system, how to propose changes, and how versions are released.',
          ],
        },
        { kind: 'h', text: 'Style guide vs component library vs design system' },
        {
          kind: 'p',
          text: 'People often mix these terms. A style guide describes the look: logo, colours, fonts, tone of voice. It is usually static and brand-focused. A component library is a set of coded components, for example an npm package with Button and Dialog. A design system includes both, and adds principles, tokens, patterns and an operating process. A component library with no docs and no owner is not yet a design system.',
        },
        {
          kind: 'table',
          head: ['Term', 'Answers the question', 'Typical form'],
          rows: [
            ['Style guide', 'What does it look like?', 'PDF, brand website'],
            ['Component library', 'How is it built in code?', 'npm package, Figma library'],
            [
              'Design system',
              'How does the whole team build consistent UI over time?',
              'Tokens, components, docs, process',
            ],
          ],
        },
        { kind: 'h', text: 'Benefits, and when you need one' },
        {
          kind: 'list',
          items: [
            'Consistency: the same button looks and behaves the same on every screen.',
            'Speed: nobody redesigns or recodes problems that are already solved.',
            'Quality in one place: fix an accessibility bug in a component once, and every screen that uses it gets the fix.',
            "Easier communication: when a designer says 'secondary button, small', the developer knows exactly what that means.",
          ],
        },
        {
          kind: 'p',
          text: "A small personal project or a two-week prototype rarely needs a full design system. A few CSS variables and a few shared components are enough. Signs that you should invest seriously: several teams work on one product, several products share one brand, screens start to drift apart (five different 'primary' blues), or the same component is rewritten again and again.",
        },
        {
          kind: 'note',
          text: 'Common mistake: drawing hundreds of components before anyone uses them. Good design systems usually grow out of real, shipped screens. Start with an interface inventory: screenshot every button, input and card you already have, group the duplicates, then standardise step by step.',
        },
        {
          kind: 'example',
          title: 'GOV.UK Design System',
          text: "The UK government's design system is a good model to study. It publishes styles, components and patterns, and each pattern explains the user research behind it. New components go through a public contribution process and are reviewed by a working group before they are added. Other well-known public systems worth reading are Material Design (Google), Carbon (IBM), Polaris (Shopify), Fluent (Microsoft), Primer (GitHub) and the Atlassian Design System.",
        },
      ],
      takeaways: [
        'Design system = principles + tokens + components + patterns + docs + governance.',
        'A component library is one part, not the whole system.',
        'Grow the system from real screens instead of designing everything up front.',
        'Small teams can start small: a few tokens and a few shared components.',
      ],
      interview: [
        {
          question: "What's the difference between a component library and a design system?",
          answer:
            'A component library is code: reusable UI pieces like Button or Modal, usually shipped as a package. A design system is wider. It includes the design decisions behind those components (tokens for colour, type and spacing), usage guidelines, patterns for common flows, and a process for changing and releasing it. The key difference is ownership and guidance. A library tells you how to render a button. A design system also tells you when to use a primary versus a secondary button, how the button should read to a screen reader, and how to request a new variant. Without docs and governance, a library slowly drifts and teams fork it.',
        },
        {
          question: 'How would you decide whether a team needs a design system?',
          answer:
            'I would look for evidence of pain, not start from the idea. Signals: several teams or products shipping UI under one brand, visible inconsistency like many slightly different buttons or colours, the same components rebuilt in several repos, and slow design-to-dev handoff. If the product is one small team with a few screens, I would start lighter: shared CSS variables and a handful of components in the app itself. A full system has real cost: maintainers, docs, versioning, migrations. So I would start with an interface inventory, show the duplication to stakeholders, and grow the system from the most reused pieces.',
        },
        {
          question: 'How would you start a design system for an existing product?',
          answer:
            'First, an interface inventory: collect every button, input, colour and font size currently in production. That usually reveals duplicates, like fifteen greys. Second, define a small token set: colour, type scale and spacing, and map existing values onto it. Third, pick the few components with the highest reuse and the most bugs, typically Button, Input, Select and Modal, and build them well, including accessibility and documentation. Then migrate real screens to them, one area at a time, and measure adoption. I would avoid a big-bang rewrite. Shipping a few good components that people actually use builds trust faster than a large library nobody has adopted.',
        },
      ],
    },
    {
      slug: 'visual-design-basics',
      title: 'Visual design basics',
      summary:
        'You will learn the core visual principles that make an interface readable and ordered, which every design system decision builds on.',
      blocks: [
        {
          kind: 'p',
          text: 'Tokens and components are only tools. What makes an interface easy to use is how you arrange information on the screen. The principles below are not personal taste. They come from how human eyes and brains process images.',
        },
        { kind: 'h', text: 'Visual hierarchy: what to read first' },
        {
          kind: 'p',
          text: 'Visual hierarchy is how you tell users what to look at first, second and last. Your main tools are size, font weight, colour, contrast, position and whitespace. A good screen usually has one main focal point, such as one primary action button. Everything else steps back.',
        },
        {
          kind: 'diagram',
          layout: 'hub',
          caption: 'Tools for building visual hierarchy',
          center: { label: 'Hierarchy' },
          around: [
            { label: 'Size', detail: 'bigger first' },
            { label: 'Weight', detail: 'bold stands out' },
            { label: 'Contrast', detail: 'dark on light' },
            { label: 'Position', detail: 'top left first' },
            { label: 'Whitespace', detail: 'isolates focus' },
          ],
        },
        {
          kind: 'p',
          text: 'A quick check is the squint test. Squint at the screen until it blurs. Whatever still stands out is what users notice first. If everything stands out equally, the screen has no hierarchy.',
        },
        {
          kind: 'list',
          items: [
            'Contrast: clear differences between elements separate important from secondary. Too little contrast and everything blends; contrast everywhere tires the eye.',
            "Alignment: elements that line up on a few shared edges feel tidy. Items off by a few pixels make a screen feel 'wrong' even when people cannot say why.",
            "Proximity: related things sit close together, unrelated things sit further apart. A field's label should be closer to its own input than to the input above it.",
            'Repetition: the same kind of information uses the same styling everywhere. This is the whole reason design systems exist.',
            'Whitespace: empty space is not wasted space. It groups content, creates rhythm and makes focal points stronger.',
          ],
        },
        { kind: 'h', text: 'Gestalt: the brain groups things for you' },
        {
          kind: 'p',
          text: 'Gestalt psychology describes how the brain sees separate elements as one whole. Knowing a few Gestalt principles lets you create groups without adding boxes and borders.',
        },
        {
          kind: 'list',
          items: [
            'Proximity: elements that are close together are seen as a group.',
            'Similarity: elements with the same colour, shape or size are seen as the same kind. That is why links should not look like plain text.',
            'Common region: elements inside the same background or card belong together.',
            'Continuity: the eye follows lines and curves, so a list on one straight edge is easier to scan.',
            'Closure: the brain completes missing parts of a shape, which is why minimal icons still read.',
            'Figure-ground: the eye separates an object from its background, as with a modal over a dark overlay.',
          ],
        },
        {
          kind: 'note',
          text: 'Common developer mistake: using lines and borders to separate everything. Try whitespace and a subtle background first. The screen usually looks much calmer, and the groups are still clear.',
        },
        {
          kind: 'example',
          title: 'Cleaning up a settings page',
          text: "Imagine a settings page where every field sits in its own bordered box, all with 16px gaps, and three buttons in the same blue. Users cannot tell which fields belong together or which button saves. The fix uses only these principles: remove most borders, put 8px between a label and its input, 24px between fields, and 48px between sections with a clear heading. Make 'Save' the only filled button and turn the others into secondary or text buttons. Nothing new was added, yet the page becomes easier to scan.",
        },
        { kind: 'h', text: 'From principles to a system' },
        {
          kind: 'p',
          text: 'A design system turns these principles into limited choices. Instead of letting each person pick 13px or 17px of spacing, the system offers one spacing scale. Instead of ten font sizes, it offers a type scale with five to eight steps. Limiting choices is the simplest way to keep hierarchy, alignment and repetition consistent when many people work on the same product. The next lessons cover each of those scales.',
        },
      ],
      takeaways: [
        'Each screen should have one main focal point; use the squint test to check.',
        'Proximity and whitespace group content better than lines and borders.',
        'Gestalt explains why users group things that are close or similar.',
        'A design system keeps principles consistent by limiting choices.',
      ],
      interview: [
        {
          question: 'How do you create visual hierarchy without adding more colours?',
          answer:
            'I would lean on size, weight, spacing and position first. A larger, bolder heading with more space above it already reads as more important. Secondary text can use a lighter grey from the existing palette instead of a new colour. I would also reduce competition: if three buttons are filled, make only the primary action filled and the others outlined or text-style. Whitespace is powerful too; isolating an element draws attention to it. Then I check with a squint test or by blurring a screenshot. Adding colour is usually the last tool, because colour also carries meaning like error or success, and overusing it weakens that meaning.',
        },
        {
          question: 'A designer says a screen feels cluttered. What would you look at?',
          answer:
            'I would check four things. First, inconsistent spacing: random gaps break grouping, so I map them to the spacing scale and make gaps inside a group smaller than gaps between groups. Second, too many borders and boxes; often whitespace or a subtle background does the job. Third, alignment: elements on different left edges create visual noise, so I align to a few shared edges. Fourth, competing emphasis: too many bold items, colours or filled buttons. I would also question the content itself, because sometimes the real fix is removing or hiding information that most users do not need.',
        },
        {
          question: 'Why do Gestalt principles matter for component design?',
          answer:
            "Because users read structure before they read words. If a form label sits equally between two inputs, proximity makes it ambiguous, so the Input component should build in a small, fixed gap between label and field. Similarity means interactive elements need a consistent look; if a link looks like body text, people miss it. Common region explains why a Card component works: the shared background tells users that the title, image and actions belong together. Baking these rules into components and spacing tokens means every team gets correct grouping by default, instead of relying on each developer's eye.",
        },
      ],
    },
    {
      slug: 'design-tokens',
      title: 'Design tokens',
      summary:
        'You will understand what design tokens are, how to split them into primitive, semantic and component tiers, and how to name and store them for many platforms.',
      blocks: [
        {
          kind: 'p',
          text: 'A design token is a design decision with a name, stored as data. Instead of writing `#2563eb` in fifty places, you name it `color.blue.600` and refer to the name. To change the colour, you edit one place. Tokens are the bridge between design files and code: the same name appears in Figma, in CSS, and in iOS or Android apps.',
        },
        { kind: 'h', text: 'Three tiers of tokens' },
        {
          kind: 'diagram',
          layout: 'layers',
          caption: 'Each tier points to the one below it',
          layers: [
            { label: 'Component', detail: 'button.primary.bg' },
            { label: 'Semantic', detail: 'color.action.primary' },
            { label: 'Primitive', detail: 'color.blue.600' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Primitive tokens (also called global, base or reference tokens): raw values with no usage meaning. For example `blue.600`, `space.4`, `radius.md`. This is your palette and your raw scales.',
            'Semantic tokens (also called alias or system tokens): give a purpose and point to a primitive. For example `color.action.primary` points to `blue.600`, and `color.text.muted` points to `gray.500`. Most UI code should use this tier.',
            'Component tokens: specific to one component and point to a semantic token. For example `button.primary.bg` points to `color.action.primary`. Useful in large systems that need fine control per component, but optional.',
          ],
        },
        {
          kind: 'p',
          text: 'The big win of the semantic tier is theming. For dark mode, `color.text.default` simply points to a different primitive. Components do not need to know which theme is active.',
        },
        { kind: 'h', text: 'Naming tokens' },
        {
          kind: 'p',
          text: "Token names usually read from general to specific: category, group, role, variant, state. For example `color.background.surface`, `color.border.danger`, `color.action.primary.hover`. Semantic names describe purpose ('danger', 'muted'), not value ('red', 'light-gray'), because values change but purpose does not.",
        },
        {
          kind: 'note',
          text: 'Common mistake: naming semantic tokens after colours, like `color.text.blue`. When the brand moves to purple, the name becomes a lie, but nobody dares rename it. Keep concrete colour names in the primitive tier only.',
        },
        { kind: 'h', text: 'Storing tokens: JSON, CSS variables, Style Dictionary' },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'One source of tokens, many platform outputs',
          steps: [
            { label: 'Design tool', detail: 'Figma variables' },
            { label: 'Token JSON', detail: 'source of truth' },
            { label: 'Build tool', detail: 'Style Dictionary' },
            { label: 'Platform code', detail: 'CSS, Swift, XML' },
          ],
        },
        {
          kind: 'p',
          text: "Tokens are often kept in JSON as the source, then a build tool converts them into each platform's format: CSS custom properties (CSS variables), Swift, Android XML, or TypeScript constants. Style Dictionary is a popular open-source tool for this. The W3C Design Tokens Community Group wrote a shared JSON format, with a first stable version named 2025.10, so design tools and build tools can read the same file. In this format, properties start with `$`, such as `$value` and `$type`, and a reference to another token uses curly braces.",
        },
        {
          kind: 'code',
          lang: 'json',
          code: `{
  "color": {
    "blue": {
      "600": {
        "$type": "color",
        "$value": {
          "colorSpace": "srgb",
          "components": [0.145, 0.388, 0.922],
          "hex": "#2563eb"
        }
      }
    },
    "action": {
      "primary": { "$type": "color", "$value": "{color.blue.600}" }
    }
  },
  "space": {
    "4": { "$type": "dimension", "$value": { "value": 16, "unit": "px" } }
  }
}`,
        },
        {
          kind: 'p',
          text: 'On the web, the end result is usually CSS variables. The semantic tier refers to the primitive tier with `var()`, so switching a theme only means overriding a few variables.',
        },
        {
          kind: 'code',
          lang: 'css',
          code: `:root {
  /* primitive */
  --blue-600: #2563eb;
  --gray-900: #111827;
  --gray-50: #f9fafb;
  --space-4: 1rem;

  /* semantic */
  --color-action-primary: var(--blue-600);
  --color-text-default: var(--gray-900);
  --color-bg-surface: var(--gray-50);
}

.button {
  padding: var(--space-4);
  background: var(--color-action-primary);
}`,
        },
        {
          kind: 'example',
          title: 'Material Design 3 token classes',
          text: "Material 3 uses three classes of tokens that match the tiers above. Reference tokens hold raw values, such as `md.ref.palette.primary40`. System tokens give roles, such as `md.sys.color.primary`. Component tokens apply roles to parts of a component. Because components read system tokens, Material can generate a whole new colour theme without touching component code. The idea of design tokens itself was popularised earlier by Salesforce's Lightning Design System team.",
        },
        {
          kind: 'p',
          text: 'If you are just starting, one CSS file with two tiers of variables is enough. Add JSON and Style Dictionary when you really need to ship tokens to several platforms or sync with a design tool.',
        },
      ],
      takeaways: [
        'A token is a named design decision shared by design and code.',
        'Primitives hold raw values, semantic tokens give purpose, component tokens are optional.',
        'Name semantic tokens by purpose, not by value.',
        'Keep JSON as the source; tools like Style Dictionary generate CSS and other platforms.',
      ],
      interview: [
        {
          question: 'Why have both primitive and semantic tokens? Is that not extra indirection?',
          answer:
            'It is indirection, but it pays for itself. Primitives describe what values exist: the palette and the scales. Semantic tokens describe what a value is for: text, background, danger, primary action. Components should use semantic tokens. Then theming, dark mode, or a rebrand becomes a remapping of semantic tokens to different primitives, with no component changes. It also guides people: a developer picking `color.text.muted` makes a better choice than one picking `gray.500` and hoping it is right. The cost is a bigger token set to document, so I keep the semantic layer small and add component tokens only when a component genuinely needs to diverge.',
        },
        {
          question: 'How would you keep tokens in sync between Figma and code?',
          answer:
            'Pick one source of truth and automate everything downstream. A common setup is to define tokens as Figma variables or with a plugin like Tokens Studio, export them to JSON in a repository, and run Style Dictionary in CI to generate CSS variables, TypeScript constants and mobile formats. Changes go through pull requests, so they are reviewed and versioned like code. Matching names on both sides matters as much as tooling. I would also add a check that fails the build if code uses raw hex values instead of tokens, so drift is caught early rather than found during a redesign.',
        },
        {
          question: 'How do you name design tokens?',
          answer:
            'I use a predictable structure from general to specific, for example category, concept, role, variant, state: `color.background.surface`, `color.action.primary.hover`. Primitive names can describe the value, like `blue.600` or `space.4`. Semantic names must describe purpose, like `danger` or `muted`, never `red` or `light`, because values change during rebrands or in dark mode. I avoid encoding a specific component in a semantic name unless it is a component token. I also keep the vocabulary small and documented, so people can guess a token name correctly without searching. Consistent naming also makes automated linting and codemods much easier.',
        },
      ],
    },
    {
      slug: 'typography',
      title: 'Typography',
      summary:
        'You will learn how to build a type scale, choose line height, line length and font pairs, and make text responsive with `clamp()`.',
      blocks: [
        {
          kind: 'p',
          text: 'Most of a software interface is text. Good typography (the craft of setting text) makes content easy to read and creates clear hierarchy with almost no decoration. In a design system, typography is packaged as a fixed type scale and a few named text styles.',
        },
        { kind: 'h', text: 'A type scale based on a ratio' },
        {
          kind: 'p',
          text: 'A type scale is the set of font sizes you are allowed to use. A popular method is a modular scale: choose a base size (often 16px for body text) and multiply it again and again by a fixed ratio. A small ratio gives sizes close together, which suits dense app interfaces. A large ratio gives dramatic headings, which suits marketing pages and articles.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Building a type scale',
          steps: [
            { label: 'Base size', detail: 'e.g. 16px' },
            { label: 'Ratio', detail: 'e.g. 1.25' },
            { label: 'Scale steps', detail: '16, 20, 25, 31' },
            { label: 'Round', detail: 'easy numbers' },
            { label: 'Named styles', detail: 'body, title' },
          ],
        },
        {
          kind: 'table',
          head: ['Ratio', 'Name', 'Steps from 16px'],
          rows: [
            ['1.125', 'Major second', '16, 18, 20.25, 22.78'],
            ['1.2', 'Minor third', '16, 19.2, 23.04, 27.65'],
            ['1.25', 'Major third', '16, 20, 25, 31.25'],
            ['1.333', 'Perfect fourth', '16, 21.33, 28.43, 37.9'],
          ],
        },
        {
          kind: 'p',
          text: 'In practice, teams round the results to friendly numbers. The scale does not need to be mathematically perfect. What matters is a limited number of steps that are clearly different from each other.',
        },
        { kind: 'h', text: 'Line height, letter spacing and line length' },
        {
          kind: 'list',
          items: [
            'Line height: body text usually reads well between 1.4 and 1.6. Large headings need tighter line height, around 1.1 to 1.3, or the lines look disconnected.',
            'Letter spacing: leave body text at the default. Very large headings can be tightened slightly. Small uppercase labels read better with a little extra spacing.',
            'Line length: about 45 to 75 characters per line is the common advice for long text. `max-width: 65ch` is a simple way to cap it.',
            'Font weight: two or three weights are enough, for example 400 for body, 600 for emphasis and 700 for headings. Too many weights blur the hierarchy.',
          ],
        },
        { kind: 'h', text: 'Choosing and pairing fonts' },
        {
          kind: 'p',
          text: 'For app interfaces, one good sans-serif family with several weights often covers everything. If you pair two fonts, give them clearly different roles, such as a serif for headings and a sans-serif for body, rather than two sans-serifs that look almost the same. If your product supports languages with many diacritics, such as Vietnamese, check that the font covers every character and that stacked accents do not collide at tight line heights.',
        },
        {
          kind: 'example',
          title: 'The Material 3 type scale',
          text: "Material 3 defines five type roles: display, headline, title, body and label. Each role has a large, medium and small size, giving fifteen named styles. Teams pick a style by its role, such as `title-medium`, not by a pixel size. This is the same idea as semantic colour tokens applied to text. IBM's Carbon system takes a similar approach and pairs it with its own open-source font family, IBM Plex.",
        },
        { kind: 'h', text: 'Responsive type with clamp()' },
        {
          kind: 'p',
          text: 'The function `clamp(min, preferred, max)` lets a font size grow with the screen width but never go below the minimum or above the maximum. The preferred value should combine `rem` with `vw`, so the text still grows when the user zooms the browser.',
        },
        {
          kind: 'code',
          lang: 'css',
          code: `:root {
  --font-size-body: 1rem;
  --font-size-h3: 1.25rem;
  --font-size-h2: clamp(1.5rem, 1.2rem + 1.2vw, 2rem);
  --font-size-h1: clamp(1.875rem, 1.3rem + 2.4vw, 3rem);
  --line-height-body: 1.5;
  --line-height-heading: 1.2;
}

body {
  font-size: var(--font-size-body);
  line-height: var(--line-height-body);
}

h1 {
  font-size: var(--font-size-h1);
  line-height: var(--line-height-heading);
}

.prose {
  max-width: 65ch;
}`,
        },
        {
          kind: 'note',
          text: 'Common mistake: sizing text with `vw` only, like `font-size: 4vw`. When the user zooms, `vw` does not change, so the text does not get bigger. That is an accessibility problem. Always include a `rem` part in the formula.',
        },
      ],
      takeaways: [
        'Use a fixed type scale with a limited number of steps, often built from a ratio.',
        'Body line height around 1.4 to 1.6; headings tighter.',
        'Keep lines around 45 to 75 characters, for example with `max-width: 65ch`.',
        'Use `clamp()` with `rem` plus `vw` so text scales and still zooms.',
        'Name text styles by role, not by pixel size.',
      ],
      interview: [
        {
          question: 'How would you set up typography tokens for a design system?',
          answer:
            'I would start with primitives: font families, a font-size scale, a few weights and line heights. Then I would define semantic text styles by role, such as `display`, `heading-lg`, `body`, `body-sm` and `label`, each combining size, weight, line height and sometimes letter spacing. Components use the role styles, never raw sizes. I would keep the scale small, maybe six to eight sizes, and round values to easy numbers. For responsive behaviour, only the larger headings would use `clamp()`; body text usually stays fixed. I would document the intended use of each style so people do not pick a heading style just because it looks the right size.',
        },
        {
          question: 'What are the accessibility concerns with typography?',
          answer:
            "Several. Text must keep enough contrast against its background: 4.5:1 for normal text at WCAG AA. Sizes should use `rem` so they respect the user's browser font setting and zoom; text sized only with `vw` breaks zoom. Layouts should survive text resizing up to 200% and user overrides of line height and letter spacing, so components should not use fixed heights that clip text. Long lines and very tight line height hurt readability, especially for people with dyslexia. Finally, headings should use real heading elements in order, because screen reader users navigate by headings, and visual size alone does not carry that structure.",
        },
        {
          question: 'Explain how clamp() works for fluid type and its pitfalls.',
          answer:
            '`clamp(min, preferred, max)` returns the preferred value but limits it between min and max. For fluid type, the preferred value is usually something like `1.2rem + 1.2vw`, so the size grows with viewport width. The `rem` part matters: if you use only `vw`, browser zoom does not enlarge the text, which fails users who rely on zoom. Another pitfall is a max that is too small relative to the min, so the text cannot reach 200% when zoomed. I would also avoid fluid sizing for body text in dense app UIs, because predictable sizes make layouts easier to test. Fluid type works best for large headings.',
        },
      ],
    },
    {
      slug: 'spacing-grid-layout',
      title: 'Spacing, grid and layout',
      summary:
        'You will learn how to build a spacing scale on a 4/8pt system, use layout grids and breakpoints, and choose between Flexbox and CSS Grid.',
      blocks: [
        {
          kind: 'p',
          text: 'Spacing gets little attention, but it has a huge effect on whether an interface feels professional. When everyone picks spacing by feel, screens quickly look messy. A design system solves this with a spacing scale and a shared layout grid.',
        },
        { kind: 'h', text: 'The 4/8pt system and a spacing scale' },
        {
          kind: 'p',
          text: 'An 8pt system means every spacing value and size is a multiple of 8: 8, 16, 24, 32 and so on. Many systems add a 4 step for small details, such as the gap between an icon and its text. The reasons are practical: multiples of 8 scale cleanly on common screen densities, they are easy to remember, and two people working separately still get matching results.',
        },
        {
          kind: 'p',
          text: 'The scale should not be fully linear. Small values need fine steps (4, 8, 12, 16). Large values need wide steps (32, 48, 64, 96). The eye easily sees the difference between 4px and 8px, but not between 88px and 96px.',
        },
        {
          kind: 'code',
          lang: 'css',
          code: `:root {
  --space-1: 0.25rem; /* 4px */
  --space-2: 0.5rem; /* 8px */
  --space-3: 0.75rem; /* 12px */
  --space-4: 1rem; /* 16px */
  --space-6: 1.5rem; /* 24px */
  --space-8: 2rem; /* 32px */
  --space-12: 3rem; /* 48px */
  --space-16: 4rem; /* 64px */
}

.card {
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}`,
        },
        {
          kind: 'diagram',
          layout: 'layers',
          caption: 'Spacing gets smaller from the outside in',
          layers: [
            { label: 'Page', detail: 'outer margins' },
            { label: 'Grid', detail: 'columns, gutters' },
            { label: 'Sections', detail: 'large gaps' },
            { label: 'Components', detail: 'inner padding' },
            { label: 'Elements', detail: 'small gaps' },
          ],
        },
        {
          kind: 'note',
          text: 'Tip: space inside a group must be smaller than space between groups. If a heading sits 24px from its paragraph and also 24px from the section above, readers cannot tell where the heading belongs. This is the proximity principle from lesson 2.',
        },
        { kind: 'h', text: 'Grids, columns and gutters' },
        {
          kind: 'p',
          text: "A layout grid splits the width of the screen into columns. Gutters are the gaps between columns; margins are the space at the outer edges. A 12-column grid is common because 12 divides evenly by 2, 3, 4 and 6. Material Design's classic responsive layout grid used 4 columns on phones, 8 on tablets and 12 on large screens. A grid keeps elements aligned on the same edges across different screen sizes.",
        },
        {
          kind: 'list',
          items: [
            'A breakpoint is a screen width where the layout changes. For example, Tailwind CSS uses 640, 768, 1024, 1280 and 1536px by default.',
            'Choose breakpoints based on content (where the layout starts to break or lines get too long), not on one specific phone model.',
            'Work mobile-first: write CSS for small screens first, then add `min-width` media queries for larger screens.',
          ],
        },
        {
          kind: 'example',
          title: 'Carbon and the 2x Grid',
          text: "IBM's Carbon Design System uses a layout system it calls the 2x Grid. On large screens it has 16 columns, and its spacing and sizes are based on multiples of 8, with smaller steps for fine detail. Because components and page layouts share the same units, a card designed by one team lines up with a table designed by another. This is exactly what a shared spacing scale is for.",
        },
        { kind: 'h', text: 'Flexbox or CSS Grid' },
        {
          kind: 'p',
          text: 'Flexbox works in one direction: a row or a column. It suits toolbars, button groups and aligning an icon with text. CSS Grid works in two directions at once. It suits page layouts, card grids and multi-column forms. A simple rule: if you care about items lining up in both rows and columns, use Grid. If you just need items in a line that can grow and shrink, use Flexbox. Both support the `gap` property, so prefer `gap` over margins on each child.',
        },
        {
          kind: 'code',
          lang: 'css',
          code: `.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--space-6);
}`,
        },
        { kind: 'h', text: 'Density' },
        {
          kind: 'p',
          text: 'Density is how tightly packed an interface is. A data table for expert users often needs a compact mode, while a consumer app needs more breathing room. If component spacing uses tokens, you can offer density modes by changing token values for one area of the page, instead of rewriting components.',
        },
      ],
      takeaways: [
        'Use a spacing scale in multiples of 4 or 8, fine at the small end and wide at the large end.',
        'Space inside a group is smaller than space between groups.',
        'Use Grid for two-dimensional layout and Flexbox for one dimension; prefer `gap`.',
        'Choose breakpoints by content and write CSS mobile-first.',
      ],
      interview: [
        {
          question: 'Why do many design systems use an 8pt grid?',
          answer:
            'Mainly for consistency and fewer decisions. If every spacing value is a multiple of 8, with 4 for small details, designers and developers pick from a short list instead of inventing values, so separate teams produce screens that line up. Multiples of 8 also scale cleanly on common screen densities, so values rarely land on half pixels. It is easy to remember and easy to lint. The 8 itself is not magic; some systems use 4 or 6 as their base. The real value is having one agreed scale, encoded as tokens, that components and layouts both use.',
        },
        {
          question: 'When would you use CSS Grid instead of Flexbox?',
          answer:
            'Flexbox is one-dimensional. It is ideal for laying items along a row or column and letting them grow or shrink, like a toolbar, a button group or a media object. CSS Grid is two-dimensional. I use it when items must align across both rows and columns, like a page shell, a card gallery or a form with label and input columns. Grid also lets the container define the layout, so children stay simple. A practical example is `repeat(auto-fill, minmax(16rem, 1fr))` for a responsive card grid with no media queries. In real components I often combine them: Grid for the outer layout, Flexbox inside each cell.',
        },
        {
          question: 'How would you support compact and comfortable density in a component library?',
          answer:
            'I would make every component\'s padding, gaps and heights come from spacing tokens, never hard-coded values. Then density becomes a theme: a `data-density="compact"` attribute on a container overrides a few tokens, such as control height and cell padding, using CSS variables. Components inherit the new values automatically. I would limit it to two or three modes and test each one, because touch targets must still meet minimum sizes in compact mode. I would also be careful with typography: density usually changes spacing, not font size, so text stays readable.',
        },
      ],
    },
    {
      slug: 'color-and-theming',
      title: 'Color and theming',
      summary:
        'You will learn how to build a palette with shades, assign semantic roles, check contrast against WCAG, and do dark mode properly.',
      blocks: [
        {
          kind: 'p',
          text: 'Colour is the easiest part of a design system to get wrong. It is easy to end up with too many colours, too little contrast, or a theme that breaks when dark mode arrives. The durable approach separates two jobs: build a base palette, then assign roles to colours.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'From one brand colour to working themes',
          steps: [
            { label: 'Brand colour', detail: 'one source' },
            { label: 'Palette', detail: 'shades 50–900' },
            { label: 'Semantic roles', detail: 'text, bg, danger' },
            { label: 'Themes', detail: 'light and dark' },
          ],
        },
        { kind: 'h', text: 'Building a palette of shades' },
        {
          kind: 'p',
          text: 'Each base colour (grey, brand, red, yellow, green) is expanded into a range of shades, usually numbered from 50 (lightest) to 900 or 950 (darkest). Grey is often the most important range, because most of an interface is background, text and borders. A useful trick is to tint your greys slightly with the brand hue so the interface feels unified.',
        },
        {
          kind: 'p',
          text: 'When you build shades yourself, work in a colour space like OKLCH rather than HSL. In HSL, yellow and blue with the same lightness value look very different to the eye. OKLCH is designed so lightness matches perception more closely, so shade 500 of different colours looks more even.',
        },
        { kind: 'h', text: 'Semantic roles' },
        {
          kind: 'table',
          head: ['Role', 'Example token', 'Used for'],
          rows: [
            ['Background', '`color.bg.default`, `color.bg.subtle`', 'Page, cards, secondary areas'],
            [
              'Text',
              '`color.text.default`, `color.text.muted`',
              'Main text, secondary text, captions',
            ],
            ['Border', '`color.border.default`', 'Input borders, dividers'],
            ['Action', '`color.action.primary`', 'Primary buttons, links, interactive elements'],
            ['Success', '`color.feedback.success`', 'Completed actions, valid states'],
            ['Warning', '`color.feedback.warning`', 'Needs attention but not an error'],
            ['Danger', '`color.feedback.danger`', 'Errors, destructive actions like delete'],
            ['Info', '`color.feedback.info`', 'Hints, neutral messages'],
          ],
        },
        { kind: 'h', text: 'Contrast and WCAG' },
        {
          kind: 'list',
          items: [
            'Normal text needs a contrast ratio of at least 4.5:1 against its background to meet WCAG level AA.',
            'Large text (at least 18pt, or 14pt bold, roughly 24px or 18.66px bold) needs at least 3:1.',
            'Meaningful UI parts and graphics, such as input borders, icons that carry meaning, and focus rings, need at least 3:1 against what is around them.',
            'Level AAA asks for 7:1 for normal text, often used for long reading content.',
          ],
        },
        {
          kind: 'note',
          text: 'Do not judge contrast by eye. A bright blue can look strong, yet white text on it may not reach 4.5:1. Measure with a tool such as the WebAIM Contrast Checker or your browser DevTools, and record the measured ratio for each token pair in your docs.',
        },
        {
          kind: 'p',
          text: 'Colour must never be the only signal. Many people have some form of colour vision deficiency, and many use screens in bright sunlight. An invalid input should have a red border plus an icon and a text message. A chart should separate lines with dashes or labels, not only colour.',
        },
        { kind: 'h', text: 'Dark mode done right' },
        {
          kind: 'p',
          text: 'Dark mode is not inverted colours. Pure white text on pure black can feel harsh, so many systems use a very dark grey background and slightly softer text. Shadows are hard to see on dark backgrounds, so elevation is often shown with slightly lighter surfaces instead. Saturated brand colours usually need a lighter shade to keep enough contrast. Thanks to the semantic tier, you only override variable values; components stay the same.',
        },
        {
          kind: 'code',
          lang: 'css',
          code: `:root {
  --color-bg-default: #ffffff;
  --color-text-default: #111827;
  --color-action-primary: #2563eb;
  color-scheme: light;
}

[data-theme='dark'] {
  --color-bg-default: #111318;
  --color-text-default: #e5e7eb;
  --color-action-primary: #60a5fa;
  color-scheme: dark;
}

body {
  background: var(--color-bg-default);
  color: var(--color-text-default);
}`,
        },
        {
          kind: 'example',
          title: 'Material You and GitHub Primer',
          text: "Material 3 can generate a full theme from one source colour, for example taken from the user's wallpaper on Android. It builds tonal palettes with tones from 0 to 100 and maps them to roles like `primary` and `on-primary`. Because the roles have contrast built in, the result stays readable whatever colour is chosen. GitHub's Primer system goes further on accessibility: besides light and dark, GitHub offers high-contrast and colour-blind-friendly themes, which work because components only use functional colour tokens.",
        },
      ],
      takeaways: [
        'Separate the base palette (shades 50 to 900) from semantic roles.',
        'Normal text needs 4.5:1; large text and UI parts need 3:1.',
        'Never use colour as the only signal; add icons, text or patterns.',
        'Dark mode is a separate set of token values, not inverted colours.',
      ],
      interview: [
        {
          question: 'How would you implement dark mode in a component library?',
          answer:
            "I would build it on semantic tokens exposed as CSS variables. Components only use roles like `--color-bg-default` or `--color-text-muted`. A light and a dark theme each map those roles to palette values, and a `data-theme` attribute or the `prefers-color-scheme` media query chooses which set applies. I would also set the `color-scheme` property so native controls and scrollbars match. Dark values need their own design work: softer text, lighter surfaces for elevation, and adjusted brand shades, each checked for contrast. I would store the user's choice, apply it before first paint to avoid a flash of the wrong theme, and test every component in both themes, ideally with visual regression tests.",
        },
        {
          question: 'Explain WCAG contrast requirements.',
          answer:
            'WCAG measures contrast as a ratio of relative luminance, from 1:1 to 21:1. At level AA, normal text needs at least 4.5:1 against its background, and large text, meaning 18pt or 14pt bold and above, needs 3:1. Since WCAG 2.1 there is also a non-text rule: UI components and meaningful graphics, like input borders, icons and focus indicators, need 3:1 against adjacent colours. Level AAA raises text to 7:1 and large text to 4.5:1. Disabled controls are exempt, but I would still keep them readable. In practice I check every semantic token pair with a tool and document the ratio, so teams do not have to re-check.',
        },
        {
          question:
            'A designer wants light grey placeholder-style text for secondary content. How do you respond?',
          answer:
            'I would agree with the goal, which is lower emphasis, but check the actual contrast. Very light grey often falls below 4.5:1, which fails WCAG AA and is hard to read for many people, especially on poor screens or in sunlight. I would propose the lightest grey from our palette that still passes, and suggest other ways to lower emphasis: a smaller size, normal weight, or more distance from the main content. If we have a `color.text.muted` token, it should already be the tested answer. Showing the measured ratio usually ends the debate quickly, because it is a requirement, not a taste question.',
        },
      ],
    },
    {
      slug: 'component-architecture',
      title: 'Component architecture',
      summary:
        'You will learn to break interfaces down with atomic design and to design clear component APIs: props, variants, composition, controlled state and headless components.',
      blocks: [
        {
          kind: 'p',
          text: 'Components are the part of a design system that developers touch most. A good component does not only look right. It also has an API (the props it accepts) that is predictable, hard to misuse, and flexible enough for reasonable cases.',
        },
        { kind: 'h', text: 'Atomic design' },
        {
          kind: 'p',
          text: 'Brad Frost proposed atomic design as a way to think about interfaces in five levels, borrowed from chemistry. It is a mental model, not a required folder structure.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Atomic design: small parts combine into pages',
          steps: [
            { label: 'Atoms', detail: 'button, input' },
            { label: 'Molecules', detail: 'search field' },
            { label: 'Organisms', detail: 'header, table' },
            { label: 'Templates', detail: 'page layout' },
            { label: 'Pages', detail: 'real content' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Atoms: the smallest pieces, such as a button, an input, a label or an icon.',
            'Molecules: a few atoms that work together, such as a search field made of an input and a button.',
            'Organisms: larger sections, such as a header, a product card or a data table.',
            'Templates: page layouts with slots for content.',
            'Pages: templates filled with real content, where you check whether the design survives real data.',
          ],
        },
        { kind: 'h', text: 'Designing an API: props, variants, sizes' },
        {
          kind: 'list',
          items: [
            "Variants describe a role, not a look: `variant: 'danger'` is better than `color: 'red'`.",
            "Limit choices with TypeScript union types, such as `size: 'sm' | 'md' | 'lg'`, so the editor suggests values and catches mistakes.",
            'Set sensible defaults so the most common case needs no props at all.',
            'Accept native HTML attributes (`onClick`, `type`, `aria-*`) instead of inventing new names for them.',
            'Forward the ref so users can focus or measure the element: use `forwardRef` in React 18; in React 19, `ref` is a normal prop.',
          ],
        },
        {
          kind: 'code',
          lang: 'tsx',
          code: `import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const classes = ['btn', 'btn--' + variant, 'btn--' + size, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {children}
    </button>
  );
}`,
        },
        {
          kind: 'p',
          text: "Notice that `type` defaults to `button`. Inside a form, a `button` element defaults to `submit`, a classic bug where clicking 'Cancel' submits the form.",
        },
        { kind: 'h', text: 'Composition, slots and controlled state' },
        {
          kind: 'p',
          text: "When a component collects props like `showIcon`, `iconPosition`, `headerTitle` and `footerButtons`, it is time to switch to composition. Instead of passing everything through props, let users place content into 'slots': `Card.Header`, `Card.Body`, `Card.Footer`, or accept `children` and ReactNode props like `startIcon`.",
        },
        {
          kind: 'p',
          text: "Components with internal state (inputs, tabs, accordions) should support two modes. Controlled: the parent owns the state and passes `value` and `onChange`. Uncontrolled: the component keeps its own state, and the parent only passes a starting value with `defaultValue`. This is how React's own `input` works, and your components should follow the same convention.",
        },
        {
          kind: 'note',
          text: 'A headless component provides behaviour and accessibility (keyboard handling, focus, ARIA attributes) but no styling. Radix Primitives, React Aria and Headless UI are examples. Building on headless components lets you skip the hardest parts, like Dialog, Menu and Combobox, and focus on your own styles.',
        },
        {
          kind: 'example',
          title: 'shadcn/ui',
          text: "shadcn/ui is a popular example of the headless approach. Instead of installing a styled package, you copy each component's source into your own project. The behaviour comes from a headless library (originally Radix Primitives), and the styling uses Tailwind CSS classes and CSS variables that you own and can edit. The trade-off: you get full control, but you also own the updates, because there is no package version to bump.",
        },
      ],
      takeaways: [
        'Atomic design is a five-level mental model, not a folder rule.',
        'Name variants by role, limit options with union types, and choose good defaults.',
        'Too many configuration props is a sign you need composition.',
        'Stateful components should support both controlled and uncontrolled use.',
        'Consider a headless base for complex interactive components.',
      ],
      interview: [
        {
          question: 'How do you design the API of a reusable Button component?',
          answer:
            'I start from the native element: the component extends `ButtonHTMLAttributes`, spreads remaining props onto a real `button`, and forwards the ref. Then I add a small, typed set of design props: `variant` named by role (primary, secondary, ghost, danger), `size`, and maybe `loading`. Defaults cover the common case. I default `type` to `button` to avoid accidental form submits. Icons go in as ReactNode props like `startIcon` rather than many boolean flags. For loading, I keep the width stable and disable repeat clicks. If links styled as buttons are needed, I add an `asChild` or polymorphic option carefully, because it complicates typing.',
        },
        {
          question: 'What is the difference between controlled and uncontrolled components?',
          answer:
            'In a controlled component, the parent owns the state: it passes `value` and updates it in `onChange`, so the component always renders what the parent says. In an uncontrolled component, the component keeps its own state internally, and the parent may pass only `defaultValue` and read the value later, for example with a ref or on form submit. Controlled gives full control for validation or syncing with other state; uncontrolled is simpler and avoids re-rendering the parent on every keystroke. A good design system component supports both, usually with a small hook that uses the prop when it is defined and internal state otherwise.',
        },
        {
          question:
            'Why would you build on a headless library instead of writing components from scratch?',
          answer:
            'Because the hard part of components like Dialog, Combobox, Menu or Tabs is not the styling. It is focus management, keyboard interaction, ARIA roles and states, and edge cases across browsers and screen readers. Libraries like Radix Primitives or React Aria have solved these and are tested with assistive technology. Building on them lets my team spend time on tokens, visual design and documentation. The trade-offs are an extra dependency, its API conventions leaking into ours, and sometimes bundle size. For simple atoms like Button or Badge I would write them myself; for complex widgets I would almost always start headless.',
        },
        {
          question: 'When do you split a component into a compound component?',
          answer:
            'When the props start describing layout and content instead of behaviour. A sign is a list of props like `title`, `subtitle`, `headerAction`, `footerLeft` and `footerRight`, plus flags for each combination. Every new design need adds another prop. A compound API like `Card`, `Card.Header`, `Card.Body` and `Card.Footer` lets consumers arrange content themselves, while the parent shares state through context if needed, as in `Tabs` and `Tabs.Panel`. The cost is a less guided API, so I still document the recommended structure and keep the number of parts small.',
        },
      ],
    },
    {
      slug: 'accessibility',
      title: 'Accessibility',
      summary:
        'You will understand the core accessibility rules that let design system components work with a keyboard, a screen reader and any device.',
      blocks: [
        {
          kind: 'p',
          text: 'Accessibility (often shortened to a11y) means making a product usable by as many people as possible: blind users with screen readers, people who only use a keyboard, people with low vision, people with motion sensitivity, or simply someone holding a phone in one hand. A design system is the most efficient place to invest in accessibility, because fixing one component fixes every screen that uses it. The main standard is WCAG (Web Content Accessibility Guidelines); the current version is 2.2.',
        },
        {
          kind: 'diagram',
          layout: 'layers',
          caption: 'Build accessibility from the bottom up',
          layers: [
            { label: 'ARIA', detail: 'only to fill gaps' },
            { label: 'Keyboard & focus', detail: 'everything reachable' },
            { label: 'Names & labels', detail: 'every control' },
            { label: 'Semantic HTML', detail: 'the foundation' },
          ],
        },
        { kind: 'h', text: 'Semantic HTML first' },
        {
          kind: 'p',
          text: "The right HTML element gives you a lot of behaviour for free. A `button` is focusable, responds to Enter and Space, and is announced as 'button' by screen readers. A `div` with `onClick` has none of that. Use `nav`, `main` and `header` for page regions, `h1` to `h6` in order for headings, `ul` for lists, and a `label` connected to every `input`.",
        },
        { kind: 'h', text: 'Keyboard and focus' },
        {
          kind: 'list',
          items: [
            'Anything you can click must work with a keyboard: Tab to move, Enter or Space to activate, Escape to close overlays.',
            'Never remove the focus outline without a replacement. Use `:focus-visible` to show the focus ring when users navigate with a keyboard.',
            'When a modal opens, move focus inside it and keep it there. When it closes, return focus to the button that opened it.',
            'Tab order should follow the visual reading order. Avoid `tabindex` values greater than 0.',
          ],
        },
        { kind: 'h', text: 'ARIA: use little, use it correctly' },
        {
          kind: 'p',
          text: 'ARIA (Accessible Rich Internet Applications) is a set of attributes that add meaning for assistive technology, such as `role`, `aria-label` and `aria-expanded`. The W3C\'s first rule of ARIA: if a native HTML element can do the job, use it. ARIA only changes how assistive technology understands an element. It adds no keyboard behaviour. Putting `role="button"` on a `div` still leaves you to handle focus and keys yourself.',
        },
        {
          kind: 'list',
          items: [
            'Every interactive element needs an accessible name: visible text, a `label`, or `aria-label` for icon-only buttons.',
            'Never put `aria-hidden=\"true\"` on a focusable element.',
            'Announce dynamic state: `aria-expanded` for menus that open and close, `aria-invalid` and `aria-describedby` for inputs with errors.',
            'A placeholder is not a label: it disappears when you type and often has low contrast.',
          ],
        },
        {
          kind: 'note',
          text: 'Common mistake: adding ARIA everywhere with good intentions. Wrong ARIA is worse than no ARIA, because it makes the screen reader announce things that are not true. For Dialog, Menu, Tabs and Combobox, follow the patterns in the WAI-ARIA Authoring Practices Guide, or use a headless library that already does.',
        },
        {
          kind: 'example',
          title: 'The div dropdown',
          text: "A team builds a custom dropdown from `div` elements because the native `select` is hard to style. It looks great with a mouse. But keyboard users cannot open it, the screen reader announces only 'group', and the selected value is never read out. Fixing it means adding a button trigger, `aria-expanded`, a listbox role, arrow-key handling, typeahead and focus return. That is days of work and testing per component. This is why mature design systems either style the native element or build on a tested headless Select.",
        },
        { kind: 'h', text: 'Touch targets, motion and testing' },
        {
          kind: 'p',
          text: 'WCAG 2.2 asks for touch targets of at least 24 by 24 CSS pixels at level AA (with exceptions when there is enough spacing), and 44 by 44 at level AAA. Apple recommends 44 by 44 points, and Material Design recommends 48 by 48 dp. For people sensitive to motion, respect `prefers-reduced-motion`, covered in the next lesson.',
        },
        {
          kind: 'p',
          text: 'Test in three layers. Automated tools such as axe DevTools, Lighthouse and WAVE quickly catch missing labels, missing alt text and low contrast, but they only find part of the problems. Next, use the interface with only a keyboard. Finally, try a real screen reader: VoiceOver on macOS and iOS, NVDA on Windows, TalkBack on Android. Add axe to your component tests so fixed bugs stay fixed.',
        },
      ],
      takeaways: [
        'Use semantic HTML first; ARIA only fills gaps.',
        'Everything must work with a keyboard, with a visible focus ring.',
        'Every interactive element needs an accessible name; a placeholder is not a label.',
        'Automated tools find only part of the issues; always test with keyboard and screen reader.',
      ],
      interview: [
        {
          question: 'How would you make a custom modal dialog accessible?',
          answer:
            'First I would consider the native `dialog` element with `showModal()`, which handles a lot already. For a custom one: give it `role="dialog"` and `aria-modal="true"`, and name it with `aria-labelledby` pointing to its title. When it opens, move focus to the first sensible element, often the first input or the close button. Trap Tab inside the dialog and make the rest of the page inert. Escape closes it. On close, return focus to the trigger. Prevent background scroll. Then I test with keyboard only and with VoiceOver or NVDA. In practice I would build on Radix or React Aria, which handle these details.',
        },
        {
          question: "What is the 'first rule of ARIA' and why does it matter?",
          answer:
            'The first rule is: if a native HTML element or attribute already gives the semantics and behaviour you need, use it instead of adding ARIA. A `button` element is focusable, works with Enter and Space, and is announced correctly. A `div` with `role="button"` is only announced as a button; you must add `tabindex`, key handlers and disabled logic yourself, and it is easy to get wrong. ARIA changes what assistive technology reports, not how the element behaves. So incorrect ARIA can make things worse, telling a screen reader user a control exists or has a state when it does not. Native first, ARIA to fill real gaps.',
        },
        {
          question: 'How do you test accessibility in a component library?',
          answer:
            'In layers. In CI, I run axe-core against every component story or unit test, which catches missing names, invalid ARIA and many contrast issues cheaply. I also write interaction tests that use only the keyboard: tabbing in, arrow keys in menus, Escape to close, focus returning to the trigger. Automated tools only catch part of the problems, so before releasing new interactive components I test manually with at least VoiceOver and NVDA. I document keyboard behaviour for each component, and when possible I include people who use assistive technology daily in testing, because they find issues no checklist covers.',
        },
      ],
    },
    {
      slug: 'states-interaction-motion',
      title: 'States, interaction and motion',
      summary:
        'You will learn to design every state of a component and a screen, and to use motion with purpose while respecting users who want less of it.',
      blocks: [
        {
          kind: 'p',
          text: 'Designs often show only the happy state: full data, a fast network, a user who types everything correctly. Real products spend much of their time in other states. A good design system defines every state ahead of time, so nobody has to invent one the night before a release.',
        },
        { kind: 'h', text: 'Interaction states of a component' },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'A button moving through its states',
          steps: [
            { label: 'Default', detail: 'at rest' },
            { label: 'Hover / Focus', detail: 'ready' },
            { label: 'Active', detail: 'pressed' },
            { label: 'Loading', detail: 'working' },
            { label: 'Result', detail: 'success or error' },
          ],
          loop: 'back to default',
        },
        {
          kind: 'list',
          items: [
            'Default: the resting state.',
            'Hover: the pointer is over the element. Touch screens have no hover, so never hide important information behind it.',
            'Focus: selected via keyboard. It must be clearly visible and reach 3:1 contrast.',
            'Active (pressed): being clicked or tapped, giving instant feedback.',
            'Disabled: not available. Explain why if you can, because a greyed-out button with no reason confuses people.',
            'Loading: work in progress. Keep the button the same size so the layout does not jump, and block repeat clicks.',
          ],
        },
        {
          kind: 'code',
          lang: 'css',
          code: `.btn {
  background: var(--color-action-primary);
  transition: background-color 150ms ease-out;
}

.btn:hover {
  background: var(--color-action-primary-hover);
}

.btn:active {
  background: var(--color-action-primary-pressed);
}

.btn:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}`,
        },
        { kind: 'h', text: 'Screen states' },
        {
          kind: 'list',
          items: [
            "Empty: no data yet. Explain what this area is and offer a next step, such as 'Create your first project'.",
            'Loading and skeletons: a skeleton is a grey outline of the layout that is about to appear. It stops the page from jumping when data arrives and often feels faster than a spinner.',
            "Error: say what happened and what the user can do, with a retry button. Avoid a bare 'Something went wrong' with no next step.",
            'Partial and edge cases: a single result, or a very long name that breaks the layout. Test with real data.',
          ],
        },
        {
          kind: 'p',
          text: 'Feedback is the general rule: every user action needs a visible response. Click save and the button shows loading; when it finishes, a short message confirms it. Input errors appear right next to the field, not only at the top of the form.',
        },
        { kind: 'h', text: 'Motion with a purpose' },
        {
          kind: 'p',
          text: 'Motion should help users understand what is happening: where an element came from, where it went, what just changed. Motion that is only decoration usually slows people down. A design system should have tokens for duration and easing, just like it has colour tokens.',
        },
        {
          kind: 'list',
          items: [
            'Duration: small changes like hover or colour shifts usually take about 100 to 200ms; opening a panel or modal about 200 to 300ms. Bigger movements can take a little longer.',
            'Easing (the speed curve): elements entering usually use ease-out (fast, then slowing down), and elements leaving use ease-in. Avoid `linear` for movement, because it looks mechanical.',
            'Prefer animating `transform` and `opacity`. Animating `width`, `height` or `top` forces the browser to recalculate layout and can stutter.',
          ],
        },
        {
          kind: 'example',
          title: "Carbon's two motion styles",
          text: "IBM's Carbon Design System defines two styles of motion. Productive motion is quick and subtle, for everyday tasks like opening a dropdown, where speed matters most. Expressive motion is used for bigger, rarer moments, such as opening a main navigation or showing an important message, where a little more drama helps. Each style has its own easing curves and duration guidance, so teams choose a purpose first and the numbers follow.",
        },
        {
          kind: 'p',
          text: "Some people feel dizzy or sick from large movements. Operating systems offer a 'reduce motion' setting, and CSS can read it with the `prefers-reduced-motion` media query.",
        },
        {
          kind: 'code',
          lang: 'css',
          code: `:root {
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --ease-out: cubic-bezier(0.2, 0, 0, 1);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}`,
        },
        {
          kind: 'note',
          text: 'Reduced motion does not mean no feedback. For users with this setting, you can replace slides and zooms with a short fade, which still signals a change without causing discomfort.',
        },
      ],
      takeaways: [
        'Every component needs default, hover, focus, active, disabled and loading states.',
        'Every screen needs designs for empty, loading, error and messy data.',
        'Motion must have a purpose; use tokens for duration and easing.',
        'Always respect `prefers-reduced-motion`.',
      ],
      interview: [
        {
          question: 'How would you design the loading state of a button?',
          answer:
            "I keep the button's width stable, usually by keeping the label in place but hidden and overlaying a spinner, so the layout does not shift. I prevent repeat submits, either with `disabled` or by ignoring clicks while loading, and I mark it with `aria-busy`. Note that a truly disabled button loses focus, which can confuse keyboard users, so some systems prefer `aria-disabled` and keep focus. I would also make sure the result is announced, for example through a live region with 'Saved' or an error message, because screen reader users cannot see the spinner disappear. For very fast actions, I delay showing the spinner slightly to avoid a flicker.",
        },
        {
          question: 'Skeleton screens or spinners: when would you use each?',
          answer:
            'Skeletons work best when I know the shape of the content that is coming, like a list of cards or a profile page. They reserve space, so there is no layout jump when data arrives, and they give a sense of progress. Spinners suit small, contained actions where the layout will not change, like a button submit or refreshing one widget. For very short waits I may show nothing at first, since flashing a loader for a moment feels slower. For long operations, a progress bar with real progress is better than either. Whatever I choose, I make sure there is an error state and a timeout, not an endless loader.',
        },
        {
          question: 'How do you handle motion for users who prefer reduced motion?',
          answer:
            'I use the `prefers-reduced-motion: reduce` media query, which reflects the operating system setting. The safest baseline is a global rule that makes animations and transitions near-instant. Better is a deliberate choice per animation: large movements, parallax and zooms are removed or replaced with a short fade, while small colour changes can stay because they do not cause vestibular problems. In JavaScript animation libraries, I read the same preference with `matchMedia`. I put motion durations in tokens, so the reduced variant is a token change rather than edits in every component. Finally, I never rely on motion alone to communicate state.',
        },
      ],
    },
    {
      slug: 'docs-versioning-operations',
      title: 'Documentation, versioning and operations',
      summary:
        'You will understand how to document components, keep design and code in sync, release versions safely, and run a design system like a product.',
      blocks: [
        {
          kind: 'p',
          text: 'A design system with no documentation and no owner slowly gets abandoned. Teams write their own components again, and screens drift apart. That is why many organisations treat their design system as an internal product, whose users are other designers and developers.',
        },
        { kind: 'h', text: 'Documenting components' },
        {
          kind: 'p',
          text: "Storybook is a popular tool for building and showing components in isolation, outside the main app. Each 'story' is one state of a component, such as a primary button, a loading button or a disabled button. Storybook can generate documentation pages from props, let readers change props live in the browser, and run an accessibility check through an addon. Stories can also feed visual regression tests, which compare screenshots of components between changes.",
        },
        {
          kind: 'list',
          items: [
            'A short description: what this component is for.',
            'When to use it and when not to, with the better alternative.',
            'Good and bad examples side by side.',
            'A table of props, variants and states.',
            'Accessibility notes: keyboard behaviour and required labels.',
            'Content guidance: how to write button labels, maximum length.',
          ],
        },
        { kind: 'h', text: 'Keeping Figma and code in sync' },
        {
          kind: 'p',
          text: "The gap between the Figma library and the code library is a major source of trouble. Ways to close it: use the same component and variant names on both sides; use Figma Variables for tokens and export them to JSON to generate code, or use a plugin such as Tokens Studio; and use Figma's Code Connect so Dev Mode shows the real component code instead of auto-generated CSS. More important than tools is agreement: which side is the source of truth for which information, and who updates it when something changes.",
        },
        { kind: 'h', text: 'Versions and breaking changes' },
        {
          kind: 'p',
          text: 'A design system is released as a package, so it needs semantic versioning (semver) in the form MAJOR.MINOR.PATCH. PATCH is for bug fixes that do not change the API. MINOR is for new, backwards-compatible features. MAJOR is for breaking changes, meaning changes that force users to update their code.',
        },
        {
          kind: 'table',
          head: ['Change', 'Version bump'],
          rows: [
            ['Fix a hover colour that used the wrong token', 'PATCH'],
            ['Add a `ghost` variant to Button', 'MINOR'],
            ['Add an optional prop with a default value', 'MINOR'],
            ['Rename the prop `type` to `variant`', 'MAJOR'],
            ['Remove an old component', 'MAJOR'],
          ],
        },
        {
          kind: 'note',
          text: 'Avoid surprise breaking changes. Mark things as deprecated first (a console warning or a TypeScript `@deprecated` tag), keep the old and new APIs side by side for at least one release, write a migration guide, and if you can, provide a codemod (a script that updates code automatically). A clear changelog matters as much as the change itself.',
        },
        {
          kind: 'example',
          title: 'Renaming a prop without breaking anyone',
          text: 'Say your Button has a prop `kind` and you want to rename it to `variant`. In version 4.3 (MINOR), you add `variant`, keep `kind` working, mark it `@deprecated` so editors strike it through, and log a warning in development. You publish a codemod that rewrites `kind=` to `variant=` across a repository. You track how many usages remain. Only in version 5.0 (MAJOR) do you remove `kind`, with a migration guide linked from the changelog. Teams can upgrade on their own schedule.',
        },
        { kind: 'h', text: 'Contribution models and measuring adoption' },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'A typical contribution process',
          steps: [
            { label: 'Propose', detail: 'issue or RFC' },
            { label: 'Discuss', detail: 'fit and need' },
            { label: 'Design & build', detail: 'with docs' },
            { label: 'Review', detail: 'a11y, API' },
            { label: 'Release', detail: 'changelog' },
          ],
          loop: 'feedback',
        },
        {
          kind: 'p',
          text: 'There are three common models. Centralised: one dedicated team owns and builds everything. Federated: people from many product teams contribute together. Hybrid: a core team protects quality while other teams propose and contribute through a process. Whichever you choose, make the process clear: propose, discuss, design, review, release.',
        },
        {
          kind: 'p',
          text: 'To know whether the design system is really used, measure it: how often each component is imported across repositories, how many home-made components do the same job, how often Figma instances are detached from the library, and regular feedback from internal users. Low adoption is usually a sign that components do not meet real needs, not that people are lazy.',
        },
      ],
      takeaways: [
        'Docs should say when to use and when not to use a component, not just list props.',
        'Agree on names and the source of truth between Figma and code.',
        'Use semver; deprecate before you break.',
        'Run the design system like a product and measure real adoption.',
      ],
      interview: [
        {
          question: 'How do you handle breaking changes in a design system used by many teams?',
          answer:
            'I try to make them rare and predictable. First, I ask whether the change can be additive: add the new API next to the old one in a minor release. Then I deprecate the old API with a TypeScript `@deprecated` tag and a development-only warning, and give a clear migration guide. For mechanical changes like prop renames, I ship a codemod. I measure remaining usages across repos and help the biggest consumers migrate. Breaking removals are batched into a scheduled major release with a changelog, so teams upgrade once instead of constantly. Visual regression tests help catch changes that are breaking visually even when the API is not.',
        },
        {
          question: 'How would you measure the success of a design system?',
          answer:
            "I would combine usage data with user feedback. Usage: how many product repos depend on the package and on which version, how often each component is imported, and how many custom components duplicate system ones, which a code scan can find. In design, Figma's library analytics show insertions and detached instances; frequent detaching suggests a component does not fit real needs. Outcome signals: fewer UI bugs and accessibility issues, faster delivery of standard screens. And I would run regular surveys or office hours with designers and developers. A number alone can mislead, so I always ask why adoption is low before pushing for it.",
        },
        {
          question: 'What makes good component documentation?',
          answer:
            "Good docs answer the questions people have when they are about to use the component, not just what props exist. I include a one-line purpose, when to use it and when to use something else instead, live examples of every variant and state, and do and don't examples side by side. The props table should be generated from the TypeScript types so it never goes stale. I add accessibility notes, such as keyboard behaviour and required labels, and content guidance for labels and messages. Storybook works well because the examples are the real components, and the same stories feed visual and accessibility tests, so docs and tests cannot drift apart.",
        },
      ],
    },
  ],
  resources: [
    {
      label: 'Atomic Design by Brad Frost',
      note: 'Free online book about atomic design and how to build and maintain a design system.',
      href: 'https://atomicdesign.bradfrost.com/',
    },
    {
      label: 'Design Tokens Community Group',
      note: 'Official site of the W3C community group that writes the standard design token format.',
      href: 'https://www.designtokens.org/',
    },
    {
      label: 'Style Dictionary',
      note: 'Open-source build tool that turns token JSON into CSS, iOS, Android and other formats.',
      href: 'https://styledictionary.com/',
    },
    {
      label: 'Radix Primitives',
      note: 'Headless React components that handle keyboard, focus and ARIA for you.',
      href: 'https://www.radix-ui.com/primitives',
    },
    {
      label: 'React Aria',
      note: "Adobe's hooks and components library, very thorough on accessibility and internationalisation.",
      href: 'https://react-aria.adobe.com/',
    },
    {
      label: 'Material Design 3',
      note: 'A large public design system with detailed guidance on colour, type, layout, motion and components.',
      href: 'https://m3.material.io/',
    },
    {
      label: 'WCAG 2.2 Quick Reference',
      note: 'A searchable list of WCAG 2.2 success criteria with techniques for meeting them.',
      href: 'https://www.w3.org/WAI/WCAG22/quickref/',
    },
    {
      label: 'Storybook Docs',
      note: 'Official docs for writing stories, generating documentation and testing components.',
      href: 'https://storybook.js.org/docs',
    },
  ],
};
