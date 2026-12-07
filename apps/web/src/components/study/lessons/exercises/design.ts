// Practice problems for the Design Systems track, one per lesson, keyed by lesson slug.
import type { Exercise } from '../types';

export const DESIGN_EXERCISES: Record<string, Exercise> = {
  'what-is-a-design-system': {
    title: 'Interface inventory: count the colours',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'The usual first step when you start a design system for an existing product is an interface inventory: collect every value already in production and show how much duplication there is. For colour, that means scanning the codebase for hex values and discovering fifteen greys and five slightly different primary blues.',
      },
      {
        kind: 'p',
        text: 'Write `colorInventory(usages)`. Each usage is `{ file, value }`, where `value` is the raw string found in that file. Normalise every value so the same colour written in different ways counts once: trim whitespace, lowercase it, and expand 3-digit shorthand such as `#fff` to `#ffffff`. Skip anything that is not a 3- or 6-digit hex colour.',
      },
      {
        kind: 'p',
        text: 'Return one entry per distinct colour, `{ hex, count, files }`: `count` is how many usages it has and `files` is the sorted list of distinct files that use it. Sort the entries by `count`, highest first, then by `hex` alphabetically, so the most used colours (the likely tokens) come first.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `colorInventory([
  { file: 'button.css', value: '#2563EB' },
  { file: 'link.css', value: ' #2563eb' },
  { file: 'card.css', value: '#FFF' },
  { file: 'button.css', value: '#2563eb' },
  { file: 'card.css', value: 'transparent' },
]);
// [
//   { hex: '#2563eb', count: 3, files: ['button.css', 'link.css'] },
//   { hex: '#ffffff', count: 1, files: ['card.css'] },
// ]`,
      },
      {
        kind: 'list',
        items: [
          'Valid values are `#` followed by exactly 3 or 6 hex digits (after trimming). Named colours, `rgb()` and 4, 5 or 8-digit forms are skipped.',
          'A file that uses the same colour several times appears once in `files`, but every usage adds to `count`.',
          'An empty input returns an empty array.',
        ],
      },
    ],
    starter: `/**
 * @param {{ file: string, value: string }[]} usages
 * @returns {{ hex: string, count: number, files: string[] }[]}
 */
function colorInventory(usages) {
  // Your code here
}`,
    solution: `function colorInventory(usages) {
  const byHex = new Map();
  for (const { file, value } of usages) {
    const hex = normalizeHex(value);
    if (!hex) continue;
    if (!byHex.has(hex)) byHex.set(hex, { hex, count: 0, files: new Set() });
    const entry = byHex.get(hex);
    entry.count++;
    entry.files.add(file);
  }
  return [...byHex.values()]
    .map((entry) => ({ hex: entry.hex, count: entry.count, files: [...entry.files].sort() }))
    .sort((a, b) => b.count - a.count || a.hex.localeCompare(b.hex));
}

function normalizeHex(value) {
  const v = String(value).trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) {
    return '#' + [...v.slice(1)].map((digit) => digit + digit).join('');
  }
  return null;
}`,
    hints: [
      'Split the job in two: a helper that turns a raw value into a normalised hex (or `null`), and a loop that groups by that hex.',
      'A `Map` from hex to `{ count, files }` works well; keep `files` as a `Set` while counting so duplicates disappear, then turn it into a sorted array at the end.',
      'Two regular expressions cover validation: `/^#[0-9a-f]{6}$/` and `/^#[0-9a-f]{3}$/` on the trimmed, lowercased value. For the sort, `b.count - a.count || a.hex.localeCompare(b.hex)` handles the tie-break.',
    ],
    tests: [
      {
        name: 'groups the same colour written in different ways',
        code: `expect(
  colorInventory([
    { file: 'button.css', value: '#2563EB' },
    { file: 'link.css', value: ' #2563eb' },
    { file: 'card.css', value: '#FFF' },
    { file: 'button.css', value: '#2563eb' },
    { file: 'card.css', value: 'transparent' },
  ]),
).toEqual([
  { hex: '#2563eb', count: 3, files: ['button.css', 'link.css'] },
  { hex: '#ffffff', count: 1, files: ['card.css'] },
]);`,
      },
      {
        name: 'expands 3-digit shorthand',
        code: `expect(
  colorInventory([
    { file: 'a.css', value: '#abc' },
    { file: 'b.css', value: '#AABBCC' },
  ]),
).toEqual([{ hex: '#aabbcc', count: 2, files: ['a.css', 'b.css'] }]);`,
      },
      {
        name: 'skips values that are not 3- or 6-digit hex colours',
        code: `expect(
  colorInventory([
    { file: 'a.css', value: 'red' },
    { file: 'a.css', value: 'rgb(0, 0, 0)' },
    { file: 'a.css', value: '#12345' },
    { file: 'a.css', value: '#ggg' },
    { file: 'a.css', value: '#11223344' },
    { file: 'a.css', value: '' },
  ]),
).toEqual([]);`,
      },
      {
        name: 'breaks ties in count by hex, alphabetically',
        code: `expect(
  colorInventory([
    { file: 'z.css', value: '#f9fafb' },
    { file: 'y.css', value: '#111827' },
    { file: 'x.css', value: '#6b7280' },
    { file: 'x.css', value: '#6b7280' },
  ]),
).toEqual([
  { hex: '#6b7280', count: 2, files: ['x.css'] },
  { hex: '#111827', count: 1, files: ['y.css'] },
  { hex: '#f9fafb', count: 1, files: ['z.css'] },
]);`,
      },
      {
        name: 'returns an empty array for no usages',
        code: `expect(colorInventory([])).toEqual([]);`,
      },
    ],
  },

  'visual-design-basics': {
    title: 'Proximity check: gaps inside and between groups',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'The proximity principle says related things sit close together and unrelated things sit further apart. A common bug is a heading that sits 24px below the previous section and also 24px above its own paragraph: readers cannot tell which one it belongs to.',
      },
      {
        kind: 'p',
        text: 'You are writing a lint rule for page layouts. A page is a vertical stack of items, top to bottom. Each item is `{ group, gapBefore }`: the name of the group it belongs to and the space in pixels between it and the item above. Items of one group are always next to each other. The first item sits at the top of the page, so its `gapBefore` is ignored.',
      },
      {
        kind: 'p',
        text: 'Write `proximityProblems(items)`. A gap inside a group is the `gapBefore` of an item whose previous item is in the same group. A group has a problem when its largest inside gap is greater than or equal to a gap at one of its edges: the gap above its first item or the gap below its last item. Return the names of the groups with a problem, in page order.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `proximityProblems([
  { group: 'intro', gapBefore: 0 },
  { group: 'billing', gapBefore: 24 }, // heading, 24px below the intro
  { group: 'billing', gapBefore: 24 }, // paragraph, 24px below the heading
]);
// ['billing']

proximityProblems([
  { group: 'intro', gapBefore: 0 },
  { group: 'billing', gapBefore: 48 },
  { group: 'billing', gapBefore: 12 },
]);
// []`,
      },
      {
        kind: 'list',
        items: [
          'A group with one item has no inside gaps, so it never has a problem.',
          'The top of the first group and the bottom of the last group touch the page edge, not another group, so they are not edge gaps.',
          'Equal gaps count as a problem: the inside gap must be strictly smaller.',
        ],
      },
    ],
    starter: `/**
 * @param {{ group: string, gapBefore: number }[]} items  top to bottom
 * @returns {string[]} names of groups whose inside spacing is not smaller than their edge spacing
 */
function proximityProblems(items) {
  // Your code here
}`,
    solution: `function proximityProblems(items) {
  // Collapse the stack into one run per group, remembering the gap above it and its largest inside gap.
  const runs = [];
  items.forEach((item, i) => {
    const last = runs[runs.length - 1];
    if (last && last.group === item.group) {
      last.maxInside = Math.max(last.maxInside, item.gapBefore);
    } else {
      runs.push({
        group: item.group,
        // The page edge is not a neighbouring group, so it can never be too close.
        gapAbove: i === 0 ? Infinity : item.gapBefore,
        maxInside: -Infinity,
      });
    }
  });

  return runs
    .filter((run, i) => {
      const gapBelow = i < runs.length - 1 ? runs[i + 1].gapAbove : Infinity;
      return run.maxInside >= Math.min(run.gapAbove, gapBelow);
    })
    .map((run) => run.group);
}`,
    hints: [
      'First turn the flat list into one record per group, because the rule is about a group as a whole: its largest inside gap and the gaps at its two edges.',
      'The gap above a group is the `gapBefore` of its first item. The gap below a group is the gap above the next group.',
      'Use `Infinity` for an edge that touches the page, and `-Infinity` as the largest inside gap of a one-item group; then a single comparison `maxInside >= Math.min(above, below)` covers every case.',
    ],
    tests: [
      {
        name: 'flags a heading as far from the section above as from its paragraph',
        code: `expect(
  proximityProblems([
    { group: 'intro', gapBefore: 0 },
    { group: 'billing', gapBefore: 24 },
    { group: 'billing', gapBefore: 24 },
  ]),
).toEqual(['billing']);`,
      },
      {
        name: 'passes when gaps inside groups are smaller than gaps between them',
        code: `expect(
  proximityProblems([
    { group: 'profile', gapBefore: 0 },
    { group: 'profile', gapBefore: 8 },
    { group: 'profile', gapBefore: 24 },
    { group: 'security', gapBefore: 48 },
    { group: 'security', gapBefore: 8 },
  ]),
).toEqual([]);`,
      },
      {
        name: 'checks the gap below a group as well as above it',
        code: `expect(
  proximityProblems([
    { group: 'form', gapBefore: 0 },
    { group: 'form', gapBefore: 16 },
    { group: 'actions', gapBefore: 12 },
  ]),
).toEqual(['form']);`,
      },
      {
        name: 'ignores the page edges',
        code: `expect(
  proximityProblems([
    { group: 'only', gapBefore: 4 },
    { group: 'only', gapBefore: 32 },
    { group: 'only', gapBefore: 32 },
  ]),
).toEqual([]);`,
      },
      {
        name: 'never flags a group with a single item',
        code: `expect(
  proximityProblems([
    { group: 'a', gapBefore: 0 },
    { group: 'b', gapBefore: 4 },
    { group: 'c', gapBefore: 4 },
  ]),
).toEqual([]);`,
      },
      {
        name: 'reports every problem group once, in page order',
        code: `expect(
  proximityProblems([
    { group: 'header', gapBefore: 0 },
    { group: 'header', gapBefore: 20 },
    { group: 'body', gapBefore: 16 },
    { group: 'body', gapBefore: 16 },
    { group: 'body', gapBefore: 8 },
    { group: 'footer', gapBefore: 40 },
  ]),
).toEqual(['header', 'body']);`,
      },
    ],
  },

  'design-tokens': {
    title: 'Resolve token aliases across tiers',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'Design tokens are stored as nested JSON in the W3C Design Tokens format. A token is any object with a `$value`; the keys on the way down form its dotted name, so `color.blue.600`. Semantic and component tokens do not hold raw values: their `$value` is an alias such as `{color.blue.600}`, which points to another token. Before a build tool like Style Dictionary can write CSS, it has to resolve every alias down to a real value.',
      },
      {
        kind: 'p',
        text: 'Write `resolveTokens(tree)`. Return a flat object that maps every token name to its final value. Follow aliases through as many tiers as needed: `button.primary.bg` to `color.action.primary` to `color.blue.600`. Keys that start with `$` (such as `$type` or `$description`) are metadata, never tokens or groups. Any value that is not exactly an alias (numbers, objects, or strings like `1px solid {color.gray.300}`) is used as it is.',
      },
      {
        kind: 'p',
        text: 'Broken references must fail loudly, because a silently wrong colour ships to every product. If an alias points to a name that is not a token, throw `Unknown token "<target>" referenced by "<name>"`. If aliases form a loop, throw `Circular reference: ` followed by the chain joined with ` -> `, for example `Circular reference: a -> b -> a`. Resolve tokens in the order they appear in the tree, so the chain starts at the first token of the loop you reach.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `resolveTokens({
  color: {
    $type: 'color',
    blue: { 600: { $value: '#2563eb' } },
    action: { primary: { $value: '{color.blue.600}' } },
  },
  button: { primary: { bg: { $value: '{color.action.primary}' } } },
});
// {
//   'color.blue.600': '#2563eb',
//   'color.action.primary': '#2563eb',
//   'button.primary.bg': '#2563eb',
// }

resolveTokens({ a: { $value: '{b}' }, b: { $value: '{a}' } });
// throws Error: Circular reference: a -> b -> a`,
      },
      {
        kind: 'list',
        items: [
          'An alias is a string that is exactly `{name}` with nothing before or after it.',
          'A token can be a leaf at any depth; a group can contain both tokens and other groups.',
          'Each token should be resolved once even if many tokens point to it.',
        ],
      },
    ],
    starter: `/**
 * @param {object} tree  nested token groups; a token is an object with a $value
 * @returns {Record<string, unknown>} dotted token name -> resolved value
 */
function resolveTokens(tree) {
  // Your code here
}`,
    solution: `function resolveTokens(tree) {
  const raw = new Map();
  collect(tree, [], raw);

  const resolved = new Map();
  const resolve = (name, chain) => {
    if (resolved.has(name)) return resolved.get(name);
    // chain holds the tokens currently being resolved; meeting one again means a loop.
    if (chain.includes(name)) {
      throw new Error('Circular reference: ' + [...chain, name].join(' -> '));
    }
    const value = raw.get(name);
    const alias = typeof value === 'string' ? /^\\{([^{}]+)\\}$/.exec(value) : null;
    if (!alias) {
      resolved.set(name, value);
      return value;
    }
    const target = alias[1];
    if (!raw.has(target)) {
      throw new Error('Unknown token "' + target + '" referenced by "' + name + '"');
    }
    const result = resolve(target, [...chain, name]);
    resolved.set(name, result);
    return result;
  };

  for (const name of raw.keys()) resolve(name, []);
  return Object.fromEntries(resolved);
}

// Flattens the tree into a Map of dotted name -> raw $value.
function collect(node, path, out) {
  if ('$value' in node) {
    out.set(path.join('.'), node.$value);
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    collect(child, [...path, key], out);
  }
}`,
    hints: [
      'Do it in two passes. First walk the tree and build a flat map from dotted name to raw `$value`, skipping `$`-prefixed keys. Then resolve each name using only that flat map.',
      'Resolution is a recursive function `resolve(name, chain)`. If the value matches `/^\\{([^{}]+)\\}$/`, resolve the captured name; otherwise the value is final. Cache results so shared targets are resolved once.',
      'Pass the chain of names currently being resolved down the recursion. If the name you are about to resolve is already in the chain, you have a loop, and `[...chain, name].join(" -> ")` is the message.',
    ],
    tests: [
      {
        name: 'resolves a component -> semantic -> primitive chain',
        code: `expect(
  resolveTokens({
    color: {
      $type: 'color',
      blue: { 600: { $value: '#2563eb' } },
      action: { primary: { $value: '{color.blue.600}' } },
    },
    button: { primary: { bg: { $value: '{color.action.primary}' } } },
  }),
).toEqual({
  'color.blue.600': '#2563eb',
  'color.action.primary': '#2563eb',
  'button.primary.bg': '#2563eb',
});`,
      },
      {
        name: 'keeps non-alias values as they are, including numbers and objects',
        code: `expect(
  resolveTokens({
    space: { 4: { $type: 'dimension', $value: { value: 16, unit: 'px' } } },
    opacity: { disabled: { $value: 0.5 } },
    border: { default: { $value: '1px solid {color.gray.300}' } },
  }),
).toEqual({
  'space.4': { value: 16, unit: 'px' },
  'opacity.disabled': 0.5,
  'border.default': '1px solid {color.gray.300}',
});`,
      },
      {
        name: 'ignores $-prefixed metadata keys',
        code: `expect(
  resolveTokens({
    $description: 'Brand tokens',
    color: {
      $type: 'color',
      gray: { 900: { $value: '#111827', $description: 'Darkest grey' } },
      text: { default: { $value: '{color.gray.900}', $type: 'color' } },
    },
  }),
).toEqual({ 'color.gray.900': '#111827', 'color.text.default': '#111827' });`,
      },
      {
        name: 'throws a helpful error for a missing reference',
        code: `expect(() =>
  resolveTokens({
    color: { action: { primary: { $value: '{color.blue.700}' } } },
  }),
).toThrow('Unknown token "color.blue.700" referenced by "color.action.primary"');`,
      },
      {
        name: 'throws on a circular reference and shows the chain',
        code: `expect(() => resolveTokens({ a: { $value: '{b}' }, b: { $value: '{a}' } })).toThrow(
  'Circular reference: a -> b -> a',
);
expect(() => resolveTokens({ self: { $value: '{self}' } })).toThrow('Circular reference: self -> self');`,
      },
      {
        name: 'resolves an alias that points forward to a token defined later',
        code: `expect(
  resolveTokens({
    semantic: { danger: { $value: '{palette.red.600}' } },
    palette: { red: { 600: { $value: '#dc2626' } } },
  }),
).toEqual({ 'semantic.danger': '#dc2626', 'palette.red.600': '#dc2626' });`,
      },
    ],
  },

  typography: {
    title: 'Fluid type: build a clamp() font size',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Large headings often use fluid type: the size grows with the viewport between a minimum and a maximum. In CSS that is `clamp(min, preferred, max)`, where the preferred value is a straight line written as `<rem> + <vw>`. Keeping a `rem` part matters, because text sized with `vw` alone does not grow when the user zooms.',
      },
      {
        kind: 'p',
        text: 'Your design system generates these values from a token file. Write `fluidFontSize(minPx, maxPx, minViewport, maxViewport, rootPx = 16)`. The font should be exactly `minPx` at a viewport `minViewport` pixels wide and exactly `maxPx` at `maxViewport`, growing in a straight line between them. Return the CSS string `clamp(<min>rem, <a>rem + <b>vw, <max>rem)`, where pixel values are divided by `rootPx` to get `rem`.',
      },
      {
        kind: 'p',
        text: 'The slope is `(maxPx - minPx) / (maxViewport - minViewport)` pixels of font per pixel of viewport. Since `1vw` is 1% of the viewport width, the `vw` number is the slope times 100. The `rem` part is the font size the line would give at a 0px viewport, converted to `rem`. Round every number to at most 4 decimal places and drop trailing zeros (`1.5`, not `1.5000`).',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `fluidFontSize(24, 32, 320, 1280);
// 'clamp(1.5rem, 1.3333rem + 0.8333vw, 2rem)'

fluidFontSize(16, 20, 400, 1200);
// 'clamp(1rem, 0.875rem + 0.5vw, 1.25rem)'`,
      },
      {
        kind: 'list',
        items: [
          'If `minPx` equals `maxPx`, nothing is fluid: return just the size in rem, such as `1.25rem`.',
          'Throw an error if `maxViewport` is not larger than `minViewport`, or if `maxPx` is smaller than `minPx`.',
          'The rem part can be negative for steep lines; write it as it is, for example `-0.3333rem + 6.6667vw`.',
        ],
      },
    ],
    starter: `/**
 * @param {number} minPx  font size at minViewport
 * @param {number} maxPx  font size at maxViewport
 * @param {number} minViewport  viewport width in px where growth starts
 * @param {number} maxViewport  viewport width in px where growth stops
 * @param {number} [rootPx=16]  px per rem
 * @returns {string} a CSS clamp() expression
 */
function fluidFontSize(minPx, maxPx, minViewport, maxViewport, rootPx = 16) {
  // Your code here
}`,
    solution: `function fluidFontSize(minPx, maxPx, minViewport, maxViewport, rootPx = 16) {
  if (maxViewport <= minViewport) throw new Error('maxViewport must be larger than minViewport');
  if (maxPx < minPx) throw new Error('maxPx must not be smaller than minPx');

  const rem = (px) => round(px / rootPx) + 'rem';
  if (minPx === maxPx) return rem(minPx);

  const slope = (maxPx - minPx) / (maxViewport - minViewport);
  // Where the line would cross a 0px-wide viewport: the constant part of the formula.
  const intercept = minPx - slope * minViewport;
  return (
    'clamp(' + rem(minPx) + ', ' + rem(intercept) + ' + ' + round(slope * 100) + 'vw, ' + rem(maxPx) + ')'
  );
}

// Number() after toFixed() drops trailing zeros: 1.5000 -> 1.5.
function round(n) {
  return String(Number(n.toFixed(4)));
}`,
    hints: [
      'This is the line through two points: (minViewport, minPx) and (maxViewport, maxPx). Compute its slope and its value at viewport 0.',
      'For `fluidFontSize(24, 32, 320, 1280)`: slope = 8 / 960, so the vw part is 0.8333; the value at 0 is 24 - slope * 320 = 21.333px, which is 1.3333rem.',
      '`Number(n.toFixed(4))` rounds to 4 places and drops trailing zeros when turned back into a string. Handle the equal-sizes and invalid-input cases before computing the slope.',
    ],
    tests: [
      {
        name: 'builds the clamp() for a heading that grows from 24px to 32px',
        code: `expect(fluidFontSize(24, 32, 320, 1280)).toBe('clamp(1.5rem, 1.3333rem + 0.8333vw, 2rem)');`,
      },
      {
        name: 'drops trailing zeros',
        code: `expect(fluidFontSize(16, 20, 400, 1200)).toBe('clamp(1rem, 0.875rem + 0.5vw, 1.25rem)');`,
      },
      {
        name: 'uses the given root font size for rem',
        code: `expect(fluidFontSize(20, 40, 400, 1200, 20)).toBe('clamp(1rem, 0.5rem + 2.5vw, 2rem)');`,
      },
      {
        name: 'keeps a negative rem part for a steep line',
        code: `expect(fluidFontSize(16, 48, 320, 800)).toBe('clamp(1rem, -0.3333rem + 6.6667vw, 3rem)');`,
      },
      {
        name: 'returns a plain rem value when the size does not change',
        code: `expect(fluidFontSize(20, 20, 320, 1280)).toBe('1.25rem');`,
      },
      {
        name: 'rejects invalid ranges',
        code: `expect(() => fluidFontSize(16, 24, 1280, 320)).toThrow();
expect(() => fluidFontSize(16, 24, 800, 800)).toThrow();
expect(() => fluidFontSize(32, 24, 320, 1280)).toThrow();`,
      },
    ],
  },

  'spacing-grid-layout': {
    title: 'Pick the layout grid for a viewport',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'A layout grid splits the screen into columns separated by gutters, with margins at the outer edges. Most systems change the grid at breakpoints: for example 4 columns on phones, 8 on tablets and 12 on desktops. CSS is written mobile-first, so a grid applies from its `minWidth` upwards until a larger breakpoint takes over.',
      },
      {
        kind: 'p',
        text: 'You are building a grid overlay for design reviews. Write `layoutGrid(viewport, grids)`. `viewport` is the screen width in pixels and `grids` is a list of `{ minWidth, columns, gutter, margin }` in any order. Pick the grid with the largest `minWidth` that is less than or equal to the viewport.',
      },
      {
        kind: 'p',
        text: 'Return `{ columns, gutter, margin, columnWidth }`. The column width is what is left after removing both margins and every gutter between columns, shared equally: `(viewport - 2 * margin - (columns - 1) * gutter) / columns`, rounded to 2 decimal places.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const grids = [
  { minWidth: 0, columns: 4, gutter: 16, margin: 16 },
  { minWidth: 600, columns: 8, gutter: 24, margin: 32 },
  { minWidth: 1024, columns: 12, gutter: 24, margin: 48 },
];

layoutGrid(360, grids);
// { columns: 4, gutter: 16, margin: 16, columnWidth: 70 }

layoutGrid(1366, grids);
// { columns: 12, gutter: 24, margin: 48, columnWidth: 83.83 }`,
      },
      {
        kind: 'list',
        items: [
          'A viewport exactly at a breakpoint uses that breakpoint, as `min-width` does in CSS.',
          'The input list may be unsorted.',
          'If no grid applies (every `minWidth` is larger than the viewport), throw an error.',
        ],
      },
    ],
    starter: `/**
 * @param {number} viewport  screen width in px
 * @param {{ minWidth: number, columns: number, gutter: number, margin: number }[]} grids
 * @returns {{ columns: number, gutter: number, margin: number, columnWidth: number }}
 */
function layoutGrid(viewport, grids) {
  // Your code here
}`,
    solution: `function layoutGrid(viewport, grids) {
  const active = grids
    .filter((grid) => grid.minWidth <= viewport)
    .sort((a, b) => b.minWidth - a.minWidth)[0];
  if (!active) throw new Error('No grid applies at ' + viewport + 'px');

  const { columns, gutter, margin } = active;
  const columnWidth = (viewport - 2 * margin - (columns - 1) * gutter) / columns;
  return { columns, gutter, margin, columnWidth: Math.round(columnWidth * 100) / 100 };
}`,
    hints: [
      'Keep only the grids whose `minWidth` is at most the viewport, then take the one with the largest `minWidth`.',
      'There is one gutter fewer than there are columns, and two margins: one on each side.',
      'Round with `Math.round(x * 100) / 100`. Copy `minWidth` out of the result: it is not part of the return value.',
    ],
    tests: [
      {
        name: 'uses the phone grid on a small screen',
        code: `const grids = [
  { minWidth: 0, columns: 4, gutter: 16, margin: 16 },
  { minWidth: 600, columns: 8, gutter: 24, margin: 32 },
  { minWidth: 1024, columns: 12, gutter: 24, margin: 48 },
];
expect(layoutGrid(360, grids)).toEqual({ columns: 4, gutter: 16, margin: 16, columnWidth: 70 });`,
      },
      {
        name: 'switches grid exactly at a breakpoint',
        code: `const grids = [
  { minWidth: 0, columns: 4, gutter: 16, margin: 16 },
  { minWidth: 600, columns: 8, gutter: 24, margin: 32 },
  { minWidth: 1024, columns: 12, gutter: 24, margin: 48 },
];
expect(layoutGrid(599, grids).columns).toBe(4);
expect(layoutGrid(600, grids)).toEqual({ columns: 8, gutter: 24, margin: 32, columnWidth: 46 });`,
      },
      {
        name: 'rounds the column width to 2 decimals',
        code: `const grids = [
  { minWidth: 0, columns: 4, gutter: 16, margin: 16 },
  { minWidth: 600, columns: 8, gutter: 24, margin: 32 },
  { minWidth: 1024, columns: 12, gutter: 24, margin: 48 },
];
expect(layoutGrid(1366, grids)).toEqual({ columns: 12, gutter: 24, margin: 48, columnWidth: 83.83 });`,
      },
      {
        name: 'works when the grids are not sorted',
        code: `const grids = [
  { minWidth: 1024, columns: 12, gutter: 24, margin: 48 },
  { minWidth: 0, columns: 4, gutter: 16, margin: 16 },
  { minWidth: 600, columns: 8, gutter: 24, margin: 32 },
];
expect(layoutGrid(768, grids)).toEqual({ columns: 8, gutter: 24, margin: 32, columnWidth: 67 });
expect(layoutGrid(1440, grids)).toEqual({ columns: 12, gutter: 24, margin: 48, columnWidth: 90 });`,
      },
      {
        name: 'throws when no grid applies',
        code: `expect(() => layoutGrid(320, [{ minWidth: 600, columns: 8, gutter: 24, margin: 32 }])).toThrow();`,
      },
    ],
  },

  'color-and-theming': {
    title: 'WCAG contrast checker',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Every text and background token pair in a design system should have a measured contrast ratio in its docs, in both light and dark themes. Judging contrast by eye does not work, so you will compute it the way WCAG 2.x defines it.',
      },
      {
        kind: 'p',
        text: 'Write `contrastRatio(a, b)` for two hex colours (`#rrggbb` or `#rgb`). For each colour, convert each channel to 0..1 (`c = value / 255`), then linearise it: `c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4`. The relative luminance is `0.2126 * R + 0.7152 * G + 0.0722 * B`. The ratio is `(lighter + 0.05) / (darker + 0.05)`, so it runs from 1 to 21 and does not depend on argument order.',
      },
      {
        kind: 'p',
        text: "Then write `wcagLevel(foreground, background, largeText = false)` that returns `'AAA'`, `'AA'` or `'Fail'`. Normal text needs 7 for AAA and 4.5 for AA. Large text needs 4.5 for AAA and 3 for AA. Compare the exact ratio: WCAG does not allow rounding, so 2.995 is not 3.",
      },
      {
        kind: 'code',
        lang: 'js',
        code: `contrastRatio('#000000', '#ffffff'); // 21
contrastRatio('#767676', '#ffffff'); // about 4.54

wcagLevel('#767676', '#ffffff'); // 'AA'
wcagLevel('#777777', '#ffffff'); // 'Fail' (about 4.48)
wcagLevel('#777777', '#ffffff', true); // 'AA'`,
      },
    ],
    starter: `/**
 * @param {string} a  hex colour, '#rrggbb' or '#rgb'
 * @param {string} b  hex colour
 * @returns {number} contrast ratio from 1 to 21
 */
function contrastRatio(a, b) {
  // Your code here
}

/**
 * @param {string} foreground
 * @param {string} background
 * @param {boolean} [largeText=false]
 * @returns {'AAA' | 'AA' | 'Fail'}
 */
function wcagLevel(foreground, background, largeText = false) {
  // Your code here
}`,
    solution: `function contrastRatio(a, b) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

function wcagLevel(foreground, background, largeText = false) {
  const ratio = contrastRatio(foreground, background);
  const [aaa, aa] = largeText ? [4.5, 3] : [7, 4.5];
  if (ratio >= aaa) return 'AAA';
  if (ratio >= aa) return 'AA';
  return 'Fail';
}

function luminance(hex) {
  let digits = hex.replace('#', '');
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join('');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(digits.slice(i, i + 2), 16) / 255;
    // sRGB values are gamma-encoded; luminance needs them back on a linear light scale.
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}`,
    hints: [
      'Write a `luminance(hex)` helper first. Expand `#rgb` to `#rrggbb`, then read each pair with `parseInt(pair, 16)`.',
      'Sort the two luminances so the larger one is on top of the fraction; that makes the ratio independent of argument order.',
      'In `wcagLevel`, pick the two thresholds based on `largeText`, then check AAA before AA. Do not round the ratio before comparing.',
    ],
    tests: [
      {
        name: 'black on white is 21:1 and a colour on itself is 1:1',
        code: `expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 4);
expect(contrastRatio('#2563eb', '#2563eb')).toBeCloseTo(1, 4);`,
      },
      {
        name: 'does not depend on argument order',
        code: `expect(contrastRatio('#2563eb', '#ffffff')).toBeCloseTo(5.1686, 3);
expect(contrastRatio('#ffffff', '#2563eb')).toBeCloseTo(5.1686, 3);`,
      },
      {
        name: 'accepts 3-digit shorthand',
        code: `expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 4);
expect(contrastRatio('#777', '#fff')).toBeCloseTo(4.4781, 3);`,
      },
      {
        name: 'grades normal text at AAA, AA and Fail',
        code: `expect(wcagLevel('#111827', '#ffffff')).toBe('AAA');
expect(wcagLevel('#595959', '#ffffff')).toBe('AAA');
expect(wcagLevel('#767676', '#ffffff')).toBe('AA');
expect(wcagLevel('#777777', '#ffffff')).toBe('Fail');`,
      },
      {
        name: 'uses the lower thresholds for large text',
        code: `expect(wcagLevel('#777777', '#ffffff', true)).toBe('AA');
expect(wcagLevel('#767676', '#ffffff', true)).toBe('AAA');
expect(wcagLevel('#949494', '#ffffff', true)).toBe('AA');`,
      },
      {
        name: 'does not round a ratio just below a threshold',
        code: `expect(contrastRatio('#959595', '#ffffff')).toBeLessThan(3);
expect(wcagLevel('#959595', '#ffffff', true)).toBe('Fail');`,
      },
    ],
  },

  'component-architecture': {
    title: 'A variant class builder like cva',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: "Component libraries such as shadcn/ui describe a component's look as data: a base class, a set of variants named by role, default choices, and extra classes for special combinations. A small function, `cva` (class-variance-authority), turns that description into a function from props to a class string. It keeps the API small and typed: callers pass `intent: 'danger'`, never raw classes.",
      },
      {
        kind: 'p',
        text: 'Write `cva(config)`. The config has `base` (a string), `variants` (each variant maps value names to classes), `defaultVariants` and `compoundVariants` (each is a set of variant conditions plus a `class` to add when all of them match). All four are optional. `cva` returns a function `(props = {}) => string`.',
      },
      {
        kind: 'p',
        text: 'The class string is, in order: `base`, then the class of each variant in the order the variants are declared, then the class of every matching compound variant in order, then `props.className`. A variant uses the prop if it is given, otherwise its default; if it has neither, it adds nothing. Boolean props are looked up by their string name, so `loading: true` reads the `true` key. Empty classes are skipped, and parts are joined with single spaces. A value the variant does not define is a bug in the caller, so throw `Unknown value "<value>" for variant "<name>"`.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const button = cva({
  base: 'btn',
  variants: {
    intent: { primary: 'btn-primary', danger: 'btn-danger' },
    size: { sm: 'btn-sm', md: 'btn-md', lg: 'btn-lg' },
  },
  defaultVariants: { intent: 'primary', size: 'md' },
  compoundVariants: [{ intent: 'danger', size: 'lg', class: 'btn-danger-lg' }],
});

button(); // 'btn btn-primary btn-md'
button({ intent: 'danger', size: 'lg', className: 'mt-4' });
// 'btn btn-danger btn-lg btn-danger-lg mt-4'`,
      },
    ],
    starter: `/**
 * @param {{
 *   base?: string,
 *   variants?: Record<string, Record<string, string>>,
 *   defaultVariants?: Record<string, string | boolean>,
 *   compoundVariants?: Array<Record<string, string | boolean>>,
 * }} config
 * @returns {(props?: object) => string}
 */
function cva(config) {
  // Your code here
}`,
    solution: `function cva(config) {
  const { base = '', variants = {}, defaultVariants = {}, compoundVariants = [] } = config;

  return (props = {}) => {
    // Resolve each variant to the value name it uses, as a string so true/false match their keys.
    const chosen = {};
    for (const name of Object.keys(variants)) {
      const value = props[name] ?? defaultVariants[name];
      if (value === undefined) continue;
      const key = String(value);
      if (!Object.hasOwn(variants[name], key)) {
        throw new Error('Unknown value "' + key + '" for variant "' + name + '"');
      }
      chosen[name] = key;
    }

    const classes = [base, ...Object.keys(chosen).map((name) => variants[name][chosen[name]])];
    for (const { class: extra, ...conditions } of compoundVariants) {
      const matches = Object.entries(conditions).every(
        ([name, value]) => chosen[name] === String(value),
      );
      if (matches) classes.push(extra);
    }
    classes.push(props.className);
    return classes.filter(Boolean).join(' ');
  };
}`,
    hints: [
      '`cva` does no work itself: it returns a closure that does the work each time it is called with props.',
      'First compute the chosen value name for every variant (`props[name] ?? defaultVariants[name]`, turned into a string). Both the variant classes and the compound checks use these chosen names, so a compound variant also matches through a default.',
      'Destructure each compound entry as `{ class: extra, ...conditions }`; `class` is a reserved word, so it needs renaming. Collect parts in an array and finish with `.filter(Boolean).join(" ")` to drop empty ones.',
    ],
    tests: [
      {
        name: 'uses the default variants when no props are given',
        code: `const button = cva({
  base: 'btn',
  variants: {
    intent: { primary: 'btn-primary', secondary: 'btn-secondary' },
    size: { sm: 'btn-sm', md: 'btn-md' },
  },
  defaultVariants: { intent: 'primary', size: 'md' },
});
expect(button()).toBe('btn btn-primary btn-md');
expect(button({ intent: 'secondary', size: 'sm' })).toBe('btn btn-secondary btn-sm');`,
      },
      {
        name: 'adds compound classes only when every condition matches',
        code: `const button = cva({
  base: 'btn',
  variants: {
    intent: { primary: 'btn-primary', danger: 'btn-danger' },
    size: { md: 'btn-md', lg: 'btn-lg' },
  },
  defaultVariants: { intent: 'primary', size: 'md' },
  compoundVariants: [{ intent: 'danger', size: 'lg', class: 'btn-danger-lg' }],
});
expect(button({ intent: 'danger', size: 'lg' })).toBe('btn btn-danger btn-lg btn-danger-lg');
expect(button({ intent: 'danger' })).toBe('btn btn-danger btn-md');`,
      },
      {
        name: 'matches compound variants through defaults',
        code: `const badge = cva({
  variants: { tone: { neutral: 'badge-neutral', info: 'badge-info' }, size: { sm: 'badge-sm' } },
  defaultVariants: { tone: 'neutral', size: 'sm' },
  compoundVariants: [{ tone: 'neutral', size: 'sm', class: 'badge-compact' }],
});
expect(badge()).toBe('badge-neutral badge-sm badge-compact');`,
      },
      {
        name: 'appends className last',
        code: `const button = cva({ base: 'btn', variants: { size: { md: 'btn-md' } }, defaultVariants: { size: 'md' } });
expect(button({ className: 'mt-4' })).toBe('btn btn-md mt-4');`,
      },
      {
        name: 'supports boolean variants and skips empty classes',
        code: `const button = cva({
  base: 'btn',
  variants: { loading: { true: 'btn-loading', false: '' }, size: { sm: 'btn-sm' } },
});
expect(button({ loading: true })).toBe('btn btn-loading');
expect(button({ loading: false })).toBe('btn');
expect(button({ size: 'sm' })).toBe('btn btn-sm');`,
      },
      {
        name: 'throws for a value the variant does not define',
        code: `const button = cva({ base: 'btn', variants: { size: { sm: 'btn-sm', md: 'btn-md' } } });
expect(() => button({ size: 'huge' })).toThrow('Unknown value "huge" for variant "size"');`,
      },
    ],
  },

  accessibility: {
    title: 'Keyboard navigation for a listbox',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'A custom select built from plain elements is unusable with a keyboard until someone writes the key handling. The WAI-ARIA listbox pattern uses a roving tabindex: exactly one option is active (it has `tabindex="0"`, the rest have `-1`), and keys move which option is active. You are writing the pure function behind that handler, so it can be tested without a browser.',
      },
      {
        kind: 'p',
        text: 'Write `nextActiveIndex(options, activeIndex, key, { wrap = false } = {})`. `options` is a list of `{ label, disabled }` (`disabled` may be missing) and `activeIndex` is the currently active option, which is always enabled. Return the index that should be active after `key` is pressed. Disabled options can never become active.',
      },
      {
        kind: 'list',
        items: [
          '`ArrowDown`: the next enabled option below. `ArrowUp`: the next enabled option above.',
          'At the end of the list, stay where you are, unless `wrap` is true; then continue from the other end.',
          '`Home`: the first enabled option. `End`: the last enabled option. These never wrap.',
          'Typeahead: a single printable character (not a space) moves to the next enabled option after the active one whose label starts with that character, ignoring case. The search always wraps around, so pressing `c` repeatedly cycles through every option that starts with C.',
          'Any other key, or a move that finds nothing, returns `activeIndex` unchanged.',
        ],
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const fruits = [
  { label: 'Apple' },
  { label: 'Banana', disabled: true },
  { label: 'Cherry' },
  { label: 'Cranberry' },
  { label: 'Date', disabled: true },
];

nextActiveIndex(fruits, 0, 'ArrowDown'); // 2, Banana is skipped
nextActiveIndex(fruits, 3, 'ArrowDown'); // 3, Date is disabled and wrap is off
nextActiveIndex(fruits, 3, 'ArrowDown', { wrap: true }); // 0
nextActiveIndex(fruits, 2, 'c'); // 3, the next option starting with C`,
      },
    ],
    starter: `/**
 * @param {{ label: string, disabled?: boolean }[]} options
 * @param {number} activeIndex  index of the active (enabled) option
 * @param {string} key  KeyboardEvent.key, e.g. 'ArrowDown', 'Home' or 'c'
 * @param {{ wrap?: boolean }} [settings]
 * @returns {number} the index that should be active next
 */
function nextActiveIndex(options, activeIndex, key, { wrap = false } = {}) {
  // Your code here
}`,
    solution: `function nextActiveIndex(options, activeIndex, key, { wrap = false } = {}) {
  const count = options.length;
  const isEnabled = (i) => !options[i].disabled;

  // Walks from start in steps of step (+1 or -1) and returns the first enabled index, or -1.
  const seek = (start, step, cycle) => {
    for (let k = 0; k < count; k++) {
      let i = start + step * k;
      if (cycle) i = ((i % count) + count) % count;
      else if (i < 0 || i >= count) break;
      if (isEnabled(i)) return i;
    }
    return -1;
  };

  let found = -1;
  if (key === 'ArrowDown') found = seek(activeIndex + 1, 1, wrap);
  else if (key === 'ArrowUp') found = seek(activeIndex - 1, -1, wrap);
  else if (key === 'Home') found = seek(0, 1, false);
  else if (key === 'End') found = seek(count - 1, -1, false);
  else if (key.length === 1 && key !== ' ') {
    const char = key.toLowerCase();
    // Start after the active option so repeated presses cycle through the matches.
    for (let k = 1; k <= count; k++) {
      const i = (activeIndex + k) % count;
      if (isEnabled(i) && options[i].label.toLowerCase().startsWith(char)) {
        found = i;
        break;
      }
    }
  }
  return found === -1 ? activeIndex : found;
}`,
    hints: [
      'Most keys are the same operation: walk from some index in some direction until you hit an enabled option. Write that walk once as a helper.',
      'For wrapping, keep the index inside the list with `((i % n) + n) % n`; the extra `+ n` is needed because `%` keeps the sign of a negative number in JavaScript.',
      'For typeahead, check indexes `activeIndex + 1` up to `activeIndex + n`, each modulo `n`. Treat `key.length === 1` as a printable character, and exclude a space, which selects the option in a real listbox.',
    ],
    tests: [
      {
        name: 'arrow keys skip disabled options',
        code: `const fruits = [
  { label: 'Apple' },
  { label: 'Banana', disabled: true },
  { label: 'Cherry' },
  { label: 'Cranberry' },
  { label: 'Date', disabled: true },
];
expect(nextActiveIndex(fruits, 0, 'ArrowDown')).toBe(2);
expect(nextActiveIndex(fruits, 2, 'ArrowUp')).toBe(0);
expect(nextActiveIndex(fruits, 2, 'ArrowDown')).toBe(3);`,
      },
      {
        name: 'stays at the ends when wrap is off',
        code: `const fruits = [
  { label: 'Apple' },
  { label: 'Banana', disabled: true },
  { label: 'Cherry' },
  { label: 'Cranberry' },
  { label: 'Date', disabled: true },
];
expect(nextActiveIndex(fruits, 3, 'ArrowDown')).toBe(3);
expect(nextActiveIndex(fruits, 0, 'ArrowUp')).toBe(0);`,
      },
      {
        name: 'wraps around when wrap is on',
        code: `const fruits = [
  { label: 'Apple' },
  { label: 'Banana', disabled: true },
  { label: 'Cherry' },
  { label: 'Cranberry' },
  { label: 'Date', disabled: true },
];
expect(nextActiveIndex(fruits, 3, 'ArrowDown', { wrap: true })).toBe(0);
expect(nextActiveIndex(fruits, 0, 'ArrowUp', { wrap: true })).toBe(3);`,
      },
      {
        name: 'Home and End jump to the first and last enabled option',
        code: `const options = [
  { label: 'Draft', disabled: true },
  { label: 'Review' },
  { label: 'Published' },
  { label: 'Archived', disabled: true },
];
expect(nextActiveIndex(options, 2, 'Home')).toBe(1);
expect(nextActiveIndex(options, 1, 'End')).toBe(2);`,
      },
      {
        name: 'typeahead finds the next match, ignoring case, and cycles',
        code: `const fruits = [
  { label: 'Apple' },
  { label: 'Banana', disabled: true },
  { label: 'Cherry' },
  { label: 'Cranberry' },
  { label: 'Date', disabled: true },
];
expect(nextActiveIndex(fruits, 0, 'c')).toBe(2);
expect(nextActiveIndex(fruits, 2, 'c')).toBe(3);
expect(nextActiveIndex(fruits, 3, 'C')).toBe(2);
expect(nextActiveIndex(fruits, 2, 'a')).toBe(0);`,
      },
      {
        name: 'ignores other keys and matches that are only disabled options',
        code: `const fruits = [
  { label: 'Apple' },
  { label: 'Banana', disabled: true },
  { label: 'Cherry' },
  { label: 'Cranberry' },
  { label: 'Date', disabled: true },
];
expect(nextActiveIndex(fruits, 0, 'b')).toBe(0);
expect(nextActiveIndex(fruits, 2, 'Tab')).toBe(2);
expect(nextActiveIndex(fruits, 2, ' ')).toBe(2);
expect(nextActiveIndex(fruits, 2, 'z')).toBe(2);`,
      },
    ],
  },

  'states-interaction-motion': {
    title: 'Evaluate a cubic-bezier easing token',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'Motion tokens such as `--ease-out: cubic-bezier(0.2, 0, 0, 1)` work in CSS, but JavaScript animations (a spring-less drag release, a canvas chart, a scroll effect) need the same curve as a function. If your design system exports the easing as a function too, every platform moves the same way.',
      },
      {
        kind: 'p',
        text: 'A CSS `cubic-bezier(x1, y1, x2, y2)` is a curve from (0, 0) to (1, 1) with control points (x1, y1) and (x2, y2). Both coordinates follow the same formula of a parameter `s` from 0 to 1: `3 * p1 * s * (1 - s) ** 2 + 3 * p2 * s ** 2 * (1 - s) + s ** 3`, with `p1, p2` set to `x1, x2` for x and `y1, y2` for y. The x axis is time and the y axis is progress.',
      },
      {
        kind: 'p',
        text: 'Write `cubicBezier(x1, y1, x2, y2)` that returns a function `ease(t)`: given the elapsed fraction of time `t`, find the `s` where x(s) equals `t`, and return y(s). There is no simple formula for that `s`, so you need a numeric search. Because CSS requires `x1` and `x2` to be in [0, 1], x(s) never decreases, which makes the search safe.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const ease = cubicBezier(0.25, 0.1, 0.25, 1); // the CSS 'ease' keyword
ease(0.5); // about 0.8024

const linear = cubicBezier(0, 0, 1, 1);
linear(0.3); // 0.3`,
      },
      {
        kind: 'list',
        items: [
          'Throw an error if `x1` or `x2` is outside [0, 1]. The y values may go outside it: that is how overshoot (a little bounce past the end) is made.',
          'Return exactly 0 for `t <= 0` and exactly 1 for `t >= 1`.',
          'Results within 0.0001 of the true value are fine.',
        ],
      },
    ],
    starter: `/**
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @returns {(t: number) => number} progress for an elapsed time fraction t
 */
function cubicBezier(x1, y1, x2, y2) {
  // Your code here
}`,
    solution: `function cubicBezier(x1, y1, x2, y2) {
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) {
    throw new Error('x1 and x2 must be between 0 and 1');
  }
  // One coordinate of a cubic Bezier that starts at 0 and ends at 1, with control values p1 and p2.
  const coordinate = (p1, p2, s) => 3 * p1 * s * (1 - s) ** 2 + 3 * p2 * s ** 2 * (1 - s) + s ** 3;

  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Bisection: x(s) never decreases, so halving the interval always keeps the s we want.
    // 40 halvings narrow it to about 1e-12, far below anything visible.
    let low = 0;
    let high = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      if (coordinate(x1, x2, mid) < t) low = mid;
      else high = mid;
    }
    return coordinate(y1, y2, (low + high) / 2);
  };
}`,
    hints: [
      'Write one helper for a single coordinate, `(p1, p2, s) => ...`, and use it for both x (with x1, x2) and y (with y1, y2).',
      'To find `s` with x(s) = t, use bisection: start with the range [0, 1], test the middle, and keep the half that still contains `t`. Repeat a fixed number of times, such as 40.',
      'After the search, evaluate y at the `s` you found. Handle `t <= 0` and `t >= 1` before searching, and validate x1 and x2 when `cubicBezier` is called, not inside `ease`.',
    ],
    tests: [
      {
        name: 'a linear curve returns t',
        code: `const linear = cubicBezier(0, 0, 1, 1);
expect(linear(0.3)).toBeCloseTo(0.3, 4);
expect(linear(0.75)).toBeCloseTo(0.75, 4);`,
      },
      {
        name: "matches the CSS 'ease' keyword",
        code: `const ease = cubicBezier(0.25, 0.1, 0.25, 1);
expect(ease(0.25)).toBeCloseTo(0.4085, 3);
expect(ease(0.5)).toBeCloseTo(0.8024, 3);`,
      },
      {
        name: 'ease-in starts slow and ease-out starts fast',
        code: `expect(cubicBezier(0.42, 0, 1, 1)(0.5)).toBeCloseTo(0.3154, 3);
expect(cubicBezier(0, 0, 0.58, 1)(0.5)).toBeCloseTo(0.6846, 3);
expect(cubicBezier(0.2, 0, 0, 1)(0.5)).toBeCloseTo(0.8778, 3);`,
      },
      {
        name: 'returns exactly 0 and 1 at and beyond the ends',
        code: `const ease = cubicBezier(0.25, 0.1, 0.25, 1);
expect(ease(0)).toBe(0);
expect(ease(1)).toBe(1);
expect(ease(-0.5)).toBe(0);
expect(ease(1.5)).toBe(1);`,
      },
      {
        name: 'allows y values outside 0..1 for overshoot',
        code: `const backOut = cubicBezier(0.34, 1.56, 0.64, 1);
expect(backOut(0.6)).toBeGreaterThan(1);
expect(backOut(0.6)).toBeCloseTo(1.0966, 3);`,
      },
      {
        name: 'rejects x control values outside 0..1',
        code: `expect(() => cubicBezier(-0.1, 0, 0.5, 1)).toThrow();
expect(() => cubicBezier(0.5, 0, 1.2, 1)).toThrow();`,
      },
    ],
  },

  'docs-versioning-operations': {
    title: 'Next version from the commit log',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'A design system ships as a package, so every release needs a semver number that tells consumers what to expect. Many teams automate this: commit messages follow the Conventional Commits format, and the release script reads the commits since the last release to pick the next version.',
      },
      {
        kind: 'p',
        text: 'Write `nextVersion(current, commits)`. `current` is a version like `2.3.1` and `commits` is a list of commit messages. A message starts with a header `type(scope): description`, where the `(scope)` is optional and a `!` right before the colon marks a breaking change. A message that contains `BREAKING CHANGE` anywhere (usually in a footer line) is also breaking.',
      },
      {
        kind: 'p',
        text: 'A breaking change bumps MAJOR, a `feat` bumps MINOR, and a `fix` or `perf` bumps PATCH. Other types (`docs`, `chore`, `test`, `refactor` and so on) and messages without a valid header do not bump anything. The largest bump among all commits wins, and bumping a part resets the parts to its right to 0. If nothing bumps, return `current` unchanged.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `nextVersion('2.3.1', ['fix(button): use the hover token']); // '2.3.2'
nextVersion('2.3.1', ['fix: focus ring', 'feat(button): add ghost variant']); // '2.4.0'
nextVersion('2.3.1', ['feat(button)!: rename kind to variant']); // '3.0.0'
nextVersion('2.3.1', ['docs: update Button usage']); // '2.3.1'`,
      },
      {
        kind: 'list',
        items: [
          'Throw an error containing `Invalid version` if `current` is not three dot-separated whole numbers.',
          'A breaking `fix` or `refactor` is still a major bump: the `!` or `BREAKING CHANGE` wins over the type.',
        ],
      },
    ],
    starter: `/**
 * @param {string} current  e.g. '2.3.1'
 * @param {string[]} commits  conventional commit messages since the last release
 * @returns {string} the next version
 */
function nextVersion(current, commits) {
  // Your code here
}`,
    solution: `const NONE = 0;
const PATCH = 1;
const MINOR = 2;
const MAJOR = 3;

function nextVersion(current, commits) {
  const match = /^(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(current);
  if (!match) throw new Error('Invalid version: ' + current);
  const [major, minor, patch] = match.slice(1).map(Number);

  const bump = Math.max(NONE, ...commits.map(bumpFor));
  if (bump === MAJOR) return [major + 1, 0, 0].join('.');
  if (bump === MINOR) return [major, minor + 1, 0].join('.');
  if (bump === PATCH) return [major, minor, patch + 1].join('.');
  return current;
}

function bumpFor(message) {
  const header = /^(\\w+)(?:\\([^)]*\\))?(!)?:/.exec(message);
  if (!header) return NONE;
  const [, type, bang] = header;
  if (bang || message.includes('BREAKING CHANGE')) return MAJOR;
  if (type === 'feat') return MINOR;
  if (type === 'fix' || type === 'perf') return PATCH;
  return NONE;
}`,
    hints: [
      'Give each commit a bump level as a number (none, patch, minor, major as 0 to 3), then take the maximum. That makes "the largest bump wins" a single `Math.max`.',
      'One regular expression reads the header: `/^(\\w+)(?:\\([^)]*\\))?(!)?:/`. Group 1 is the type and group 2 is the optional `!`.',
      'Check for breaking first, then `feat`, then `fix`/`perf`. When building the new version, remember the resets: a major bump gives `major + 1` then `.0.0`.',
    ],
    tests: [
      {
        name: 'a fix bumps PATCH',
        code: `expect(nextVersion('2.3.1', ['fix(button): use the hover token'])).toBe('2.3.2');
expect(nextVersion('2.3.1', ['perf: memoise token lookups'])).toBe('2.3.2');`,
      },
      {
        name: 'a feature bumps MINOR and resets PATCH',
        code: `expect(
  nextVersion('2.3.1', ['fix: focus ring offset', 'feat(button): add ghost variant']),
).toBe('2.4.0');`,
      },
      {
        name: 'a ! in the header bumps MAJOR and resets the rest',
        code: `expect(nextVersion('2.3.1', ['feat(button)!: rename kind to variant'])).toBe('3.0.0');
expect(nextVersion('0.9.4', ['fix!: drop the legacy Modal export'])).toBe('1.0.0');`,
      },
      {
        name: 'a BREAKING CHANGE footer bumps MAJOR',
        code: `const message = 'refactor(tokens): rename color.text.blue\\n\\nBREAKING CHANGE: use color.text.link instead';
expect(nextVersion('4.2.0', ['feat: add Tooltip', message])).toBe('5.0.0');`,
      },
      {
        name: 'returns the same version when nothing needs a release',
        code: `expect(
  nextVersion('1.8.0', ['docs(button): explain when to use ghost', 'chore: bump deps', 'Merge branch main']),
).toBe('1.8.0');
expect(nextVersion('1.8.0', [])).toBe('1.8.0');`,
      },
      {
        name: 'rejects a version that is not MAJOR.MINOR.PATCH',
        code: `expect(() => nextVersion('v2.1', ['fix: x'])).toThrow('Invalid version');
expect(() => nextVersion('2.1', ['fix: x'])).toThrow('Invalid version');`,
      },
    ],
  },
};
