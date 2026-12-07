// Practice problems for the Data Structures & Algorithms track, one per lesson, keyed by lesson slug.
import type { Exercise } from '../types';

export const DSA_EXERCISES: Record<string, Exercise> = {
  'big-o-complexity': {
    title: 'Min and max with fewer comparisons',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Big-O hides constant factors, but sometimes the constant is the whole point. Finding the minimum of `n` values takes `n - 1` comparisons, and so does finding the maximum, so doing both one after the other costs `2n - 2`. Done together, about `1.5n` is enough.',
      },
      {
        kind: 'p',
        text: 'Write `minMax(values, less)` that returns `{ min, max }`. You may compare values only by calling `less(a, b)`, which returns `true` when `a` is smaller than `b`. The tests count every call, and you may use at most `ceil(3n / 2) - 2` of them, where `n` is `values.length`.',
      },
      {
        kind: 'p',
        text: 'The trick is to take the values two at a time. One comparison tells you which member of a pair is smaller; that one can only be a new minimum and the other only a new maximum, so each pair costs 3 comparisons instead of 4. Counting a basic operation instead of timing code is how complexity bounds are proved, and interviewers like this problem because the answer is an exact count, not just a Big-O class.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `minMax([3, 1, 4, 1, 5, 9, 2, 6], (a, b) => a < b);
// { min: 1, max: 9 }   using at most ceil(24 / 2) - 2 = 10 comparisons

minMax([{ id: 'a', ms: 40 }, { id: 'b', ms: 12 }], (a, b) => a.ms < b.ms);
// { min: { id: 'b', ms: 12 }, max: { id: 'a', ms: 40 } }   using 1 comparison`,
      },
      {
        kind: 'list',
        items: [
          'Return the elements themselves, not copies. When several elements tie, any of them is fine.',
          'Never use `<` or `>` on the values directly: they may be objects that only `less` knows how to order.',
          'A single element is both the min and the max and needs no comparison at all.',
          "Throw `Error('Empty array')` when `values` is empty.",
        ],
      },
    ],
    starter: `/**
 * @param {any[]} values
 * @param {(a: any, b: any) => boolean} less - true when a is smaller than b; the only way to compare
 * @returns {{ min: any, max: any }}
 */
function minMax(values, less) {
  // Your code here
}`,
    solution: `function minMax(values, less) {
  const n = values.length;
  if (n === 0) throw new Error('Empty array');

  let min;
  let max;
  let start;
  if (n % 2 === 1) {
    // Odd length: the first element seeds both, so the rest splits into whole pairs
    min = max = values[0];
    start = 1;
  } else {
    if (less(values[1], values[0])) [min, max] = [values[1], values[0]];
    else [min, max] = [values[0], values[1]];
    start = 2;
  }

  for (let i = start; i < n; i += 2) {
    let small = values[i];
    let big = values[i + 1];
    // One comparison orders the pair; after that the smaller can only beat min, the larger only max
    if (less(big, small)) [small, big] = [big, small];
    if (less(small, min)) min = small;
    if (less(max, big)) max = big;
  }
  return { min, max };
}`,
    hints: [
      'Comparing every value against both the current min and the current max costs two comparisons per value. Look for a way to spend fewer than two on each value.',
      'Take the values in pairs. Once you have compared the two members of a pair with each other, the smaller one cannot be the maximum and the larger one cannot be the minimum.',
      'The pairwise method: seed `min` and `max` from the first element (odd length) or from the first pair (even length, one comparison), then spend exactly 3 comparisons on each remaining pair.',
    ],
    tests: [
      {
        name: 'finds the min and max of a small array',
        code: `expect(minMax([3, 1, 4, 1, 5, 9, 2, 6], (a, b) => a < b)).toEqual({ min: 1, max: 9 });`,
      },
      {
        name: 'one element needs no comparisons and two need exactly one',
        code: `let count = 0;
const less = (a, b) => {
  count++;
  return a < b;
};
const one = minMax([7], less);
const afterOne = count;
const two = minMax([8, 2], less);
expect([one, afterOne, two, count]).toEqual([{ min: 7, max: 7 }, 0, { min: 2, max: 8 }, 1]);`,
      },
      {
        name: 'stays within ceil(3n/2) - 2 comparisons on sorted and reversed input',
        code: `for (const n of [1000, 1001]) {
  const ascending = Array.from({ length: n }, (_, i) => i);
  const descending = [...ascending].reverse();
  for (const values of [ascending, descending]) {
    let count = 0;
    const result = minMax(values, (a, b) => {
      count++;
      return a < b;
    });
    expect(result).toEqual({ min: 0, max: n - 1 });
    expect(count).toBeLessThan(Math.ceil((3 * n) / 2) - 2 + 1);
  }
}`,
      },
      {
        name: 'stays within the bound on random input of every length from 1 to 60',
        code: `let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let n = 1; n <= 60; n++) {
  const values = Array.from({ length: n }, () => Math.floor(random() * 100) - 50);
  let count = 0;
  const result = minMax(values, (a, b) => {
    count++;
    return a < b;
  });
  expect(result).toEqual({ min: Math.min(...values), max: Math.max(...values) });
  expect(count).toBeLessThan(Math.ceil((3 * n) / 2) - 2 + 1);
}`,
      },
      {
        name: 'compares only through less, so it works on objects',
        code: `const runs = [
  { id: 'a', ms: 40 },
  { id: 'c', ms: 95 },
  { id: 'b', ms: 12 },
  { id: 'e', ms: 12.5 },
  { id: 'd', ms: 33 },
];
const faster = (a, b) => a.ms < b.ms;
const odd = minMax(runs, faster);
const even = minMax(runs.slice(1), faster);
expect([odd.min.id, odd.max.id, even.min.id, even.max.id]).toEqual(['b', 'c', 'b', 'c']);`,
      },
      {
        name: 'throws on an empty array',
        code: `expect(() => minMax([], (a, b) => a < b)).toThrow('Empty array');`,
      },
    ],
  },

  'arrays-and-strings': {
    title: 'Longest substring without repeating characters',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'Given a string `s`, find the longest run of consecutive characters in which no character appears twice. Return `{ length, start }`, where `start` is the index at which that substring begins. When several substrings share the longest length, return the one that starts first.',
      },
      {
        kind: 'p',
        text: 'This is the textbook sliding-window problem. Checking every substring costs O(n²) or worse; a window whose edges only ever move forward costs O(n). The same pattern sits behind rate limiters, deduplication over a stream, and “longest stretch without an error” queries over logs.',
      },
      {
        kind: 'p',
        text: 'Aim for O(n) time: each index should enter the window once and leave it at most once.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `longestUniqueSubstring('abcabcbb'); // { length: 3, start: 0 }   'abc'
longestUniqueSubstring('pwwkew');   // { length: 3, start: 2 }   'wke'
longestUniqueSubstring('');         // { length: 0, start: 0 }`,
      },
      {
        kind: 'list',
        items: [
          'The string may contain any printable ASCII characters, including spaces and punctuation. Case matters: `a` and `A` are different characters.',
          'A substring is contiguous: `pwke` is a subsequence of `pwwkew`, not a substring.',
          'An empty string returns `{ length: 0, start: 0 }`.',
          'Try your code on `abba` before you submit.',
        ],
      },
    ],
    starter: `/**
 * @param {string} s
 * @returns {{ length: number, start: number }} the first longest substring with no repeated character
 */
function longestUniqueSubstring(s) {
  // Your code here
}`,
    solution: `function longestUniqueSubstring(s) {
  const lastSeen = new Map(); // character -> index where it last appeared
  let best = { length: 0, start: 0 };
  let left = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    // Only a repeat inside the window matters; an older one is already behind left
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) left = lastSeen.get(ch) + 1;
    lastSeen.set(ch, right);
    // Strictly greater, so a later window of equal length does not replace the first one
    if (right - left + 1 > best.length) best = { length: right - left + 1, start: left };
  }
  return best;
}`,
    hints: [
      'Keep a window `[left, right]` that never contains a repeat. Move `right` forward one step at a time, and move `left` forward only when you must.',
      'Remember the last index at which each character appeared, in a `Map`. When `s[right]` was last seen inside the window, the window has to start just after that index.',
      'Sliding window: `if (last.get(ch) >= left) left = last.get(ch) + 1`. The `>= left` check is what stops `left` from jumping backward on input like `abba`.',
    ],
    tests: [
      {
        name: 'handles the classic examples',
        code: `expect(longestUniqueSubstring('abcabcbb')).toEqual({ length: 3, start: 0 });
expect(longestUniqueSubstring('bbbbb')).toEqual({ length: 1, start: 0 });
expect(longestUniqueSubstring('pwwkew')).toEqual({ length: 3, start: 2 });`,
      },
      {
        name: 'returns the first window when several tie',
        code: `expect(longestUniqueSubstring('abcxyzab')).toEqual({ length: 6, start: 0 });
expect(longestUniqueSubstring('xyzzyx')).toEqual({ length: 3, start: 0 });`,
      },
      {
        name: 'never moves the left edge of the window backward',
        code: `expect(longestUniqueSubstring('abba')).toEqual({ length: 2, start: 0 });
expect(longestUniqueSubstring('tmmzuxt')).toEqual({ length: 5, start: 2 });`,
      },
      {
        name: 'handles empty, single-character and all-distinct strings',
        code: `expect(longestUniqueSubstring('')).toEqual({ length: 0, start: 0 });
expect(longestUniqueSubstring('a')).toEqual({ length: 1, start: 0 });
expect(longestUniqueSubstring('abcdef')).toEqual({ length: 6, start: 0 });`,
      },
      {
        name: 'treats spaces, punctuation and case as distinct characters',
        code: `expect(longestUniqueSubstring('Aa bB!a')).toEqual({ length: 6, start: 0 });
expect(longestUniqueSubstring('a, b, c')).toEqual({ length: 4, start: 0 });`,
      },
      {
        name: 'finds the window at the end of a 100 000-character string',
        code: `const s = 'abcdefghijklmnopqrstuvwxyz'.repeat(4000) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
expect(longestUniqueSubstring(s)).toEqual({ length: 62, start: 26 * 3999 });`,
      },
    ],
  },

  'hash-maps-and-sets': {
    title: 'Group anagrams',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Two words are anagrams when they use exactly the same letters the same number of times, like `listen` and `silent`. Write `groupAnagrams(words)` that groups the anagrams in an array of lowercase words.',
      },
      {
        kind: 'p',
        text: 'The output order is fixed so it can be checked exactly: groups appear in the order of their first word in the input, and the words inside a group keep their input order. Repeated words are kept, each one in its group.',
      },
      {
        kind: 'p',
        text: 'The real skill here is choosing a hash key: a value that is equal for two words exactly when they are anagrams. With a good key this is a single pass, O(n · k log k) for n words of up to k letters, or O(n · k) with a letter-count key.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']);
// [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]

groupAnagrams(['ab', 'ba', 'ab', 'abc']);
// [['ab', 'ba', 'ab'], ['abc']]`,
      },
      {
        kind: 'list',
        items: [
          'Words contain only the letters `a` to `z`. The empty string is a word too, and all empty strings form one group.',
          'Return `[]` for an empty input.',
          '`aab` and `abb` are not anagrams: the letter counts matter, not just which letters appear.',
        ],
      },
    ],
    starter: `/**
 * @param {string[]} words - lowercase a to z
 * @returns {string[][]} groups in order of first appearance, words in input order
 */
function groupAnagrams(words) {
  // Your code here
}`,
    solution: `function groupAnagrams(words) {
  // A Map keeps keys in insertion order, which gives groups in order of first appearance for free
  const groups = new Map();
  for (const word of words) {
    const key = [...word].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}`,
    hints: [
      'Use a `Map` from a key to the list of words with that key. Anagrams must get the same key, and words that are not anagrams must get different keys.',
      'Sorting the letters of a word gives such a key: `eat`, `tea` and `ate` all become `aet`.',
      "`const key = [...word].sort().join('')`, then push the word onto `groups.get(key)`. A `Map` keeps insertion order, so `[...groups.values()]` is already in the required order.",
    ],
    tests: [
      {
        name: 'groups the classic example in order of first appearance',
        code: `expect(groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'])).toEqual([
  ['eat', 'tea', 'ate'],
  ['tan', 'nat'],
  ['bat'],
]);`,
      },
      {
        name: 'keeps repeated words in their group',
        code: `expect(groupAnagrams(['ab', 'ba', 'ab', 'abc'])).toEqual([['ab', 'ba', 'ab'], ['abc']]);`,
      },
      {
        name: 'letter counts matter, not just which letters appear',
        code: `expect(groupAnagrams(['aab', 'abb', 'bab', 'aba'])).toEqual([
  ['aab', 'aba'],
  ['abb', 'bab'],
]);`,
      },
      {
        name: 'words with the same character-code sum are not necessarily anagrams',
        code: `expect(groupAnagrams(['ad', 'bc', 'da', 'cb'])).toEqual([
  ['ad', 'da'],
  ['bc', 'cb'],
]);`,
      },
      {
        name: 'handles an empty input, a single word and empty strings',
        code: `expect(groupAnagrams([])).toEqual([]);
expect(groupAnagrams(['x'])).toEqual([['x']]);
expect(groupAnagrams(['', 'a', ''])).toEqual([['', ''], ['a']]);`,
      },
    ],
  },

  'linked-lists-stacks-queues': {
    title: 'Min stack',
    difficulty: 'Easy',
    prompt: [
      {
        kind: 'p',
        text: 'Build a stack that, besides `push`, `pop` and `top`, can report its smallest element at any moment with `getMin()`. Every operation must be O(1): scanning the stack inside `getMin` is not allowed.',
      },
      {
        kind: 'p',
        text: "`pop()` removes the top value and returns it; `top()` returns it without removing it. On an empty stack, `pop`, `top` and `getMin` all throw `Error('Stack is empty')`.",
      },
      {
        kind: 'p',
        text: 'Storing a little extra state with each element so that a query never has to look back is a pattern you will meet often: undo stacks that remember the previous selection, running maximums in monitoring, and the whole family of monotonic-stack interview problems.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const stack = new MinStack();
stack.push(5);
stack.push(2);
stack.push(8);
stack.getMin(); // 2
stack.pop();    // 8
stack.pop();    // 2
stack.getMin(); // 5   (the earlier minimum comes back)`,
      },
      {
        kind: 'list',
        items: [
          'Values are numbers and can repeat. Popping one copy of the minimum must leave the other copy as the minimum.',
          'Negative numbers and zero are valid values.',
          'No method may loop over the stack.',
        ],
      },
    ],
    starter: `/** A stack that also reports its smallest value in O(1). */
class MinStack {
  constructor() {
    // Your code here
  }

  /** @param {number} value */
  push(value) {
    // Your code here
  }

  /** Removes and returns the top value. Throws Error('Stack is empty') when empty. */
  pop() {
    throw new Error('Not implemented');
  }

  /** Returns the top value without removing it. Throws Error('Stack is empty') when empty. */
  top() {
    throw new Error('Not implemented');
  }

  /** Returns the smallest value on the stack. Throws Error('Stack is empty') when empty. */
  getMin() {
    throw new Error('Not implemented');
  }
}`,
    solution: `class MinStack {
  constructor() {
    // Each entry also stores the minimum of everything at or below it, so popping an entry
    // brings back the minimum that was in force before it was pushed
    this.entries = [];
  }

  push(value) {
    const min = this.entries.length === 0 ? value : Math.min(value, this.getMin());
    this.entries.push({ value, min });
  }

  pop() {
    const value = this.top();
    this.entries.pop();
    return value;
  }

  top() {
    return this.last().value;
  }

  getMin() {
    return this.last().min;
  }

  last() {
    if (this.entries.length === 0) throw new Error('Stack is empty');
    return this.entries[this.entries.length - 1];
  }
}`,
    hints: [
      'A single "current minimum" variable is not enough: after you pop the minimum, you would have to scan the stack to find the next one.',
      'Store more with each element. What if every entry also remembered the smallest value at or below it in the stack?',
      'Push `{ value, min: Math.min(value, previousMin) }`. Then `getMin()` is the `min` of the top entry, and popping restores the previous minimum for free.',
    ],
    tests: [
      {
        name: 'push, top and getMin track the smallest value',
        code: `const stack = new MinStack();
stack.push(5);
const afterFive = [stack.top(), stack.getMin()];
stack.push(2);
stack.push(8);
expect([afterFive, stack.top(), stack.getMin()]).toEqual([[5, 5], 8, 2]);`,
      },
      {
        name: 'popping the minimum restores the previous one',
        code: `const stack = new MinStack();
[5, 2, 8, 1].forEach((v) => stack.push(v));
const seen = [];
for (let i = 0; i < 3; i++) seen.push(stack.pop(), stack.getMin());
expect(seen).toEqual([1, 2, 8, 2, 2, 5]);`,
      },
      {
        name: 'a repeated minimum survives popping one copy',
        code: `const stack = new MinStack();
[3, 1, 1].forEach((v) => stack.push(v));
stack.pop();
const afterOne = stack.getMin();
stack.pop();
expect([afterOne, stack.getMin()]).toEqual([1, 3]);`,
      },
      {
        name: 'works with negative numbers and zero',
        code: `const stack = new MinStack();
[0, -5, 3, -5].forEach((v) => stack.push(v));
const seen = [stack.getMin()];
for (let i = 0; i < 3; i++) {
  stack.pop();
  seen.push(stack.getMin());
}
expect(seen).toEqual([-5, -5, -5, 0]);`,
      },
      {
        name: 'pop, top and getMin throw on an empty stack',
        code: `const stack = new MinStack();
expect(() => stack.pop()).toThrow('Stack is empty');
expect(() => stack.top()).toThrow('Stack is empty');
expect(() => stack.getMin()).toThrow('Stack is empty');
stack.push(4);
expect(stack.pop()).toBe(4);
expect(() => stack.getMin()).toThrow('Stack is empty');`,
      },
      {
        name: 'matches a simple model over 2000 seeded random operations',
        code: `let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stack = new MinStack();
const model = [];
for (let step = 0; step < 2000; step++) {
  if (model.length === 0 || random() < 0.6) {
    const value = Math.floor(random() * 50) - 25;
    stack.push(value);
    model.push(value);
  } else {
    expect(stack.pop()).toBe(model.pop());
  }
  if (model.length > 0) {
    expect([stack.top(), stack.getMin()]).toEqual([model[model.length - 1], Math.min(...model)]);
  }
}`,
      },
    ],
  },

  'trees-and-bst': {
    title: 'Validate a BST and walk it level by level',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'A binary tree is given as nested objects `{ value, left, right }`, where a missing child is `null` and an empty tree is `null` itself. Write two functions; both should run in O(n) for n nodes.',
      },
      {
        kind: 'p',
        text: '`isValidBST(root)` returns `true` when the tree is a binary search tree: for every node, every value in its left subtree is strictly smaller than its value, and every value in its right subtree is strictly larger. Comparing each node only with its two children is not enough; a node deep in the tree must also respect the bounds set by all of its ancestors.',
      },
      {
        kind: 'p',
        text: '`levelOrder(root)` returns the values grouped by depth: one array per level, top to bottom, left to right within a level. Between them, these two cover the two basic ways to walk a tree, depth-first with bounds passed down and breadth-first one level at a time, and most tree interview questions are a variation on one of them.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `//        8
//      /   \\
//     3     10
//    / \\      \\
//   1   6      14
//      /
//     4
isValidBST(tree); // true
levelOrder(tree); // [[8], [3, 10], [1, 6, 14], [4]]

// The same tree with 6 replaced by 9: 9 > 3, so its parent is happy,
// but 9 is in the left subtree of 8, where every value must be smaller than 8
isValidBST(badTree); // false`,
      },
      {
        kind: 'list',
        items: [
          'Values are numbers and may be negative or zero.',
          'Equal values are not allowed: a tree that contains a duplicate is not a valid BST.',
          'An empty tree (`null`) is a valid BST, and its level order is `[]`.',
        ],
      },
    ],
    starter: `// A node is { value: number, left: node | null, right: node | null }; an empty tree is null.

/** @returns {boolean} true when every node respects the bounds set by all its ancestors */
function isValidBST(root) {
  // Your code here
}

/** @returns {number[][]} the values level by level, left to right */
function levelOrder(root) {
  // Your code here
}`,
    solution: `function isValidBST(root) {
  // Every node must sit strictly between the bounds its ancestors set. The bounds start at
  // -Infinity and Infinity, not 0 or Number.MIN_VALUE, so negative values and zero work.
  function check(node, low, high) {
    if (!node) return true;
    if (node.value <= low || node.value >= high) return false;
    return check(node.left, low, node.value) && check(node.right, node.value, high);
  }
  return check(root, -Infinity, Infinity);
}

function levelOrder(root) {
  const levels = [];
  let level = root ? [root] : [];
  while (level.length > 0) {
    levels.push(level.map((node) => node.value));
    // Build the next level from this one, so no node needs to carry its depth around
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return levels;
}`,
    hints: [
      'For `isValidBST`, pass bounds down the recursion: every node must lie strictly between a lower and an upper bound inherited from its ancestors.',
      'Going left, the current value becomes the new upper bound; going right, it becomes the new lower bound. Start with `-Infinity` and `Infinity`.',
      'For `levelOrder`, work one level at a time: keep an array of the nodes on the current level, record their values, then build the next level from their children. That is breadth-first search.',
    ],
    tests: [
      {
        name: 'levelOrder groups values by depth, left to right',
        code: `const node = (value, left = null, right = null) => ({ value, left, right });
const tree = node(8, node(3, node(1), node(6, node(4))), node(10, null, node(14)));
expect(levelOrder(tree)).toEqual([[8], [3, 10], [1, 6, 14], [4]]);`,
      },
      {
        name: 'levelOrder handles an empty tree, one node and a one-sided chain',
        code: `const node = (value, left = null, right = null) => ({ value, left, right });
expect(levelOrder(null)).toEqual([]);
expect(levelOrder(node(42))).toEqual([[42]]);
expect(levelOrder(node(3, node(2, node(1))))).toEqual([[3], [2], [1]]);`,
      },
      {
        name: 'accepts valid BSTs, including negative values and zero',
        code: `const node = (value, left = null, right = null) => ({ value, left, right });
expect(isValidBST(node(8, node(3, node(1), node(6, node(4))), node(10, null, node(14))))).toBe(true);
expect(isValidBST(node(0, node(-10, node(-20), node(-5)), node(5)))).toBe(true);
expect(isValidBST(node(7))).toBe(true);
expect(isValidBST(null)).toBe(true);`,
      },
      {
        name: 'rejects a child on the wrong side of its parent',
        code: `const node = (value, left = null, right = null) => ({ value, left, right });
expect(isValidBST(node(8, node(10)))).toBe(false);
expect(isValidBST(node(0, null, node(-1)))).toBe(false);`,
      },
      {
        name: 'rejects a deep node that breaks an ancestor’s bound',
        code: `const node = (value, left = null, right = null) => ({ value, left, right });
// 9 is fine next to its parent 3, but it is in the left subtree of 8
expect(isValidBST(node(8, node(3, node(1), node(9)), node(10)))).toBe(false);
// 7 is fine next to its parent 12, but it is in the right subtree of 8
expect(isValidBST(node(8, node(3), node(12, node(7), node(14))))).toBe(false);`,
      },
      {
        name: 'rejects duplicate values',
        code: `const node = (value, left = null, right = null) => ({ value, left, right });
expect(isValidBST(node(5, node(5)))).toBe(false);
expect(isValidBST(node(5, null, node(5)))).toBe(false);
expect(isValidBST(node(8, node(3, null, node(8))))).toBe(false);`,
      },
    ],
  },

  'heaps-and-priority-queues': {
    title: 'Binary min-heap and k-way merge',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'JavaScript has no built-in priority queue, so in an interview you may have to write one. Implement `MinHeap` as a binary heap in a plain array: the children of index `i` live at `2i + 1` and `2i + 2`, and no parent comes out after its children.',
      },
      {
        kind: 'p',
        text: '`new MinHeap(compare)` takes an optional comparator that works like the one `Array.prototype.sort` takes (negative when `a` should come out first); the default is `(a, b) => a - b`. `push(value)` and `pop()` run in O(log n), and `peek()` and `size()` in O(1). `pop()` and `peek()` on an empty heap return `undefined`.',
      },
      {
        kind: 'p',
        text: 'Then use it in `mergeKSorted(lists)`, which merges k ascending arrays into one ascending array. Keep one entry per list in the heap, holding that list’s smallest value not yet taken, so the work is O(N log k) for N values in total. This is how databases merge sorted runs from disk and how log aggregators interleave streams by timestamp.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `const heap = new MinHeap();
[5, 3, 8, 1].forEach((v) => heap.push(v));
heap.peek(); // 1
heap.pop();  // 1
heap.pop();  // 3
heap.size(); // 2

mergeKSorted([[1, 4, 7], [2, 5], [], [0, 9]]);
// [0, 1, 2, 4, 5, 7, 9]`,
      },
      {
        kind: 'list',
        items: [
          'Values can repeat, any number of times.',
          'Do not sort the whole array on every `push` or `pop`: that is O(n log n) per operation.',
          '`mergeKSorted` may receive empty lists, or no lists at all, and must not modify its input.',
        ],
      },
    ],
    starter: `/** A binary min-heap stored in an array. */
class MinHeap {
  /** @param {(a: any, b: any) => number} [compare] - negative when a should come out before b */
  constructor(compare = (a, b) => a - b) {
    // Your code here
  }

  /** Adds a value in O(log n). */
  push(value) {
    // Your code here
  }

  /** Removes and returns the smallest value in O(log n), or undefined when empty. */
  pop() {
    // Your code here
  }

  /** Returns the smallest value without removing it, or undefined when empty. */
  peek() {
    // Your code here
  }

  /** @returns {number} how many values the heap holds */
  size() {
    // Your code here
  }
}

/**
 * @param {number[][]} lists - each one sorted ascending
 * @returns {number[]} every value from every list, sorted ascending
 */
function mergeKSorted(lists) {
  // Your code here
}`,
    solution: `class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.compare = compare;
    this.items = [];
  }

  push(value) {
    const items = this.items;
    items.push(value);
    // Sift up: swap with the parent while the new value should come out first
    let i = items.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compare(items[i], items[parent]) >= 0) break;
      [items[i], items[parent]] = [items[parent], items[i]];
      i = parent;
    }
  }

  pop() {
    const items = this.items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop();
    if (items.length === 0) return top;

    // Move the last leaf to the root, then sift it down below any smaller child
    items[0] = last;
    let i = 0;
    while (true) {
      const left = 2 * i + 1;
      const right = left + 1;
      let smallest = i;
      // Swapping with the smaller child is what keeps the other child valid as its sibling
      if (left < items.length && this.compare(items[left], items[smallest]) < 0) smallest = left;
      if (right < items.length && this.compare(items[right], items[smallest]) < 0) smallest = right;
      if (smallest === i) break;
      [items[i], items[smallest]] = [items[smallest], items[i]];
      i = smallest;
    }
    return top;
  }

  peek() {
    return this.items[0];
  }

  size() {
    return this.items.length;
  }
}

function mergeKSorted(lists) {
  // Entries are [value, listIndex, position]; the heap holds at most one entry per list
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  lists.forEach((list, i) => {
    if (list.length > 0) heap.push([list[0], i, 0]);
  });

  const merged = [];
  while (heap.size() > 0) {
    const [value, i, position] = heap.pop();
    merged.push(value);
    if (position + 1 < lists[i].length) heap.push([lists[i][position + 1], i, position + 1]);
  }
  return merged;
}`,
    hints: [
      '`push` appends the value at the end of the array, then swaps it with its parent at `Math.floor((i - 1) / 2)` for as long as it should come out before the parent.',
      '`pop` saves the root, moves the last element to index 0, and swaps it down with the smaller of its two children until neither child is smaller. Picking the smaller child is what keeps the heap valid.',
      'For the merge, push `[value, listIndex, position]` for the first value of each non-empty list into `new MinHeap((a, b) => a[0] - b[0])`. Pop the smallest entry, append its value, and push the next value from the same list.',
    ],
    tests: [
      {
        name: 'push, peek, pop and size work together',
        code: `const heap = new MinHeap();
[5, 3, 8, 1].forEach((v) => heap.push(v));
const before = [heap.size(), heap.peek(), heap.size()];
const popped = [heap.pop(), heap.pop()];
expect([before, popped, heap.size(), heap.peek()]).toEqual([[4, 1, 4], [1, 3], 2, 5]);`,
      },
      {
        name: 'pop and peek on an empty heap return undefined',
        code: `const heap = new MinHeap();
const empty = [heap.pop(), heap.peek(), heap.size()];
heap.push(7);
const drained = [heap.pop(), heap.pop(), heap.size()];
expect([empty, drained]).toEqual([
  [undefined, undefined, 0],
  [7, undefined, 0],
]);`,
      },
      {
        name: 'pops 2000 seeded random values, with repeats, in sorted order',
        code: `let seed = 2024;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const values = Array.from({ length: 2000 }, () => Math.floor(random() * 500) - 250);
const heap = new MinHeap();
values.forEach((v) => heap.push(v));
const out = [];
for (let i = 0; i < values.length; i++) out.push(heap.pop());
expect(out).toEqual([...values].sort((a, b) => a - b));
expect(heap.size()).toBe(0);`,
      },
      {
        name: 'stays correct when pushes and pops interleave',
        code: `let seed = 99;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const heap = new MinHeap();
const model = []; // kept sorted, so model[0] is always the expected pop
for (let step = 0; step < 3000; step++) {
  if (model.length === 0 || random() < 0.55) {
    const value = Math.floor(random() * 100);
    heap.push(value);
    model.push(value);
    model.sort((a, b) => a - b);
  } else {
    expect(heap.pop()).toBe(model.shift());
  }
  expect(heap.size()).toBe(model.length);
}`,
      },
      {
        name: 'uses the comparator: a max-heap of tasks by priority',
        code: `const heap = new MinHeap((a, b) => b.priority - a.priority);
[
  { id: 'a', priority: 2 },
  { id: 'b', priority: 9 },
  { id: 'c', priority: 5 },
  { id: 'd', priority: 7 },
  { id: 'e', priority: 5 },
].forEach((task) => heap.push(task));
const order = [];
for (let i = 0; i < 5; i++) order.push(heap.pop().priority);
expect(order).toEqual([9, 7, 5, 5, 2]);`,
      },
      {
        name: 'mergeKSorted merges lists of any length, including empty ones',
        code: `expect(mergeKSorted([[1, 4, 7], [2, 5], [], [0, 9]])).toEqual([0, 1, 2, 4, 5, 7, 9]);
expect(mergeKSorted([])).toEqual([]);
expect(mergeKSorted([[], []])).toEqual([]);
const lists = [[-3, 1, 1, 8], [1, 2], [-5]];
expect(mergeKSorted(lists)).toEqual([-5, -3, 1, 1, 1, 2, 8]);
expect(lists).toEqual([[-3, 1, 1, 8], [1, 2], [-5]]);`,
      },
    ],
  },

  'graphs-bfs-dfs': {
    title: 'Course schedule',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'There are `n` courses numbered `0` to `n - 1`. Each pair `[course, prerequisite]` means `prerequisite` must be taken before `course`. Write `courseOrder(n, prerequisites)` that returns an order in which all the courses can be taken, or `null` when that is impossible because the prerequisites form a cycle.',
      },
      {
        kind: 'p',
        text: 'This is topological sorting, the algorithm behind build systems (build a module after its dependencies), package managers, spreadsheet recalculation and job schedulers. Use Kahn’s algorithm: repeatedly take a course that has no prerequisites left. It runs in O(n + e) for e pairs.',
      },
      {
        kind: 'p',
        text: 'Usually several orders are valid, and any valid one is accepted: every course appears exactly once, and every prerequisite comes before its course.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `courseOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]]);
// [0, 1, 2, 3]   ([0, 2, 1, 3] is also correct)

courseOrder(2, [[1, 0], [0, 1]]);
// null   (each course needs the other one first)`,
      },
      {
        kind: 'list',
        items: [
          'A course with no prerequisites can go anywhere in the order.',
          'A course that requires itself, like `[3, 3]`, is a cycle.',
          'The same pair can appear more than once.',
          '`n` can be 0, which gives `[]`.',
        ],
      },
    ],
    starter: `/**
 * @param {number} n - courses are numbered 0 to n - 1
 * @param {[number, number][]} prerequisites - [course, prerequisite]: take prerequisite first
 * @returns {number[] | null} a valid order of all n courses, or null if there is a cycle
 */
function courseOrder(n, prerequisites) {
  // Your code here
}`,
    solution: `function courseOrder(n, prerequisites) {
  const unlocks = Array.from({ length: n }, () => []); // prerequisite -> courses that need it
  const missing = new Array(n).fill(0); // course -> prerequisites not taken yet
  for (const [course, prerequisite] of prerequisites) {
    unlocks[prerequisite].push(course);
    missing[course]++;
  }

  const order = [];
  for (let course = 0; course < n; course++) if (missing[course] === 0) order.push(course);
  // order doubles as the queue: everything before i has been processed. Reading by index
  // instead of calling shift() keeps the whole sort O(n + e).
  for (let i = 0; i < order.length; i++) {
    for (const next of unlocks[order[i]]) {
      missing[next]--;
      if (missing[next] === 0) order.push(next);
    }
  }
  // Courses on a cycle never run out of missing prerequisites, so they never get in
  return order.length === n ? order : null;
}`,
    hints: [
      'Count, for every course, how many prerequisites it still needs. Courses with a count of zero can be taken right away.',
      'When you take a course, decrement the count of every course it unlocks; any that drop to zero become available. Keep the available ones in a queue.',
      'Kahn’s algorithm: if the queue runs dry before all `n` courses are taken, the rest are stuck on a cycle, so return `null`.',
    ],
    tests: [
      {
        name: 'returns a valid order for the example',
        code: `const check = (order, n, pairs) => {
  if (!Array.isArray(order)) return 'expected an array, got ' + order;
  if (order.length !== n) return 'expected ' + n + ' courses, got ' + order.length;
  const position = new Map(order.map((course, i) => [course, i]));
  for (let c = 0; c < n; c++) if (!position.has(c)) return 'course ' + c + ' is missing';
  for (const [course, pre] of pairs) {
    if (position.get(pre) > position.get(course)) return 'course ' + course + ' comes before ' + pre;
  }
  return 'valid';
};
const pairs = [[1, 0], [2, 0], [3, 1], [3, 2]];
expect(check(courseOrder(4, pairs), 4, pairs)).toBe('valid');`,
      },
      {
        name: 'any order works when there are no prerequisites',
        code: `const order = courseOrder(5, []);
expect(Array.isArray(order) ? [...order].sort((a, b) => a - b) : order).toEqual([0, 1, 2, 3, 4]);
expect(courseOrder(1, [])).toEqual([0]);
expect(courseOrder(0, [])).toEqual([]);`,
      },
      {
        name: 'returns null for a cycle, including a course that requires itself',
        code: `expect(courseOrder(2, [[1, 0], [0, 1]])).toBe(null);
expect(courseOrder(3, [[1, 0], [2, 1], [0, 2]])).toBe(null);
expect(courseOrder(4, [[3, 3]])).toBe(null);`,
      },
      {
        name: 'returns null when only part of the graph has a cycle',
        code: `// 0 and 5 are fine, but 2 -> 3 -> 4 -> 2 can never be started
const pairs = [[1, 0], [2, 1], [3, 2], [4, 3], [2, 4], [5, 0]];
expect(courseOrder(6, pairs)).toBe(null);`,
      },
      {
        name: 'handles a pair listed more than once',
        code: `const order = courseOrder(3, [[1, 0], [1, 0], [2, 1]]);
expect(order).toEqual([0, 1, 2]);`,
      },
      {
        name: 'orders a 2000-course chain given in scrambled order',
        code: `const check = (order, n, pairs) => {
  if (!Array.isArray(order)) return 'expected an array, got ' + order;
  if (order.length !== n) return 'expected ' + n + ' courses, got ' + order.length;
  const position = new Map(order.map((course, i) => [course, i]));
  for (let c = 0; c < n; c++) if (!position.has(c)) return 'course ' + c + ' is missing';
  for (const [course, pre] of pairs) {
    if (position.get(pre) > position.get(course)) return 'course ' + course + ' comes before ' + pre;
  }
  return 'valid';
};
let seed = 5;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuffle = (items) => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};
const n = 2000;
const chain = shuffle(Array.from({ length: n }, (_, i) => i));
const pairs = shuffle(chain.slice(1).map((course, i) => [course, chain[i]]));
const order = courseOrder(n, pairs);
expect(check(order, n, pairs)).toBe('valid');
expect(order).toEqual(chain);`,
      },
    ],
  },

  'sorting-and-binary-search': {
    title: 'Search a rotated sorted array',
    difficulty: 'Medium',
    prompt: [
      {
        kind: 'p',
        text: 'An array of distinct numbers was sorted ascending and then rotated: a prefix was cut off and moved to the end, so `[1, 2, 4, 5, 7, 9]` might now read `[5, 7, 9, 1, 2, 4]`. Write `searchRotated(nums, target)` that returns the index of `target`, or `-1` when it is not there.',
      },
      {
        kind: 'p',
        text: 'Do it in O(log n); a linear scan works but misses the point. The key fact: when you split the range at `mid`, at least one half is in ordinary sorted order, and comparing that half’s two ends tells you which one. If the target falls inside the sorted half, search there; otherwise search the other half.',
      },
      {
        kind: 'p',
        text: 'Binary search over a range that is only partly sorted is a favourite interview twist, because most bugs are off-by-one slips between `<` and `<=`. The same reasoning finds the oldest entry in a circular log buffer.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `searchRotated([5, 7, 9, 1, 2, 4], 2); // 4
searchRotated([5, 7, 9, 1, 2, 4], 6); // -1
searchRotated([1, 2, 4, 5, 7, 9], 9); // 5   (a rotation by 0 is just a sorted array)`,
      },
      {
        kind: 'list',
        items: [
          'All values are distinct integers. The array may not be rotated at all.',
          'Return `-1` for an empty array.',
          'Arrays can hold up to 100 000 elements.',
        ],
      },
    ],
    starter: `/**
 * @param {number[]} nums - distinct values, sorted ascending and then rotated
 * @param {number} target
 * @returns {number} the index of target, or -1
 */
function searchRotated(nums, target) {
  // Your code here
}`,
    solution: `function searchRotated(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    // <= matters: when lo === mid the left half is a single element, which counts as sorted
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    hints: [
      'Use ordinary binary search with `lo`, `hi` and `mid`. The only question at each step is which half to keep.',
      'One of `nums[lo..mid]` and `nums[mid..hi]` is always sorted. If `nums[lo] <= nums[mid]`, it is the left half.',
      'Inside the sorted half, a range check tells you whether the target can be there; for the left half that is `nums[lo] <= target && target < nums[mid]`. If it can, move `hi` to `mid - 1`; otherwise move `lo` to `mid + 1`.',
    ],
    tests: [
      {
        name: 'finds targets on both sides of the rotation point',
        code: `const nums = [5, 7, 9, 1, 2, 4];
expect([2, 7, 5, 4, 1, 9].map((t) => searchRotated(nums, t))).toEqual([4, 1, 0, 5, 3, 2]);`,
      },
      {
        name: 'returns -1 for missing targets and for an empty array',
        code: `const nums = [5, 7, 9, 1, 2, 4];
expect([6, 0, 10, 3].map((t) => searchRotated(nums, t))).toEqual([-1, -1, -1, -1]);
expect(searchRotated([], 3)).toBe(-1);`,
      },
      {
        name: 'works on arrays that are not rotated, or hold one or two elements',
        code: `expect([9, 1, 5].map((t) => searchRotated([1, 2, 4, 5, 7, 9], t))).toEqual([5, 0, 3]);
expect([searchRotated([3], 3), searchRotated([3], 1)]).toEqual([0, -1]);
expect([searchRotated([2, 1], 1), searchRotated([2, 1], 2), searchRotated([1, 2], 2)]).toEqual([1, 0, 1]);`,
      },
      {
        name: 'finds every value in every rotation of a 30-element array',
        code: `const sorted = Array.from({ length: 30 }, (_, i) => i * 2);
const failures = [];
for (let r = 0; r < sorted.length; r++) {
  const nums = sorted.slice(r).concat(sorted.slice(0, r));
  for (let i = 0; i < nums.length; i++) {
    const got = searchRotated(nums, nums[i]);
    if (got !== i) failures.push('rotation ' + r + ', target ' + nums[i] + ': got ' + got + ', expected ' + i);
    const missing = searchRotated(nums, nums[i] + 1);
    if (missing !== -1) failures.push('rotation ' + r + ', target ' + (nums[i] + 1) + ': got ' + missing + ', expected -1');
  }
}
expect(failures.slice(0, 3)).toEqual([]);`,
      },
      {
        name: 'searches a 100 000-element array',
        code: `const n = 100000;
const shift = 37017;
const nums = Array.from({ length: n }, (_, i) => 2 * ((i + shift) % n));
const indexOf = (value) => (value / 2 - shift + n) % n;
for (const value of [0, 2, 74032, 74034, 199998, 123456, 99998]) {
  expect(searchRotated(nums, value)).toBe(indexOf(value));
}
for (const value of [-1, 1, 74033, 199999, 200000]) {
  expect(searchRotated(nums, value)).toBe(-1);
}`,
      },
    ],
  },

  'recursion-and-backtracking': {
    title: 'Combinations that add up to a target',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'Given `candidates`, an array of positive integers that may contain repeats, and a positive `target`, return every combination of candidates that sums to `target`. Each array element may be used at most once, though two equal elements are two separate elements. The same combination must not appear twice, even if it can be built from different copies of a number.',
      },
      {
        kind: 'p',
        text: 'The output order is fixed so it can be compared exactly: write each combination in ascending order, and sort the list of combinations lexicographically, comparing element by element (`[1, 1, 6]` before `[1, 2, 5]` before `[1, 7]`).',
      },
      {
        kind: 'p',
        text: 'This is backtracking: build a combination one choice at a time and undo the choice on the way back. Two techniques decide whether it is fast: pruning (stop as soon as the sum is too large) and skipping equal values at the same depth so that no combination is ever built twice. The output itself can be exponential, so the goal is to waste no work, not to hit a fixed Big-O. Constraint solvers, test-case generators and budget planners share this shape.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `combinationSum([10, 1, 2, 7, 6, 1, 5], 8);
// [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]

combinationSum([2, 5, 2, 1, 2], 5);
// [[1, 2, 2], [5]]`,
      },
      {
        kind: 'list',
        items: [
          'Return `[]` when nothing adds up to `target`, including when `candidates` is empty.',
          'A candidate larger than `target` can never be used.',
          'Avoid building duplicates and filtering them out at the end: with many repeated values that is exponentially more work.',
          'At most 20 candidates.',
        ],
      },
    ],
    starter: `/**
 * @param {number[]} candidates - positive integers, may repeat; each element can be used once
 * @param {number} target - a positive integer
 * @returns {number[][]} unique combinations, each ascending, sorted lexicographically
 */
function combinationSum(candidates, target) {
  // Your code here
}`,
    solution: `function combinationSum(candidates, target) {
  // Sorting puts equal values side by side, and trying choices smallest first makes every
  // combination ascending and the whole list come out in lexicographic order
  const nums = [...candidates].sort((a, b) => a - b);
  const result = [];
  const chosen = [];

  function backtrack(start, remaining) {
    if (remaining === 0) {
      result.push([...chosen]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      // Everything from here on is at least as large, so nothing further can fit
      if (nums[i] > remaining) break;
      // At one depth, a second equal value would only rebuild what the first one already found
      if (i > start && nums[i] === nums[i - 1]) continue;
      chosen.push(nums[i]);
      backtrack(i + 1, remaining - nums[i]);
      chosen.pop();
    }
  }

  backtrack(0, target);
  return result;
}`,
    hints: [
      'Sort the candidates first. Then build combinations with a recursive helper `backtrack(start, remaining)` that only picks elements at index `start` or later.',
      'Break out of the loop as soon as `nums[i] > remaining`: the array is sorted, so nothing after it fits either. Recurse with `i + 1` so each element is used at most once.',
      'To avoid duplicate combinations, skip `nums[i]` when `i > start && nums[i] === nums[i - 1]`: at the same depth, a second equal value would repeat the work of the first.',
    ],
    tests: [
      {
        name: 'finds every combination for the classic example',
        code: `expect(combinationSum([10, 1, 2, 7, 6, 1, 5], 8)).toEqual([
  [1, 1, 6],
  [1, 2, 5],
  [1, 7],
  [2, 6],
]);`,
      },
      {
        name: 'uses a repeated value as often as it appears, and no more',
        code: `expect(combinationSum([2, 5, 2, 1, 2], 5)).toEqual([[1, 2, 2], [5]]);
expect(combinationSum([3, 1, 3], 6)).toEqual([[3, 3]]);`,
      },
      {
        name: 'never reuses a single element',
        code: `expect(combinationSum([2, 4, 6], 8)).toEqual([[2, 6]]);
expect(combinationSum([3], 6)).toEqual([]);`,
      },
      {
        name: 'returns each combination once when values repeat many times',
        code: `expect(combinationSum(Array(16).fill(1), 4)).toEqual([[1, 1, 1, 1]]);
expect(combinationSum([1, 1, 2, 2, 3, 3], 4)).toEqual([
  [1, 1, 2],
  [1, 3],
  [2, 2],
]);`,
      },
      {
        name: 'returns [] when nothing adds up',
        code: `expect(combinationSum([], 3)).toEqual([]);
expect(combinationSum([5, 10], 3)).toEqual([]);
expect(combinationSum([4, 6], 5)).toEqual([]);`,
      },
      {
        name: 'orders the output for unsorted input',
        code: `expect(combinationSum([9, 3, 6, 1, 5, 2, 4], 9)).toEqual([
  [1, 2, 6],
  [1, 3, 5],
  [2, 3, 4],
  [3, 6],
  [4, 5],
  [9],
]);`,
      },
    ],
  },

  'dynamic-programming': {
    title: 'Edit distance',
    difficulty: 'Hard',
    prompt: [
      {
        kind: 'p',
        text: 'The edit distance (Levenshtein distance) between two strings is the smallest number of single-character edits that turn one into the other, where an edit inserts a character, deletes a character, or replaces one character with another. Write `editDistance(a, b)`.',
      },
      {
        kind: 'p',
        text: 'Spell checkers use it to suggest the word you meant, diff tools use close relatives of it, and bioinformatics aligns DNA with it. In interviews it is the standard two-dimensional dynamic programming problem: let `dp[i][j]` be the distance between the first `i` characters of `a` and the first `j` characters of `b`; every cell follows from three neighbours.',
      },
      {
        kind: 'p',
        text: 'Aim for O(m · n) time for strings of lengths m and n. Plain recursion without memoization solves the same subproblems again and again and takes exponential time.',
      },
      {
        kind: 'code',
        lang: 'js',
        code: `editDistance('kitten', 'sitting'); // 3   (k -> s, e -> i, insert g)
editDistance('horse', 'ros');      // 3   (h -> r, delete r, delete e)
editDistance('', 'abc');           // 3   (three inserts)`,
      },
      {
        kind: 'list',
        items: [
          'Comparison is case-sensitive: `A` and `a` are different characters.',
          'Either string, or both, may be empty.',
          'Comparing the strings position by position does not work: `abcdef` and `bcdef` are only one delete apart.',
        ],
      },
    ],
    starter: `/**
 * @param {string} a
 * @param {string} b
 * @returns {number} the fewest inserts, deletes and replacements that turn a into b
 */
function editDistance(a, b) {
  // Your code here
}`,
    solution: `function editDistance(a, b) {
  // prev[j] is the distance between the first i - 1 characters of a and the first j of b.
  // Keeping only two rows of the table cuts memory from O(m · n) to O(n).
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        curr[j] = prev[j - 1];
      } else {
        // replace, delete from a, insert into a
        curr[j] = 1 + Math.min(prev[j - 1], prev[j], curr[j - 1]);
      }
    }
    prev = curr;
  }
  return prev[b.length];
}`,
    hints: [
      'Look at the last characters. If `a` and `b` end with the same character, it costs nothing and you can drop it from both. Otherwise the last edit was an insert, a delete or a replace.',
      'Let `dp[i][j]` be the distance between the first `i` characters of `a` and the first `j` of `b`. Row 0 is `0, 1, 2, ...` (all inserts) and column 0 is `0, 1, 2, ...` (all deletes).',
      'If `a[i - 1] === b[j - 1]`, then `dp[i][j] = dp[i - 1][j - 1]`; otherwise it is `1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])`. The answer is `dp[a.length][b.length]`.',
    ],
    tests: [
      {
        name: 'matches the classic examples',
        code: `expect(editDistance('kitten', 'sitting')).toBe(3);
expect(editDistance('horse', 'ros')).toBe(3);
expect(editDistance('intention', 'execution')).toBe(5);`,
      },
      {
        name: 'handles empty strings',
        code: `expect(editDistance('', '')).toBe(0);
expect(editDistance('', 'abc')).toBe(3);
expect(editDistance('abcd', '')).toBe(4);`,
      },
      {
        name: 'identical strings are 0 apart, and case matters',
        code: `expect(editDistance('same', 'same')).toBe(0);
expect(editDistance('Apple', 'apple')).toBe(1);
expect(editDistance('ABC', 'abc')).toBe(3);`,
      },
      {
        name: 'counts a replace as one edit, not a delete plus an insert',
        code: `expect(editDistance('ab', 'ba')).toBe(2);
expect(editDistance('cat', 'cut')).toBe(1);
expect(editDistance('abc', 'xyz')).toBe(3);`,
      },
      {
        name: 'aligns shifted strings instead of comparing position by position',
        code: `expect(editDistance('abcdef', 'bcdef')).toBe(1);
expect(editDistance('xabc', 'abc')).toBe(1);
expect(editDistance('sunday', 'saturday')).toBe(3);
expect(editDistance('saturday', 'sunday')).toBe(3);`,
      },
    ],
  },
};
