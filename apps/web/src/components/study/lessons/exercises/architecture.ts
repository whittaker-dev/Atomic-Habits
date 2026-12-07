// Practice problems for the Architecture track, one per lesson, keyed by lesson slug.
import type { Exercise } from '../types';

export const ARCHITECTURE_EXERCISES: Record<string, Exercise> = {
  'what-is-software-architecture': {
    title: 'Availability of a request path',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Your product manager wants to promise customers 99.9% availability. Before anyone signs that, you want to know what the current architecture can actually deliver. A request passes through a load balancer, an app tier and a database, and some of those have replicas.',
      },
      {
        kind: 'p',
        text: 'Describe the path as a tree. A `component` node has its own `availability` between 0 and 1. A `serial` node is up only when every part is up, so the chances multiply. A `parallel` node is a group of replicas: it is down only when every replica is down at the same time.',
      },
      {
        kind: 'p',
        text: 'Write `availability(node)` that returns the availability of the whole tree. Assume parts fail independently. Throw an error containing `Unknown node type` for any other `type`.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const db = { type: 'component', name: 'db', availability: 0.999 };
const app = { type: 'component', name: 'app', availability: 0.99 };

availability({ type: 'serial', parts: [app, db] });
// 0.99 * 0.999 = 0.98901

availability({ type: 'parallel', parts: [app, app] });
// 1 - (1 - 0.99) * (1 - 0.99) = 0.9999`,
      },
      {
        kind: 'list',
        items: [
          'Nodes nest to any depth: a `serial` path can contain a `parallel` group, and the other way round.',
          'Return the raw number; do not round it.',
        ],
      },
    ],
    starter: `/**
 * @param {object} node - { type: 'component', name, availability }
 *   | { type: 'serial', parts: node[] } | { type: 'parallel', parts: node[] }
 * @returns {number} availability between 0 and 1
 */
function availability(node) {
  // Your code here
}`,
    solution: `function availability(node) {
  if (node.type === 'component') return node.availability;
  if (node.type === 'serial') {
    return node.parts.reduce((total, part) => total * availability(part), 1);
  }
  if (node.type === 'parallel') {
    // The group fails only if every replica is down at once
    const allDown = node.parts.reduce((total, part) => total * (1 - availability(part)), 1);
    return 1 - allDown;
  }
  throw new Error('Unknown node type: ' + node.type);
}`,
    hints: [
      'Handle each node type separately and call `availability` recursively on the parts.',
      'For `serial`, multiply the parts together. For `parallel`, work with the chance of being down: `1 - a`.',
      'Parallel: multiply `(1 - availability(part))` over all parts to get the chance that all are down, then return one minus that.',
    ],
    tests: [
      {
        name: 'a single component returns its own availability',
        code: `expect(availability({ type: 'component', name: 'db', availability: 0.999 })).toBe(0.999);`,
      },
      {
        name: 'serial parts multiply',
        code: `const path = {
  type: 'serial',
  parts: [
    { type: 'component', name: 'lb', availability: 0.9999 },
    { type: 'component', name: 'app', availability: 0.999 },
    { type: 'component', name: 'db', availability: 0.999 },
  ],
};
expect(availability(path)).toBeCloseTo(0.9979012, 6);`,
      },
      {
        name: 'two replicas in parallel beat one',
        code: `const app = { type: 'component', name: 'app', availability: 0.99 };
expect(availability({ type: 'parallel', parts: [app, app] })).toBeCloseTo(0.9999, 9);`,
      },
      {
        name: 'nested: a redundant app tier in front of one database',
        code: `const app = { type: 'component', name: 'app', availability: 0.99 };
const path = {
  type: 'serial',
  parts: [
    { type: 'component', name: 'lb', availability: 0.9999 },
    { type: 'parallel', parts: [app, app] },
    { type: 'component', name: 'db', availability: 0.999 },
  ],
};
expect(availability(path)).toBeCloseTo(0.99880021, 6);`,
      },
      {
        name: 'the weakest serial part caps the whole path',
        code: `const path = {
  type: 'serial',
  parts: [
    { type: 'component', name: 'lb', availability: 0.9999 },
    { type: 'component', name: 'legacy-api', availability: 0.95 },
    { type: 'component', name: 'db', availability: 0.9999 },
  ],
};
expect(availability(path)).toBeLessThan(0.95);`,
      },
      {
        name: 'unknown node types throw',
        code: `expect(() => availability({ type: 'cluster', parts: [] })).toThrow('Unknown node type');`,
      },
    ],
  },

  'design-principles': {
    title: 'Sign-up service with injected dependencies',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'The old sign-up code called the database driver, `Date.now()` and the email SDK directly, so every test needed a real database and sent real email. You are rewriting it with dependency inversion: the service receives everything it talks to as parameters, and tests pass in small fakes.',
      },
      {
        kind: 'p',
        text: 'Write `createSignupService({ users, mailer, now, newId })`. It returns an object with one method, `signUp(email)`, that follows these rules in order:',
      },
      {
        kind: 'list',
        items: [
          'Normalize the email: trim spaces and lowercase it.',
          "If it does not have exactly one `@` with text on both sides, throw `Error('Invalid email')`.",
          "If `users.findByEmail(email)` returns a user, throw `Error('Email already registered')`.",
          "Build `{ id: newId(), email, createdAt: now() }`, pass it to `users.save(user)`, then call `mailer.send(email, 'Welcome!')` and return the user.",
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const service = createSignupService({ users, mailer, now: () => 1700000000000, newId: () => 'u_1' });

service.signUp('  Ada@Example.COM ');
// { id: 'u_1', email: 'ada@example.com', createdAt: 1700000000000 }
// and mailer.send('ada@example.com', 'Welcome!') was called once

service.signUp('ada@example.com');
// throws Error('Email already registered')`,
      },
      {
        kind: 'list',
        items: [
          'Everything is synchronous in this exercise.',
          'Save before sending: if `users.save` throws, no welcome email may go out, and the error must reach the caller.',
          'Do not read the real clock or generate ids yourself; use `now` and `newId`.',
        ],
      },
    ],
    starter: `/**
 * @param {object} deps
 * @param {{ findByEmail(email: string): object | null, save(user: object): void }} deps.users
 * @param {{ send(to: string, subject: string): void }} deps.mailer
 * @param {() => number} deps.now - the current time in milliseconds
 * @param {() => string} deps.newId - returns a fresh user id
 * @returns {{ signUp(email: string): object }}
 */
function createSignupService({ users, mailer, now, newId }) {
  return {
    signUp(email) {
      // Your code here
    },
  };
}`,
    solution: `function createSignupService({ users, mailer, now, newId }) {
  return {
    signUp(rawEmail) {
      const email = rawEmail.trim().toLowerCase();
      const parts = email.split('@');
      if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error('Invalid email');
      if (users.findByEmail(email)) throw new Error('Email already registered');

      const user = { id: newId(), email, createdAt: now() };
      // Save first: a welcome email for an account that failed to save would confuse the user
      users.save(user);
      mailer.send(email, 'Welcome!');
      return user;
    },
  };
}`,
    hints: [
      'The service never creates its own collaborators. Everything it needs arrives in the `deps` object, which is what lets a test pass in fakes.',
      "Normalize first, then validate, then check for duplicates. `email.split('@')` must give exactly two non-empty parts.",
      'Call `users.save(user)` before `mailer.send(...)`. If `save` throws, let the error propagate and the email line is never reached.',
    ],
    tests: [
      {
        name: 'creates a user with the injected id and clock',
        code: `const saved = [];
const service = createSignupService({
  users: { findByEmail: (e) => saved.find((u) => u.email === e) || null, save: (u) => saved.push(u) },
  mailer: { send: () => {} },
  now: () => 1700000000000,
  newId: () => 'u_1',
});
const user = service.signUp('  Ada@Example.COM ');
expect(user).toEqual({ id: 'u_1', email: 'ada@example.com', createdAt: 1700000000000 });
expect(saved).toEqual([user]);`,
      },
      {
        name: 'sends one welcome email to the normalized address',
        code: `const sent = [];
const service = createSignupService({
  users: { findByEmail: () => null, save: () => {} },
  mailer: { send: (to, subject) => sent.push([to, subject]) },
  now: () => 0,
  newId: () => 'u_1',
});
service.signUp('Grace@Navy.mil');
expect(sent).toEqual([['grace@navy.mil', 'Welcome!']]);`,
      },
      {
        name: 'rejects a duplicate email, ignoring case',
        code: `const saved = [];
const sent = [];
let next = 0;
const service = createSignupService({
  users: { findByEmail: (e) => saved.find((u) => u.email === e) || null, save: (u) => saved.push(u) },
  mailer: { send: (to) => sent.push(to) },
  now: () => 0,
  newId: () => 'u_' + ++next,
});
service.signUp('ada@example.com');
expect(() => service.signUp('ADA@example.com')).toThrow('Email already registered');
expect([saved.length, sent.length]).toEqual([1, 1]);`,
      },
      {
        name: 'rejects an invalid email without saving',
        code: `const saved = [];
const service = createSignupService({
  users: { findByEmail: () => null, save: (u) => saved.push(u) },
  mailer: { send: () => {} },
  now: () => 0,
  newId: () => 'u_1',
});
expect(() => service.signUp('not-an-email')).toThrow('Invalid email');
expect(() => service.signUp('a@b@c.com')).toThrow('Invalid email');
expect(() => service.signUp('@example.com')).toThrow('Invalid email');
expect(saved).toEqual([]);`,
      },
      {
        name: 'does not send an email when saving fails',
        code: `const sent = [];
const service = createSignupService({
  users: {
    findByEmail: () => null,
    save: () => {
      throw new Error('db down');
    },
  },
  mailer: { send: (to) => sent.push(to) },
  now: () => 0,
  newId: () => 'u_1',
});
expect(() => service.signUp('ada@example.com')).toThrow('db down');
expect(sent).toEqual([]);`,
      },
    ],
  },

  'layered-clean-hexagonal': {
    title: 'Enforce the dependency rule',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Your team adopted Hexagonal Architecture, and the rule is simple: source code dependencies point only inward, toward the domain. In code review someone keeps finding a domain file that imports the PostgreSQL client. You want a check in CI that catches it automatically.',
      },
      {
        kind: 'p',
        text: 'Write `findViolations(layers, modules)`. `layers` lists layer names from the innermost to the outermost. `modules` maps each module name to its `layer` and the names it `imports`. A module may import modules in its own layer or any inner layer; importing a module in an outer layer is a violation.',
      },
      {
        kind: 'p',
        text: 'An imported name that is not a key of `modules` is a third-party package such as `pg` or `express`. Treat packages as living in the outermost layer, so only the outer edge may use them. Return each violation as the string `from -> to`, sorted alphabetically.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const layers = ['domain', 'application', 'adapters'];
findViolations(layers, {
  order: { layer: 'domain', imports: ['pg'] },
  payOrder: { layer: 'application', imports: ['order', 'httpController'] },
  httpController: { layer: 'adapters', imports: ['payOrder', 'express'] },
});
// ['order -> pg', 'payOrder -> httpController']`,
      },
      {
        kind: 'list',
        items: [
          'Imports within the same layer are allowed.',
          'If a module declares a layer that is not in `layers`, throw an error containing `Unknown layer`.',
          'Return an empty array when everything points inward.',
        ],
      },
    ],
    starter: `/**
 * @param {string[]} layers - layer names, innermost first
 * @param {Record<string, { layer: string, imports: string[] }>} modules
 * @returns {string[]} violations as 'from -> to', sorted
 */
function findViolations(layers, modules) {
  // Your code here
}`,
    solution: `function findViolations(layers, modules) {
  const outermost = layers.length - 1;

  function depth(name) {
    // Undeclared names are third-party packages, which belong at the outer edge
    if (!Object.hasOwn(modules, name)) return outermost;
    const index = layers.indexOf(modules[name].layer);
    if (index === -1) throw new Error('Unknown layer: ' + modules[name].layer);
    return index;
  }

  const violations = [];
  for (const [name, mod] of Object.entries(modules)) {
    const own = depth(name);
    for (const target of mod.imports) {
      if (depth(target) > own) violations.push(name + ' -> ' + target);
    }
  }
  return violations.sort();
}`,
    hints: [
      'Turn every layer into a number with `layers.indexOf(...)`: 0 is the core, bigger is further out.',
      'An import is a violation when the target number is bigger than the importer number. Packages get the number of the outermost layer.',
      'Write one helper `depth(name)` that handles modules, packages and unknown layers, then loop over every module and every import.',
    ],
    tests: [
      {
        name: 'a clean hexagon has no violations',
        code: `const layers = ['domain', 'application', 'adapters'];
const modules = {
  order: { layer: 'domain', imports: [] },
  orderRepoPort: { layer: 'application', imports: ['order'] },
  payOrder: { layer: 'application', imports: ['order', 'orderRepoPort'] },
  postgresOrderRepo: { layer: 'adapters', imports: ['orderRepoPort', 'pg'] },
  httpController: { layer: 'adapters', imports: ['payOrder', 'express'] },
};
expect(findViolations(layers, modules)).toEqual([]);`,
      },
      {
        name: 'flags an inner layer importing an outer one',
        code: `const layers = ['domain', 'application', 'adapters'];
const modules = {
  order: { layer: 'domain', imports: [] },
  payOrder: { layer: 'application', imports: ['order', 'postgresOrderRepo'] },
  postgresOrderRepo: { layer: 'adapters', imports: ['payOrder'] },
};
expect(findViolations(layers, modules)).toEqual(['payOrder -> postgresOrderRepo']);`,
      },
      {
        name: 'treats undeclared names as packages at the outer edge',
        code: `const layers = ['domain', 'application', 'adapters'];
const modules = {
  order: { layer: 'domain', imports: ['pg'] },
  payOrder: { layer: 'application', imports: ['order', 'express'] },
  postgresOrderRepo: { layer: 'adapters', imports: ['pg'] },
};
expect(findViolations(layers, modules)).toEqual(['order -> pg', 'payOrder -> express']);`,
      },
      {
        name: 'returns every violation, sorted',
        code: `const layers = ['domain', 'application', 'adapters', 'main'];
const modules = {
  main: { layer: 'main', imports: ['httpController', 'postgresOrderRepo'] },
  order: { layer: 'domain', imports: ['postgresOrderRepo', 'main'] },
  payOrder: { layer: 'application', imports: ['main'] },
  httpController: { layer: 'adapters', imports: ['payOrder'] },
  postgresOrderRepo: { layer: 'adapters', imports: [] },
};
expect(findViolations(layers, modules)).toEqual([
  'order -> main',
  'order -> postgresOrderRepo',
  'payOrder -> main',
]);`,
      },
      {
        name: 'throws on a layer that is not declared',
        code: `const layers = ['domain', 'application', 'adapters'];
const modules = { cache: { layer: 'infra', imports: [] } };
expect(() => findViolations(layers, modules)).toThrow('Unknown layer');`,
      },
    ],
  },

  'monolith-modular-monolith-microservices': {
    title: 'Find a dependency cycle between modules',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Your company runs a modular monolith and wants to extract the billing module into its own service. Before that, you check the module dependency graph. If billing depends on orders and orders depends on billing, the two can never be deployed separately: extracting one would create a distributed monolith.',
      },
      {
        kind: 'p',
        text: 'Write `findCycle(graph)`. The graph maps each module name to the modules it depends on. Return the first cycle found as an array that starts and ends with the same module, or `null` when the graph has no cycle.',
      },
      {
        kind: 'p',
        text: 'To make the answer deterministic, run a depth-first search: start from modules in the order of `Object.keys(graph)`, follow dependencies in array order, and stop at the first edge that leads back to a module on the current path. The cycle starts at that module, not at the start of the search.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `findCycle({ orders: ['billing'], billing: ['orders'] });
// ['orders', 'billing', 'orders']

findCycle({ web: ['orders'], orders: ['billing'], billing: ['shipping'], shipping: ['orders'] });
// ['orders', 'billing', 'shipping', 'orders']   (web leads into the loop but is not part of it)

findCycle({ app: ['a', 'b'], a: ['shared'], b: ['shared'], shared: [] });
// null   (two paths to the same module are not a cycle)`,
      },
      {
        kind: 'list',
        items: [
          "A module that depends on itself is a cycle: `['b', 'b']`.",
          'A dependency that is not a key of the graph is an external library with no dependencies of its own.',
          'Each module should be fully explored at most once, so large graphs stay fast.',
        ],
      },
    ],
    starter: `/**
 * @param {Record<string, string[]>} graph - module name -> modules it depends on
 * @returns {string[] | null} the first cycle, starting and ending with the same module, or null
 */
function findCycle(graph) {
  // Your code here
}`,
    solution: `function findCycle(graph) {
  const path = [];
  const onPath = new Set();
  // Fully explored modules: no cycle is reachable through them, so never walk them again
  const done = new Set();

  function visit(node) {
    if (onPath.has(node)) return path.slice(path.indexOf(node)).concat(node);
    if (done.has(node)) return null;
    path.push(node);
    onPath.add(node);
    for (const dep of graph[node] || []) {
      const cycle = visit(dep);
      if (cycle) return cycle;
    }
    path.pop();
    onPath.delete(node);
    done.add(node);
    return null;
  }

  for (const node of Object.keys(graph)) {
    const cycle = visit(node);
    if (cycle) return cycle;
  }
  return null;
}`,
    hints: [
      'A single "visited" set is not enough: in a diamond, you reach `shared` twice without any cycle. You need to know which modules are on the current path.',
      'Keep two sets: `onPath` (the modules on the current depth-first path) and `done` (modules fully explored). Reaching a module in `onPath` means you found a cycle.',
      'Also keep the path as an array. When you reach a module already on it, return `path.slice(path.indexOf(node)).concat(node)`.',
    ],
    tests: [
      {
        name: 'returns null for a graph without cycles',
        code: `const graph = {
  checkout: ['orders', 'payments'],
  orders: ['catalog'],
  payments: [],
  catalog: [],
};
expect(findCycle(graph)).toBe(null);`,
      },
      {
        name: 'finds a cycle between two modules',
        code: `expect(findCycle({ orders: ['billing'], billing: ['orders'] })).toEqual(['orders', 'billing', 'orders']);`,
      },
      {
        name: 'reports only the loop, not the path into it',
        code: `const graph = {
  web: ['orders'],
  orders: ['billing'],
  billing: ['shipping'],
  shipping: ['orders'],
};
expect(findCycle(graph)).toEqual(['orders', 'billing', 'shipping', 'orders']);`,
      },
      {
        name: 'two paths to the same module are not a cycle',
        code: `const graph = { app: ['a', 'b'], a: ['shared'], b: ['shared'], shared: [] };
expect(findCycle(graph)).toBe(null);`,
      },
      {
        name: 'a module that depends on itself is a cycle',
        code: `expect(findCycle({ a: [], b: ['b'] })).toEqual(['b', 'b']);`,
      },
      {
        name: 'ignores dependencies that are not in the graph',
        code: `const graph = { billing: ['orders', 'lodash'], orders: ['lodash'] };
expect(findCycle(graph)).toBe(null);`,
      },
    ],
  },

  'api-design': {
    title: 'Idempotency keys for POST /payments',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'A mobile client calls `POST /payments`. Sometimes the response is lost after the server has already charged the card, the client times out, and it retries. Without protection the customer is charged twice. Like Stripe, your API asks clients to send an `Idempotency-Key` with every payment and replays the first result on a retry.',
      },
      {
        kind: 'p',
        text: 'Write `withIdempotency(handler)`. `handler(body)` does the real work and resolves to a response `{ status, body }`. Return an async function `(key, body)` that wraps it with these rules:',
      },
      {
        kind: 'list',
        items: [
          "No key (`undefined` or empty): resolve to `{ status: 400, body: { error: 'Idempotency-Key header is required' } }` without calling the handler.",
          'New key: call the handler once, remember the response, and return it.',
          'Same key, same body: return the remembered response without calling the handler again.',
          "Same key, different body: resolve to `{ status: 422, body: { error: 'Idempotency-Key was reused with a different request' } }`.",
          'A retry that arrives while the first call is still running waits for that call and gets its result.',
          'If the handler rejects, forget the key and reject with the same error, so the client can retry with the same key.',
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const pay = withIdempotency(chargeCard);

await pay('k1', { amount: 500 }); // { status: 201, body: { id: 'pay_1', amount: 500 } }  (card charged)
await pay('k1', { amount: 500 }); // { status: 201, body: { id: 'pay_1', amount: 500 } }  (replayed, not charged)
await pay('k1', { amount: 900 }); // { status: 422, body: { error: 'Idempotency-Key was reused with a different request' } }`,
      },
      {
        kind: 'note',
        text: 'Compare bodies with `JSON.stringify(body)`. Real systems hash a canonical form of the request, but this is enough here.',
      },
    ],
    starter: `/**
 * @param {(body: object) => Promise<{ status: number, body: object }>} handler - does the real work
 * @returns {(key: string | undefined, body: object) => Promise<{ status: number, body: object }>}
 */
function withIdempotency(handler) {
  // Your code here
}`,
    solution: `function withIdempotency(handler) {
  // key -> { fingerprint, promise }. Storing the promise rather than the response lets a retry
  // that arrives mid-flight wait for the same call instead of starting a second one.
  const seen = new Map();

  return async function (key, body) {
    if (!key) return { status: 400, body: { error: 'Idempotency-Key header is required' } };

    const fingerprint = JSON.stringify(body);
    const entry = seen.get(key);
    if (entry) {
      if (entry.fingerprint !== fingerprint) {
        return { status: 422, body: { error: 'Idempotency-Key was reused with a different request' } };
      }
      return entry.promise;
    }

    const promise = handler(body);
    seen.set(key, { fingerprint, promise });
    try {
      return await promise;
    } catch (err) {
      // The work did not complete, so a retry with the same key must be allowed to run it
      seen.delete(key);
      throw err;
    }
  };
}`,
    hints: [
      'Keep a `Map` from key to what you know about it: the request fingerprint (`JSON.stringify(body)`) and the result.',
      'Store the handler promise itself, synchronously, before any `await`. A second call with the same key can then return that same promise, which covers retries that arrive mid-flight.',
      'Wrap `await promise` in `try`/`catch`: on failure, `seen.delete(key)` and rethrow.',
    ],
    tests: [
      {
        name: 'runs the handler once and replays the saved response',
        code: `let calls = 0;
const pay = withIdempotency(async (body) => {
  calls++;
  return { status: 201, body: { id: 'pay_' + calls, amount: body.amount } };
});
const first = await pay('k1', { amount: 500 });
const retry = await pay('k1', { amount: 500 });
const expected = { status: 201, body: { id: 'pay_1', amount: 500 } };
expect([first, retry, calls]).toEqual([expected, expected, 1]);`,
      },
      {
        name: 'different keys are different payments',
        code: `let calls = 0;
const pay = withIdempotency(async () => {
  calls++;
  return { status: 201, body: { id: 'pay_' + calls } };
});
const a = await pay('k1', { amount: 500 });
const b = await pay('k2', { amount: 500 });
expect([a.body.id, b.body.id, calls]).toEqual(['pay_1', 'pay_2', 2]);`,
      },
      {
        name: 'rejects a missing key with 400',
        code: `let calls = 0;
const pay = withIdempotency(async () => {
  calls++;
  return { status: 201, body: {} };
});
const expected = { status: 400, body: { error: 'Idempotency-Key header is required' } };
expect(await pay(undefined, { amount: 500 })).toEqual(expected);
expect(await pay('', { amount: 500 })).toEqual(expected);
expect(calls).toBe(0);`,
      },
      {
        name: 'rejects a reused key with a different body (422)',
        code: `let calls = 0;
const pay = withIdempotency(async () => {
  calls++;
  return { status: 201, body: { id: 'pay_1' } };
});
await pay('k1', { amount: 500 });
const reused = await pay('k1', { amount: 900 });
expect(reused).toEqual({
  status: 422,
  body: { error: 'Idempotency-Key was reused with a different request' },
});
expect(calls).toBe(1);`,
      },
      {
        name: 'a retry during the first call waits for it instead of charging twice',
        code: `let calls = 0;
let release;
const gate = new Promise((resolve) => {
  release = resolve;
});
const pay = withIdempotency(async () => {
  calls++;
  await gate;
  return { status: 201, body: { id: 'pay_1' } };
});
const first = pay('k1', { amount: 500 });
const retry = pay('k1', { amount: 500 });
release();
const expected = { status: 201, body: { id: 'pay_1' } };
expect([await first, await retry, calls]).toEqual([expected, expected, 1]);`,
      },
      {
        name: 'a failed attempt can be retried with the same key',
        code: `let calls = 0;
const pay = withIdempotency(async () => {
  calls++;
  if (calls === 1) throw new Error('card network timeout');
  return { status: 201, body: { id: 'pay_2' } };
});
let error = null;
try {
  await pay('k1', { amount: 500 });
} catch (e) {
  error = e.message;
}
const second = await pay('k1', { amount: 500 });
expect([error, second, calls]).toEqual([
  'card network timeout',
  { status: 201, body: { id: 'pay_2' } },
  2,
]);`,
      },
    ],
  },

  databases: {
    title: 'A key-value store with nested transactions',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Atomicity means all writes in a transaction take effect, or none do. To understand how a database keeps that promise, you will build a tiny in-memory key-value store that supports `begin`, `commit` and `rollback`, including transactions nested inside each other (savepoints, in SQL terms).',
      },
      {
        kind: 'p',
        text: 'Write `createStore()`. It returns an object with `get(key)`, `set(key, value)`, `delete(key)`, `begin()`, `commit()` and `rollback()`. Reads inside a transaction see that transaction’s own writes and those of the transactions around it. `rollback()` throws away the writes of the innermost open transaction. `commit()` merges the innermost transaction into the one around it, or into the store if it was the outermost.',
      },
      {
        kind: 'p',
        text: "A missing key reads as `undefined`. `commit()` and `rollback()` with no open transaction throw `Error('No transaction')`.",
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const db = createStore();
db.set('balance', 100);
db.begin();
db.set('balance', 50);
db.get('balance'); // 50
db.rollback();
db.get('balance'); // 100

db.begin();
db.begin();
db.set('balance', 70);
db.commit();       // inner commit: merged into the outer transaction
db.rollback();     // outer rollback undoes it too
db.get('balance'); // 100`,
      },
      {
        kind: 'list',
        items: [
          'A `delete` inside a transaction must be undone by `rollback` like any other write.',
          'Writes outside any transaction apply directly to the store.',
        ],
      },
    ],
    starter: `/**
 * @returns {{
 *   get(key: string): any, set(key: string, value: any): void, delete(key: string): void,
 *   begin(): void, commit(): void, rollback(): void
 * }}
 */
function createStore() {
  // Your code here
  return {
    get(key) {},
    set(key, value) {},
    delete(key) {},
    begin() {},
    commit() {},
    rollback() {},
  };
}`,
    solution: `function createStore() {
  const data = new Map();
  // One Map of pending writes per open transaction, innermost last
  const stack = [];
  // Marks a key as deleted inside a transaction, so the delete can be rolled back like a write
  const DELETED = Symbol('deleted');

  function write(key, value) {
    if (stack.length > 0) stack[stack.length - 1].set(key, value);
    else if (value === DELETED) data.delete(key);
    else data.set(key, value);
  }

  return {
    get(key) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].has(key)) {
          const value = stack[i].get(key);
          return value === DELETED ? undefined : value;
        }
      }
      return data.get(key);
    },
    set(key, value) {
      write(key, value);
    },
    delete(key) {
      write(key, DELETED);
    },
    begin() {
      stack.push(new Map());
    },
    commit() {
      if (stack.length === 0) throw new Error('No transaction');
      const changes = stack.pop();
      for (const [key, value] of changes) write(key, value);
    },
    rollback() {
      if (stack.length === 0) throw new Error('No transaction');
      stack.pop();
    },
  };
}`,
    hints: [
      'Do not copy the whole store on `begin`. Keep a stack with one small `Map` of pending writes per open transaction.',
      '`get` looks through the stack from the innermost transaction outward, then falls back to the committed data. `rollback` is just `stack.pop()`.',
      'For `delete`, write a special marker value (for example a `Symbol`) into the transaction instead of removing the key; `commit` then applies it to the level below.',
    ],
    tests: [
      {
        name: 'set and get outside a transaction',
        code: `const db = createStore();
db.set('a', 1);
expect([db.get('a'), db.get('missing')]).toEqual([1, undefined]);`,
      },
      {
        name: 'rollback discards writes made in the transaction',
        code: `const db = createStore();
db.set('balance', 100);
db.begin();
db.set('balance', 50);
db.set('note', 'pending');
const inside = [db.get('balance'), db.get('note')];
db.rollback();
expect([inside, db.get('balance'), db.get('note')]).toEqual([[50, 'pending'], 100, undefined]);`,
      },
      {
        name: 'a rolled-back delete brings the value back',
        code: `const db = createStore();
db.set('a', 1);
db.begin();
db.delete('a');
const inside = db.get('a');
db.rollback();
expect([inside, db.get('a')]).toEqual([undefined, 1]);`,
      },
      {
        name: 'rolling back an inner transaction keeps the outer one’s writes',
        code: `const db = createStore();
db.set('x', 1);
db.begin();
db.set('x', 2);
db.begin();
db.set('x', 3);
db.rollback();
const afterInner = db.get('x');
db.commit();
expect([afterInner, db.get('x')]).toEqual([2, 2]);`,
      },
      {
        name: 'an inner commit is still undone by an outer rollback',
        code: `const db = createStore();
db.set('x', 1);
db.begin();
db.begin();
db.set('x', 2);
db.delete('y');
db.commit();
const afterInner = db.get('x');
db.rollback();
expect([afterInner, db.get('x')]).toEqual([2, 1]);`,
      },
      {
        name: 'commit makes writes permanent; with nothing open, commit and rollback throw',
        code: `const db = createStore();
db.set('a', 1);
db.set('b', 'old');
db.begin();
db.set('a', 2);
db.delete('b');
db.commit();
expect([db.get('a'), db.get('b')]).toEqual([2, undefined]);
expect(() => db.commit()).toThrow('No transaction');
expect(() => db.rollback()).toThrow('No transaction');`,
      },
    ],
  },

  'caching-and-cdn': {
    title: 'Cache-aside loader with TTL and stampede protection',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'The product page reads every product from the database. You are putting a cache-aside layer in front of it: serve from the cache when the entry is fresh, load from the database on a miss, and drop the entry when the product changes.',
      },
      {
        kind: 'p',
        text: 'A popular product also causes stampedes. When its entry expires, hundreds of requests miss at the same moment and all hit the database. Your loader must collapse concurrent misses for one key into a single database read.',
      },
      {
        kind: 'p',
        text: 'Write `createCachedLoader(load, ttlMs, now)`. `load(key)` reads from the database and returns a promise. `now()` returns the current time in milliseconds. Return an object with `get(key)`, which returns a promise of the value, and `invalidate(key)`.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const products = createCachedLoader(readProductFromDb, 1000, () => clock);

clock = 0;    await products.get('p1'); // miss: calls readProductFromDb('p1')
clock = 999;  await products.get('p1'); // hit: no database call
clock = 1000; await products.get('p1'); // expired: calls readProductFromDb('p1') again

// Three requests at once for a cold key: readProductFromDb runs once, all three get its result
await Promise.all([products.get('p2'), products.get('p2'), products.get('p2')]);`,
      },
      {
        kind: 'list',
        items: [
          'An entry is fresh while `now() - storedAt < ttlMs`, where `storedAt` is the time the load finished.',
          'If `load` rejects, every waiting caller gets the rejection, nothing is cached, and the next `get` tries again.',
          '`invalidate(key)` removes the cached value. If a load for that key is in flight, its result is still returned to the callers already waiting, but it must not be cached, because it may have been read before the change.',
        ],
      },
    ],
    starter: `/**
 * @param {(key: string) => Promise<any>} load - reads the value from the database
 * @param {number} ttlMs - how long a loaded value stays fresh
 * @param {() => number} now - the current time in milliseconds
 * @returns {{ get(key: string): Promise<any>, invalidate(key: string): void }}
 */
function createCachedLoader(load, ttlMs, now) {
  // Your code here
}`,
    solution: `function createCachedLoader(load, ttlMs, now) {
  const values = new Map(); // key -> { value, storedAt }
  const inFlight = new Map(); // key -> promise of the running load

  return {
    get(key) {
      const hit = values.get(key);
      if (hit && now() - hit.storedAt < ttlMs) return Promise.resolve(hit.value);
      // Concurrent misses share one database read instead of stampeding
      if (inFlight.has(key)) return inFlight.get(key);

      const promise = load(key).then(
        (value) => {
          // If invalidate() ran during the load, this value may predate the change: do not cache it
          if (inFlight.get(key) === promise) {
            values.set(key, { value, storedAt: now() });
            inFlight.delete(key);
          }
          return value;
        },
        (err) => {
          if (inFlight.get(key) === promise) inFlight.delete(key);
          throw err;
        },
      );
      inFlight.set(key, promise);
      return promise;
    },

    invalidate(key) {
      values.delete(key);
      inFlight.delete(key);
    },
  };
}`,
    hints: [
      'Keep two maps: one for loaded values with the time they were stored, and one for loads that are still running.',
      'On a miss, check the in-flight map first. If a load for the key is running, return its promise; otherwise start `load(key)` and put the promise in the map before returning it.',
      'When the load settles, only cache the value if the in-flight map still holds this exact promise. `invalidate` deletes from both maps, which is how a stale load knows not to cache.',
    ],
    tests: [
      {
        name: 'loads on a miss and serves the cached value on a hit',
        code: `let calls = 0;
const cache = createCachedLoader(async (key) => {
  calls++;
  return key + ':v' + calls;
}, 1000, () => 0);
const first = await cache.get('p1');
const second = await cache.get('p1');
expect([first, second, calls]).toEqual(['p1:v1', 'p1:v1', 1]);`,
      },
      {
        name: 'reloads once the TTL has passed',
        code: `let t = 0;
let calls = 0;
const cache = createCachedLoader(async (key) => {
  calls++;
  return key + ':v' + calls;
}, 1000, () => t);
await cache.get('p1');
t = 999;
const stillFresh = await cache.get('p1');
t = 1000;
const reloaded = await cache.get('p1');
expect([stillFresh, reloaded, calls]).toEqual(['p1:v1', 'p1:v2', 2]);`,
      },
      {
        name: 'concurrent misses share one load',
        code: `let calls = 0;
let release;
const gate = new Promise((resolve) => {
  release = resolve;
});
const cache = createCachedLoader(async (key) => {
  calls++;
  await gate;
  return key + ':v' + calls;
}, 1000, () => 0);
const requests = [cache.get('p1'), cache.get('p1'), cache.get('p1')];
release();
expect([await Promise.all(requests), calls]).toEqual([['p1:v1', 'p1:v1', 'p1:v1'], 1]);`,
      },
      {
        name: 'invalidate forces the next get to reload',
        code: `let calls = 0;
const cache = createCachedLoader(async (key) => {
  calls++;
  return key + ':v' + calls;
}, 1000, () => 0);
await cache.get('p1');
cache.invalidate('p1');
const after = await cache.get('p1');
expect([after, calls]).toEqual(['p1:v2', 2]);`,
      },
      {
        name: 'a failed load is not cached',
        code: `let calls = 0;
const cache = createCachedLoader(async (key) => {
  calls++;
  if (calls === 1) throw new Error('db timeout');
  return key + ':v' + calls;
}, 1000, () => 0);
let error = null;
try {
  await cache.get('p1');
} catch (e) {
  error = e.message;
}
const retry = await cache.get('p1');
expect([error, retry, calls]).toEqual(['db timeout', 'p1:v2', 2]);`,
      },
      {
        name: 'a value loaded across an invalidate is returned but not cached',
        code: `let calls = 0;
let release;
const gate = new Promise((resolve) => {
  release = resolve;
});
const cache = createCachedLoader(async (key) => {
  calls++;
  const n = calls;
  await gate;
  return key + ':v' + n;
}, 1000, () => 0);
const pending = cache.get('p1');
cache.invalidate('p1');
release();
const stale = await pending;
const fresh = await cache.get('p1');
expect([stale, fresh, calls]).toEqual(['p1:v1', 'p1:v2', 2]);`,
      },
    ],
  },

  'async-and-event-driven': {
    title: 'Idempotent consumer with retries and a dead-letter queue',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Your queue delivers `OrderPaid` messages at least once, so the same message can arrive twice after a consumer crash or a lost ack. The handler marks an order as paid and books revenue, and booking revenue twice is a real accounting bug.',
      },
      {
        kind: 'p',
        text: 'Write `consumeAll(messages, handler, maxAttempts)`. Process `messages` one at a time, in order. Each message has a unique `id`. Skip a message whose `id` was already handled successfully, without calling the handler. Otherwise call `await handler(message)`, retrying up to `maxAttempts` times in total. If every attempt fails, move it to the dead-letter list and continue with the next message, so one bad message does not block the queue.',
      },
      {
        kind: 'p',
        text: 'Resolve to `{ processed, duplicates, deadLetters }`: the ids handled successfully, the ids skipped as duplicates, and one `{ id, attempts, error }` entry per dead-lettered delivery, where `error` is the last error message.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const messages = [
  { id: 'm1', payload: { orderId: 'o1' } },
  { id: 'm2', payload: { orderId: 'bad' } }, // handler always throws 'unknown order'
  { id: 'm1', payload: { orderId: 'o1' } },  // redelivered
];
await consumeAll(messages, handler, 3);
// {
//   processed: ['m1'],
//   duplicates: ['m1'],
//   deadLetters: [{ id: 'm2', attempts: 3, error: 'unknown order' }],
// }`,
      },
      {
        kind: 'list',
        items: [
          'Only a successful message counts as handled. If a dead-lettered id is delivered again later, try it again.',
          'Never run two handler calls at the same time.',
        ],
      },
    ],
    starter: `/**
 * @param {{ id: string, payload: any }[]} messages - in delivery order; an id can appear more than once
 * @param {(message: object) => Promise<void>} handler
 * @param {number} maxAttempts - total tries per delivery before dead-lettering
 * @returns {Promise<{ processed: string[], duplicates: string[], deadLetters: { id: string, attempts: number, error: string }[] }>}
 */
async function consumeAll(messages, handler, maxAttempts) {
  // Your code here
}`,
    solution: `async function consumeAll(messages, handler, maxAttempts) {
  const handled = new Set();
  const result = { processed: [], duplicates: [], deadLetters: [] };

  for (const message of messages) {
    if (handled.has(message.id)) {
      result.duplicates.push(message.id);
      continue;
    }

    let lastError = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await handler(message);
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
      }
    }

    if (lastError) {
      result.deadLetters.push({ id: message.id, attempts: maxAttempts, error: lastError.message });
    } else {
      // Record the id only after success, so a dead-lettered message can be retried on redelivery
      handled.add(message.id);
      result.processed.push(message.id);
    }
  }
  return result;
}`,
    hints: [
      'Keep a `Set` of ids that were handled successfully. Check it before calling the handler.',
      'Use a plain `for...of` loop with `await` inside, not `Promise.all` or `forEach`, so messages run one at a time and in order.',
      'Wrap `await handler(message)` in an inner loop of `maxAttempts` tries with `try`/`catch`; remember the last error, and add the id to the set only after a success.',
    ],
    tests: [
      {
        name: 'processes each message once',
        code: `const paid = [];
const result = await consumeAll(
  [
    { id: 'm1', payload: { orderId: 'o1' } },
    { id: 'm2', payload: { orderId: 'o2' } },
  ],
  async (m) => {
    paid.push(m.payload.orderId);
  },
  3,
);
expect(result).toEqual({ processed: ['m1', 'm2'], duplicates: [], deadLetters: [] });
expect(paid).toEqual(['o1', 'o2']);`,
      },
      {
        name: 'skips a redelivered message without calling the handler',
        code: `let revenue = 0;
const result = await consumeAll(
  [
    { id: 'm1', payload: { amount: 500 } },
    { id: 'm2', payload: { amount: 300 } },
    { id: 'm1', payload: { amount: 500 } },
  ],
  async (m) => {
    revenue += m.payload.amount;
  },
  3,
);
expect(result).toEqual({ processed: ['m1', 'm2'], duplicates: ['m1'], deadLetters: [] });
expect(revenue).toBe(800);`,
      },
      {
        name: 'retries a temporary failure until it succeeds',
        code: `let attempts = 0;
const result = await consumeAll(
  [{ id: 'm1', payload: {} }],
  async () => {
    attempts++;
    if (attempts < 3) throw new Error('db busy');
  },
  3,
);
expect(result).toEqual({ processed: ['m1'], duplicates: [], deadLetters: [] });
expect(attempts).toBe(3);`,
      },
      {
        name: 'dead-letters a message that keeps failing and moves on',
        code: `const calls = [];
const result = await consumeAll(
  [
    { id: 'm1', payload: { orderId: 'bad' } },
    { id: 'm2', payload: { orderId: 'o2' } },
  ],
  async (m) => {
    calls.push(m.id);
    if (m.payload.orderId === 'bad') throw new Error('unknown order');
  },
  3,
);
expect(result).toEqual({
  processed: ['m2'],
  duplicates: [],
  deadLetters: [{ id: 'm1', attempts: 3, error: 'unknown order' }],
});
expect(calls).toEqual(['m1', 'm1', 'm1', 'm2']);`,
      },
      {
        name: 'a dead-lettered message is tried again when redelivered',
        code: `let calls = 0;
const result = await consumeAll(
  [
    { id: 'm1', payload: {} },
    { id: 'm1', payload: {} },
  ],
  async () => {
    calls++;
    if (calls <= 2) throw new Error('downstream 503');
  },
  2,
);
expect(result).toEqual({
  processed: ['m1'],
  duplicates: [],
  deadLetters: [{ id: 'm1', attempts: 2, error: 'downstream 503' }],
});`,
      },
      {
        name: 'handles messages one at a time, in order',
        code: `const log = [];
await consumeAll(
  [
    { id: 'm1', payload: {} },
    { id: 'm2', payload: {} },
  ],
  async (m) => {
    log.push('start ' + m.id);
    await Promise.resolve();
    log.push('end ' + m.id);
  },
  1,
);
expect(log).toEqual(['start m1', 'end m1', 'start m2', 'end m2']);`,
      },
    ],
  },

  'scale-and-reliability': {
    title: 'Circuit breaker with a half-open trial',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'The checkout service calls a recommendations service. When recommendations goes down, every checkout request waits for it, threads pile up, and checkout falls over too. A circuit breaker stops that: after repeated failures it fails fast for a while, then lets a single trial call through to see whether the dependency has recovered.',
      },
      {
        kind: 'p',
        text: 'Write `class CircuitBreaker` with `constructor(fn, { failureThreshold, resetTimeoutMs, now })`, a `state` property and `async call(...args)`. `fn` is the async call to protect, and `now()` returns the current time in milliseconds. The breaker has three states:',
      },
      {
        kind: 'list',
        items: [
          '`closed`: call `fn` and return or rethrow its result. A success resets the failure count. When `failureThreshold` calls in a row have failed, switch to `open` and remember the time.',
          "`open`: until `resetTimeoutMs` have passed since it opened, reject with `Error('Circuit open')` without calling `fn`. The first call after that switches to `half-open` and becomes the trial.",
          "`half-open`: only the trial call runs; any other call while it is in flight rejects with `Error('Circuit open')`. If the trial succeeds, switch to `closed` with a fresh failure count. If it fails, switch back to `open` and restart the timer.",
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const breaker = new CircuitBreaker(fetchRecommendations, {
  failureThreshold: 3,
  resetTimeoutMs: 1000,
  now: () => clock,
});

// clock = 0: three calls fail with '503' -> breaker.state === 'open'
// clock = 500: breaker.call() rejects with 'Circuit open'; fetchRecommendations is not called
// clock = 1000, service healthy again: breaker.call() resolves -> breaker.state === 'closed'`,
      },
      {
        kind: 'note',
        text: 'The state only changes inside `call`. Reading `breaker.state` never moves the breaker from `open` to `half-open` by itself.',
      },
    ],
    starter: `/**
 * Wraps calls to a dependency and fails fast while it is unhealthy.
 * this.state is 'closed', 'open' or 'half-open'.
 */
class CircuitBreaker {
  /**
   * @param {(...args: any[]) => Promise<any>} fn - the call to protect
   * @param {{ failureThreshold: number, resetTimeoutMs: number, now: () => number }} options
   */
  constructor(fn, { failureThreshold, resetTimeoutMs, now }) {
    // Your code here
  }

  /** Calls fn, or rejects with Error('Circuit open') without calling it. */
  async call(...args) {
    // Your code here
  }
}`,
    solution: `class CircuitBreaker {
  constructor(fn, { failureThreshold, resetTimeoutMs, now }) {
    this.fn = fn;
    this.failureThreshold = failureThreshold;
    this.resetTimeoutMs = resetTimeoutMs;
    this.now = now;
    this.state = 'closed';
    this.failures = 0;
    this.openedAt = 0;
    this.trialInFlight = false;
  }

  async call(...args) {
    if (this.state === 'open') {
      if (this.now() - this.openedAt < this.resetTimeoutMs) throw new Error('Circuit open');
      this.state = 'half-open';
    }

    const isTrial = this.state === 'half-open';
    if (isTrial) {
      // One probe at a time: a service that is just recovering should not get the full load back
      if (this.trialInFlight) throw new Error('Circuit open');
      this.trialInFlight = true;
    }

    try {
      const result = await this.fn(...args);
      this.failures = 0;
      if (isTrial) this.state = 'closed';
      return result;
    } catch (err) {
      this.failures++;
      // A failed trial reopens at once; while closed it takes failureThreshold failures in a row
      if (isTrial || this.failures >= this.failureThreshold) {
        this.state = 'open';
        this.openedAt = this.now();
      }
      throw err;
    } finally {
      if (isTrial) this.trialInFlight = false;
    }
  }
}`,
    hints: [
      'Store `state`, a consecutive `failures` counter and `openedAt`. At the top of `call`, handle `open` first: either fail fast or switch to `half-open`.',
      'Decide whether this call is the trial before you `await` anything, and set a `trialInFlight` flag synchronously. Otherwise two concurrent calls can both become the trial.',
      'Put the call in `try`/`catch`/`finally`: success resets the count (and closes after a trial), failure counts and maybe opens, and `finally` clears the trial flag.',
    ],
    tests: [
      {
        name: 'passes results and errors through while closed',
        code: `let healthy = true;
const breaker = new CircuitBreaker(async (x) => {
  if (!healthy) throw new Error('503');
  return 'ok:' + x;
}, { failureThreshold: 3, resetTimeoutMs: 1000, now: () => 0 });
const attempt = (x) => breaker.call(x).then((v) => v, (e) => e.message);
const good = await attempt(1);
healthy = false;
const bad = await attempt(2);
expect([good, bad, breaker.state]).toEqual(['ok:1', '503', 'closed']);`,
      },
      {
        name: 'opens after consecutive failures, then fails fast without calling the service',
        code: `let t = 0;
let calls = 0;
const breaker = new CircuitBreaker(async () => {
  calls++;
  throw new Error('503');
}, { failureThreshold: 3, resetTimeoutMs: 1000, now: () => t });
const attempt = () => breaker.call().then((v) => v, (e) => e.message);
await attempt();
await attempt();
await attempt();
const stateAfterThree = breaker.state;
t = 999;
const fast = await attempt();
expect([stateAfterThree, fast, calls]).toEqual(['open', 'Circuit open', 3]);`,
      },
      {
        name: 'a success resets the consecutive failure count',
        code: `const results = ['fail', 'fail', 'ok', 'fail', 'fail'];
let i = 0;
const breaker = new CircuitBreaker(async () => {
  if (results[i++] === 'fail') throw new Error('503');
  return 'ok';
}, { failureThreshold: 3, resetTimeoutMs: 1000, now: () => 0 });
for (let n = 0; n < results.length; n++) await breaker.call().catch(() => {});
expect(breaker.state).toBe('closed');`,
      },
      {
        name: 'after the timeout, a successful trial closes the circuit',
        code: `let t = 0;
let healthy = false;
let calls = 0;
const breaker = new CircuitBreaker(async () => {
  calls++;
  if (!healthy) throw new Error('503');
  return 'ok';
}, { failureThreshold: 2, resetTimeoutMs: 1000, now: () => t });
const attempt = () => breaker.call().then((v) => v, (e) => e.message);
await attempt();
await attempt();
t = 1000;
healthy = true;
const trial = await attempt();
expect([trial, breaker.state, calls]).toEqual(['ok', 'closed', 3]);`,
      },
      {
        name: 'a failed trial reopens the circuit and restarts the timer',
        code: `let t = 0;
let healthy = false;
const breaker = new CircuitBreaker(async () => {
  if (!healthy) throw new Error('503');
  return 'ok';
}, { failureThreshold: 1, resetTimeoutMs: 1000, now: () => t });
const attempt = () => breaker.call().then((v) => v, (e) => e.message);
await attempt();
t = 1000;
const trial = await attempt();
const stateAfterTrial = breaker.state;
t = 1999;
const stillOpen = await attempt();
t = 2000;
healthy = true;
const recovered = await attempt();
expect([trial, stateAfterTrial, stillOpen, recovered, breaker.state]).toEqual([
  '503',
  'open',
  'Circuit open',
  'ok',
  'closed',
]);`,
      },
      {
        name: 'only one trial call runs at a time',
        code: `let t = 0;
let failing = true;
let calls = 0;
let release;
const gate = new Promise((resolve) => {
  release = resolve;
});
const breaker = new CircuitBreaker(async () => {
  calls++;
  if (failing) throw new Error('503');
  await gate;
  return 'ok';
}, { failureThreshold: 1, resetTimeoutMs: 1000, now: () => t });
const attempt = () => breaker.call().then((v) => v, (e) => e.message);
await attempt();
failing = false;
t = 1000;
const trial = attempt();
const other = attempt();
release();
expect([await other, await trial, breaker.state, calls]).toEqual(['Circuit open', 'ok', 'closed', 2]);`,
      },
    ],
  },

  'observability-and-decisions': {
    title: 'Latency percentiles for a dashboard',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Averages hide pain: if 99 requests take 100 ms and one takes 10 seconds, the average looks fine while one user waits ten seconds. That is why dashboards show p50, p95 and p99, and why a latency SLI is usually “the share of requests served within 300 ms”.',
      },
      {
        kind: 'p',
        text: 'Write `summarizeLatency(latenciesMs, thresholdMs)` for one window of request latencies. Use the nearest-rank method: sort the values ascending, and the p-th percentile is the value at 1-based rank `ceil(p / 100 * n)`. Also return the largest value and `withinThreshold`, the fraction of requests whose latency is at or under `thresholdMs`.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `// 19 fast requests and one very slow one
summarizeLatency([...Array(19).fill(100), 3000], 300);
// { count: 20, p50: 100, p95: 100, p99: 3000, max: 3000, withinThreshold: 0.95 }

summarizeLatency([42], 42);
// { count: 1, p50: 42, p95: 42, p99: 42, max: 42, withinThreshold: 1 }`,
      },
      {
        kind: 'list',
        items: [
          'The input can be in any order. Do not change the caller’s array.',
          "Throw `Error('No samples')` for an empty array: a percentile of nothing is not zero.",
        ],
      },
    ],
    starter: `/**
 * @param {number[]} latenciesMs - one entry per request, in any order
 * @param {number} thresholdMs - the SLI threshold, e.g. 300
 * @returns {{ count: number, p50: number, p95: number, p99: number, max: number, withinThreshold: number }}
 */
function summarizeLatency(latenciesMs, thresholdMs) {
  // Your code here
}`,
    solution: `function summarizeLatency(latenciesMs, thresholdMs) {
  const n = latenciesMs.length;
  if (n === 0) throw new Error('No samples');
  // Copy before sorting: sort() works in place and would reorder the caller's data
  const sorted = [...latenciesMs].sort((a, b) => a - b);
  // Multiply before dividing so ranks like 95 * 20 / 100 stay exact integers
  const percentile = (p) => sorted[Math.ceil((p * n) / 100) - 1];
  const within = latenciesMs.filter((ms) => ms <= thresholdMs).length;

  return {
    count: n,
    p50: percentile(50),
    p95: percentile(95),
    p99: percentile(99),
    max: sorted[n - 1],
    withinThreshold: within / n,
  };
}`,
    hints: [
      'Sort a copy (`[...latenciesMs]`) with a numeric comparator: the default `sort()` compares numbers as strings.',
      'Rank `ceil(p / 100 * n)` is 1-based, so the array index is one less.',
      'Compute the rank as `Math.ceil((p * n) / 100)`. Multiplying first avoids floating-point surprises such as a rank of 19.000000000000004.',
    ],
    tests: [
      {
        name: 'nearest-rank percentiles for 1..100 given in reverse order',
        code: `const latencies = Array.from({ length: 100 }, (_, i) => 100 - i);
expect(summarizeLatency(latencies, 90)).toEqual({
  count: 100,
  p50: 50,
  p95: 95,
  p99: 99,
  max: 100,
  withinThreshold: 0.9,
});`,
      },
      {
        name: 'one slow request shows in p99 but not in p50 or p95',
        code: `const latencies = Array(19).fill(100).concat([3000]);
expect(summarizeLatency(latencies, 300)).toEqual({
  count: 20,
  p50: 100,
  p95: 100,
  p99: 3000,
  max: 3000,
  withinThreshold: 0.95,
});`,
      },
      {
        name: 'sorts numerically, not as strings',
        code: `const summary = summarizeLatency([900, 80, 1200, 7, 45], 100);
expect([summary.p50, summary.max, summary.withinThreshold]).toEqual([80, 1200, 0.6]);`,
      },
      {
        name: 'a single sample is every percentile, and the threshold is inclusive',
        code: `expect(summarizeLatency([42], 42)).toEqual({
  count: 1,
  p50: 42,
  p95: 42,
  p99: 42,
  max: 42,
  withinThreshold: 1,
});`,
      },
      {
        name: 'does not reorder the caller’s array',
        code: `const latencies = [300, 100, 200];
summarizeLatency(latencies, 250);
expect(latencies).toEqual([300, 100, 200]);`,
      },
      {
        name: 'throws on an empty window',
        code: `expect(() => summarizeLatency([], 300)).toThrow('No samples');`,
      },
    ],
  },
};
