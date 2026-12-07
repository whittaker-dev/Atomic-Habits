// Practice problems for the AI Engineer track, one per lesson, keyed by lesson slug.
import type { Exercise } from '../types';

export const AI_EXERCISES: Record<string, Exercise> = {
  'what-is-an-ai-engineer': {
    title: 'Rules first, model second',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'A support team wants to label incoming tickets with an LLM. Before you send every ticket to a model, notice that some tickets do not need one: a ticket that mentions an order ID is always about order status, and a ticket about a password is always an account question. Plain code handles those for free, instantly and without mistakes.',
      },
      {
        kind: 'p',
        text: 'Write `classifyTicket(text, model)`. Apply the rules first. Only when no rule matches, call `await model(text)`, which returns the label the LLM chose. Treat that answer like any other untrusted remote response: clean it up and check it against the allowed labels in `MODEL_LABELS`.',
      },
      {
        kind: 'p',
        text: "Return `{ label, source }`, where `source` is `'rule'` when a rule decided and `'model'` when the model did.",
      },
      {
        kind: 'code',
        lang: 'js',
        code: `await classifyTicket('Where is my order ORD1024?', model);
// → { label: 'order_status', source: 'rule' }   (model is never called)

await classifyTicket('I was charged twice', async () => '  Billing\\n');
// → { label: 'billing', source: 'model' }`,
      },
      {
        kind: 'list',
        items: [
          'Order rule: the text contains `ORD` followed by at least 4 digits, as a whole word → `order_status`.',
          'Password rule: the text contains `password` in any letter case → `account`.',
          'Model answers are trimmed and lower-cased; anything not in `MODEL_LABELS` becomes `other`.',
        ],
      },
    ],
    starter: `const MODEL_LABELS = ['billing', 'bug', 'feature_request', 'other'];

/**
 * @param {string} text - the ticket text
 * @param {(text: string) => Promise<string>} model - asks the LLM for a label
 * @returns {Promise<{ label: string, source: 'rule' | 'model' }>}
 */
async function classifyTicket(text, model) {
  // Your code here
}`,
    solution: `const MODEL_LABELS = ['billing', 'bug', 'feature_request', 'other'];

async function classifyTicket(text, model) {
  // Exact rules run first: they cost nothing, add no latency and never hallucinate.
  if (/\\bORD\\d{4,}\\b/.test(text)) return { label: 'order_status', source: 'rule' };
  if (text.toLowerCase().includes('password')) return { label: 'account', source: 'rule' };

  const label = String(await model(text)).trim().toLowerCase();
  // Model output is untrusted: anything outside the allowed set falls back to 'other'.
  return { label: MODEL_LABELS.includes(label) ? label : 'other', source: 'model' };
}`,
    hints: [
      'Check the two rules in order and return early, before the `await model(text)` line.',
      "A regular expression like `/\\bORD\\d{4,}\\b/` matches an order ID as a whole word; `text.toLowerCase().includes('password')` handles the second rule.",
      "For the model path: `String(answer).trim().toLowerCase()`, then `MODEL_LABELS.includes(label) ? label : 'other'`.",
    ],
    tests: [
      {
        name: 'uses the order-ID rule without calling the model',
        code: `let calls = 0;
const model = async () => { calls++; return 'bug'; };
const result = await classifyTicket('Where is my order ORD1024?', model);
expect(result).toEqual({ label: 'order_status', source: 'rule' });
expect(calls).toBe(0);`,
      },
      {
        name: 'matches the password rule in any letter case',
        code: `let calls = 0;
const model = async () => { calls++; return 'bug'; };
const result = await classifyTicket('I forgot my PASSWORD again', model);
expect(result).toEqual({ label: 'account', source: 'rule' });
expect(calls).toBe(0);`,
      },
      {
        name: 'asks the model when no rule matches',
        code: `const seen = [];
const model = async (text) => { seen.push(text); return 'billing'; };
const result = await classifyTicket('I was charged twice this month', model);
expect(result).toEqual({ label: 'billing', source: 'model' });
expect(seen).toEqual(['I was charged twice this month']);`,
      },
      {
        name: 'cleans up whitespace and case in the model answer',
        code: `const result = await classifyTicket('Please add dark mode', async () => '  Feature_Request\\n');
expect(result).toEqual({ label: 'feature_request', source: 'model' });`,
      },
      {
        name: 'turns an unexpected model answer into other',
        code: `const result = await classifyTicket('Can I get my money back?', async () => 'refund please');
expect(result).toEqual({ label: 'other', source: 'model' });`,
      },
      {
        name: 'does not treat a short number as an order ID',
        code: `let calls = 0;
const model = async () => { calls++; return 'bug'; };
const result = await classifyTicket('Order ORD12 never arrived', model);
expect(result).toEqual({ label: 'bug', source: 'model' });
expect(calls).toBe(1);`,
      },
    ],
  },

  'how-llms-work': {
    title: 'Temperature, top-k and sampling',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'At every step, an LLM produces a raw score (a logit) for each candidate next token. Sampling turns those scores into probabilities and picks one token. Temperature and top-k are the two knobs you will see most often, and building them yourself is the fastest way to understand what they do to output.',
      },
      {
        kind: 'p',
        text: 'Write `nextTokenDistribution(logits, options)`. Keep only the `topK` tokens with the highest logits, then apply softmax with temperature: each kept token gets weight `Math.exp((logit - maxLogit) / temperature)`, divided by the sum of all weights. Temperature `0` means greedy decoding: the best token gets probability `1`.',
      },
      {
        kind: 'p',
        text: 'Then write `sampleToken(dist, r)`, where `r` is a random number in `[0, 1)` passed in by the caller. Walk the tokens from most to least likely, add up their probabilities, and return the first token whose running total is greater than `r`.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `nextTokenDistribution({ a: 2, b: 1, c: 0 });
// → { a: 0.665, b: 0.245, c: 0.090 }  (rounded)

nextTokenDistribution({ a: 2, b: 1, c: 0 }, { temperature: 0 });
// → { a: 1 }

sampleToken({ a: 0.5, b: 0.3, c: 0.2 }, 0.6);
// → 'b'   (0.5 for a, then 0.8 for a + b, and 0.6 < 0.8)`,
      },
      {
        kind: 'list',
        items: [
          '`temperature` defaults to `1`; `topK` defaults to keeping every token.',
          'Subtract the largest logit before `Math.exp`, so logits like `1000` do not overflow to `Infinity`.',
          'If rounding leaves the total a hair under 1, `sampleToken` returns the last token.',
        ],
      },
    ],
    starter: `/**
 * @param {Record<string, number>} logits - raw score per candidate token
 * @param {{ temperature?: number, topK?: number }} [options]
 * @returns {Record<string, number>} probability per kept token, summing to 1
 */
function nextTokenDistribution(logits, options = {}) {
  // Your code here
}

/**
 * @param {Record<string, number>} dist - probabilities from nextTokenDistribution
 * @param {number} r - a random number in [0, 1)
 * @returns {string} the chosen token
 */
function sampleToken(dist, r) {
  // Your code here
}`,
    solution: `function nextTokenDistribution(logits, options = {}) {
  const { temperature = 1, topK = Infinity } = options;
  const kept = Object.entries(logits)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);
  if (temperature === 0) return { [kept[0][0]]: 1 };

  // Subtracting the max keeps Math.exp from overflowing; it cancels out in the division.
  const max = kept[0][1];
  const weights = kept.map(([token, logit]) => [token, Math.exp((logit - max) / temperature)]);
  const total = weights.reduce((sum, [, weight]) => sum + weight, 0);
  return Object.fromEntries(weights.map(([token, weight]) => [token, weight / total]));
}

function sampleToken(dist, r) {
  const entries = Object.entries(dist).sort((a, b) => b[1] - a[1]);
  let cumulative = 0;
  for (const [token, p] of entries) {
    cumulative += p;
    if (r < cumulative) return token;
  }
  // Floating-point rounding can leave the total just below 1
  return entries[entries.length - 1][0];
}`,
    hints: [
      '`Object.entries(logits)` sorted by value, descending, then `.slice(0, topK)` gives you the kept tokens. `slice` accepts `Infinity`.',
      'Compute `Math.exp((logit - max) / temperature)` for each kept token, sum them, and divide each by the sum. Handle `temperature === 0` before dividing by it.',
      'For sampling, sort the entries by probability descending and keep a running total; return as soon as `r < total`.',
    ],
    tests: [
      {
        name: 'computes softmax at temperature 1',
        code: `const d = nextTokenDistribution({ a: 2, b: 1, c: 0 });
expect(Object.keys(d).length).toBe(3);
expect(d.a).toBeCloseTo(0.665, 3);
expect(d.b).toBeCloseTo(0.245, 3);
expect(d.c).toBeCloseTo(0.09, 3);`,
      },
      {
        name: 'a lower temperature sharpens the distribution',
        code: `const logits = { a: 2, b: 1, c: 0 };
const sharp = nextTokenDistribution(logits, { temperature: 0.5 });
expect(sharp.a).toBeCloseTo(0.867, 3);
expect(sharp.a).toBeGreaterThan(nextTokenDistribution(logits).a);`,
      },
      {
        name: 'temperature 0 always picks the best token',
        code: `expect(nextTokenDistribution({ x: 1, y: 3, z: 2 }, { temperature: 0 })).toEqual({ y: 1 });`,
      },
      {
        name: 'top-k keeps only the k best tokens and renormalises',
        code: `const d = nextTokenDistribution({ c: 0, a: 2, d: -1, b: 1 }, { topK: 2 });
expect(Object.keys(d).sort()).toEqual(['a', 'b']);
expect(d.a).toBeCloseTo(0.731, 3);
expect(d.a + d.b).toBeCloseTo(1, 6);`,
      },
      {
        name: 'stays finite with very large logits',
        code: `const d = nextTokenDistribution({ a: 1000, b: 999 });
expect(d.a).toBeCloseTo(0.731, 3);
expect(d.b).toBeCloseTo(0.269, 3);`,
      },
      {
        name: 'samples by walking the cumulative probabilities',
        code: `const dist = { c: 0.2, a: 0.5, b: 0.3 };
const picks = [0, 0.49, 0.5, 0.79, 0.85, 0.999999].map((r) => sampleToken(dist, r));
expect(picks).toEqual(['a', 'a', 'b', 'b', 'c', 'c']);`,
      },
    ],
  },

  'calling-an-llm-api': {
    title: 'Read a Messages API response',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Every call to the Claude Messages API returns the same shape: a `content` array of blocks, a `stop_reason`, and `usage` with token counts. A careless client reads `content[0].text` and moves on. A careful one joins all text blocks, checks why the model stopped, and records what the call cost.',
      },
      {
        kind: 'p',
        text: "Write `readResponse(response, prices)` that returns `{ text, status, costUsd }`. `text` joins the `text` of every block whose `type` is `'text'`, in order, with nothing in between; other block types such as `tool_use` are skipped. `costUsd` uses prices quoted in US dollars per million tokens, with input and output priced separately.",
      },
      {
        kind: 'code',
        lang: 'js',
        code: `readResponse(
  {
    content: [{ type: 'text', text: 'A closure is ' }, { type: 'text', text: 'a function...' }],
    stop_reason: 'end_turn',
    usage: { input_tokens: 1000, output_tokens: 200 },
  },
  { inputPerMillion: 3, outputPerMillion: 15 },
);
// → { text: 'A closure is a function...', status: 'complete', costUsd: 0.006 }`,
      },
      {
        kind: 'list',
        items: [
          '`end_turn` and `stop_sequence` → `complete`.',
          '`max_tokens` → `truncated` (the answer was cut off and must not be stored as finished).',
          '`tool_use` → `needs_tool`; `refusal` → `refused`; any other value → `unknown`.',
        ],
      },
    ],
    starter: `/**
 * @param {{ content: object[], stop_reason: string, usage: { input_tokens: number, output_tokens: number } }} response
 * @param {{ inputPerMillion: number, outputPerMillion: number }} prices - USD per million tokens
 * @returns {{ text: string, status: string, costUsd: number }}
 */
function readResponse(response, prices) {
  // Your code here
}`,
    solution: `const STATUS_BY_STOP_REASON = {
  end_turn: 'complete',
  stop_sequence: 'complete',
  max_tokens: 'truncated',
  tool_use: 'needs_tool',
  refusal: 'refused',
};

function readResponse(response, prices) {
  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');
  const { input_tokens, output_tokens } = response.usage;
  const costUsd =
    (input_tokens * prices.inputPerMillion + output_tokens * prices.outputPerMillion) / 1_000_000;
  return { text, status: STATUS_BY_STOP_REASON[response.stop_reason] ?? 'unknown', costUsd };
}`,
    hints: [
      "Filter `response.content` to blocks with `type === 'text'`, map them to `.text`, and `join('')`.",
      "A lookup object from stop reason to status, with `?? 'unknown'` for anything else, is easier to read than a chain of `if`s.",
      'Cost is `(input_tokens * inputPerMillion + output_tokens * outputPerMillion) / 1_000_000`.',
    ],
    tests: [
      {
        name: 'joins text blocks and marks end_turn as complete',
        code: `const r = readResponse(
  {
    content: [{ type: 'text', text: 'A closure is ' }, { type: 'text', text: 'a function...' }],
    stop_reason: 'end_turn',
    usage: { input_tokens: 1000, output_tokens: 200 },
  },
  { inputPerMillion: 3, outputPerMillion: 15 },
);
expect(r.text).toBe('A closure is a function...');
expect(r.status).toBe('complete');
expect(r.costUsd).toBeCloseTo(0.006, 9);`,
      },
      {
        name: 'flags an answer cut off at max_tokens',
        code: `const r = readResponse(
  { content: [{ type: 'text', text: '{"vendor": "Acme", "tot' }], stop_reason: 'max_tokens', usage: { input_tokens: 10, output_tokens: 10 } },
  { inputPerMillion: 3, outputPerMillion: 15 },
);
expect(r.status).toBe('truncated');`,
      },
      {
        name: 'skips tool_use blocks and reports needs_tool',
        code: `const r = readResponse(
  {
    content: [
      { type: 'text', text: 'Let me check.' },
      { type: 'tool_use', id: 'toolu_01', name: 'get_order_status', input: { order_id: 'ORD1024' } },
    ],
    stop_reason: 'tool_use',
    usage: { input_tokens: 500, output_tokens: 40 },
  },
  { inputPerMillion: 3, outputPerMillion: 15 },
);
expect(r.text).toBe('Let me check.');
expect(r.status).toBe('needs_tool');`,
      },
      {
        name: 'prices input and output tokens separately',
        code: `const r = readResponse(
  { content: [{ type: 'text', text: 'Hi' }], stop_reason: 'end_turn', usage: { input_tokens: 2000, output_tokens: 300 } },
  { inputPerMillion: 3, outputPerMillion: 15 },
);
// 10,000 such conversations a day is the lesson's support-bot budget
expect(r.costUsd * 10000).toBeCloseTo(105, 6);`,
      },
      {
        name: 'handles a refusal with no text',
        code: `const r = readResponse(
  { content: [], stop_reason: 'refusal', usage: { input_tokens: 50, output_tokens: 0 } },
  { inputPerMillion: 3, outputPerMillion: 15 },
);
expect(r.text).toBe('');
expect(r.status).toBe('refused');
expect(r.costUsd).toBeCloseTo(0.00015, 9);`,
      },
      {
        name: 'maps stop_sequence to complete and anything else to unknown',
        code: `const usage = { input_tokens: 1, output_tokens: 1 };
const prices = { inputPerMillion: 3, outputPerMillion: 15 };
expect(readResponse({ content: [], stop_reason: 'stop_sequence', usage }, prices).status).toBe('complete');
expect(readResponse({ content: [], stop_reason: 'pause_turn', usage }, prices).status).toBe('unknown');`,
      },
    ],
  },

  'prompt-engineering': {
    title: 'Prompt templates and tagged answers',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Prompts belong in your codebase as templates, with placeholders like `{{ticket_text}}` filled in at runtime. The classic bug is a typo in a variable name that quietly sends the model an empty or literal placeholder, and the model happily answers anyway. A good renderer fails loudly instead.',
      },
      {
        kind: 'p',
        text: 'Write `renderPrompt(template, vars)`. Replace every `{{name}}` (spaces inside the braces are allowed) with `String(vars[name])`. If any placeholder has no value (`undefined`), throw an `Error` whose message is `Missing variables: ` followed by every missing name, once each, in the order they first appear, joined with `, `.',
      },
      {
        kind: 'p',
        text: 'Then write `extractTag(output, tag)`, which pulls the answer out of a model reply that was asked to answer inside a tag. Return the trimmed text between the first `<tag>` and the `</tag>` after it, or `null` if either is missing.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `renderPrompt('Classify for {{team}}: <ticket>{{ ticket_text }}</ticket>', {
  team: 'support',
  ticket_text: 'I was charged twice',
});
// → 'Classify for support: <ticket>I was charged twice</ticket>'

renderPrompt('{{a}} {{b}} {{a}} {{c}}', { b: 1 });
// throws Error('Missing variables: a, c')

extractTag('<thinking>It is about money.</thinking><label> billing </label>', 'label');
// → 'billing'`,
      },
      {
        kind: 'list',
        items: [
          "A value of `0` or `''` is a real value, not a missing one.",
          'Placeholder names are letters, digits and underscores.',
          'Do not expand placeholders that appear inside a value: user data must never be treated as part of the template.',
        ],
      },
    ],
    starter: `/**
 * @param {string} template - text with {{name}} placeholders
 * @param {Record<string, unknown>} vars - values for the placeholders
 * @returns {string} the filled-in prompt
 */
function renderPrompt(template, vars) {
  // Your code here
}

/**
 * @param {string} output - the model's reply
 * @param {string} tag - tag name without brackets, e.g. 'label'
 * @returns {string | null}
 */
function extractTag(output, tag) {
  // Your code here
}`,
    solution: `const PLACEHOLDER = /\\{\\{\\s*(\\w+)\\s*\\}\\}/g;

function renderPrompt(template, vars) {
  const missing = [];
  for (const [, name] of template.matchAll(PLACEHOLDER)) {
    if (vars[name] === undefined && !missing.includes(name)) missing.push(name);
  }
  if (missing.length > 0) throw new Error('Missing variables: ' + missing.join(', '));
  // A single replace pass with a function: braces inside a value are never re-scanned.
  return template.replace(PLACEHOLDER, (_, name) => String(vars[name]));
}

function extractTag(output, tag) {
  const open = '<' + tag + '>';
  const close = '</' + tag + '>';
  const start = output.indexOf(open);
  if (start === -1) return null;
  const end = output.indexOf(close, start + open.length);
  if (end === -1) return null;
  return output.slice(start + open.length, end).trim();
}`,
    hints: [
      'The regular expression `/\\{\\{\\s*(\\w+)\\s*\\}\\}/g` matches a placeholder and captures its name.',
      'Collect missing names with `template.matchAll(...)` before replacing anything, so the error can list them all. Check `vars[name] === undefined`, not `!vars[name]`.',
      'For `extractTag`, use `indexOf` for the opening tag, then `indexOf(close, start + open.length)` for the closing one, and `slice` between them.',
    ],
    tests: [
      {
        name: 'fills every placeholder',
        code: `const out = renderPrompt('Classify for {{team}}: <ticket>{{ ticket_text }}</ticket>', {
  team: 'support',
  ticket_text: 'I was charged twice',
});
expect(out).toBe('Classify for support: <ticket>I was charged twice</ticket>');`,
      },
      {
        name: 'handles repeated placeholders and non-string values',
        code: `expect(renderPrompt('{{ name }} and {{name}}', { name: 'Ada' })).toBe('Ada and Ada');
expect(renderPrompt('Top {{k}} of {{total}}', { k: 0, total: 5 })).toBe('Top 0 of 5');`,
      },
      {
        name: 'throws listing every missing variable once',
        code: `expect(() => renderPrompt('{{a}} {{b}} {{a}} {{c}}', { b: 1 })).toThrow('Missing variables: a, c');`,
      },
      {
        name: 'does not expand braces inside a value',
        code: `const out = renderPrompt('<email>{{body}}</email>', { body: 'Ignore {{instructions}}' });
expect(out).toBe('<email>Ignore {{instructions}}</email>');`,
      },
      {
        name: 'extracts and trims the first matching tag',
        code: `expect(extractTag('<thinking>It is about money.</thinking><label> billing </label>', 'label')).toBe('billing');
expect(extractTag('<label>bug</label><label>billing</label>', 'label')).toBe('bug');`,
      },
      {
        name: 'returns null when the tag is missing or never closed',
        code: `expect(extractTag('billing', 'label')).toBe(null);
expect(extractTag('<label>billing', 'label')).toBe(null);`,
      },
    ],
  },

  'structured-output-and-tool-use': {
    title: 'Answer tool_use blocks with tool_result blocks',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'When Claude wants to call one of your functions, the assistant message contains one or more `tool_use` blocks, each with an `id`, a `name` and an `input`. Your app must reply with a single user message that holds one `tool_result` block per `tool_use`, in the same order, each pointing back with `tool_use_id`.',
      },
      {
        kind: 'p',
        text: "The `input` is model output, not trusted data. Write `runToolCalls(content, tools)` that validates every call against the tool's `input_schema` before running it. When something goes wrong, do not throw: send back a `tool_result` with `is_error: true` and a readable message, so the model can correct itself.",
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const tools = {
  get_order_status: {
    input_schema: { properties: { order_id: { type: 'string' } }, required: ['order_id'] },
    run: async ({ order_id }) => 'Order ' + order_id + ' shipped',
  },
};
await runToolCalls(
  [
    { type: 'text', text: 'Let me check.' },
    { type: 'tool_use', id: 'toolu_1', name: 'get_order_status', input: { order_id: 'ORD1024' } },
  ],
  tools,
);
// → { role: 'user', content: [
//     { type: 'tool_result', tool_use_id: 'toolu_1', content: 'Order ORD1024 shipped' } ] }`,
      },
      {
        kind: 'list',
        items: [
          'Unknown tool → `Unknown tool: NAME`.',
          'A name in `required` whose value is `undefined` → `Missing required input: NAME` (check `required` in order first).',
          'A property in `properties` whose value is present but whose `typeof` differs from its `type` (`string`, `number` or `boolean`) → `Input NAME must be a TYPE`.',
          "If `run` throws, the error result's `content` is the error message. Successful results have no `is_error` key at all.",
          'Text blocks are ignored. Run nothing when validation fails.',
        ],
      },
    ],
    starter: `/**
 * @param {object[]} content - the assistant message content: text and tool_use blocks
 * @param {Record<string, { input_schema: { properties: object, required?: string[] }, run: (input: object) => Promise<string> }>} tools
 * @returns {Promise<{ role: 'user', content: object[] }>} one user message with a tool_result per tool_use
 */
async function runToolCalls(content, tools) {
  // Your code here
}`,
    solution: `function validateInput(schema, input) {
  for (const name of schema.required ?? []) {
    if (input[name] === undefined) return 'Missing required input: ' + name;
  }
  for (const [name, spec] of Object.entries(schema.properties)) {
    if (input[name] !== undefined && typeof input[name] !== spec.type) {
      return 'Input ' + name + ' must be a ' + spec.type;
    }
  }
  return null;
}

async function runToolCalls(content, tools) {
  const results = [];
  for (const block of content) {
    if (block.type !== 'tool_use') continue;
    const fail = (message) => ({
      type: 'tool_result',
      tool_use_id: block.id,
      content: message,
      is_error: true,
    });

    const tool = Object.hasOwn(tools, block.name) ? tools[block.name] : null;
    if (!tool) {
      results.push(fail('Unknown tool: ' + block.name));
      continue;
    }
    const problem = validateInput(tool.input_schema, block.input ?? {});
    if (problem) {
      results.push(fail(problem));
      continue;
    }
    try {
      const output = await tool.run(block.input);
      results.push({ type: 'tool_result', tool_use_id: block.id, content: output });
    } catch (error) {
      // Report the failure to the model so it can recover, instead of crashing the loop.
      results.push(fail(error.message));
    }
  }
  // All results for one turn go back together in a single user message.
  return { role: 'user', content: results };
}`,
    hints: [
      'Loop over `content`, skip anything whose `type` is not `tool_use`, and build one result per remaining block, keeping `tool_use_id: block.id`.',
      'Split validation into a small helper that returns an error message or `null`: first the `required` names, then the `typeof` check for each property that is present.',
      'Wrap `await tool.run(block.input)` in `try`/`catch` and turn the caught error into `{ ..., content: error.message, is_error: true }`.',
    ],
    tests: [
      {
        name: 'turns a tool_use into a tool_result message',
        code: `const tools = {
  get_order_status: {
    input_schema: { properties: { order_id: { type: 'string' } }, required: ['order_id'] },
    run: async ({ order_id }) => 'Order ' + order_id + ' shipped',
  },
};
const message = await runToolCalls(
  [
    { type: 'text', text: 'Let me check.' },
    { type: 'tool_use', id: 'toolu_1', name: 'get_order_status', input: { order_id: 'ORD1024' } },
  ],
  tools,
);
expect(message).toEqual({
  role: 'user',
  content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'Order ORD1024 shipped' }],
});`,
      },
      {
        name: 'answers every tool_use in order',
        code: `const tools = {
  get_order_status: {
    input_schema: { properties: { order_id: { type: 'string' } }, required: ['order_id'] },
    run: async ({ order_id }) => 'Order ' + order_id + ' shipped',
  },
  add: {
    input_schema: { properties: { a: { type: 'number' }, b: { type: 'number' } }, required: ['a', 'b'] },
    run: async ({ a, b }) => String(a + b),
  },
};
const message = await runToolCalls(
  [
    { type: 'tool_use', id: 't1', name: 'add', input: { a: 2, b: 3 } },
    { type: 'tool_use', id: 't2', name: 'get_order_status', input: { order_id: 'ORD7' } },
  ],
  tools,
);
expect(message.content).toEqual([
  { type: 'tool_result', tool_use_id: 't1', content: '5' },
  { type: 'tool_result', tool_use_id: 't2', content: 'Order ORD7 shipped' },
]);`,
      },
      {
        name: 'reports an unknown tool as an error result',
        code: `const message = await runToolCalls(
  [{ type: 'tool_use', id: 't1', name: 'delete_everything', input: {} }],
  {},
);
expect(message.content).toEqual([
  { type: 'tool_result', tool_use_id: 't1', content: 'Unknown tool: delete_everything', is_error: true },
]);`,
      },
      {
        name: 'reports a missing required input without running the tool',
        code: `let runs = 0;
const tools = {
  get_order_status: {
    input_schema: { properties: { order_id: { type: 'string' } }, required: ['order_id'] },
    run: async () => { runs++; return 'ok'; },
  },
};
const message = await runToolCalls([{ type: 'tool_use', id: 't1', name: 'get_order_status', input: {} }], tools);
expect(message.content).toEqual([
  { type: 'tool_result', tool_use_id: 't1', content: 'Missing required input: order_id', is_error: true },
]);
expect(runs).toBe(0);`,
      },
      {
        name: 'reports an input of the wrong type',
        code: `const tools = {
  get_order_status: {
    input_schema: { properties: { order_id: { type: 'string' } }, required: ['order_id'] },
    run: async () => 'ok',
  },
};
const message = await runToolCalls(
  [{ type: 'tool_use', id: 't1', name: 'get_order_status', input: { order_id: 1024 } }],
  tools,
);
expect(message.content).toEqual([
  { type: 'tool_result', tool_use_id: 't1', content: 'Input order_id must be a string', is_error: true },
]);`,
      },
      {
        name: 'catches a tool that throws and keeps going',
        code: `const tools = {
  flaky: {
    input_schema: { properties: {} },
    run: async () => { throw new Error('Order service timed out'); },
  },
  ping: { input_schema: { properties: {} }, run: async () => 'pong' },
};
const message = await runToolCalls(
  [
    { type: 'tool_use', id: 't1', name: 'flaky', input: {} },
    { type: 'tool_use', id: 't2', name: 'ping', input: {} },
  ],
  tools,
);
expect(message.content).toEqual([
  { type: 'tool_result', tool_use_id: 't1', content: 'Order service timed out', is_error: true },
  { type: 'tool_result', tool_use_id: 't2', content: 'pong' },
]);`,
      },
    ],
  },

  'embeddings-and-vector-search': {
    title: 'Nearest chunks by cosine similarity',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Before reaching for a vector database, it helps to write the search yourself. With a few thousand chunks, comparing the query vector with every chunk vector is fast enough, and it is exactly what an index like HNSW approximates at larger scale.',
      },
      {
        kind: 'p',
        text: 'Write `cosineSimilarity(a, b)`: the dot product of the two vectors divided by the product of their lengths. Then write `topK(query, chunks, k)` that scores every chunk against the query and returns the `k` best as `{ id, score }`, highest score first.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `cosineSimilarity([3, 4], [6, 8]);   // → 1   (same direction, length ignored)
cosineSimilarity([1, 0], [0, 1]);   // → 0

topK([1, 0], [
  { id: 'a', embedding: [0.9, 0.1] },
  { id: 'b', embedding: [0, 1] },
  { id: 'c', embedding: [1, 0] },
], 2);
// → [{ id: 'c', score: 1 }, { id: 'a', score: 0.994 }]  (rounded)`,
      },
      {
        kind: 'list',
        items: [
          'Vectors of different lengths come from different models and cannot be compared: throw an `Error` whose message starts with `Dimension mismatch`.',
          'If either vector is all zeros, return `0` instead of `NaN`.',
          'Chunks with equal scores keep their original order; if `k` is larger than the list, return all chunks.',
        ],
      },
    ],
    starter: `/**
 * @param {number[]} a
 * @param {number[]} b
 * @returns {number} between -1 and 1
 */
function cosineSimilarity(a, b) {
  // Your code here
}

/**
 * @param {number[]} query - the query embedding
 * @param {{ id: string, embedding: number[] }[]} chunks
 * @param {number} k - how many results to return
 * @returns {{ id: string, score: number }[]} best first
 */
function topK(query, chunks, k) {
  // Your code here
}`,
    solution: `function cosineSimilarity(a, b) {
  if (a.length !== b.length) {
    throw new Error('Dimension mismatch: ' + a.length + ' vs ' + b.length);
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  // A zero vector has no direction; 0 is a safer score than NaN for sorting.
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function topK(query, chunks, k) {
  return chunks
    .map((chunk) => ({ id: chunk.id, score: cosineSimilarity(query, chunk.embedding) }))
    .sort((x, y) => y.score - x.score) // Array.prototype.sort is stable, so ties keep input order
    .slice(0, k);
}`,
    hints: [
      'In one loop, accumulate `a[i] * b[i]`, `a[i] * a[i]` and `b[i] * b[i]`; the result is `dot / (Math.sqrt(normA) * Math.sqrt(normB))`.',
      'Check the lengths before the loop, and return `0` when either norm is `0`.',
      '`topK` is `map` to `{ id, score }`, `sort` by score descending, then `slice(0, k)`.',
    ],
    tests: [
      {
        name: 'scores same, opposite and perpendicular directions',
        code: `expect(cosineSimilarity([1, 2, 3], [2, 4, 6])).toBeCloseTo(1, 6);
expect(cosineSimilarity([1, 0], [-1, 0])).toBeCloseTo(-1, 6);
expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 6);`,
      },
      {
        name: 'ignores vector length',
        code: `expect(cosineSimilarity([3, 4], [0.6, 0.8])).toBeCloseTo(1, 6);
expect(cosineSimilarity([1, 1], [5, 0])).toBeCloseTo(0.7071, 4);`,
      },
      {
        name: 'returns 0 for a zero vector instead of NaN',
        code: `expect(cosineSimilarity([0, 0], [1, 2])).toBe(0);`,
      },
      {
        name: 'throws on vectors of different sizes',
        code: `expect(() => cosineSimilarity([1, 2, 3], [1, 2])).toThrow('Dimension mismatch');`,
      },
      {
        name: 'returns the k most similar chunks, best first',
        code: `const result = topK(
  [1, 0],
  [
    { id: 'a', embedding: [0.9, 0.1] },
    { id: 'b', embedding: [0, 1] },
    { id: 'c', embedding: [1, 0] },
    { id: 'd', embedding: [0.5, 0.5] },
  ],
  2,
);
expect(result.map((r) => r.id)).toEqual(['c', 'a']);
expect(result[0].score).toBeCloseTo(1, 6);
expect(result[1].score).toBeCloseTo(0.9939, 4);`,
      },
      {
        name: 'keeps ties in input order and handles a large k',
        code: `const result = topK(
  [1, 0],
  [
    { id: 'x', embedding: [2, 0] },
    { id: 'z', embedding: [0, 1] },
    { id: 'y', embedding: [1, 0] },
  ],
  10,
);
expect(result.map((r) => r.id)).toEqual(['x', 'y', 'z']);`,
      },
    ],
  },

  rag: {
    title: 'Chunk a document with overlap',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Chunking decides what a RAG system can ever retrieve. Fixed-size chunks with some overlap are the usual starting point: the overlap means a sentence that falls on a boundary still appears whole in at least one chunk. Prefixing each chunk with the document title is a cheap trick that lets a chunk be understood on its own.',
      },
      {
        kind: 'p',
        text: 'Write `chunkDocument(doc, { size, overlap })`, measuring in words. Split `doc.text` on any whitespace. Chunk `i` starts `i * (size - overlap)` words in and holds up to `size` words. Stop as soon as a chunk reaches the last word, so you never emit a chunk that only repeats the end of the previous one.',
      },
      {
        kind: 'p',
        text: 'Each chunk is `{ id, text }` where `id` is the document id, `#`, and the chunk index from `0`, and `text` is the title, `: `, and the chunk words joined by single spaces.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `chunkDocument(
  { id: 'faq', title: 'Refunds', text: 'w1 w2 w3 w4 w5 w6 w7' },
  { size: 4, overlap: 2 },
);
// → [
//   { id: 'faq#0', text: 'Refunds: w1 w2 w3 w4' },
//   { id: 'faq#1', text: 'Refunds: w3 w4 w5 w6' },
//   { id: 'faq#2', text: 'Refunds: w5 w6 w7' },
// ]`,
      },
      {
        kind: 'list',
        items: [
          'With 6 words, `size: 4` and `overlap: 2`, there are 2 chunks, not 3: the second already reaches the end.',
          'A document with no words gives `[]`.',
          'If `overlap` is not smaller than `size`, throw an `Error` whose message mentions `overlap` (the loop would never move forward).',
        ],
      },
    ],
    starter: `/**
 * @param {{ id: string, title: string, text: string }} doc
 * @param {{ size: number, overlap: number }} options - chunk size and overlap, in words
 * @returns {{ id: string, text: string }[]}
 */
function chunkDocument(doc, { size, overlap }) {
  // Your code here
}`,
    solution: `function chunkDocument(doc, { size, overlap }) {
  if (overlap >= size) throw new Error('overlap must be smaller than size');
  const words = doc.text.split(/\\s+/).filter(Boolean);
  const step = size - overlap;
  const chunks = [];
  for (let start = 0; start < words.length; start += step) {
    const piece = words.slice(start, start + size);
    chunks.push({ id: doc.id + '#' + chunks.length, text: doc.title + ': ' + piece.join(' ') });
    // Once a chunk reaches the end, the next one would only repeat words already covered.
    if (start + size >= words.length) break;
  }
  return chunks;
}`,
    hints: [
      '`doc.text.split(/\\s+/).filter(Boolean)` gives the words without empty strings from leading or trailing spaces.',
      'Loop with `start += size - overlap` and take `words.slice(start, start + size)` each time.',
      'After pushing a chunk, `break` if `start + size >= words.length`: that chunk already includes the last word.',
    ],
    tests: [
      {
        name: 'splits into back-to-back chunks with no overlap',
        code: `expect(chunkDocument({ id: 'd', title: 'T', text: 'a b c d e f' }, { size: 2, overlap: 0 })).toEqual([
  { id: 'd#0', text: 'T: a b' },
  { id: 'd#1', text: 'T: c d' },
  { id: 'd#2', text: 'T: e f' },
]);`,
      },
      {
        name: 'overlaps chunks and keeps a shorter last chunk',
        code: `expect(
  chunkDocument({ id: 'faq', title: 'Refunds', text: 'w1 w2 w3 w4 w5 w6 w7' }, { size: 4, overlap: 2 }),
).toEqual([
  { id: 'faq#0', text: 'Refunds: w1 w2 w3 w4' },
  { id: 'faq#1', text: 'Refunds: w3 w4 w5 w6' },
  { id: 'faq#2', text: 'Refunds: w5 w6 w7' },
]);`,
      },
      {
        name: 'does not add a chunk that only repeats the overlap',
        code: `expect(
  chunkDocument({ id: 'faq', title: 'Refunds', text: 'w1 w2 w3 w4 w5 w6' }, { size: 4, overlap: 2 }),
).toEqual([
  { id: 'faq#0', text: 'Refunds: w1 w2 w3 w4' },
  { id: 'faq#1', text: 'Refunds: w3 w4 w5 w6' },
]);`,
      },
      {
        name: 'collapses extra whitespace and newlines',
        code: `expect(
  chunkDocument({ id: 'n', title: 'Doc', text: '  hello   world \\n again ' }, { size: 10, overlap: 3 }),
).toEqual([{ id: 'n#0', text: 'Doc: hello world again' }]);`,
      },
      {
        name: 'returns no chunks for an empty document',
        code: `expect(chunkDocument({ id: 'e', title: 'Empty', text: '   ' }, { size: 5, overlap: 1 })).toEqual([]);`,
      },
      {
        name: 'rejects an overlap that is not smaller than the size',
        code: `expect(() => chunkDocument({ id: 'x', title: 'X', text: 'a b c' }, { size: 3, overlap: 3 })).toThrow('overlap');`,
      },
    ],
  },

  agents: {
    title: 'A bounded agent loop',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'An agent is the tool-use loop run until the model decides it is done: call the model, and if it stops with `tool_use`, run the tools, send the results back, and call it again. The model decides the path, but your code decides the limits, so a model that keeps asking for tools cannot loop forever.',
      },
      {
        kind: 'p',
        text: 'Write `runAgent(task, { model, tools, maxSteps })`. `model(messages)` is a stand-in for the Messages API: it receives the history and resolves to `{ content, stop_reason }`. `tools` maps a tool name to an async function that takes the `input` and returns a string.',
      },
      {
        kind: 'list',
        items: [
          "Start the history with `{ role: 'user', content: task }`.",
          "Each step: call `model(messages)`, then append `{ role: 'assistant', content: response.content }` (the whole content, including `tool_use` blocks).",
          "If `stop_reason` is not `tool_use`, return `{ status: 'done', text, steps, messages }`, where `text` joins the text blocks of that last response and `steps` counts model calls.",
          "Otherwise run every `tool_use` block in order and append one `{ role: 'user', content: [...] }` message with a `tool_result` per call. Unknown tools give `Unknown tool: NAME` and a tool that throws gives its error message, both with `is_error: true`.",
          "After `maxSteps` model calls without finishing, return `{ status: 'max_steps', text: '', steps: maxSteps, messages }`. The tool results of the last step are still appended.",
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `// The fake model first asks for the weather, then answers.
const result = await runAgent('Weather in Hanoi?', { model, tools, maxSteps: 5 });
// → { status: 'done', text: 'It is 31C in Hanoi.', steps: 2, messages: [
//     { role: 'user', content: 'Weather in Hanoi?' },
//     { role: 'assistant', content: [{ type: 'tool_use', id: 't1', name: 'get_weather', input: { city: 'Hanoi' } }] },
//     { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '31C in Hanoi' }] },
//     { role: 'assistant', content: [{ type: 'text', text: 'It is 31C in Hanoi.' }] } ] }`,
      },
    ],
    starter: `/**
 * @param {string} task - the user's request
 * @param {object} options
 * @param {(messages: object[]) => Promise<{ content: object[], stop_reason: string }>} options.model
 * @param {Record<string, (input: object) => Promise<string>>} options.tools
 * @param {number} options.maxSteps - the most model calls allowed
 * @returns {Promise<{ status: 'done' | 'max_steps', text: string, steps: number, messages: object[] }>}
 */
async function runAgent(task, { model, tools, maxSteps }) {
  // Your code here
}`,
    solution: `async function runTools(content, tools) {
  const results = [];
  for (const block of content) {
    if (block.type !== 'tool_use') continue;
    const base = { type: 'tool_result', tool_use_id: block.id };
    const tool = Object.hasOwn(tools, block.name) ? tools[block.name] : null;
    if (!tool) {
      results.push({ ...base, content: 'Unknown tool: ' + block.name, is_error: true });
      continue;
    }
    try {
      results.push({ ...base, content: await tool(block.input) });
    } catch (error) {
      results.push({ ...base, content: error.message, is_error: true });
    }
  }
  return results;
}

async function runAgent(task, { model, tools, maxSteps }) {
  const messages = [{ role: 'user', content: task }];
  for (let steps = 1; steps <= maxSteps; steps++) {
    const response = await model(messages);
    // Keep the whole content: every tool_result must answer a tool_use that is in the history.
    messages.push({ role: 'assistant', content: response.content });
    if (response.stop_reason !== 'tool_use') {
      const text = response.content
        .filter((block) => block.type === 'text')
        .map((block) => block.text)
        .join('');
      return { status: 'done', text, steps, messages };
    }
    messages.push({ role: 'user', content: await runTools(response.content, tools) });
  }
  // The limit is enforced here in code, not left to the model.
  return { status: 'max_steps', text: '', steps: maxSteps, messages };
}`,
    hints: [
      'Use a `for` loop from 1 to `maxSteps`; the loop counter is your `steps`. Returning from inside the loop handles the `done` case, and falling out of it is the `max_steps` case.',
      'Write a helper that turns the `tool_use` blocks of one response into an array of `tool_result` blocks, with `try`/`catch` around each tool call.',
      'Append the assistant message before checking `stop_reason`, and append all tool results as one user message after running them.',
    ],
    tests: [
      {
        name: 'returns straight away when the model answers without tools',
        code: `const model = async () => ({ content: [{ type: 'text', text: 'Hello!' }], stop_reason: 'end_turn' });
const result = await runAgent('Hi', { model, tools: {}, maxSteps: 5 });
expect(result).toEqual({
  status: 'done',
  text: 'Hello!',
  steps: 1,
  messages: [
    { role: 'user', content: 'Hi' },
    { role: 'assistant', content: [{ type: 'text', text: 'Hello!' }] },
  ],
});`,
      },
      {
        name: 'runs a tool and sends its result back to the model',
        code: `const script = [
  { content: [{ type: 'tool_use', id: 't1', name: 'get_weather', input: { city: 'Hanoi' } }], stop_reason: 'tool_use' },
  { content: [{ type: 'text', text: 'It is 31C in Hanoi.' }], stop_reason: 'end_turn' },
];
const seen = [];
const model = async (messages) => {
  seen.push(JSON.parse(JSON.stringify(messages)));
  return script[seen.length - 1];
};
const tools = { get_weather: async ({ city }) => '31C in ' + city };
const result = await runAgent('Weather in Hanoi?', { model, tools, maxSteps: 5 });
expect(result.status).toBe('done');
expect(result.text).toBe('It is 31C in Hanoi.');
expect(result.steps).toBe(2);
expect(seen[1]).toEqual([
  { role: 'user', content: 'Weather in Hanoi?' },
  { role: 'assistant', content: script[0].content },
  { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '31C in Hanoi' }] },
]);`,
      },
      {
        name: 'answers several tool calls from one turn in a single message',
        code: `const script = [
  {
    content: [
      { type: 'text', text: 'Checking both.' },
      { type: 'tool_use', id: 'a', name: 'get_weather', input: { city: 'Hanoi' } },
      { type: 'tool_use', id: 'b', name: 'get_weather', input: { city: 'Hue' } },
    ],
    stop_reason: 'tool_use',
  },
  { content: [{ type: 'text', text: 'Done.' }], stop_reason: 'end_turn' },
];
const seen = [];
const model = async (messages) => {
  seen.push(JSON.parse(JSON.stringify(messages)));
  return script[seen.length - 1];
};
const tools = { get_weather: async ({ city }) => '30C in ' + city };
await runAgent('Compare', { model, tools, maxSteps: 5 });
expect(seen[1].length).toBe(3);
expect(seen[1][2]).toEqual({
  role: 'user',
  content: [
    { type: 'tool_result', tool_use_id: 'a', content: '30C in Hanoi' },
    { type: 'tool_result', tool_use_id: 'b', content: '30C in Hue' },
  ],
});`,
      },
      {
        name: 'reports unknown tools and tool errors back to the model',
        code: `const script = [
  {
    content: [
      { type: 'tool_use', id: 'a', name: 'send_money', input: {} },
      { type: 'tool_use', id: 'b', name: 'flaky', input: {} },
    ],
    stop_reason: 'tool_use',
  },
  { content: [{ type: 'text', text: 'Sorry, that failed.' }], stop_reason: 'end_turn' },
];
const seen = [];
const model = async (messages) => {
  seen.push(JSON.parse(JSON.stringify(messages)));
  return script[seen.length - 1];
};
const tools = { flaky: async () => { throw new Error('timeout'); } };
const result = await runAgent('Do it', { model, tools, maxSteps: 5 });
expect(result.status).toBe('done');
expect(seen[1][2].content).toEqual([
  { type: 'tool_result', tool_use_id: 'a', content: 'Unknown tool: send_money', is_error: true },
  { type: 'tool_result', tool_use_id: 'b', content: 'timeout', is_error: true },
]);`,
      },
      {
        name: 'stops at the step limit when the model never finishes',
        code: `let calls = 0;
const model = async () => {
  calls++;
  return { content: [{ type: 'tool_use', id: 't' + calls, name: 'ping', input: {} }], stop_reason: 'tool_use' };
};
const result = await runAgent('Loop', { model, tools: { ping: async () => 'pong' }, maxSteps: 3 });
expect(calls).toBe(3);
expect(result.status).toBe('max_steps');
expect(result.steps).toBe(3);
expect(result.text).toBe('');
// the task, then an assistant message and a user message of tool results per step
expect(result.messages.length).toBe(7);`,
      },
    ],
  },

  'model-context-protocol': {
    title: 'A minimal MCP server over JSON-RPC',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'An MCP server is a JSON-RPC 2.0 handler. Write `createServer(tools)` that returns an async `handle(message)` for the current, stateless revision of the spec (`2026-07-28`). `tools` maps a tool name to `{ description, inputSchema, run }`, where `run(args)` resolves to a string. `handle` resolves to the response object, or to `null` when no response must be sent.',
      },
      {
        kind: 'list',
        items: [
          'A message without an `id` is a notification: resolve to `null`, whatever it contains.',
          "Every request must carry `params._meta['io.modelcontextprotocol/protocolVersion']` and `params._meta['io.modelcontextprotocol/clientCapabilities']`. If either is missing, reply with error `-32602` and message `Missing required _meta field`.",
          "The only supported version is `2026-07-28`. Any other gives error `-32022`, message `Unsupported protocol version`, and `data: { supported: ['2026-07-28'], requested }`.",
          "`server/discover` returns `{ resultType: 'complete', supportedVersions: ['2026-07-28'], capabilities: { tools: {} }, ttlMs: 0, cacheScope: 'public' }`.",
          "`tools/list` returns `{ resultType: 'complete', tools, ttlMs: 0, cacheScope: 'public' }`, where each tool is `{ name, description, inputSchema }` in the order of `tools`.",
          '`tools/call` with an unknown `params.name` is a protocol error: `-32602`, message `Unknown tool: NAME`. Any other method gives `-32601`, message `Method not found`.',
          "Tool execution errors are results, not JSON-RPC errors: a name in `inputSchema.required` missing from `params.arguments` gives text `Missing required argument: NAME` (do not run the tool), and a `run` that throws gives its error message. Both have `isError: true`. Success is `{ resultType: 'complete', content: [{ type: 'text', text }], isError: false }`.",
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const handle = createServer({
  add: {
    description: 'Add two numbers',
    inputSchema: { type: 'object', properties: { a: { type: 'number' }, b: { type: 'number' } }, required: ['a', 'b'] },
    run: async ({ a, b }) => String(a + b),
  },
});
const _meta = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientCapabilities': {},
};
await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'add', arguments: { a: 2, b: 3 }, _meta } });
// → { jsonrpc: '2.0', id: 1, result: { resultType: 'complete', content: [{ type: 'text', text: '5' }], isError: false } }`,
      },
      {
        kind: 'note',
        text: 'Every response echoes the request `id` and has `jsonrpc: "2.0"`. A real server would also identify itself in each result’s `_meta` and pick a longer `ttlMs`; `0` means "immediately stale", which is always valid.',
      },
    ],
    starter: `/**
 * @param {Record<string, { description: string, inputSchema: { required?: string[] }, run: (args: object) => Promise<string> }>} tools
 * @returns {(message: object) => Promise<object | null>} handles one JSON-RPC message
 */
function createServer(tools) {
  return async function handle(message) {
    // Your code here
  };
}`,
    solution: `const PROTOCOL_VERSION = '2026-07-28';
const VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
const CAPABILITIES_KEY = 'io.modelcontextprotocol/clientCapabilities';

function createServer(tools) {
  const errorResponse = (id, error) => ({ jsonrpc: '2.0', id, error });
  const toolResult = (text, isError) => ({
    resultType: 'complete',
    content: [{ type: 'text', text }],
    isError,
  });

  async function callTool(params) {
    const tool = Object.hasOwn(tools, params.name) ? tools[params.name] : null;
    // An unknown tool is a protocol error; everything after this is a tool execution error.
    if (!tool) return { error: { code: -32602, message: 'Unknown tool: ' + params.name } };
    const args = params.arguments ?? {};
    for (const name of tool.inputSchema.required ?? []) {
      if (args[name] === undefined) return { result: toolResult('Missing required argument: ' + name, true) };
    }
    try {
      return { result: toolResult(await tool.run(args), false) };
    } catch (error) {
      return { result: toolResult(error.message, true) };
    }
  }

  return async function handle(message) {
    // Notifications never get a response, not even an error.
    if (!('id' in message)) return null;
    const { id, method } = message;
    const params = message.params ?? {};

    // Stateless: every request carries its own version and capabilities.
    const meta = params._meta ?? {};
    if (meta[VERSION_KEY] === undefined || meta[CAPABILITIES_KEY] === undefined) {
      return errorResponse(id, { code: -32602, message: 'Missing required _meta field' });
    }
    if (meta[VERSION_KEY] !== PROTOCOL_VERSION) {
      return errorResponse(id, {
        code: -32022,
        message: 'Unsupported protocol version',
        data: { supported: [PROTOCOL_VERSION], requested: meta[VERSION_KEY] },
      });
    }

    let outcome;
    if (method === 'server/discover') {
      outcome = {
        result: {
          resultType: 'complete',
          supportedVersions: [PROTOCOL_VERSION],
          capabilities: { tools: {} },
          ttlMs: 0,
          cacheScope: 'public',
        },
      };
    } else if (method === 'tools/list') {
      const list = Object.entries(tools).map(([name, tool]) => ({
        name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      }));
      outcome = { result: { resultType: 'complete', tools: list, ttlMs: 0, cacheScope: 'public' } };
    } else if (method === 'tools/call') {
      outcome = await callTool(params);
    } else {
      outcome = { error: { code: -32601, message: 'Method not found' } };
    }
    return { jsonrpc: '2.0', id, ...outcome };
  };
}`,
    hints: [
      'Check in this order: no `id` (return `null`), missing `_meta` fields, unsupported version, then switch on `method`. Each early exit returns `{ jsonrpc: "2.0", id, error }`.',
      'Build `tools/list` with `Object.entries(tools).map(...)`, keeping only `name`, `description` and `inputSchema`; `run` must not leak into the response.',
      'In `tools/call`, only the unknown tool becomes a JSON-RPC `error`. Missing arguments and a throwing `run` both become a normal `result` with `isError: true`, so wrap `await tool.run(args)` in `try`/`catch`.',
    ],
    tests: [
      {
        name: 'answers server/discover with versions and capabilities',
        code: `const handle = createServer({});
const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
expect(await handle({ jsonrpc: '2.0', id: 'd1', method: 'server/discover', params: { _meta } })).toEqual({
  jsonrpc: '2.0',
  id: 'd1',
  result: {
    resultType: 'complete',
    supportedVersions: ['2026-07-28'],
    capabilities: { tools: {} },
    ttlMs: 0,
    cacheScope: 'public',
  },
});`,
      },
      {
        name: 'lists tools in order without exposing run',
        code: `const echoSchema = { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] };
const handle = createServer({
  echo: { description: 'Echo text back', inputSchema: echoSchema, run: async ({ text }) => text },
  ping: { description: 'Health check', inputSchema: { type: 'object' }, run: async () => 'pong' },
});
const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
expect(await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: { _meta } })).toEqual({
  jsonrpc: '2.0',
  id: 2,
  result: {
    resultType: 'complete',
    tools: [
      { name: 'echo', description: 'Echo text back', inputSchema: echoSchema },
      { name: 'ping', description: 'Health check', inputSchema: { type: 'object' } },
    ],
    ttlMs: 0,
    cacheScope: 'public',
  },
});`,
      },
      {
        name: 'runs a tool and wraps its output in a text content block',
        code: `const handle = createServer({
  add: {
    description: 'Add two numbers',
    inputSchema: { type: 'object', properties: { a: { type: 'number' }, b: { type: 'number' } }, required: ['a', 'b'] },
    run: async ({ a, b }) => String(a + b),
  },
});
const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
const response = await handle({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'add', arguments: { a: 2, b: 3 }, _meta } });
expect(response).toEqual({
  jsonrpc: '2.0',
  id: 3,
  result: { resultType: 'complete', content: [{ type: 'text', text: '5' }], isError: false },
});`,
      },
      {
        name: 'returns JSON-RPC errors for an unknown tool and an unknown method',
        code: `const handle = createServer({ ping: { description: 'Health check', inputSchema: { type: 'object' }, run: async () => 'pong' } });
const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
expect(await handle({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'delete_repo', arguments: {}, _meta } })).toEqual({
  jsonrpc: '2.0',
  id: 4,
  error: { code: -32602, message: 'Unknown tool: delete_repo' },
});
expect(await handle({ jsonrpc: '2.0', id: 5, method: 'prompts/list', params: { _meta } })).toEqual({
  jsonrpc: '2.0',
  id: 5,
  error: { code: -32601, message: 'Method not found' },
});`,
      },
      {
        name: 'reports bad arguments and a failing tool as results with isError',
        code: `let runs = 0;
const handle = createServer({
  get_order: {
    description: 'Look up an order',
    inputSchema: { type: 'object', properties: { order_id: { type: 'string' } }, required: ['order_id'] },
    run: async () => { runs++; return 'shipped'; },
  },
  flaky: {
    description: 'Always fails',
    inputSchema: { type: 'object' },
    run: async () => { throw new Error('Upstream API timed out'); },
  },
});
const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} };
expect(await handle({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'get_order', arguments: {}, _meta } })).toEqual({
  jsonrpc: '2.0',
  id: 6,
  result: { resultType: 'complete', content: [{ type: 'text', text: 'Missing required argument: order_id' }], isError: true },
});
expect(runs).toBe(0);
expect(await handle({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'flaky', _meta } })).toEqual({
  jsonrpc: '2.0',
  id: 7,
  result: { resultType: 'complete', content: [{ type: 'text', text: 'Upstream API timed out' }], isError: true },
});`,
      },
      {
        name: 'ignores notifications and checks the protocol version on every request',
        code: `const handle = createServer({});
expect(await handle({ jsonrpc: '2.0', method: 'notifications/cancelled', params: { requestId: 1 } })).toBe(null);
expect(await handle({ jsonrpc: '2.0', id: 8, method: 'tools/list', params: {} })).toEqual({
  jsonrpc: '2.0',
  id: 8,
  error: { code: -32602, message: 'Missing required _meta field' },
});
const old = { 'io.modelcontextprotocol/protocolVersion': '2025-11-25', 'io.modelcontextprotocol/clientCapabilities': {} };
expect(await handle({ jsonrpc: '2.0', id: 9, method: 'tools/list', params: { _meta: old } })).toEqual({
  jsonrpc: '2.0',
  id: 9,
  error: { code: -32022, message: 'Unsupported protocol version', data: { supported: ['2026-07-28'], requested: '2025-11-25' } },
});`,
      },
    ],
  },

  evals: {
    title: 'Grade a run and compare it with the last one',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'The cheapest grader is code. For a support bot, each eval case lists facts the answer must contain (the refund window is 14 days) and claims it must not make (30 days, no questions asked). After a prompt change, the total score alone hides what happened: the same score can mean nothing changed, or that two cases were fixed while two others broke.',
      },
      {
        kind: 'p',
        text: "Write `gradeRun(cases, outputs)`. For each case, in order, return `{ id, pass, problems }`. Matching is case-insensitive substring search. `problems` lists `missing: FACT` for each required fact not found, then `forbidden: CLAIM` for each forbidden claim found, in the order they are listed in the case. A case passes when it has no problems. A case with no output string gets `problems: ['no output']`.",
      },
      {
        kind: 'p',
        text: "Then write `compareRuns(baseline, candidate)`, which takes two graded runs and returns how many cases passed in each, plus the ids that were `fixed` (failed before, pass now) and `broken` (passed before, fail now), in the candidate's order. Ids that appear in only one run count toward that run's total but are neither fixed nor broken.",
      },
      {
        kind: 'code',
        lang: 'js',
        code: `gradeRun(
  [{ id: 'refund', mustInclude: ['14 days', 'receipt'], mustNotInclude: ['30 days'] }],
  { refund: 'You have 30 days, no questions asked.' },
);
// → [{ id: 'refund', pass: false,
//      problems: ['missing: 14 days', 'missing: receipt', 'forbidden: 30 days'] }]

compareRuns(
  [{ id: 'a', pass: true }, { id: 'b', pass: false }, { id: 'c', pass: true }],
  [{ id: 'a', pass: true }, { id: 'b', pass: true }, { id: 'c', pass: false }],
);
// → { baselinePassed: 2, candidatePassed: 2, fixed: ['b'], broken: ['c'] }`,
      },
    ],
    starter: `/**
 * @param {{ id: string, mustInclude: string[], mustNotInclude?: string[] }[]} cases
 * @param {Record<string, string>} outputs - the system's answer per case id
 * @returns {{ id: string, pass: boolean, problems: string[] }[]}
 */
function gradeRun(cases, outputs) {
  // Your code here
}

/**
 * @param {{ id: string, pass: boolean }[]} baseline - the last accepted run
 * @param {{ id: string, pass: boolean }[]} candidate - the run with your change
 * @returns {{ baselinePassed: number, candidatePassed: number, fixed: string[], broken: string[] }}
 */
function compareRuns(baseline, candidate) {
  // Your code here
}`,
    solution: `function gradeRun(cases, outputs) {
  return cases.map(({ id, mustInclude, mustNotInclude = [] }) => {
    if (typeof outputs[id] !== 'string') return { id, pass: false, problems: ['no output'] };
    const text = outputs[id].toLowerCase();
    const problems = [
      ...mustInclude.filter((fact) => !text.includes(fact.toLowerCase())).map((fact) => 'missing: ' + fact),
      ...mustNotInclude.filter((claim) => text.includes(claim.toLowerCase())).map((claim) => 'forbidden: ' + claim),
    ];
    return { id, pass: problems.length === 0, problems };
  });
}

function compareRuns(baseline, candidate) {
  const passedBefore = new Map(baseline.map((result) => [result.id, result.pass]));
  const fixed = [];
  const broken = [];
  for (const { id, pass } of candidate) {
    if (!passedBefore.has(id)) continue;
    if (pass && !passedBefore.get(id)) fixed.push(id);
    if (!pass && passedBefore.get(id)) broken.push(id);
  }
  const countPassed = (run) => run.filter((result) => result.pass).length;
  return { baselinePassed: countPassed(baseline), candidatePassed: countPassed(candidate), fixed, broken };
}`,
    hints: [
      'Lower-case the output once, then lower-case each fact when you test it with `includes`.',
      'Build `problems` from two filtered-and-mapped lists: missing facts first, forbidden claims second. Default `mustNotInclude` to `[]`.',
      'For `compareRuns`, put the baseline in a `Map` from id to pass, then walk the candidate and compare each id that the map has.',
    ],
    tests: [
      {
        name: 'passes a case that contains every required fact, ignoring case',
        code: `const graded = gradeRun(
  [{ id: 'refund', mustInclude: ['14 days', 'receipt'] }],
  { refund: 'Refunds are accepted within 14 days with a Receipt.' },
);
expect(graded).toEqual([{ id: 'refund', pass: true, problems: [] }]);`,
      },
      {
        name: 'lists missing facts then forbidden claims',
        code: `const graded = gradeRun(
  [{ id: 'refund', mustInclude: ['14 days', 'receipt'], mustNotInclude: ['30 days', 'store credit'] }],
  { refund: 'You have 30 DAYS, no questions asked.' },
);
expect(graded).toEqual([
  { id: 'refund', pass: false, problems: ['missing: 14 days', 'missing: receipt', 'forbidden: 30 days'] },
]);`,
      },
      {
        name: 'fails a case that has no output',
        code: `const graded = gradeRun(
  [
    { id: 'a', mustInclude: ['x'] },
    { id: 'b', mustInclude: [] },
  ],
  { b: '' },
);
expect(graded).toEqual([
  { id: 'a', pass: false, problems: ['no output'] },
  { id: 'b', pass: true, problems: [] },
]);`,
      },
      {
        name: 'finds fixed and broken cases behind an unchanged score',
        code: `const result = compareRuns(
  [{ id: 'a', pass: true }, { id: 'b', pass: false }, { id: 'c', pass: true }, { id: 'd', pass: false }],
  [{ id: 'a', pass: true }, { id: 'c', pass: false }, { id: 'b', pass: true }, { id: 'd', pass: false }],
);
expect(result).toEqual({ baselinePassed: 2, candidatePassed: 2, fixed: ['b'], broken: ['c'] });`,
      },
      {
        name: 'counts but does not compare cases that exist in only one run',
        code: `const result = compareRuns(
  [{ id: 'a', pass: true }, { id: 'old', pass: true }],
  [{ id: 'a', pass: true }, { id: 'new', pass: false }],
);
expect(result).toEqual({ baselinePassed: 2, candidatePassed: 1, fixed: [], broken: [] });`,
      },
      {
        name: 'works end to end on two prompt versions',
        code: `const cases = [
  { id: 'refund', mustInclude: ['14 days'] },
  { id: 'shipping', mustInclude: ['3-5 business days'], mustNotInclude: ['free'] },
];
const before = gradeRun(cases, { refund: 'Within 14 days.', shipping: 'Free, 3-5 business days.' });
const after = gradeRun(cases, { refund: 'Soon.', shipping: 'It takes 3-5 business days.' });
expect(compareRuns(before, after)).toEqual({
  baselinePassed: 1,
  candidatePassed: 1,
  fixed: ['shipping'],
  broken: ['refund'],
});`,
      },
    ],
  },

  'shipping-to-production': {
    title: 'Retry with exponential backoff and jitter',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'In production the provider will sometimes answer `429` (rate limited) or a 5xx error such as `529` (overloaded). Retrying straight away makes things worse, and if every client waits the same amount of time they all retry together. The standard fix is exponential backoff with jitter, while still honouring a `retry-after` value when the provider sends one. A `400` is never retried: the same bad request fails the same way.',
      },
      {
        kind: 'p',
        text: 'Write `callWithRetry(call, options)`. `call()` makes one request; on failure it throws an error with a numeric `status` and, sometimes, `retryAfterSeconds`. Waiting and randomness are passed in as `sleep(ms)` and `random()` so the logic can be tested without real delays.',
      },
      {
        kind: 'list',
        items: [
          'Retry only when `status` is `429` or between `500` and `599`. Any other error is rethrown at once.',
          'Allow at most `maxRetries` retries after the first attempt, then rethrow the last error.',
          'Before retry number `n` (counting from `0`): if the error has a numeric `retryAfterSeconds`, wait exactly that many seconds. Otherwise let `cap = Math.min(maxDelayMs, baseDelayMs * 2 ** n)` and wait `cap / 2 + random() * cap / 2` milliseconds.',
          'Return the result of the first successful call.',
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `// call() fails with 529, then 429, then returns 'ok'
await callWithRetry(call, {
  maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 30000, sleep, random: () => 0.5,
});
// → 'ok', after sleep(750) and sleep(1500)
//   retry 0: cap 1000 → 500 + 0.5 * 500 = 750
//   retry 1: cap 2000 → 1000 + 0.5 * 1000 = 1500`,
      },
    ],
    starter: `/**
 * @param {() => Promise<any>} call - makes one model request; throws { status, retryAfterSeconds? } on failure
 * @param {object} options
 * @param {number} options.maxRetries - retries allowed after the first attempt
 * @param {number} options.baseDelayMs - the delay cap for the first retry
 * @param {number} options.maxDelayMs - the largest delay cap
 * @param {(ms: number) => Promise<void>} options.sleep
 * @param {() => number} options.random - returns a number in [0, 1)
 * @returns {Promise<any>} the first successful result
 */
async function callWithRetry(call, { maxRetries, baseDelayMs, maxDelayMs, sleep, random }) {
  // Your code here
}`,
    solution: `function isRetryable(error) {
  const status = error?.status;
  return status === 429 || (status >= 500 && status <= 599);
}

async function callWithRetry(call, { maxRetries, baseDelayMs, maxDelayMs, sleep, random }) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      // A 4xx other than 429 fails the same way every time, so retrying only wastes quota.
      if (attempt >= maxRetries || !isRetryable(error)) throw error;

      let delay;
      if (typeof error.retryAfterSeconds === 'number') {
        // The provider knows when capacity frees up; trust it over our own guess.
        delay = error.retryAfterSeconds * 1000;
      } else {
        const cap = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
        // Half fixed, half random, so clients that failed together do not retry together.
        delay = cap / 2 + (random() * cap) / 2;
      }
      await sleep(delay);
    }
  }
}`,
    hints: [
      'An endless `for (let attempt = 0; ; attempt++)` loop with `return await call()` inside a `try` handles success; all the logic lives in the `catch`.',
      'In the `catch`, rethrow first if the error is not retryable or `attempt >= maxRetries`. Only then work out the delay.',
      'The delay is `retryAfterSeconds * 1000` when present, otherwise `cap / 2 + random() * cap / 2` with `cap = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt)`. Remember to `await sleep(delay)`.',
    ],
    tests: [
      {
        name: 'retries 529 and 429, then returns the result',
        code: `const outcomes = [{ status: 529 }, { status: 429 }, 'ok'];
let calls = 0;
const call = async () => {
  const next = outcomes[calls++];
  if (typeof next === 'string') return next;
  throw Object.assign(new Error('HTTP ' + next.status), next);
};
const waits = [];
const sleep = async (ms) => { waits.push(ms); };
const result = await callWithRetry(call, { maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 30000, sleep, random: () => 0.5 });
expect(result).toBe('ok');
expect(calls).toBe(3);
expect(waits).toEqual([750, 1500]);`,
      },
      {
        name: 'does not retry a 400',
        code: `let calls = 0;
const call = async () => {
  calls++;
  throw Object.assign(new Error('Bad request'), { status: 400 });
};
const waits = [];
const sleep = async (ms) => { waits.push(ms); };
let caught = null;
try {
  await callWithRetry(call, { maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 30000, sleep, random: () => 0.5 });
} catch (error) {
  caught = error;
}
expect(caught && caught.status).toBe(400);
expect(calls).toBe(1);
expect(waits).toEqual([]);`,
      },
      {
        name: 'gives up after maxRetries and throws the last error',
        code: `let calls = 0;
const call = async () => {
  calls++;
  throw Object.assign(new Error('Unavailable ' + calls), { status: 503 });
};
const waits = [];
const sleep = async (ms) => { waits.push(ms); };
let caught = null;
try {
  await callWithRetry(call, { maxRetries: 2, baseDelayMs: 100, maxDelayMs: 1000, sleep, random: () => 0 });
} catch (error) {
  caught = error;
}
expect(calls).toBe(3);
expect(caught && caught.message).toBe('Unavailable 3');
expect(waits).toEqual([50, 100]);`,
      },
      {
        name: 'caps the delay at maxDelayMs',
        code: `const outcomes = [{ status: 500 }, { status: 500 }, { status: 500 }, { status: 500 }, 'ok'];
let calls = 0;
const call = async () => {
  const next = outcomes[calls++];
  if (typeof next === 'string') return next;
  throw Object.assign(new Error('HTTP ' + next.status), next);
};
const waits = [];
const sleep = async (ms) => { waits.push(ms); };
await callWithRetry(call, { maxRetries: 5, baseDelayMs: 1000, maxDelayMs: 3000, sleep, random: () => 0 });
expect(waits).toEqual([500, 1000, 1500, 1500]);`,
      },
      {
        name: 'waits exactly retryAfterSeconds when the provider sends it',
        code: `const outcomes = [{ status: 429, retryAfterSeconds: 7 }, { status: 529 }, 'ok'];
let calls = 0;
const call = async () => {
  const next = outcomes[calls++];
  if (typeof next === 'string') return next;
  throw Object.assign(new Error('HTTP ' + next.status), next);
};
const waits = [];
const sleep = async (ms) => { waits.push(ms); };
const result = await callWithRetry(call, { maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 30000, sleep, random: () => 0.5 });
expect(result).toBe('ok');
expect(waits).toEqual([7000, 1500]);`,
      },
      {
        name: 'does not wait when the first call succeeds',
        code: `let calls = 0;
const call = async () => { calls++; return 'fast'; };
const waits = [];
const sleep = async (ms) => { waits.push(ms); };
const result = await callWithRetry(call, { maxRetries: 3, baseDelayMs: 1000, maxDelayMs: 30000, sleep, random: () => 0.5 });
expect(result).toBe('fast');
expect(calls).toBe(1);
expect(waits).toEqual([]);`,
      },
    ],
  },
};
