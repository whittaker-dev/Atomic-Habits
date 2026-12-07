import type { Track } from './types';

export const ARCHITECTURE_TRACK: Track = {
  id: 'architecture',
  name: 'Architecture',
  tagline:
    'From design principles to distributed systems: learn to weigh trade-offs and build software that is fast, reliable and easy to change.',
  accent: '#60a5fa',
  lessons: [
    // 1
    {
      slug: 'what-is-software-architecture',
      title: 'What software architecture is',
      summary:
        'You will understand architecture as the set of decisions that are hard to change, shaped by quality attributes and always made through trade-offs.',
      blocks: [
        {
          kind: 'p',
          text: 'When you start as a developer, you mostly think about single functions and single screens. As a system grows, the hardest questions are not inside any one function. Where does the data live? How do the parts talk to each other? What happens when one part goes down? If you change one thing, how many other things must change too? These questions are the job of software architecture.',
        },
        {
          kind: 'p',
          text: 'A practical definition: architecture is the set of important decisions that are expensive to change later. Choosing a database, splitting the system into one service or many, and talking synchronously or through a queue are architecture. Naming a variable or choosing a loop is not.',
        },
        { kind: 'h', text: 'Architecture versus design' },
        {
          kind: 'p',
          text: 'The line between architecture and detailed design is blurry. Think of a city plan versus the interior plan of one apartment. Architecture decides the big structure: the main components, what each one is responsible for, and how they connect. Design decides what happens inside one component: which classes, which functions, which data structures.',
        },
        {
          kind: 'list',
          items: [
            'Architecture: “Orders and payments are separate modules that talk through events.”',
            'Design: “The payment module has a `PaymentService` class with a `charge()` method and an interface for the payment provider.”',
            'Both matter. The difference is how far a decision reaches and how much it costs to undo.',
          ],
        },
        { kind: 'h', text: 'Quality attributes' },
        {
          kind: 'p',
          text: 'Functional requirements say what the system does: sign up, place an order, send an email. Quality attributes (also called non-functional requirements) say how well it does those things. Architecture is shaped mostly by the second group.',
        },
        {
          kind: 'diagram',
          layout: 'hub',
          caption:
            'Every architecture balances several quality attributes; you cannot max out all of them.',
          center: { label: 'Architecture', detail: 'a set of trade-offs' },
          around: [
            { label: 'Performance', detail: 'latency, throughput' },
            { label: 'Scalability', detail: 'grow with load' },
            { label: 'Availability', detail: 'up when needed' },
            { label: 'Maintainability', detail: 'easy to change' },
            { label: 'Security', detail: 'right people only' },
            { label: 'Cost', detail: 'money to run' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Performance: how long one request takes (latency) and how many requests per second the system handles (throughput).',
            'Scalability: when load grows ten times, can you add resources to keep up without rewriting the system?',
            'Availability: the share of time the system can serve users, usually written as a percentage such as 99.9%.',
            'Maintainability: how long a new developer needs to understand and safely change a feature.',
            'Security: data and actions are reachable only by the right people, even under deliberate attack.',
          ],
        },
        { kind: 'h', text: 'Everything is a trade-off' },
        {
          kind: 'p',
          text: 'The honest answer to most architecture questions is “it depends”. A cache makes reads faster but can return stale data. Microservices let teams deploy independently but add network latency and partial failures. Encrypting everything is safer but costs CPU. The core skill is to see the trade-off, say it out loud, and choose on purpose.',
        },
        {
          kind: 'example',
          title: 'Twitter and the “fail whale”',
          text: 'Early Twitter was a Ruby on Rails application. That choice let a small team ship quickly, which mattered most at the start. As traffic exploded, the site went down so often that its error page, a whale lifted by birds, became famous. Over several years Twitter moved its busiest paths to services on the JVM. The first choice was not wrong; the most important quality attribute changed from speed of development to scalability.',
        },
        {
          kind: 'note',
          text: 'Common mistake: copying the architecture of a big tech company. An app with a few thousand users does not have the problems of a system with hundreds of millions. Start from your real requirements and limits: number of users, team size, budget and deadlines.',
        },
        { kind: 'h', text: 'The role of the architect' },
        {
          kind: 'p',
          text: '“Software architect” is not always a job title. In a small team it is often the most experienced developer. The work is to clarify quality requirements with stakeholders, make and record the big decisions, keep the structure from eroding over time, and explain the reasons so the whole team understands them. Good architects still read and write code, because decisions made far from the code are easy to get wrong.',
        },
      ],
      takeaways: [
        'Architecture is the set of important decisions that are expensive to change later.',
        'Quality attributes such as performance, scalability, availability, maintainability and security shape the architecture.',
        'There is no perfect choice, only trade-offs that fit the context.',
        'Start from the real needs of the product, not from fashionable technology.',
      ],
      interview: [
        {
          question:
            'What is the difference between functional and non-functional requirements? Give an example of how a non-functional one changes a design.',
          answer:
            'Functional requirements describe behaviour: “a user can upload a photo”. Non-functional requirements describe qualities: “uploads finish within two seconds at the 95th percentile” or “the service is available 99.95% of the time”. The functional requirement alone could be met by one server writing to local disk. The availability target changes that: one server is a single point of failure, so I would store files in replicated object storage, run at least two app instances behind a load balancer, and make the app stateless. The latency target might push me toward direct uploads to storage with pre-signed URLs, so large files do not pass through my servers.',
        },
        {
          question: 'Tell me about a technical trade-off you made. How did you decide?',
          answer:
            'A strong answer names the options, the criteria and the cost of the choice. For example: we needed search on a product catalogue. Option one was SQL `LIKE` queries with an index on name; option two was a dedicated search engine. The catalogue was about fifty thousand items and the team was three people. I chose PostgreSQL full-text search: good enough relevance, no new system to run, and data always consistent with the source. I wrote down the trigger for revisiting it, such as needing typo tolerance or faceted filters at scale, so the decision could be reopened with evidence rather than opinion.',
        },
        {
          question: 'How do you decide which quality attributes matter most for a new system?',
          answer:
            'I ask the people who own the product and the people who will run it, and I turn vague words into numbers. “Fast” becomes a latency target at a percentile. “Always up” becomes an availability target and an acceptable recovery time. I also ask about the cost of failure: a lost “like” is cheap, a double payment is expensive. Then I rank the attributes, because they conflict. A payment system ranks correctness and auditability above raw speed. A news feed ranks availability and latency above perfect consistency. The ranking becomes the tie-breaker for later decisions.',
        },
      ],
    },

    // 2
    {
      slug: 'design-principles',
      title: 'Design principles',
      summary:
        'You will know the core principles, coupling, cohesion, separation of concerns, SOLID, DRY, KISS and YAGNI, and what to do when they conflict.',
      blocks: [
        {
          kind: 'p',
          text: 'Design principles are lessons learned from years of maintaining software. They are not laws. They are questions that help you spot code that will hurt when you need to change it. The two most important ideas are coupling and cohesion.',
        },
        { kind: 'h', text: 'Coupling and cohesion' },
        {
          kind: 'p',
          text: 'Coupling is how much one module knows about, and depends on, the inside of another module. High coupling means changing A breaks B. Cohesion is how strongly the things inside one module belong together. High cohesion means everything about “payments” lives in one place instead of being spread around the codebase.',
        },
        {
          kind: 'p',
          text: 'The classic goal is low coupling and high cohesion. For example, an email module should take only an address, a subject and a body. It should not need to know every field of your `User` object. When you change email providers, only one module changes.',
        },
        {
          kind: 'diagram',
          layout: 'hub',
          caption:
            'Checkout depends on small interfaces, so each vendor can change without touching it.',
          center: { label: 'Checkout', detail: 'business logic' },
          around: [
            { label: 'PaymentMethod', detail: 'interface' },
            { label: 'OrderRepository', detail: 'interface' },
            { label: 'Notifier', detail: 'interface' },
            { label: 'TaxRules', detail: 'interface' },
          ],
        },
        {
          kind: 'p',
          text: 'Separation of concerns is the same idea at a larger scale. User interface, business logic and data access are different concerns, so they belong in different places. When they are mixed, for example SQL written inside a UI component, every small change spreads to many files.',
        },
        { kind: 'h', text: 'SOLID in short examples' },
        {
          kind: 'list',
          items: [
            'S, Single Responsibility: a module should have one reason to change. An `Invoice` class that calculates totals, renders a PDF and sends email will be changed by three different groups of people. Split it.',
            'O, Open/Closed: open for extension, closed for modification. Add a new payment method by writing a new class that implements `PaymentMethod`, not by adding another `if` branch to a giant function.',
            'L, Liskov Substitution: a subclass must work anywhere its parent works. If `ReadOnlyList` extends `List` but its `add()` throws, code that expects a `List` breaks.',
            'I, Interface Segregation: do not force clients to depend on methods they do not use. Prefer separate `Printer` and `Scanner` interfaces over one `Machine` interface.',
            'D, Dependency Inversion: high-level logic should depend on abstractions, not on low-level details. Order logic depends on an `OrderRepository` interface, not directly on a PostgreSQL library.',
          ],
        },
        { kind: 'h', text: 'DRY, KISS, YAGNI and when they conflict' },
        {
          kind: 'list',
          items: [
            "DRY (Don't Repeat Yourself): each piece of knowledge should be defined in one place. A tax rule written in two places will drift apart.",
            'KISS (Keep It Simple): choose the simplest solution that meets the requirement.',
            "YAGNI (You Aren't Gonna Need It): do not build features or abstractions for imagined future needs.",
          ],
        },
        {
          kind: 'p',
          text: 'These principles often collide. Overdo DRY and you merge two similar-looking pieces of code into one shared function with five boolean flags. That breaks KISS and couples two features that had nothing to do with each other. Apply SOLID mechanically and you create an interface for every class, even when there is only one implementation. That breaks YAGNI.',
        },
        {
          kind: 'example',
          title: 'A shared helper that hurt',
          text: 'A team has two places that format money: invoices and marketing banners. The code is identical, so someone merges it into `formatPrice()`. Six months later, finance needs invoices to always show two decimals and the currency code. Marketing wants “$9” with no decimals. The shared function grows an `isInvoice` flag, then a `hideDecimals` flag. The two uses changed for different reasons, so they were never the same knowledge. Two small functions would have been simpler.',
        },
        {
          kind: 'note',
          text: 'Tip: DRY is about duplicated knowledge, not duplicated characters. Many developers follow the “rule of three”: wait until the third copy before extracting a shared function, because by then you can see what is really common.',
        },
        {
          kind: 'p',
          text: 'A sensible balance: write simple code first, keep coupling low at the boundaries that matter (database, external services, between business modules), and add abstractions only when there is a real need, such as a second implementation or a fake for tests.',
        },
      ],
      takeaways: [
        'Aim for low coupling and high cohesion; most other principles grow from this.',
        'SOLID is five questions for checking a design, not a mandatory checklist.',
        'DRY applies to knowledge, not to every piece of code that looks alike.',
        'When principles conflict, favour simplicity and abstract only for a real need.',
      ],
      interview: [
        {
          question:
            'Explain coupling and cohesion. How do you recognise high coupling in a codebase?',
          answer:
            "Coupling is how much a module depends on the internals of others; cohesion is how well the contents of one module belong together. I recognise high coupling by its symptoms: a small feature touches many files across unrelated folders; tests need a huge setup because one class pulls in the database, the HTTP client and the logger; two modules read and write the same database tables; or a change in one team's code regularly breaks another team's build. To reduce it I introduce narrow interfaces at the boundary, move data ownership to one module, and make other modules ask through its public API instead of reaching into its tables.",
        },
        {
          question: 'What is the Dependency Inversion Principle and why is it useful?',
          answer:
            'It says high-level policy should not depend on low-level detail; both should depend on an abstraction, and the abstraction belongs to the high-level side. In practice, the order service defines an `OrderRepository` interface with the operations it needs, and a PostgreSQL class implements it. The benefits are concrete: I can unit-test business rules with an in-memory fake in milliseconds, and I can replace the storage or an external provider by writing a new adapter without editing business logic. The cost is an extra interface, so I apply it at boundaries that are likely to change or that are slow or unreliable in tests.',
        },
        {
          question: 'When would you choose to duplicate code instead of following DRY?',
          answer:
            'When the two pieces of code look the same but represent different knowledge that changes for different reasons. Merging them creates coupling: every change for one caller risks breaking the other, and the shared function grows flags. A sign is when you need a parameter just to tell which caller you are. I also accept duplication across service boundaries; sharing a library of business logic between services couples their release cycles. I do apply DRY strictly to real business rules, such as tax calculation or permission checks, because two copies of a rule will drift and cause bugs.',
        },
      ],
    },

    // 3
    {
      slug: 'layered-clean-hexagonal',
      title: 'Layered, Clean and Hexagonal architecture',
      summary:
        'You will understand layered architecture, the dependency rule and ports and adapters, and how they keep business logic independent of frameworks and infrastructure.',
      blocks: [
        {
          kind: 'p',
          text: 'Almost every application does three things: receive input from outside, apply business rules, and store or fetch data. The styles in this lesson all answer one question: how do we arrange these parts so that the most valuable part, the business logic, is least affected when the technology around it changes?',
        },
        { kind: 'h', text: 'Layered architecture' },
        {
          kind: 'p',
          text: 'Layered architecture splits code into stacked layers. Each layer only calls the layer directly below it.',
        },
        {
          kind: 'diagram',
          layout: 'layers',
          caption: 'Classic layers: each layer calls only the one below it.',
          layers: [
            { label: 'Presentation', detail: 'HTTP, UI, CLI' },
            { label: 'Application', detail: 'use cases' },
            { label: 'Domain', detail: 'business rules' },
            { label: 'Infrastructure', detail: 'database, email, APIs' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Presentation: HTTP controllers, UI, command line. Takes input and returns output.',
            'Application: coordinates one use case, such as “pay for an order”.',
            'Domain: the core business rules, such as “a cancelled order cannot be paid”.',
            'Infrastructure: database, calls to external APIs, sending email.',
          ],
        },
        {
          kind: 'p',
          text: 'This model is easy to understand and good enough for many apps. Its weakness: following the arrows, the domain depends on the data layer. Business logic ends up tied to one ORM (object-relational mapper) or one database, and it is hard to test on its own.',
        },
        { kind: 'h', text: 'The dependency rule' },
        {
          kind: 'p',
          text: 'Clean Architecture (Robert C. Martin) and Hexagonal Architecture (Alistair Cockburn) fix this with one rule, the dependency rule: source code dependencies only point inward, toward the domain. The domain imports nothing from the framework, the database or HTTP.',
        },
        {
          kind: 'p',
          text: 'The domain still needs to save data. The trick is dependency inversion: the domain defines an interface that describes what it needs, and the infrastructure implements that interface. The arrow is inverted: infrastructure depends on the domain, not the other way round.',
        },
        { kind: 'h', text: 'Ports and adapters' },
        {
          kind: 'p',
          text: 'In Hexagonal Architecture, an interface owned by the core is a port, and a concrete implementation is an adapter. Driving adapters call into the core (an HTTP controller, a queue consumer). Driven adapters are called by the core (a database repository, an email client).',
        },
        {
          kind: 'diagram',
          layout: 'hub',
          caption: 'Adapters plug into ports around the core; the core never imports them.',
          center: { label: 'Core', detail: 'domain + use cases' },
          around: [
            { label: 'HTTP controller', detail: 'driving' },
            { label: 'Queue consumer', detail: 'driving' },
            { label: 'Postgres repo', detail: 'driven' },
            { label: 'Email client', detail: 'driven' },
            { label: 'In-memory fake', detail: 'driven, tests' },
          ],
        },
        {
          kind: 'p',
          text: 'The example below has one port and two adapters: an in-memory one for tests and one for PostgreSQL.',
        },
        {
          kind: 'code',
          lang: 'ts',
          code: `// ---- Core (domain + use case): imports no infrastructure library ----
export type Order = { id: string; total: number; status: 'pending' | 'paid' };

// Port: the core says what it needs, not where data lives
export interface OrderRepository {
  findById(id: string): Promise<Order | null>;
  save(order: Order): Promise<void>;
}

export class PayOrder {
  constructor(private readonly orders: OrderRepository) {}

  async execute(orderId: string): Promise<void> {
    const order = await this.orders.findById(orderId);
    if (!order) throw new Error('Order not found');
    if (order.status === 'paid') return;
    await this.orders.save({ ...order, status: 'paid' });
  }
}

// ---- Adapter 1: in memory, for unit tests ----
export class InMemoryOrderRepository implements OrderRepository {
  private readonly rows = new Map<string, Order>();

  async findById(id: string): Promise<Order | null> {
    return this.rows.get(id) ?? null;
  }

  async save(order: Order): Promise<void> {
    this.rows.set(order.id, order);
  }
}

// ---- Adapter 2: PostgreSQL; Db is any SQL client with a query method ----
type Db = { query(sql: string, params: unknown[]): Promise<{ rows: Order[] }> };

export class PostgresOrderRepository implements OrderRepository {
  constructor(private readonly db: Db) {}

  async findById(id: string): Promise<Order | null> {
    const result = await this.db.query('SELECT id, total, status FROM orders WHERE id = $1', [id]);
    return result.rows[0] ?? null;
  }

  async save(order: Order): Promise<void> {
    await this.db.query(
      'INSERT INTO orders (id, total, status) VALUES ($1, $2, $3) ' +
        'ON CONFLICT (id) DO UPDATE SET total = $2, status = $3',
      [order.id, order.total, order.status],
    );
  }
}

// Wire everything once, where the app starts (the "composition root"):
// const payOrder = new PayOrder(new PostgresOrderRepository(db));`,
        },
        {
          kind: 'p',
          text: 'The benefit is immediate: `PayOrder` is tested with `InMemoryOrderRepository` in milliseconds, with no database. If you move to another database later, you write a new adapter; the use case does not change.',
        },
        {
          kind: 'example',
          title: 'Netflix swapping a data source',
          text: 'The Netflix Tech Blog described using Hexagonal Architecture in a studio application. Business logic depended only on repository interfaces. Early on, data came from an existing monolith. When the team needed to read from a different service, they wrote a new adapter and left the use cases untouched. They used this as the main argument for the style: delaying decisions about data sources without paying for it later.',
        },
        {
          kind: 'note',
          text: 'Common mistake: applying full Clean Architecture to a small CRUD (create, read, update, delete) app, creating dozens of files and mapping classes just to pass data around. Ports and adapters pay off most at boundaries that may really change or must be faked in tests: the database, payment providers, external services.',
        },
      ],
      takeaways: [
        'Layered architecture is simple but tends to tie the domain to infrastructure.',
        'The dependency rule: source code dependencies point only toward the business core.',
        'A port is an interface owned by the core; an adapter is a concrete implementation outside it.',
        'Wire adapters to use cases in one place, when the app starts.',
        'Build ports only at boundaries with a real reason to change or to be faked.',
      ],
      interview: [
        {
          question:
            'What problem does Hexagonal Architecture solve compared with a classic layered architecture?',
          answer:
            'In a classic layered app the domain layer calls the data layer, so business rules import the ORM and the database driver. That makes the rules hard to test without a real database and expensive to move to new infrastructure. Hexagonal Architecture inverts that dependency. The core defines ports, interfaces such as `OrderRepository` or `PaymentGateway`, and adapters outside the core implement them. The core then has no knowledge of HTTP, SQL or vendors. I get fast unit tests with in-memory fakes, I can add a new entry point like a queue consumer without touching rules, and I can replace infrastructure by writing one adapter.',
        },
        {
          question: 'Where do you create the concrete adapters and inject them?',
          answer:
            'In one place at the edge of the application, often called the composition root: the `main` function, the server bootstrap, or a dependency injection container. That is the only code allowed to know every concrete class. It reads configuration, builds the database pool, creates `PostgresOrderRepository`, and passes it into `PayOrder`. Tests have their own composition with fakes. Keeping wiring in one place means swapping an adapter touches one file, and the core never calls `new` on infrastructure. If I see `new PostgresClient()` inside a use case, that is a dependency rule violation.',
        },
        {
          question: 'When would you not use Clean or Hexagonal Architecture?',
          answer:
            'For a small app that is mostly forms over a database, with little business logic, the extra interfaces, mapping objects and folders add cost without much benefit. A simple layered structure, or even framework conventions, is easier for the team. The same goes for prototypes and short-lived internal tools. I would start simple and introduce a port where the pain appears: when tests are slow because they need the real database, when a second provider is coming, or when business rules become complex enough that I want to test them in isolation. Architecture should grow with the problem.',
        },
      ],
    },

    // 4
    {
      slug: 'monolith-modular-monolith-microservices',
      title: 'Monolith, modular monolith and microservices',
      summary:
        'You will be able to compare the three ways to structure a system, know when to split out a service, and avoid the distributed monolith trap.',
      blocks: [
        {
          kind: 'p',
          text: 'One of the biggest architecture decisions is whether you deploy one unit or many. It is often framed as “old versus modern”, but it is really a trade-off between operational simplicity and team independence.',
        },
        { kind: 'h', text: 'Three options' },
        {
          kind: 'list',
          items: [
            'Monolith: the whole application is one deployable unit, usually with one shared database. Calls between parts are function calls in the same process.',
            "Modular monolith: still one deployable unit, but split inside into modules with clear boundaries. Modules talk only through each other's public API, and each module owns its own tables.",
            'Microservices: each service is a separate application, deployed independently, owning its own data, and talking over the network (HTTP, gRPC, queues).',
          ],
        },
        {
          kind: 'table',
          head: ['Aspect', 'Monolith', 'Modular monolith', 'Microservices'],
          rows: [
            [
              'Deployment',
              'One unit, simple',
              'One unit, simple',
              'Many pipelines; needs strong automation',
            ],
            [
              'Calls between parts',
              'Function calls, fast',
              "Function calls through a module's API",
              'Network calls: slower, can time out',
            ],
            [
              'Data transactions',
              'One transaction is enough',
              'Easy, same database',
              'Hard: sagas or eventual consistency',
            ],
            [
              'Scaling',
              'Copy the whole app',
              'Copy the whole app',
              'Scale each service separately',
            ],
            [
              'Team independence',
              'Low when the team is large',
              'Medium, thanks to module boundaries',
              'High: each team releases alone',
            ],
            ['Operating cost', 'Low', 'Low', 'High: monitoring, tracing, networking'],
          ],
        },
        {
          kind: 'diagram',
          layout: 'hub',
          caption:
            'With microservices, an API gateway routes outside traffic to services that each own their data.',
          center: { label: 'API gateway', detail: 'routing, auth' },
          around: [
            { label: 'Users', detail: 'own DB' },
            { label: 'Catalogue', detail: 'own DB' },
            { label: 'Orders', detail: 'own DB' },
            { label: 'Payments', detail: 'own DB' },
            { label: 'Notifications', detail: 'own DB' },
          ],
        },
        { kind: 'h', text: 'When to split' },
        {
          kind: 'p',
          text: 'For a small team and a new product, a modular monolith is usually the best start. It is fast to build and easy to refactor while you are still learning the business. If module boundaries are good, extracting a service later is not too painful. Signs that a part should become its own service:',
        },
        {
          kind: 'list',
          items: [
            "Several teams change the same codebase and often block each other's releases.",
            'One part needs very different resources, for example video processing needs lots of CPU while the rest mostly reads the database.',
            'One part needs very different availability or security, for example payments must be isolated.',
            'The business boundary is stable and rarely changes.',
          ],
        },
        {
          kind: 'example',
          title: 'Shopify and Segment',
          text: 'Shopify kept its large Ruby on Rails application as one deployable unit and turned it into a modular monolith. It split the code into components with explicit boundaries and built tooling, later open-sourced as Packwerk, to flag code that crosses those boundaries. Segment went the other way and back: it had split event delivery into over a hundred small services, found the operational load too high for its team, and wrote publicly about merging them into one service.',
        },
        { kind: 'h', text: 'The distributed monolith trap' },
        {
          kind: 'p',
          text: 'A distributed monolith has many services that are still tightly bound: they share one database, must be deployed together, or one user request passes through a chain of five synchronous calls. You pay the full cost of microservices and get none of the benefits. One service failing takes down the chain, and every change still needs several teams to coordinate.',
        },
        {
          kind: 'note',
          text: 'How to spot it: if you cannot deploy one service without deploying another at the same time, or two services read and write the same table, you do not have real microservices yet. Fix the boundaries before splitting further.',
        },
        { kind: 'h', text: "Conway's law" },
        {
          kind: 'p',
          text: 'In 1968, Melvin Conway observed that organisations design systems that copy their own communication structure. Three teams building a compiler will likely produce a three-pass compiler. The practical lesson: service boundaries should match team boundaries. Some companies use the “inverse Conway manoeuvre”: they arrange teams to match the architecture they want, so the system grows that way.',
        },
      ],
      takeaways: [
        'A modular monolith is a sensible starting point for most small teams.',
        'Microservices buy team independence at the price of operating cost and distributed failures.',
        'Split a service for a concrete reason: blocked teams, different resource needs, stable boundaries.',
        'Services that share a database or must deploy together form a distributed monolith.',
        'Architecture tends to mirror the structure of the organisation.',
      ],
      interview: [
        {
          question: 'Would you start a new product with microservices? Why or why not?',
          answer:
            'Usually not. Early on, the domain is still changing, and boundaries drawn on day one are often wrong. Moving a boundary inside a monolith is a refactor; moving it between services means changing APIs, data ownership and deployments. Microservices also need mature CI/CD, centralised logging, tracing and on-call for each service. I would start with a modular monolith: one deployable unit, modules with clear public APIs and separate tables, and rules that prevent cross-module imports. When a specific pressure appears, such as many teams blocking each other or one module needing very different scaling, I extract that module. The modular boundaries make that extraction realistic.',
        },
        {
          question: 'How do you handle a business transaction that spans several microservices?',
          answer:
            "There is no shared database transaction, so I use a saga: a sequence of local transactions, each with a compensating action. For an order: reserve stock, charge payment, confirm order. If the charge fails, the saga releases the reserved stock. It can be orchestrated, with a coordinator that calls each step and tracks state, or choreographed, where services react to each other's events. I prefer orchestration when there are many steps because the flow is visible in one place. Each step must be idempotent since messages can be retried, and the user experience must accept eventual consistency, for example showing “order pending” briefly.",
        },
        {
          question: 'What is a distributed monolith and how would you fix one?',
          answer:
            'It is a system split into services that still behave like one unit: shared database tables, lock-step deployments, and long chains of synchronous calls where one slow service stalls everything. To fix it I would first map which services share data and which ones must deploy together. Then I would give each table a single owner and make other services use its API or consume its events instead of querying the table. Long synchronous chains can often become asynchronous events or local read models. In some cases the honest fix is to merge tightly coupled services back into one, because they were never independent.',
        },
      ],
    },

    // 5
    {
      slug: 'api-design',
      title: 'API design',
      summary:
        'You will know how to design a clear REST API that is safe to retry, and how to choose between REST, gRPC and GraphQL and a versioning strategy.',
      blocks: [
        {
          kind: 'p',
          text: 'An API (Application Programming Interface) is a contract between your system and its callers. Once people depend on it, it is very hard to change, so API design is a real architecture decision. A good API is predictable, consistent, and safe when the network is unreliable.',
        },
        { kind: 'h', text: 'REST: resources, methods, status codes' },
        {
          kind: 'p',
          text: 'REST is built around resources, named with plural nouns such as `/orders` and `/orders/123/items`. The action is expressed by the HTTP method:',
        },
        {
          kind: 'list',
          items: [
            '`GET` reads data and changes nothing (it is “safe”).',
            '`POST` creates something or triggers an action. It is not idempotent: calling it twice can create two things.',
            '`PUT` replaces a whole resource. It is idempotent: calling it many times has the same effect as calling it once.',
            '`PATCH` updates part of a resource. `DELETE` removes it and is also idempotent.',
          ],
        },
        {
          kind: 'p',
          text: 'Status codes tell the caller what happened without reading the body: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request` for invalid input, `401 Unauthorized` when not logged in, `403 Forbidden` when logged in but not allowed, `404 Not Found`, `409 Conflict` for a state conflict, `429 Too Many Requests` when over a limit, and `5xx` for server errors.',
        },
        {
          kind: 'p',
          text: 'Large lists need pagination. Offset pagination (`?page=3&limit=20`) is simple but slows down on deep pages and can skip or repeat items when data changes between calls. Cursor pagination (`?after=<last id>&limit=20`) is stable and faster on large data.',
        },
        { kind: 'h', text: 'Idempotency keys' },
        {
          kind: 'p',
          text: 'The network can lose a response after the server has already done the work. The client does not know, so it retries, and with `POST /payments` that can charge twice. The fix: the client generates a random key per operation and sends it in a header, commonly `Idempotency-Key`. The server stores the key with the result. If the same key arrives again, it returns the stored result instead of doing the work again.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption:
            'An idempotency key turns a retried POST into a safe replay of the first result.',
          steps: [
            { label: 'Client sends key', detail: 'POST + Idempotency-Key' },
            { label: 'Key seen?', detail: 'look up key store' },
            { label: 'Do the work', detail: 'only if new' },
            { label: 'Store result', detail: 'key → response' },
            { label: 'Return response', detail: 'same every time' },
          ],
          loop: 'retry with the same key',
        },
        {
          kind: 'code',
          lang: 'text',
          code: `POST /v1/orders
Idempotency-Key: 6f1c2a9e-4b7d-4e1a-9c3f-2d8b5e7a1f00
Content-Type: application/json

{ "customerId": "c_42", "items": [{ "sku": "BOOK-01", "quantity": 2 }] }

-> 201 Created
Location: /v1/orders/o_789
{ "id": "o_789", "status": "pending", "total": 4800 }

GET /v1/orders?customerId=c_42&limit=20&after=o_700
-> 200 OK
{ "data": [ ... ], "nextCursor": "o_652" }

-> 422 Unprocessable Content (valid syntax, but breaks a business rule)
{ "error": { "code": "OUT_OF_STOCK", "message": "BOOK-01 is out of stock" } }`,
        },
        {
          kind: 'example',
          title: 'Stripe idempotency keys',
          text: "Stripe's payments API accepts an `Idempotency-Key` header on `POST` requests. If a request times out, the client retries with the same key, and Stripe returns the saved result of the first attempt instead of charging the card again. Stripe's documentation recommends random V4 UUIDs as keys. Many payment and banking APIs have copied the pattern because a double charge is one of the most expensive bugs you can ship.",
        },
        { kind: 'h', text: 'gRPC, GraphQL and how to choose' },
        {
          kind: 'p',
          text: 'gRPC runs on HTTP/2 and uses Protocol Buffers, a compact binary format with a schema. You define services in a `.proto` file and generate client and server code for many languages. GraphQL lets the client send a query that lists exactly the fields it needs, usually to one endpoint.',
        },
        {
          kind: 'table',
          head: ['', 'REST', 'gRPC', 'GraphQL'],
          rows: [
            ['Format', 'Usually JSON', 'Protocol Buffers (binary)', 'JSON'],
            ['Contract', 'Optional (OpenAPI)', 'Required (.proto)', 'Required (GraphQL schema)'],
            [
              'Best for',
              'Public APIs, web',
              'Internal service-to-service calls',
              'Frontends that need flexible data',
            ],
            [
              'HTTP caching',
              'Easy, built into HTTP',
              'Not with standard HTTP caches',
              'Harder, queries are usually POST',
            ],
            [
              'Watch out for',
              'Many round trips to assemble data',
              'Browsers need a proxy',
              'Expensive queries, N+1 resolvers',
            ],
          ],
        },
        { kind: 'h', text: 'Versioning' },
        {
          kind: 'p',
          text: 'Backward-compatible changes, such as a new optional field or a new endpoint, need no new version. Breaking changes, such as removing a field or changing its type or meaning, do. The common approach is a version in the path (`/v1/`), which is visible and easy to route; another is a header. The policy matters more than the format: how long you support an old version and how you warn callers before removing it.',
        },
        {
          kind: 'note',
          text: 'Common mistake: always returning `200 OK` with `{ "success": false }` in the body. This breaks caches, monitoring and every client that relies on status codes. Use the correct HTTP code and one consistent error format across the API.',
        },
      ],
      takeaways: [
        'REST names resources with nouns, actions with HTTP methods, and results with status codes.',
        'Use idempotency keys for non-idempotent operations such as creating a payment.',
        'Cursor pagination is more stable than offset pagination on large, changing data.',
        'REST for public APIs, gRPC for fast internal calls, GraphQL for flexible frontends.',
        'Version only for breaking changes, and publish a schedule for retiring old versions.',
      ],
      interview: [
        {
          question:
            'Design the API for creating a payment so that client retries never charge twice.',
          answer:
            'I would expose `POST /v1/payments` and require an `Idempotency-Key` header, a UUID the client creates once per payment attempt. On the server, I insert the key into a table with a unique constraint, scoped to the merchant, together with a hash of the request body. If the insert succeeds, I process the payment and store the response against the key. If the key already exists with a stored response, I return that response unchanged. If it exists but is still in progress, I return `409` so the client retries later. If the same key arrives with a different body, I reject it with `422`. Keys expire after a fixed window, such as 24 hours.',
        },
        {
          question:
            'Offset or cursor pagination: which would you use for an activity feed and why?',
          answer:
            'Cursor pagination. A feed constantly receives new items. With offsets, a new item at the top shifts everything down, so the next page repeats an item, and deleted items cause skips. Offsets are also slow on deep pages because the database must count and discard all skipped rows. A cursor encodes the position of the last item, for example its `created_at` and `id`, and the query becomes `WHERE (created_at, id) < (cursor values) ORDER BY created_at DESC, id DESC LIMIT 20`, which an index serves directly. The trade-off is that users cannot jump to page 50, which a feed does not need anyway.',
        },
        {
          question: 'When would you choose gRPC or GraphQL over REST?',
          answer:
            'gRPC fits internal service-to-service calls where both sides are under my control: the `.proto` contract generates typed clients, the binary format is compact, and HTTP/2 supports streaming. It is less convenient for browsers and public partners. GraphQL fits when many different clients, such as web and mobile apps, need different shapes of the same data and I want to avoid many REST round trips or endpoint sprawl. I would watch for expensive nested queries by adding depth limits and batching to avoid N+1 lookups. For a public API that many third parties consume, I would still default to REST with OpenAPI because everyone knows it and HTTP caching works.',
        },
      ],
    },

    // 6
    {
      slug: 'databases',
      title: 'Databases',
      summary:
        'You will understand when to pick SQL or NoSQL, how indexes work, what transactions and ACID guarantee, and how replication and sharding help a database scale.',
      blocks: [
        {
          kind: 'p',
          text: 'Data usually lives longer than code. You can rewrite an application, but moving hundreds of millions of rows to a new model is slow and risky. That is why choosing and designing the database is one of the heaviest architecture decisions.',
        },
        { kind: 'h', text: 'SQL and NoSQL' },
        {
          kind: 'p',
          text: 'Relational (SQL) databases such as PostgreSQL and MySQL store data in tables with a fixed schema and support joins and strong transactions. NoSQL is a family name for other models: document stores (MongoDB) keep JSON-like documents, key-value stores (Redis, DynamoDB) look up by key, wide-column stores (Cassandra) handle very high write volume, and graph databases (Neo4j) suit highly connected data.',
        },
        {
          kind: 'p',
          text: 'A relational database is a good default for most business applications. Choose NoSQL for a specific reason: very simple key lookups at huge scale, data without a fixed shape, or distributed writes that a single SQL server cannot handle.',
        },
        {
          kind: 'p',
          text: "Normalization means splitting data so each fact is stored once. The customer's name lives in `customers`, and orders store only `customer_id`, so copies never disagree. Denormalization means copying data on purpose to make reads faster, at the price of keeping the copies in sync yourself.",
        },
        { kind: 'h', text: 'Indexes' },
        {
          kind: 'p',
          text: "Without an index, finding one customer's orders means scanning the whole table. An index works like the index at the back of a book. The most common kind is the B-tree: a balanced tree that keeps values sorted, so finding one value or a range takes a few steps down the tree instead of reading every row.",
        },
        {
          kind: 'p',
          text: 'The cost: every `INSERT`, `UPDATE` and `DELETE` must also update each related index, and indexes use disk space. Indexes make reads faster and writes slower. Create them for queries that really run often, not for every column.',
        },
        {
          kind: 'code',
          lang: 'sql',
          code: `CREATE TABLE orders (
  id          BIGSERIAL PRIMARY KEY,
  customer_id BIGINT      NOT NULL REFERENCES customers (id),
  status      TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The most frequent query: a customer's latest orders.
-- A composite index on (customer_id, created_at) serves both WHERE and ORDER BY.
CREATE INDEX idx_orders_customer_created
  ON orders (customer_id, created_at DESC);

SELECT id, status, created_at
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 20;

-- Check that the database really uses the index
EXPLAIN ANALYZE
SELECT id FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 20;

-- A transaction: both updates succeed or both are rolled back
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;`,
        },
        { kind: 'h', text: 'Transactions, ACID and isolation' },
        {
          kind: 'list',
          items: [
            'Atomicity: all statements in a transaction succeed, or none do.',
            'Consistency: data always satisfies the declared constraints (foreign keys, `NOT NULL`, `CHECK`).',
            "Isolation: concurrent transactions do not see each other's half-finished work, to a configurable degree.",
            'Durability: once `COMMIT` returns, the data survives a crash or restart.',
          ],
        },
        {
          kind: 'p',
          text: 'Isolation has levels: Read Committed (the PostgreSQL default), Repeatable Read (the MySQL InnoDB default) and Serializable (safest, slowest). Lower levels allow some anomalies, such as reading the same row twice and getting different values. Know your level before writing “read the balance, then subtract” logic.',
        },
        { kind: 'h', text: 'Replication and sharding' },
        {
          kind: 'p',
          text: 'Replication copies data from a primary to one or more replicas. Read replicas take read traffic off the primary, but they usually lag slightly behind, so a read right after a write may not see the new data. Sharding (or partitioning) splits data by a key, such as `customer_id`, across several machines. It scales writes and storage, but queries across shards and joins become hard.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption:
            'Writes go to the primary; replicas copy the change log and serve reads, slightly behind.',
          steps: [
            { label: 'App writes', detail: 'INSERT, UPDATE' },
            { label: 'Primary', detail: 'source of truth' },
            { label: 'Change log', detail: 'copied async' },
            { label: 'Read replicas', detail: 'may lag' },
            { label: 'App reads', detail: 'most queries' },
          ],
        },
        {
          kind: 'example',
          title: 'Instagram and Stack Overflow',
          text: "Instagram's engineering blog explained how it sharded PostgreSQL: thousands of logical shards mapped onto fewer physical servers, and 64-bit IDs that contain a timestamp, the logical shard ID and a sequence number, so any ID tells you where its row lives. Stack Overflow shows the other end: for years it has publicly described serving a very large site from a small number of powerful SQL Server machines, by scaling up and tuning queries rather than sharding.",
        },
        {
          kind: 'note',
          text: 'Tip: sharding is expensive and hard to undo. Try these first, in order: the right indexes, better queries, caching, read replicas, a bigger machine. Many systems go very far with one primary and a few replicas.',
        },
      ],
      takeaways: [
        'A relational database is a good default; pick NoSQL for a specific reason.',
        'B-tree indexes speed up reads but slow down writes and use space.',
        'Transactions guarantee ACID; know which isolation level you run at.',
        'Read replicas scale reads but lag; sharding scales writes but is costly.',
      ],
      interview: [
        {
          question: 'A query on a large table became slow. How do you investigate?',
          answer:
            'First I confirm it with data: which query, how slow at the 95th percentile, and since when. Then I run `EXPLAIN ANALYZE` to see the real plan. Common findings are a sequential scan because no index matches the `WHERE` and `ORDER BY`, an index that exists but is not used because of a function on the column or a type mismatch, or a bad row estimate from stale statistics. I fix the cause: add a composite index in the right column order, rewrite the predicate, or run `ANALYZE`. I also check for N+1 query patterns in the application, and I measure again after the change to prove it helped.',
        },
        {
          question: 'Why not add an index on every column?',
          answer:
            'Every index must be updated on each insert, update and delete, so write latency and write amplification grow with each index. Indexes use disk and memory; if the working set no longer fits in RAM, all queries slow down. Many single-column indexes also do not help multi-column queries; one composite index matching the real query is better. The planner may still ignore low-selectivity indexes, such as a boolean column. So I add indexes for the queries that actually run often, check them with `EXPLAIN`, and periodically drop indexes that usage statistics show are never read.',
        },
        {
          question: 'How would you shard a users table, and what problems come with it?',
          answer:
            'I would pick a shard key that most queries include and that spreads load evenly, typically `user_id`, and hash it to a logical shard. I would create many more logical shards than servers, so I can move shards between machines later without re-hashing everything. Problems: queries that do not include the key, such as “find by email”, must hit all shards or use a separate lookup table. Cross-shard transactions and joins are gone. Hot keys, such as a celebrity account, can overload one shard. Rebalancing, backups and schema migrations now run per shard. Because of all this, I would only shard after replicas, caching and vertical scaling are exhausted.',
        },
        {
          question:
            'A user updates their profile and the page still shows old data. What might cause it?',
          answer:
            "A likely cause is replication lag: the write went to the primary, but the following read hit a read replica that has not applied the change yet. Other causes are a stale cache entry that was not invalidated, or a CDN or browser caching the response. For replica lag, I would use “read your own writes”: route a user's reads to the primary for a short time after they write, or pass the write's log position and wait until the replica has reached it. For caches, I would delete the key on write and make sure profile responses are not cached publicly.",
        },
      ],
    },

    // 7
    {
      slug: 'caching-and-cdn',
      title: 'Caching and CDNs',
      summary:
        'You will know where to place a cache, how cache-aside and write-through differ, and how to handle TTLs, invalidation and cache stampedes.',
      blocks: [
        {
          kind: 'p',
          text: 'A cache stores the result of expensive work in a faster place so it can be reused. Caching is one of the most effective ways to cut latency and protect the database. It is also a source of bugs that are hard to find, because users see stale data.',
        },
        { kind: 'h', text: 'Where to cache' },
        {
          kind: 'diagram',
          layout: 'flow',
          caption:
            'A request can be answered by a cache at each hop before it ever reaches the database.',
          steps: [
            { label: 'Client', detail: 'browser cache' },
            { label: 'CDN', detail: 'edge copies' },
            { label: 'Load balancer', detail: 'spreads traffic' },
            { label: 'App', detail: 'in-process cache' },
            { label: 'Redis', detail: 'shared cache' },
            { label: 'Database', detail: 'source of truth' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Client: the browser or mobile app keeps responses according to HTTP headers such as `Cache-Control: max-age=60`.',
            'CDN (Content Delivery Network): servers in many locations that keep copies close to users. Great for images, JS and CSS, and also for pages or API responses that rarely change.',
            'Application: an in-process memory cache (fastest, but one copy per instance) or a shared cache such as Redis or Memcached.',
            'Database: the database caches data pages in RAM itself; materialized views can store the result of a heavy query.',
          ],
        },
        {
          kind: 'p',
          text: 'Redis is an in-memory key-value store. It is very fast, lets you set an expiry per key (for example `SET product:42 "..." EX 300`), and offers structures such as lists, sets and sorted sets. It is a popular choice for a cache shared by many app instances.',
        },
        { kind: 'h', text: 'Read and write strategies' },
        {
          kind: 'p',
          text: 'Cache-aside (lazy loading) is the most common pattern. The app asks the cache first. On a miss, it reads the database and writes the result into the cache. When data changes, the app writes to the database and then deletes the cache key. Write-through works the other way: every write updates the database and the cache together, so the cache is always fresh, but you also cache data nobody may read.',
        },
        {
          kind: 'code',
          lang: 'ts',
          code: `type Product = { id: string; name: string; price: number };

// A small interface is enough; the real implementation can wrap Redis
type Cache = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
};

type ProductDb = {
  findProduct(id: string): Promise<Product | null>;
  saveProduct(product: Product): Promise<void>;
};

const PRODUCT_TTL_SECONDS = 300;
const productKey = (id: string) => 'product:' + id;

export async function getProduct(id: string, cache: Cache, db: ProductDb) {
  const cached = await cache.get(productKey(id));
  if (cached !== null) return JSON.parse(cached) as Product;

  const product = await db.findProduct(id);
  if (product) {
    await cache.set(productKey(id), JSON.stringify(product), PRODUCT_TTL_SECONDS);
  }
  return product;
}

export async function updateProduct(product: Product, cache: Cache, db: ProductDb) {
  await db.saveProduct(product);
  // Delete rather than overwrite: the next read loads the latest row from the database
  await cache.del(productKey(product.id));
}`,
        },
        { kind: 'h', text: 'TTL, invalidation and stampedes' },
        {
          kind: 'p',
          text: 'TTL (time to live) is how long an entry stays in the cache. A short TTL gives fresher data but fewer cache hits; a long TTL is the opposite. Always set a TTL, even when you delete keys on write, so a forgotten invalidation still expires on its own.',
        },
        {
          kind: 'p',
          text: 'Invalidation, knowing exactly which keys to remove when data changes, is the hard part. One price change can affect the product page, the category page and search results. The more combined views you cache, the harder it is to invalidate correctly.',
        },
        {
          kind: 'p',
          text: 'A cache stampede (or thundering herd) happens when a very hot key expires and thousands of requests miss at once and all hit the database. Fixes: let only one request reload the key (a lock, or merging waiting requests), refresh the value before it expires, or add a random amount to each TTL so keys do not expire together.',
        },
        {
          kind: 'example',
          title: 'Facebook and memcache leases',
          text: 'In the 2013 paper “Scaling Memcache at Facebook”, Facebook described running memcached as a huge look-aside cache in front of MySQL. To handle stampedes and stale writes, a client that misses gets a “lease” token. Only the lease holder may fill the key, and other clients briefly wait or accept a slightly stale value. Deletes after database writes invalidate the cache. It is cache-aside, solved carefully at very large scale.',
        },
        {
          kind: 'note',
          text: "Common mistake: adding a cache before measuring. If a query is slow because of a missing index, a cache only hides the problem and adds the risk of stale data. Fix the query first, cache second. And never cache a user's private data at a CDN under a shared key.",
        },
      ],
      takeaways: [
        'You can cache at the client, the CDN, the app and the database; closer to the user is faster.',
        'Cache-aside: read from the cache, load from the database on a miss, delete the key on write.',
        'Always set a TTL as a safety net for missed invalidations.',
        'Prevent stampedes by letting one request reload a key and by spreading expiry times.',
      ],
      interview: [
        {
          question: 'Cache-aside or write-through: which would you choose for a product catalogue?',
          answer:
            'Cache-aside, with delete-on-write. The catalogue is read far more than it is written, and only a fraction of products are popular, so lazily caching what is actually requested keeps memory focused on hot items. On update I write the database first, then delete the cache key; the next read repopulates it. I would also set a TTL of a few minutes as a safety net. Write-through would keep entries always fresh, but it writes every product into the cache, including ones nobody views, and it couples the write path to cache availability. If prices must be exact at checkout, I read the price from the database there, not from the cache.',
        },
        {
          question: 'Why delete the cache key on update instead of writing the new value?',
          answer:
            'Because of race conditions. If two requests update the same product, they can write to the database in one order and to the cache in the other, leaving the old value in the cache indefinitely. Deleting is idempotent and safe in any order: the next reader loads the current row. There is still a small window where a reader loads old data just before the write and puts it back after the delete. TTLs bound that window, and techniques like leases or versioned values close it further if the data is critical.',
        },
        {
          question:
            'A popular key expires and the database CPU spikes to 100%. What happened and how do you prevent it?',
          answer:
            'That is a cache stampede: many requests missed at the same moment and all queried the database for the same value. To prevent it I would make sure only one request recomputes the value, using a short lock in Redis or in-process request coalescing, while others wait briefly or serve the old value. I can refresh hot keys in the background before they expire, sometimes called early or probabilistic refresh. I would also add jitter to TTLs so many keys created together do not expire together. Finally, the database should have connection limits so a stampede degrades gracefully instead of taking it down.',
        },
      ],
    },

    // 8
    {
      slug: 'async-and-event-driven',
      title: 'Asynchronous processing and event-driven design',
      summary:
        'You will understand queues and pub/sub, why consumers must be idempotent, and how dead-letter queues, the outbox pattern and sagas work.',
      blocks: [
        {
          kind: 'p',
          text: 'Not every task must finish while the user waits. A confirmation email, a thumbnail or a statistics update can happen a few seconds later. Moving that work to a queue makes the API respond faster, and if the email provider is down, orders are still created.',
        },
        { kind: 'h', text: 'Queues and pub/sub' },
        {
          kind: 'p',
          text: 'With a message queue such as RabbitMQ or Amazon SQS, a producer pushes messages in, and each message goes to one consumer. Adding consumers spreads the work over more machines. With pub/sub (publish/subscribe), a producer publishes an event and every subscriber gets its own copy. An `OrderPlaced` event can reach the email, inventory and analytics services at the same time. Kafka is an event log: events are stored durably in order and several consumer groups read them independently, so it supports both styles.',
        },
        {
          kind: 'p',
          text: 'In an event-driven architecture, parts of the system react to events instead of calling each other directly. The publisher does not need to know who is listening, so coupling drops. The cost is that the flow is harder to follow, because it is no longer one chain of function calls.',
        },
        {
          kind: 'example',
          title: 'LinkedIn and Kafka',
          text: 'Kafka was built at LinkedIn to move activity data, such as page views and searches, between many systems. Instead of each system connecting to every other one, producers write events to Kafka once and any number of consumers read them at their own pace. LinkedIn open-sourced it in 2011 and it became an Apache project. That “central log of events” idea is now a common backbone for event-driven systems.',
        },
        { kind: 'h', text: 'At-least-once delivery and idempotent consumers' },
        {
          kind: 'p',
          text: 'Most queue systems guarantee at-least-once delivery. If a consumer finishes the work but crashes before it acknowledges (acks) the message, the message is delivered again. So the same message can arrive twice. End-to-end exactly-once is very hard, so the practical answer is an idempotent consumer: processing a message many times has the same result as processing it once.',
        },
        {
          kind: 'code',
          lang: 'ts',
          code: `type OrderPaidEvent = { eventId: string; orderId: string };

type Tx = { query(sql: string, params: unknown[]): Promise<{ rowCount: number }> };
type Db = { transaction(work: (tx: Tx) => Promise<void>): Promise<void> };

// processed_events has event_id as its primary key.
// Recording "handled" and applying the change happen in ONE transaction:
// either both happen or neither does.
export async function handleOrderPaid(event: OrderPaidEvent, db: Db): Promise<void> {
  await db.transaction(async (tx) => {
    const inserted = await tx.query(
      'INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING',
      [event.eventId],
    );
    if (inserted.rowCount === 0) return; // already handled on an earlier delivery

    await tx.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', event.orderId]);
  });
  // Ack the message only after this function returns successfully.
}`,
        },
        { kind: 'h', text: 'Dead-letter queues, outbox and sagas' },
        {
          kind: 'list',
          items: [
            'Dead-letter queue (DLQ): a message that fails more than the allowed number of times moves to a separate queue, so it does not block others and a human can inspect it. Alert when the DLQ receives messages.',
            'Outbox pattern: writing to the database and publishing an event are two different systems; if the write succeeds and the publish fails, the event is lost. The fix: in the same transaction as the business change, insert the event into an `outbox` table. A separate relay reads that table, publishes to the broker and marks rows as sent. It may publish a duplicate, so consumers must still be idempotent.',
            "Saga: when one business process spans several services (reserve stock, take payment, confirm order), there is no shared transaction. A saga runs local steps one by one, each with a compensating action, such as releasing stock if payment fails. It can be orchestrated by a coordinator, or choreographed by services reacting to each other's events.",
          ],
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption:
            'Outbox pattern: the event is saved with the business change, then relayed to the broker.',
          steps: [
            { label: 'Business change', detail: 'one DB transaction' },
            { label: 'Outbox table', detail: 'event row saved' },
            { label: 'Relay worker', detail: 'polls, publishes' },
            { label: 'Message broker', detail: 'Kafka, RabbitMQ' },
            { label: 'Consumer', detail: 'idempotent' },
          ],
        },
        {
          kind: 'note',
          text: 'Common mistake: assuming messages arrive in order. Many systems do not guarantee order, or only within one partition. If `OrderCancelled` arrives before `OrderPaid`, the consumer needs enough information (a version, a timestamp, the current state) to handle it correctly.',
        },
      ],
      takeaways: [
        'A queue gives each message to one consumer; pub/sub sends each event to every subscriber.',
        'Assume a message can arrive more than once, and make every consumer idempotent.',
        'A dead-letter queue keeps failing messages aside for inspection, with an alert.',
        'The outbox pattern stops events from being lost when you write data and publish together.',
        'A saga replaces a distributed transaction with local steps and compensating actions.',
      ],
      interview: [
        {
          question:
            'Your queue delivers at least once. How do you make sure an order is not shipped twice?',
          answer:
            "I make the consumer idempotent. Each message carries a unique event ID. In the same database transaction as the business change, the consumer inserts that ID into a `processed_events` table with a unique constraint. If the insert conflicts, the event was already handled, so it skips the work and acks. Because the marker and the change commit together, a crash cannot leave one without the other. Where possible I also make the operation naturally idempotent, for example `UPDATE shipments SET status = 'shipped' WHERE order_id = ? AND status = 'pending'`. For side effects outside my database, such as calling a shipping provider, I pass the event ID as the provider's idempotency key.",
        },
        {
          question: 'Explain the outbox pattern. What problem does it solve?',
          answer:
            'It solves the dual-write problem. A service must update its database and publish an event, but these are two systems with no shared transaction. If it writes and then crashes before publishing, other services never learn about the change. If it publishes first and the write fails, they hear about something that did not happen. With an outbox, the service inserts the event into an `outbox` table in the same transaction as the business change. A relay process, either polling or reading the database change log, publishes those rows and marks them as sent. Delivery becomes at-least-once, so consumers deduplicate. The cost is a little extra latency and one more component to monitor.',
        },
        {
          question: 'What is a dead-letter queue and how should a team operate it?',
          answer:
            'It is where messages go after failing a set number of retries, for example a malformed payload or a bug for one specific customer. Without it, a “poison message” is retried forever and can block the queue or waste capacity. Operating it well means: alert when its depth is above zero, store the failure reason with the message, and have a documented way to inspect, fix and replay messages back to the main queue once the bug is fixed. Retries before the DLQ should use backoff, so a temporary outage of a dependency does not push healthy messages into the DLQ.',
        },
      ],
    },

    // 9
    {
      slug: 'scale-and-reliability',
      title: 'Scale and reliability',
      summary:
        'You will understand how systems scale, the intuition behind CAP and PACELC, the techniques that stop failures from spreading, and how SLIs, SLOs and error budgets measure reliability.',
      blocks: [
        {
          kind: 'p',
          text: 'A system that runs well on your laptop can collapse under real traffic, or when one dependency slows down. This lesson collects the techniques that help a system handle load and survive failures, because in production, failure is not a question of if but when.',
        },
        { kind: 'h', text: 'Vertical and horizontal scaling' },
        {
          kind: 'p',
          text: 'Vertical scaling means a bigger machine: more CPU, more RAM. It is simple and needs no code change, but it has a ceiling and one machine is still a single point of failure. Horizontal scaling means more machines sharing the load. The requirement is that services are stateless: they do not keep sessions or user files in local memory or disk. State moves to a database, Redis or object storage, so any instance can handle any request.',
        },
        {
          kind: 'p',
          text: 'A load balancer sits in front of the instances and spreads requests, for example round-robin (take turns) or least connections (pick the least busy). It also runs health checks and stops sending traffic to unhealthy instances.',
        },
        { kind: 'h', text: 'CAP and PACELC' },
        {
          kind: 'p',
          text: 'The CAP theorem says that when the network between nodes is cut (a network partition), a distributed data system must choose. It can keep consistency, so every node returns the latest data and some requests are refused. Or it can keep availability, so it still answers but the data may be stale. Partitions will happen, so the real question is which side you choose when they do. PACELC adds: Else, when there is no partition, you still trade latency against consistency, because waiting for replicas to agree takes time.',
        },
        { kind: 'h', text: 'Stopping failures from spreading' },
        {
          kind: 'list',
          items: [
            'Timeouts: every network call needs a deadline. Without one, a slow dependency holds all your connections and threads.',
            'Retries with exponential backoff and jitter: wait longer after each failure (doubling the delay), plus a random amount so thousands of clients do not retry at the same moment. Retry only temporary errors and idempotent operations.',
            'Circuit breaker: when the error rate to a dependency crosses a threshold, stop calling it for a while and fail fast or return a fallback. Then try a few calls to see whether it has recovered. This gives the dependency time to heal.',
            'Rate limiting: cap the requests per client per time window, often with a token bucket algorithm, and return `429` when exceeded. It protects the system from abuse and sudden spikes.',
          ],
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Retry with exponential backoff and jitter, up to a fixed number of attempts.',
          steps: [
            { label: 'Call service', detail: 'with timeout' },
            { label: 'Failed?', detail: 'temporary error' },
            { label: 'Back off', detail: 'delay doubles' },
            { label: 'Add jitter', detail: 'random wait' },
          ],
          loop: 'try again, max N times',
        },
        {
          kind: 'code',
          lang: 'ts',
          code: `export async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 5,
  baseMs = 100,
  capMs = 5000,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= maxAttempts) throw err;
      // Capped exponential backoff, then "full jitter": pick a random delay in [0, ceiling)
      const ceiling = Math.min(capMs, baseMs * 2 ** (attempt - 1));
      const delay = Math.random() * ceiling;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}`,
        },
        {
          kind: 'example',
          title: 'Netflix: circuit breakers and Chaos Monkey',
          text: 'Netflix open-sourced Hystrix, a library that wrapped calls to other services with timeouts, circuit breakers and fallbacks. If the recommendations service failed, the page could still load with a generic list instead of an error. Netflix also built Chaos Monkey, which randomly terminates production instances so engineers must design services that survive losing a machine. The idea: practise failure on purpose so real failures are routine.',
        },
        {
          kind: 'note',
          text: 'Common mistake: retrying at every layer. If the client retries 3 times, the gateway 3 times and the service 3 times, one failure at the bottom can become 27 requests, exactly when the dependency is overloaded. Choose one layer to own retries.',
        },
        { kind: 'h', text: 'SLI, SLO, SLA and error budgets' },
        {
          kind: 'p',
          text: 'An SLI (Service Level Indicator) is a measured number, such as the share of requests that succeed in under 300 ms. An SLO (Service Level Objective) is the internal target for it, such as 99.9% over 30 days. An SLA (Service Level Agreement) is a promise to customers with consequences such as refunds, usually looser than the SLO. The error budget is what is left: a 99.9% SLO allows 0.1% failure, about 43 minutes of full downtime in 30 days. While budget remains, ship features; when it runs out, focus on reliability.',
        },
      ],
      takeaways: [
        'Stateless services are what make horizontal scaling behind a load balancer possible.',
        'CAP: during a partition, choose consistency or availability. PACELC: otherwise, trade latency against consistency.',
        'Every network call needs a timeout; retries need backoff, jitter and a single owning layer.',
        'Circuit breakers and rate limiting stop failures and overload from spreading.',
        'SLOs and error budgets turn reliability into numbers you can decide with.',
      ],
      interview: [
        {
          question: 'How would you make a service horizontally scalable?',
          answer:
            'First, remove local state. Sessions go to a shared store such as Redis, or I use signed tokens; uploaded files go to object storage; scheduled jobs use a distributed lock or a dedicated worker so they do not run on every instance. Then I put instances behind a load balancer with health checks, and use autoscaling on a metric that reflects load, such as CPU or request rate. Next I check what becomes the bottleneck when instances multiply, usually the database connection count, so I add a connection pooler and read replicas. Finally I load-test to confirm throughput grows roughly with instance count.',
        },
        {
          question: 'Explain the CAP theorem with a practical example.',
          answer:
            "Imagine a shopping cart stored on two data centres, and the link between them breaks. A user adds an item in one data centre. If the system chooses consistency, the other data centre refuses cart writes or reads until the link returns, so users may see errors. If it chooses availability, both sides keep accepting writes and the carts diverge, to be merged later. Amazon's Dynamo paper chose availability for the cart, merging conflicting versions. A bank ledger would choose consistency. PACELC reminds me that even without a partition, synchronous replication for consistency adds latency to every write.",
        },
        {
          question: 'Why add jitter to retries, and how does a circuit breaker work?',
          answer:
            "Without jitter, clients that failed together retry together, at exactly 100 ms, 200 ms, 400 ms, creating synchronised spikes that keep the dependency overloaded. Random jitter spreads the retries over time. A circuit breaker has three states. Closed: calls go through and failures are counted. When failures in a window exceed a threshold, it opens: calls fail immediately or use a fallback, without touching the dependency. After a cool-down it goes half-open and lets a few test calls through; if they succeed it closes, otherwise it opens again. This protects both my service's threads and the struggling dependency.",
        },
        {
          question: 'What is an error budget and how does it change team behaviour?',
          answer:
            'If the SLO is 99.9% successful requests over 30 days, the error budget is the remaining 0.1%. It turns the argument between “ship faster” and “be more careful” into a shared number. While budget remains, the team can take risks: release more often, run experiments. If an incident burns most of the budget, the agreed policy kicks in, for example freezing risky launches and spending the next sprint on reliability work. It also stops over-engineering: aiming for 100% is extremely expensive, and users usually cannot tell 99.99% from 99.999% because their own network fails more often.',
        },
      ],
    },

    // 10
    {
      slug: 'observability-and-decisions',
      title: 'Observability and architecture decisions',
      summary:
        'You will know how to use logs, metrics and traces to understand a running system, how to record decisions as ADRs, and how to approach a system design problem step by step.',
      blocks: [
        {
          kind: 'p',
          text: 'Architecture does not end when code is deployed. You need to know how the system really behaves, and you need to leave a record of why it was built this way. This last lesson covers three skills: observing a system, recording decisions, and solving a design problem from scratch.',
        },
        { kind: 'h', text: 'The three pillars of observability' },
        {
          kind: 'p',
          text: 'Observability is how well you can understand what is happening inside a system from the data it emits, including problems you have never seen before.',
        },
        {
          kind: 'list',
          items: [
            'Logs: records of individual events. Prefer structured logs (JSON with fields such as `level`, `requestId`, `userId`) over free text, so you can filter and search them.',
            'Metrics: numbers aggregated over time, such as requests per second, error rate and latency at p50, p95 and p99 (the value that 50%, 95% or 99% of requests are faster than). Cheap to store and ideal for dashboards and alerts.',
            'Traces: follow one request across several services. Each step is a span with a start and end time. Traces answer “where did this request spend its time?”',
          ],
        },
        {
          kind: 'p',
          text: 'OpenTelemetry is an open, vendor-neutral standard: APIs, SDKs and a protocol for collecting all three kinds of data. You instrument your code once and can send the data to different storage and visualisation tools without rewriting it.',
        },
        {
          kind: 'note',
          text: 'Alert on symptoms, not causes. “Checkout error rate above 2% for 5 minutes” is something users feel. “CPU on server 3 at 90%” may affect nobody. An alert that needs no immediate action should be removed or turned into a report; otherwise the on-call team learns to ignore alerts.',
        },
        { kind: 'h', text: 'Architecture Decision Records' },
        {
          kind: 'p',
          text: 'Six months from now, nobody will remember why you chose Kafka over RabbitMQ. An ADR (Architecture Decision Record) is a short text file that records one decision: the context, the choice, the reasons and the consequences. ADRs are numbered, stored in the repository next to the code, and not edited after acceptance. When you change your mind, you write a new ADR that supersedes the old one. A common format, proposed by Michael Nygard, looks like this:',
        },
        {
          kind: 'code',
          lang: 'text',
          code: `# ADR 0007: Use the outbox pattern to publish order events

Status: Accepted (supersedes ADR 0004)
Date: 2026-03-14

## Context
The order service writes to PostgreSQL and then publishes an event to the broker.
When the broker fails after the write, the event is lost and inventory is not updated.

## Decision
Insert events into an outbox table in the same transaction as the order.
A separate worker reads the outbox and publishes to the broker; consumers must be idempotent.

## Options considered
- Publish directly with retries: events are still lost if the process dies mid-way.
- Distributed transaction (2PC): the broker does not support it; high complexity.

## Consequences
+ No lost events when the broker is briefly down.
- Events arrive a few seconds later; one more worker to monitor.
- Duplicates are possible, so every consumer must deduplicate.`,
        },
        { kind: 'h', text: 'Approaching a system design problem' },
        {
          kind: 'diagram',
          layout: 'flow',
          caption:
            'Work through a design problem in this order, and state trade-offs at every step.',
          steps: [
            { label: 'Requirements', detail: 'features, qualities' },
            { label: 'Estimates', detail: 'rough numbers' },
            { label: 'High-level design', detail: 'main boxes' },
            { label: 'Deep dive', detail: 'hardest parts' },
            { label: 'Bottlenecks', detail: 'load, failures' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Requirements: the main features, who uses them, and which quality attributes matter most. Say clearly what is out of scope.',
            'Estimates (back-of-the-envelope): active users, peak requests per second, read-to-write ratio, data size after a few years. The order of magnitude is enough.',
            'High-level design: draw the main boxes (clients, load balancer, services, database, cache, queue) and the data flow for one or two key use cases. Sketch the API and data model.',
            'Deep dive: pick the two or three hardest parts and analyse them, such as ID generation, sharding, or keeping cache and database consistent.',
            'Bottlenecks: what happens at ten times the load, or when a component dies? State the trade-offs and what you would measure to check them.',
          ],
        },
        {
          kind: 'example',
          title: 'A ticket sale, estimated',
          text: 'A concert with 50,000 seats goes on sale. Suppose 1 million people open the page in the first 5 minutes and each makes about 10 requests while browsing seats. That is 10 million requests in 300 seconds, about 33,000 requests per second. But at most 50,000 bookings can ever succeed. So reads dominate: serve the seat map from a cache or CDN and accept that it is a few seconds old. Writes are few but must be strictly correct: reserve each seat with a conditional update in the database, and put a waiting-room queue in front to control the rate.',
        },
        {
          kind: 'p',
          text: 'There is no single right answer. A good design is a clear chain of reasoning: from requirements to numbers, from numbers to choices, and every choice with its price stated.',
        },
      ],
      takeaways: [
        'Logs, metrics and traces answer different questions; OpenTelemetry standardises how to collect them.',
        'Alert on symptoms users feel, and make every alert require action.',
        'Record each important architecture decision as a short ADR stored with the code.',
        'Solve design problems in order: requirements, estimates, high-level design, deep dive, bottlenecks.',
      ],
      interview: [
        {
          question:
            'Users report the site is slow, but CPU and memory look normal. How do you find the cause?',
          answer:
            "I start from the symptom with metrics: which endpoints have higher p95 or p99 latency, since when, and whether it matches a deploy or a traffic change. Normal CPU suggests the service is waiting, not computing, so I look at traces for slow requests to see which span grew: a database query, a call to another service, or a lock. Then I drill into that dependency: slow query logs and `EXPLAIN`, connection pool saturation, or the other service's own dashboards. Structured logs filtered by the trace ID give details for specific requests. Once I find the cause, I add a metric or alert so it is caught earlier next time.",
        },
        {
          question:
            'What is the difference between logs, metrics and traces? When do you use each?',
          answer:
            'Metrics are cheap aggregated numbers over time: request rate, error rate, latency percentiles, queue depth. I use them for dashboards and alerts, to know that something is wrong. Traces follow a single request across services as a tree of timed spans; I use them to find where time is spent or which service failed. Logs are detailed records of individual events; I use them to understand why, for example the exact error and input for one request. They work best connected: an alert from a metric, a slow trace example linked from the dashboard, and logs found through the trace ID. OpenTelemetry helps by propagating that context across services.',
        },
        {
          question: 'Design a URL shortener. Walk me through your approach.',
          answer:
            'Requirements: create a short link, redirect quickly, optional expiry; reads far exceed writes. Estimates: say 100 million new links a month is roughly 40 writes per second, and with 100 reads per write about 4,000 redirects per second; each record is small, so storage stays manageable. API: `POST /links` returns a code; `GET /{code}` returns a `301` or `302` redirect. IDs: a base62 encoding of a unique counter or random 7-character codes with a uniqueness check. Storage: a key-value or relational table keyed by code. Reads go through a cache, since popular links are hot. Deep dive: ID generation without collisions, abuse prevention with rate limiting, and analytics recorded asynchronously through a queue.',
        },
        {
          question: 'How do you document and communicate an architecture decision to the team?',
          answer:
            'I write a short ADR in the repository: context, the decision, the options I rejected and why, and the consequences, including the negative ones. I share it as a pull request so people can comment before it is accepted, which turns review into a discussion of trade-offs rather than a surprise later. Once accepted, the ADR is not rewritten; if we change course, a new ADR supersedes it and links back. This gives new team members the history and stops the same debate from repeating. For big decisions I add a simple diagram and a list of metrics that would tell us the decision was wrong.',
        },
      ],
    },
  ],
  resources: [
    {
      label: 'Designing Data-Intensive Applications',
      note: "Martin Kleppmann's book; the most solid foundation on databases, replication, partitioning and distributed systems.",
      href: 'https://dataintensive.net/',
    },
    {
      label: 'The System Design Primer',
      note: 'A free GitHub guide that collects system design concepts with worked example problems.',
      href: 'https://github.com/donnemartin/system-design-primer',
    },
    {
      label: 'Martin Fowler: Software Architecture Guide',
      note: 'Articles on architecture, microservices and refactoring from one of the most respected writers in the field.',
      href: 'https://martinfowler.com/architecture/',
    },
    {
      label: 'Microservice Architecture Patterns',
      note: "Chris Richardson's pattern catalogue: saga, transactional outbox, API gateway, database per service.",
      href: 'https://microservices.io/patterns/',
    },
    {
      label: 'Site Reliability Engineering (Google)',
      note: 'The free online SRE book: SLOs, error budgets, monitoring and incident response.',
      href: 'https://sre.google/sre-book/table-of-contents/',
    },
    {
      label: 'Architecture Decision Records',
      note: 'A hub for ADRs: templates, tools and guidance on writing them.',
      href: 'https://adr.github.io/',
    },
    {
      label: 'OpenTelemetry Documentation',
      note: 'Official docs on logs, metrics, traces and how to instrument an application.',
      href: 'https://opentelemetry.io/docs/',
    },
    {
      label: 'AWS Well-Architected Framework',
      note: 'Questions and principles for reviewing an architecture across pillars such as reliability, performance, security and cost.',
      href: 'https://aws.amazon.com/architecture/well-architected/',
    },
  ],
};
