import type { Track } from './types';

export const DSA_TRACK: Track = {
  id: 'dsa',
  name: 'Data Structures & Algorithms',
  tagline:
    'From Big-O to dynamic programming: learn the structures and techniques behind coding interviews and code that stays fast as the data grows.',
  accent: '#22d3ee',
  lessons: [
    // 1
    {
      slug: 'big-o-complexity',
      title: 'Big-O and complexity analysis',
      summary:
        'You will be able to estimate how the running time and memory of code grow with input size, and use that to choose between two solutions before writing either.',
      blocks: [
        {
          kind: 'p',
          text: 'Two pieces of code can give the same answer and still behave completely differently once the input grows. One finishes in a millisecond on a million items; the other takes hours. Complexity analysis is how you predict that difference without running the code. It is the shared language of every algorithm interview and of every code review comment that says “this will not scale”.',
        },
        { kind: 'h', text: 'What Big-O measures' },
        {
          kind: 'p',
          text: 'Big-O describes how the number of basic steps grows as the input size `n` grows. It ignores constant factors and smaller terms, because for large `n` the fastest-growing term dominates. A loop that does `3n + 10` steps is O(n). Two nested loops over the same array do about n × n steps, so they are O(n²). Big-O is an upper bound on growth, and in practice people use it to mean “the tight growth rate in the worst case” unless they say otherwise.',
        },
        {
          kind: 'list',
          items: [
            'Drop constants: O(2n) is O(n). A faster machine changes the constant, not the shape of the curve.',
            'Keep the dominant term: O(n² + n) is O(n²).',
            'Different inputs get different letters: looping over `a` then over `b` is O(a + b); nesting them is O(a × b).',
            'Halving the problem each step gives O(log n): a million items need only about 20 halvings.',
          ],
        },
        {
          kind: 'diagram',
          layout: 'layers',
          caption: 'Common growth rates, from fastest (top) to slowest (bottom).',
          layers: [
            { label: 'O(1) and O(log n)', detail: 'hash lookup, binary search' },
            { label: 'O(n)', detail: 'one pass over the data' },
            { label: 'O(n log n)', detail: 'good comparison sorts' },
            { label: 'O(n²)', detail: 'all pairs, nested loops' },
            { label: 'O(2ⁿ) and O(n!)', detail: 'all subsets, all orderings' },
          ],
        },
        {
          kind: 'table',
          head: ['Complexity', 'Steps for n = 1,000', 'Steps for n = 1,000,000', 'Typical source'],
          rows: [
            ['O(1)', '1', '1', 'Array index, hash map get'],
            ['O(log n)', '~10', '~20', 'Binary search, balanced tree'],
            ['O(n)', '1,000', '1,000,000', 'Single loop'],
            ['O(n log n)', '~10,000', '~20,000,000', 'Merge sort, heap sort'],
            ['O(n²)', '1,000,000', '10¹²', 'Nested loops over the same data'],
            ['O(2ⁿ)', 'astronomical', 'astronomical', 'Trying every subset'],
          ],
        },
        {
          kind: 'p',
          text: 'A useful rule of thumb: a modern machine does on the order of 10⁸ simple operations per second. If an interviewer says `n` can be 10⁵, O(n²) is about 10¹⁰ steps and too slow, so they are hinting at O(n log n) or O(n).',
        },
        { kind: 'h', text: 'Space complexity and trade-offs' },
        {
          kind: 'p',
          text: 'Space complexity counts the extra memory an algorithm needs beyond its input: new arrays, hash maps, and the call stack of recursive functions. Very often you can buy time with space. The code below checks for duplicates two ways: the first compares every pair, the second remembers what it has seen.',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// O(n²) time, O(1) extra space: compare every pair
function hasDuplicateSlow(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}

// O(n) time, O(n) extra space: trade memory for speed
function hasDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}`,
        },
        { kind: 'h', text: 'Best, average, worst and amortised' },
        {
          kind: 'list',
          items: [
            'Worst case: the guarantee. Quicksort is O(n²) in the worst case even though it is usually fast.',
            'Average case: the expected cost over typical inputs. Hash map lookups are O(1) on average.',
            'Amortised: the average cost per operation over a long sequence. `Array.prototype.push` occasionally copies the whole array to grow it, but doubling the capacity makes each push O(1) amortised.',
          ],
        },
        {
          kind: 'example',
          title: 'GTA Online’s six-minute loading screen',
          text: 'In 2021 a player profiled the slow loading screen of GTA Online and published the cause. The game parsed a JSON file of about 10 MB with `sscanf`, which called `strlen` on the remaining string for every token, making parsing quadratic. It then de-duplicated tens of thousands of items with a linear search through a list on every insert, another quadratic step. Fixing both cut loading times by about 70%, and Rockstar shipped the fix and paid the player a bug bounty. Neither loop looked slow on its own; the cost hid in what each call did.',
        },
        {
          kind: 'note',
          text: 'Common mistake: missing the hidden loop inside a library call. `array.includes(x)`, `array.indexOf(x)`, `array.shift()` and `string.slice()` are all O(n). Calling one of them inside a loop over the same data quietly turns O(n) into O(n²).',
        },
      ],
      takeaways: [
        'Big-O describes how cost grows with input size; drop constants and keep the dominant term.',
        'Halving the problem each step gives O(log n); nesting loops over the same data gives O(n²).',
        'Space complexity includes new data structures and the recursion stack.',
        'Many speed-ups trade memory for time, usually with a hash map or set.',
        'Look for hidden O(n) work inside library calls used in loops.',
      ],
      interview: [
        {
          question: 'What is the time complexity of your solution, and can you do better?',
          answer:
            'I state both time and space, and I explain where they come from: “one pass over the array with a hash map, so O(n) time and O(n) space”. Then I check the lower bound. If the answer depends on every element, nothing beats O(n), so O(n) is optimal. If I have O(n²), I look for repeated work: am I searching for something I could remember in a hash map, or re-sorting data that could be sorted once? If memory is the concern, I say whether sorting in place would give O(n log n) time with O(1) extra space. Naming the trade-off out loud matters more than jumping straight to the fastest version.',
        },
        {
          question: 'What does “amortised O(1)” mean? Use a dynamic array as the example.',
          answer:
            'Amortised cost is the average cost per operation over a worst-case sequence of operations, not over random inputs. A dynamic array such as a JavaScript array has spare capacity. Most pushes write into a free slot in O(1). When it is full, it allocates a larger block, usually about double, and copies every element, which is O(n). Because the capacity doubles, the copies happen after 1, 2, 4, 8 … pushes, and their total cost over n pushes is less than 2n. So n pushes cost O(n) in total and each push is O(1) amortised, even though a single push can occasionally be slow.',
        },
        {
          question:
            'The input can have up to 10⁵ elements. How does that change how you approach the problem?',
          answer:
            'It tells me the target complexity before I design anything. A typical judge or service handles about 10⁸ simple operations per second. With n = 10⁵, O(n²) is about 10¹⁰ operations, far too slow, while O(n log n) is about 2 million and O(n) is 100 thousand. So I look for a solution based on sorting, a heap, binary search, a hash map or a single pass with two pointers. If n were 20, exponential approaches such as trying every subset would be fine. If n were 10⁹, I would need O(log n) or a formula. Constraints are a strong hint, and I say that reasoning out loud.',
        },
        {
          question: 'What is the space complexity of a recursive function that does no allocation?',
          answer:
            'It is not O(1). Each recursive call adds a frame to the call stack holding its parameters, local variables and return address, and that memory is held until the call returns. So the space is proportional to the maximum recursion depth. A recursive sum over a list of n items is O(n) space. A recursive binary search is O(log n) space, and a recursive traversal of a balanced tree is O(log n), but a degenerate tree shaped like a linked list makes it O(n). Deep recursion can also crash with a stack overflow, which is why I sometimes rewrite it as a loop with an explicit stack.',
        },
      ],
    },

    // 2
    {
      slug: 'arrays-and-strings',
      title: 'Arrays and strings: two pointers and sliding window',
      summary:
        'You will understand how arrays and strings sit in memory, what each operation costs, and how the two-pointer and sliding-window patterns turn O(n²) scans into O(n).',
      blocks: [
        {
          kind: 'p',
          text: 'An array stores its elements in one contiguous block of memory. Because every slot has the same size, the address of element `i` is simply the start address plus `i` times the slot size. That is why reading `arr[i]` is O(1) no matter how long the array is, and why scanning an array in order is very fast on real hardware: the CPU loads neighbouring elements into its cache together.',
        },
        {
          kind: 'p',
          text: 'The price of contiguity is that inserting or removing anywhere except the end means shifting every element after it. JavaScript arrays are dynamic: they grow automatically, so `push` and `pop` at the end are cheap, but `shift`, `unshift` and `splice` in the middle are O(n).',
        },
        {
          kind: 'table',
          head: ['Operation', 'Cost', 'Why'],
          rows: [
            ['Read or write `arr[i]`', 'O(1)', 'Address is computed directly'],
            ['`push` / `pop` at the end', 'O(1) amortised', 'No shifting; occasional resize'],
            ['`shift` / `unshift` at the front', 'O(n)', 'Every element moves one slot'],
            ['Insert or delete in the middle', 'O(n)', 'Elements after it shift'],
            ['Search an unsorted array', 'O(n)', 'Must look at every element'],
            ['`slice` / copy of k items', 'O(k)', 'Allocates and copies'],
          ],
        },
        {
          kind: 'p',
          text: 'Strings behave like arrays of characters, with one important difference: in JavaScript (and Java, Python, Go) strings are immutable. Every `+` or `slice` creates a new string. Building a long string by adding one character at a time inside a loop can cost O(n²) in the worst case, so the usual habit is to push pieces into an array and call `join` once at the end.',
        },
        { kind: 'h', text: 'Two pointers' },
        {
          kind: 'p',
          text: 'Many array problems ask about pairs. Checking every pair is O(n²). The two-pointer pattern keeps two indexes and moves them based on what you see, so each index travels the array at most once, giving O(n). There are two common shapes.',
        },
        {
          kind: 'list',
          items: [
            'Opposite ends: start at both ends of a sorted array and walk inward. Used for pair sums, reversing in place, checking palindromes and “container with most water”.',
            'Same direction (fast and slow): a read pointer scans every element while a write pointer marks where the next kept element goes. Used for removing duplicates from a sorted array or moving zeros to the end in place.',
          ],
        },
        { kind: 'h', text: 'Sliding window' },
        {
          kind: 'p',
          text: 'A sliding window is a two-pointer technique for contiguous subarrays or substrings. Instead of recomputing every window from scratch, you keep a running summary (a sum, a count of characters, a set) and update it as the right edge moves forward and the left edge catches up. A fixed-size window moves both edges together; a variable-size window grows until a rule breaks, then shrinks from the left until the rule holds again.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption:
            'A variable-size sliding window. Each index enters once and leaves once, so the whole scan is O(n).',
          steps: [
            { label: 'Extend right', detail: 'add the next element' },
            { label: 'Update state', detail: 'sum, counts or set' },
            { label: 'Shrink left', detail: 'while the rule is broken' },
            { label: 'Record answer', detail: 'best window so far' },
          ],
          loop: 'next element',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// Two pointers on a sorted array: O(n) time, O(1) space
function pairWithSum(sorted, target) {
  let left = 0;
  let right = sorted.length - 1;
  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++; // need a bigger sum
    else right--; // need a smaller sum
  }
  return null;
}

// Sliding window: length of the longest substring without repeating characters.
// O(n) time: the window's left edge only ever moves forward.
function longestUniqueSubstring(s) {
  const lastSeen = new Map(); // character -> last index where it appeared
  let start = 0;
  let best = 0;
  for (let end = 0; end < s.length; end++) {
    const ch = s[end];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= start) {
      start = lastSeen.get(ch) + 1; // jump past the earlier copy
    }
    lastSeen.set(ch, end);
    best = Math.max(best, end - start + 1);
  }
  return best;
}`,
        },
        {
          kind: 'example',
          title: 'Rate limiting with a sliding window',
          text: 'An API that allows 100 requests per user per minute needs to answer “how many requests in the last 60 seconds?” on every call. A fixed window that resets on the minute lets a client send 100 requests at 12:00:59 and 100 more at 12:01:00. A sliding window fixes that: keep each user’s request timestamps in order, drop timestamps older than 60 seconds from the front, and compare the count with the limit. It is the same expand-then-shrink idea as the array pattern, applied to time instead of indexes.',
        },
        {
          kind: 'note',
          text: 'Interview tip: two pointers from both ends only work when the data is sorted, or when the decision of which pointer to move is otherwise safe. If the array is unsorted and you need its original indexes, a hash map is usually the better tool. Sliding windows need the rule to be monotonic: growing the window can only make it “more broken”. With negative numbers, a window sum is not monotonic, and you need prefix sums instead.',
        },
      ],
      takeaways: [
        'Arrays give O(1) access by index but O(n) inserts and removals anywhere but the end.',
        'Strings are immutable in most languages; build long strings with an array and `join`.',
        'Two pointers replace a nested loop over pairs when the data is sorted or the move is safe.',
        'A sliding window keeps a running summary of a contiguous range instead of recomputing it.',
      ],
      interview: [
        {
          question:
            'Given a sorted array and a target, find two numbers that add up to the target. Walk me through your approach.',
          answer:
            'The brute force checks every pair in O(n²). Because the array is sorted, I can use two pointers: one at the start and one at the end. If their sum equals the target, I am done. If it is too small, the only way to increase it is to move the left pointer right, since every pair using the current left element with anything smaller on the right is also too small. If it is too big, I move the right pointer left by the same argument. Each step discards one element for good, so it is O(n) time and O(1) space. If the array were not sorted, I would use a hash map of seen values instead.',
        },
        {
          question: 'How would you find the longest substring without repeating characters?',
          answer:
            'I use a variable-size sliding window. The right edge moves through the string one character at a time. I keep a map from each character to the last index where I saw it. When the new character already appears inside the current window, I move the left edge to one past that earlier position, which removes the duplicate. After each step, the window holds no repeats, so I compare its length with the best so far. The left edge never moves backward, so each character is processed a constant number of times: O(n) time, and O(k) space where k is the size of the alphabet.',
        },
        {
          question: 'When does a sliding window not work, and what do you use instead?',
          answer:
            'A sliding window relies on a monotonic rule: extending the window can only keep it valid or break it, and shrinking can only repair it. “Sum at most k with positive numbers” works, because adding a number always increases the sum. With negative numbers that breaks: shrinking might make the sum larger. For “count subarrays that sum to exactly k” with negatives, I use prefix sums with a hash map: the sum of a subarray from i to j is prefix[j] minus prefix[i], so for each j I look up how many earlier prefixes equal prefix[j] minus k. That is O(n) time and O(n) space.',
        },
      ],
    },

    // 3
    {
      slug: 'hash-maps-and-sets',
      title: 'Hash maps and sets',
      summary:
        'You will understand how hashing gives average O(1) lookups, what collisions and resizing cost, and the handful of hash map patterns that solve a large share of interview problems.',
      blocks: [
        {
          kind: 'p',
          text: 'A hash map stores key-value pairs and finds a value by its key in O(1) time on average. A hash set is the same idea with keys only, answering “have I seen this?”. Together they are the most useful data structures in everyday programming and the first thing to reach for when a brute-force solution keeps searching for something.',
        },
        { kind: 'h', text: 'How hashing works' },
        {
          kind: 'p',
          text: 'Underneath, a hash map is an array of buckets. A hash function turns the key into a large integer, and taking that number modulo the array size picks a bucket. To look up a key, you hash it, jump straight to its bucket, and compare the keys stored there. A good hash function spreads keys evenly, so each bucket holds very few entries.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'A lookup jumps straight to one bucket instead of scanning every entry.',
          steps: [
            { label: 'Key', detail: '"alice"' },
            { label: 'Hash function', detail: 'key to big integer' },
            { label: 'Modulo capacity', detail: 'integer to bucket index' },
            { label: 'Bucket', detail: 'compare keys, return value' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Collisions: two keys can land in the same bucket. Separate chaining keeps a small list per bucket; open addressing probes the next free slot in the array itself.',
            'Load factor: entries divided by buckets. When it passes a threshold (often around 0.75), the map allocates a bigger array and re-inserts every entry. A single resize is O(n), but like a dynamic array it is O(1) amortised.',
            'Worst case: if many keys collide, a bucket becomes a long list and lookups degrade to O(n). Good hash functions and random seeds make this very unlikely in practice.',
          ],
        },
        {
          kind: 'table',
          head: ['Operation', 'Average', 'Worst case'],
          rows: [
            ['Insert / update', 'O(1)', 'O(n)'],
            ['Lookup by key', 'O(1)', 'O(n)'],
            ['Delete by key', 'O(1)', 'O(n)'],
            ['Iterate all entries', 'O(n)', 'O(n)'],
            ['Find min / max key, or keys in order', 'O(n)', 'O(n)'],
          ],
        },
        {
          kind: 'p',
          text: 'The last row is the main limitation: a hash map has no order by key. If you need sorted keys, ranges (“all orders between Monday and Friday”) or the nearest key, use a balanced tree or a sorted array with binary search instead.',
        },
        { kind: 'h', text: '`Map` and `Set` in JavaScript' },
        {
          kind: 'p',
          text: 'Use `Map` and `Set` rather than plain objects for this kind of work. A `Map` accepts any key type, keeps insertion order when iterated, and has a `size` property. Plain object keys are always converted to strings, so `obj[1]` and `obj["1"]` are the same key. Object and array keys in a `Map` are compared by reference, not by contents, so two different arrays `[1, 2]` are two different keys. To group by a composite value, build a string key such as `row + "," + col`.',
        },
        { kind: 'h', text: 'The patterns' },
        {
          kind: 'list',
          items: [
            'Seen set: remember what you have visited to detect duplicates or cycles in one pass.',
            'Complement lookup: for each element, ask whether the value that would complete it (`target - x`) was seen earlier. This is Two Sum.',
            'Frequency count: count occurrences, then compare counts. Anagram checks, majority element, first unique character.',
            'Group by key: compute a canonical key for each item and collect items that share it. Sorting the letters of a word groups anagrams.',
            'Prefix sum plus map: store how many times each running sum has appeared to count subarrays with a given sum in O(n).',
          ],
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// Two Sum: indexes of two numbers that add up to target. O(n) time, O(n) space.
function twoSum(nums, target) {
  const indexOf = new Map(); // value -> index where we saw it
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (indexOf.has(need)) return [indexOf.get(need), i];
    indexOf.set(nums[i], i);
  }
  return null;
}

// Count subarrays whose sum is exactly k (works with negative numbers). O(n).
function subarraySum(nums, k) {
  const prefixCount = new Map([[0, 1]]); // running sum -> times seen
  let prefix = 0;
  let count = 0;
  for (const n of nums) {
    prefix += n;
    // A subarray ending here sums to k if an earlier prefix equals prefix - k
    count += prefixCount.get(prefix - k) ?? 0;
    prefixCount.set(prefix, (prefixCount.get(prefix) ?? 0) + 1);
  }
  return count;
}`,
        },
        {
          kind: 'example',
          title: 'Hash indexes and hash joins in databases',
          text: 'PostgreSQL supports hash indexes (`CREATE INDEX ... USING HASH`), which answer equality lookups such as `WHERE email = $1` but cannot serve range queries or ordering, exactly the trade-off in the table above. Its default B-tree index handles both. The same planner also uses a hash join: it builds an in-memory hash table from the smaller table on the join key, then streams the larger table and probes the hash table for each row, turning a nested O(n × m) comparison into roughly O(n + m).',
        },
        {
          kind: 'note',
          text: 'Common mistake: using a mutable object as a key and then changing it, or expecting `new Map().get([1, 2])` to find an entry stored under a different `[1, 2]` array. Keys must be stable and, for composite values, converted into a primitive such as a string.',
        },
      ],
      takeaways: [
        'Hashing maps a key to a bucket, giving O(1) average insert, lookup and delete.',
        'Collisions and resizing are why the worst case is O(n) and why inserts are O(1) amortised.',
        'Hash maps have no key order; use a tree or sorted array for ranges and nearest keys.',
        'Seen set, complement lookup, frequency count, group by key and prefix sums cover most hash map problems.',
      ],
      interview: [
        {
          question: 'How does a hash map work internally, and why is lookup O(1)?',
          answer:
            'It is an array of buckets. To store a key, a hash function turns it into an integer and the integer modulo the array length chooses a bucket. A lookup repeats the same computation and only compares the few keys in that bucket, so the work does not depend on how many entries the map has. Collisions are handled by chaining, a small list per bucket, or by open addressing, probing nearby slots. To keep buckets short, the map resizes when the load factor passes a threshold, re-hashing every entry. That resize is O(n), but it happens rarely enough that inserts are O(1) amortised. The O(1) is an average: if every key collided, lookups would be O(n).',
        },
        {
          question: 'Given an array of strings, group the anagrams together. How would you do it?',
          answer:
            'Two words are anagrams when they contain the same letters with the same counts, so I need a canonical key that is identical for all anagrams. The simplest key is the word with its letters sorted: “eat”, “tea” and “ate” all become “aet”. I loop over the words, compute the key, and push the word into a `Map` from key to list. At the end, the map values are the groups. Sorting each word costs O(k log k) for length k, so the total is O(n · k log k). If the alphabet is small, a key built from a 26-letter count array brings it to O(n · k).',
        },
        {
          question: 'What is hash flooding, and how do languages defend against it?',
          answer:
            'If an attacker knows the hash function, they can send many keys that all land in the same bucket, for example as form field names or JSON keys. Each insert then walks a long chain, so n inserts cost O(n²), and a single request can tie up a server CPU. This was demonstrated against many web platforms in 2011. The main defence is a hash function with a secret random seed chosen when the process starts, so attackers cannot predict collisions; Python, Ruby and Rust do this, and Rust uses SipHash by default. Servers also cap the number of parameters per request, and Java turns long buckets into balanced trees so the worst case becomes O(log n).',
        },
        {
          question: 'When would you choose a sorted structure over a hash map?',
          answer:
            'When I need order. A hash map answers “is this key present?” very fast, but it cannot efficiently answer “what is the smallest key?”, “give me all keys between A and B”, or “what is the closest key below x?”. A balanced binary search tree, such as Java’s `TreeMap`, does all of those in O(log n), and a sorted array with binary search does them in O(log n) if the data changes rarely. Examples are leaderboards, time-ordered events and booking systems that look for the next free slot. I also consider predictable latency: a tree has no resize pauses and no hash-collision worst case.',
        },
      ],
    },

    // 4
    {
      slug: 'linked-lists-stacks-queues',
      title: 'Linked lists, stacks and queues',
      summary:
        'You will know how linked lists trade index access for cheap insertion, how stacks and queues enforce an order, and when to reach for fast and slow pointers or a monotonic stack.',
      blocks: [
        {
          kind: 'p',
          text: 'A linked list stores each element in its own node, and each node holds a reference to the next one. The nodes can live anywhere in memory. That gives up O(1) indexing, since reaching the 500th element means following 500 links, but it makes inserting or removing a node O(1) once you hold a reference to its neighbour: you rewire two pointers instead of shifting an array.',
        },
        {
          kind: 'list',
          items: [
            'Singly linked: each node knows only `next`. You can walk forward only.',
            'Doubly linked: each node knows `prev` and `next`, so you can remove a node in O(1) given only that node.',
            'A dummy (sentinel) head node removes special cases for inserting or deleting at the front.',
          ],
        },
        {
          kind: 'table',
          head: ['Operation', 'Array', 'Linked list', 'Stack', 'Queue'],
          rows: [
            ['Access by index', 'O(1)', 'O(n)', 'top only', 'front only'],
            ['Add at front', 'O(n)', 'O(1)', '-', '-'],
            ['Add at end', 'O(1) amortised', 'O(1) with tail', 'push O(1)', 'enqueue O(1)'],
            ['Remove at front', 'O(n)', 'O(1)', '-', 'dequeue O(1)'],
            ['Remove at end', 'O(1)', 'O(1) doubly linked', 'pop O(1)', '-'],
            ['Search', 'O(n)', 'O(n)', 'O(n)', 'O(n)'],
          ],
        },
        { kind: 'h', text: 'Fast and slow pointers' },
        {
          kind: 'p',
          text: 'Move one pointer one step at a time and another two steps at a time. When the fast pointer reaches the end, the slow one is in the middle. If the list has a cycle, the fast pointer eventually laps the slow one and they meet; this is Floyd’s cycle detection, O(n) time and O(1) space. Reversing a list in place is the other classic: walk the list and point each node back at the previous one.',
        },
        { kind: 'h', text: 'Stacks: last in, first out' },
        {
          kind: 'p',
          text: 'A stack only lets you add (`push`) and remove (`pop`) at the top. A JavaScript array used with `push` and `pop` is a perfect stack. Stacks appear whenever the most recent unfinished thing must be handled first: matching brackets, undo, evaluating expressions, and the call stack that runs every recursive function.',
        },
        {
          kind: 'diagram',
          layout: 'layers',
          caption:
            'Checking “( [ { } ] )”: each opener is pushed; each closer must match the top, which is then popped.',
          layers: [
            { label: '{', detail: 'top: the next closer must be }' },
            { label: '[', detail: 'waits for ]' },
            { label: '(', detail: 'waits for )' },
            { label: 'bottom', detail: 'empty at the end means balanced' },
          ],
        },
        {
          kind: 'p',
          text: 'A monotonic stack keeps its elements in increasing or decreasing order. When a new element would break the order, you pop elements and, at that moment, you know the new element is their “next greater” (or smaller) value. Each element is pushed and popped once, so problems such as “days until a warmer temperature” or “largest rectangle in a histogram” become O(n).',
        },
        { kind: 'h', text: 'Queues: first in, first out' },
        {
          kind: 'p',
          text: 'A queue adds at the back and removes from the front. Queues model waiting lines: tasks for workers, messages, and the frontier of a breadth-first search. In JavaScript, `array.shift()` is O(n) because every remaining element moves, so a queue that handles many items should advance a head index instead, or use a linked list. A deque (double-ended queue) allows both ends and powers the sliding-window maximum pattern.',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// Reverse a singly linked list in place: O(n) time, O(1) space
function reverseList(head) {
  let prev = null;
  let current = head;
  while (current) {
    const next = current.next; // save it before we overwrite the link
    current.next = prev;
    prev = current;
    current = next;
  }
  return prev; // the old tail is the new head
}

// Monotonic stack: for each day, how many days until a warmer one (0 if none). O(n)
function daysUntilWarmer(temps) {
  const answer = new Array(temps.length).fill(0);
  const stack = []; // indexes still waiting, temperatures decreasing from bottom to top
  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop();
      answer[j] = i - j; // day i is the first warmer day after day j
    }
    stack.push(i);
  }
  return answer;
}

// A queue with O(1) dequeue: move a head index instead of calling shift()
class Queue {
  constructor() {
    this.items = [];
    this.head = 0;
  }
  enqueue(value) {
    this.items.push(value);
  }
  dequeue() {
    if (this.head === this.items.length) return undefined;
    return this.items[this.head++];
  }
  get size() {
    return this.items.length - this.head;
  }
}`,
        },
        {
          kind: 'example',
          title: 'Browser history is two stacks',
          text: 'A browser’s Back and Forward buttons behave like two stacks. Visiting a page pushes the current page onto the back stack and clears the forward stack. Pressing Back pops from the back stack and pushes the current page onto the forward stack; Forward does the opposite. That is why following a new link after going back loses the pages you could have gone forward to. Undo and redo in editors work the same way.',
        },
        {
          kind: 'note',
          text: 'Common mistake: losing the rest of the list while rewiring pointers. Before changing `node.next`, save it in a variable. Draw three boxes on paper and trace `prev`, `current` and `next` through two iterations; interviewers expect you to check the empty list and the one-node list out loud.',
        },
      ],
      takeaways: [
        'Linked lists give O(1) insert and delete at a known node but O(n) access by index.',
        'Fast and slow pointers find the middle of a list and detect cycles in O(1) space.',
        'Stacks handle the most recent unfinished item first: brackets, undo, recursion.',
        'A monotonic stack answers “next greater or smaller element” for every item in O(n).',
        'Queues serve items in arrival order; avoid `array.shift()` in hot loops.',
      ],
      interview: [
        {
          question: 'How do you detect a cycle in a linked list, and why does it work?',
          answer:
            'The simple way is a `Set` of visited nodes: if I see a node twice, there is a cycle. That is O(n) time and O(n) space. Floyd’s algorithm does it in O(1) space with two pointers: slow moves one step, fast moves two. Without a cycle, fast reaches `null`. With a cycle, once both pointers are inside the loop, the gap between them shrinks by one on every step, so fast must land exactly on slow within one lap. To find where the cycle starts, I reset one pointer to the head and move both one step at a time; they meet at the cycle entrance.',
        },
        {
          question: 'Design an LRU cache with O(1) get and put.',
          answer:
            'I combine a hash map with a doubly linked list. The list keeps entries in recency order: most recently used at the head, least recently used at the tail. The map goes from key to list node, so I can find any entry in O(1). On `get`, I look up the node, unlink it and move it to the head. On `put`, I update or create the node and move it to the head; if the size exceeds capacity, I remove the tail node and delete its key from the map. Every step is pointer rewiring or a map operation, so both are O(1). In JavaScript, a `Map` alone works too, since it keeps insertion order: delete and re-insert on access, and evict `map.keys().next().value`.',
        },
        {
          question:
            'Given an array of temperatures, return how many days you wait for a warmer day. Approach?',
          answer:
            'The brute force scans forward from each day, O(n²). Better is a monotonic stack of indexes whose answer is not known yet, kept in decreasing temperature order. For each new day, while the top of the stack is colder than today, I pop it and record today’s index minus its index: today is its first warmer day. Then I push today. Days left in the stack at the end never get a warmer day and keep 0. Each index is pushed once and popped at most once, so the whole thing is O(n) time and O(n) space. The same pattern solves next greater element and stock span problems.',
        },
      ],
    },

    // 5
    {
      slug: 'trees-and-bst',
      title: 'Trees and binary search trees',
      summary:
        'You will be able to traverse a tree in every standard order, explain why a balanced binary search tree gives O(log n) operations, and recognise the recursive shape of most tree problems.',
      blocks: [
        {
          kind: 'p',
          text: 'A tree is a set of nodes connected by edges with no cycles, where one node is the root and every other node has exactly one parent. The DOM of a web page, a file system and a company org chart are all trees. A binary tree limits every node to at most two children, called left and right.',
        },
        {
          kind: 'list',
          items: [
            'Leaf: a node with no children.',
            'Depth of a node: edges from the root to it. Height of a tree: the depth of its deepest leaf.',
            'Balanced: the heights of the left and right subtrees of every node stay close, which keeps the overall height around log₂ n.',
            'A binary tree with n nodes has height between about log₂ n (perfectly balanced) and n − 1 (a chain).',
          ],
        },
        { kind: 'h', text: 'Traversals' },
        {
          kind: 'list',
          items: [
            'Pre-order (node, left, right): copy or serialise a tree; the parent is handled before its children.',
            'In-order (left, node, right): on a binary search tree, visits values in sorted order.',
            'Post-order (left, right, node): compute something from the children first, such as height, size or deleting a folder.',
            'Level-order (breadth-first): visit the tree level by level with a queue; useful for “shortest depth” and “right side view”.',
          ],
        },
        {
          kind: 'p',
          text: 'Most tree problems follow one shape: solve the problem for the left subtree, solve it for the right subtree, and combine the two answers at the current node. The maximum depth is `1 + max(depth(left), depth(right))`, with an empty tree having depth 0. Visiting every node once makes these O(n) time, with O(h) stack space for recursion, where h is the height.',
        },
        { kind: 'h', text: 'Binary search trees' },
        {
          kind: 'p',
          text: 'A binary search tree (BST) adds one rule: every value in a node’s left subtree is smaller than the node, and every value in its right subtree is larger. Searching then works like binary search: compare with the current node and discard half of the remaining tree at each step.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Searching a BST: each comparison discards one whole subtree.',
          steps: [
            { label: 'Start at root' },
            { label: 'Compare', detail: 'target vs node value' },
            { label: 'Go left or right', detail: 'smaller left, larger right' },
            { label: 'Found or null', detail: 'O(h) comparisons' },
          ],
          loop: 'repeat at the child',
        },
        {
          kind: 'table',
          head: ['Operation', 'Balanced BST', 'Unbalanced BST (worst)', 'Sorted array'],
          rows: [
            ['Search', 'O(log n)', 'O(n)', 'O(log n)'],
            ['Insert', 'O(log n)', 'O(n)', 'O(n)'],
            ['Delete', 'O(log n)', 'O(n)', 'O(n)'],
            ['Min / max', 'O(log n)', 'O(n)', 'O(1)'],
            ['All values in order', 'O(n)', 'O(n)', 'O(n)'],
          ],
        },
        {
          kind: 'p',
          text: 'The weak spot is shape. Insert already-sorted values into a plain BST and every node becomes a right child: the tree is a linked list and every operation is O(n). Self-balancing trees such as AVL trees and red-black trees rotate nodes after inserts and deletes to keep the height O(log n). You rarely implement them yourself; Java’s `TreeMap` is a red-black tree, for example.',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `class TreeNode {
  constructor(value, left = null, right = null) {
    this.value = value;
    this.left = left;
    this.right = right;
  }
}

// Insert into a BST: O(h), where h is the height of the tree
function insert(root, value) {
  if (!root) return new TreeNode(value);
  if (value < root.value) root.left = insert(root.left, value);
  else root.right = insert(root.right, value);
  return root;
}

// In-order traversal of a BST yields the values in sorted order
function inOrder(root, out = []) {
  if (!root) return out;
  inOrder(root.left, out);
  out.push(root.value);
  inOrder(root.right, out);
  return out;
}

// Valid BST: every node must fit the bounds set by all of its ancestors,
// not just its parent
function isValidBST(root, low = -Infinity, high = Infinity) {
  if (!root) return true;
  if (root.value <= low || root.value >= high) return false;
  return isValidBST(root.left, low, root.value) && isValidBST(root.right, root.value, high);
}

// Level-order traversal: one array of values per level
function levels(root) {
  const result = [];
  let current = root ? [root] : [];
  while (current.length > 0) {
    result.push(current.map((node) => node.value));
    current = current.flatMap((node) => [node.left, node.right]).filter(Boolean);
  }
  return result;
}`,
        },
        {
          kind: 'example',
          title: 'B-trees behind database indexes',
          text: 'A database index is a search tree, but not a binary one. PostgreSQL’s default B-tree index and MySQL InnoDB’s indexes are both B+tree variants: each node is a disk page holding hundreds of keys, so the tree is very wide and only three or four levels deep even for millions of rows. A lookup reads a handful of pages instead of scanning the table, and because leaves are kept in key order, range queries such as `WHERE created_at BETWEEN ...` and `ORDER BY` can walk the leaves in sequence.',
        },
        {
          kind: 'note',
          text: 'Common mistake: validating a BST by checking only that each left child is smaller and each right child is larger than its parent. A node deep in the left subtree can still be larger than the root. Pass down a lower and upper bound, or check that the in-order traversal is strictly increasing.',
        },
      ],
      takeaways: [
        'Most tree problems are “solve left, solve right, combine at the node”.',
        'Pre-, in-, post- and level-order traversals each suit different problems; in-order on a BST is sorted.',
        'BST operations cost O(h): O(log n) when balanced, O(n) when the tree degenerates into a chain.',
        'Real systems use self-balancing trees and, on disk, wide B-trees.',
      ],
      interview: [
        {
          question:
            'How do you find the maximum depth of a binary tree? Give both a recursive and an iterative approach.',
          answer:
            'Recursively, the depth of an empty tree is 0, and the depth of any other node is 1 plus the larger of its children’s depths. That visits each node once: O(n) time and O(h) stack space, where h is the height, so O(log n) when balanced and O(n) for a chain. Iteratively, I do a level-order traversal with a queue: process the tree one level at a time and count the levels. That is also O(n) time, with O(w) space for the widest level. I prefer the iterative version if the tree could be extremely deep, because recursion might overflow the call stack.',
        },
        {
          question: 'How do you check whether a binary tree is a valid binary search tree?',
          answer:
            'The trap is comparing each node only with its direct children. The rule applies to whole subtrees: everything on the left of a node must be smaller than it, even several levels down. So I recurse with an allowed range. The root may be anything. Going left, the upper bound becomes the current value; going right, the lower bound becomes the current value. If any node falls outside its range, the tree is invalid. That visits every node once, O(n) time and O(h) space. An alternative is an in-order traversal that checks each value is strictly greater than the previous one, since a valid BST must produce a sorted sequence.',
        },
        {
          question: 'Why do databases use B-trees instead of binary search trees?',
          answer:
            'Because the cost that matters on disk is the number of page reads, not the number of comparisons. A binary tree with a million keys is about 20 levels deep, and each level could be a separate random disk read. A B-tree stores hundreds of keys per node, sized to one disk page, so the branching factor is huge and the same million keys fit in three or four levels. The top levels are usually cached in memory, so a lookup costs one or two reads. B+trees also keep all values in linked leaves in sorted order, which makes range scans and ordered results cheap.',
        },
        {
          question:
            'Find the lowest common ancestor of two nodes in a BST. How would you approach it?',
          answer:
            'I use the ordering instead of searching both subtrees. Starting at the root, if both target values are smaller than the current node, both nodes live in the left subtree, so I move left. If both are larger, I move right. Otherwise they split here, or one of them is the current node, and the current node is the lowest common ancestor. That follows a single path down: O(h) time and O(1) space with a loop. For a general binary tree with no ordering, I would recurse: return the node if it matches either target, and a node whose left and right recursive calls both return something is the answer.',
        },
      ],
    },

    // 6
    {
      slug: 'heaps-and-priority-queues',
      title: 'Heaps and priority queues',
      summary:
        'You will understand how a binary heap stored in an array keeps the smallest (or largest) item ready in O(1), and how to use it for top-k, merging sorted streams and scheduling.',
      blocks: [
        {
          kind: 'p',
          text: 'A priority queue is a collection where you can always take out the item with the highest priority next, not the oldest one. A binary heap is the standard way to build it. It does less than a sorted array or a search tree, since it only promises where the minimum is, and that is exactly why its operations are cheap.',
        },
        { kind: 'h', text: 'The heap property and the array layout' },
        {
          kind: 'p',
          text: 'A min-heap is a complete binary tree in which every parent is smaller than or equal to its children. So the minimum is always at the root. “Complete” means every level is full except possibly the last, which fills from the left. That shape lets the tree live in a plain array with no pointers: the root is at index 0, and the node at index `i` has children at `2i + 1` and `2i + 2` and its parent at `Math.floor((i - 1) / 2)`.',
        },
        {
          kind: 'list',
          items: [
            'Push: append at the end of the array, then sift up: swap with the parent while the parent is larger. O(log n), since the height is log₂ n.',
            'Pop: take the root, move the last element to the root, then sift down: swap with the smaller child while a child is smaller. O(log n).',
            'Peek: read index 0. O(1).',
            'Heapify: turning an unsorted array into a heap by sifting down from the middle to the start is O(n), not O(n log n), because most nodes are near the bottom.',
          ],
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Popping the minimum from a min-heap.',
          steps: [
            { label: 'Take the root', detail: 'the minimum' },
            { label: 'Move last to root', detail: 'keeps the tree complete' },
            { label: 'Compare with children', detail: 'pick the smaller child' },
            { label: 'Swap if larger', detail: 'stop when in order' },
          ],
          loop: 'repeat one level down',
        },
        {
          kind: 'table',
          head: ['Operation', 'Binary heap', 'Sorted array', 'Unsorted array'],
          rows: [
            ['Peek min', 'O(1)', 'O(1)', 'O(n)'],
            ['Insert', 'O(log n)', 'O(n)', 'O(1)'],
            ['Remove min', 'O(log n)', 'O(1), kept descending', 'O(n)'],
            ['Build from n items', 'O(n)', 'O(n log n)', 'nothing to do'],
            ['Search for any value', 'O(n)', 'O(log n)', 'O(n)'],
          ],
        },
        {
          kind: 'p',
          text: 'A sorted array can only pop the minimum cheaply if it is kept in descending order, so the minimum sits at the end. JavaScript has no built-in heap, so in interviews you either write a small one, as below, or say which library you would use. Python has `heapq`, Java has `PriorityQueue` and C++ has `std::priority_queue`.',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `class MinHeap {
  // compare(a, b) < 0 means a comes out first, like Array.prototype.sort
  constructor(compare = (a, b) => a - b) {
    this.items = [];
    this.compare = compare;
  }
  get size() {
    return this.items.length;
  }
  peek() {
    return this.items[0];
  }
  push(value) {
    const a = this.items;
    a.push(value);
    let i = a.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(a[parent], a[i]) <= 0) break;
      [a[parent], a[i]] = [a[i], a[parent]];
      i = parent;
    }
  }
  pop() {
    const a = this.items;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        let smallest = i;
        if (left < a.length && this.compare(a[left], a[smallest]) < 0) smallest = left;
        if (right < a.length && this.compare(a[right], a[smallest]) < 0) smallest = right;
        if (smallest === i) break;
        [a[smallest], a[i]] = [a[i], a[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

// k largest numbers: keep a min-heap of size k; its root is the k-th largest so far.
// O(n log k) time, O(k) space.
function topK(nums, k) {
  const heap = new MinHeap();
  for (const n of nums) {
    heap.push(n);
    if (heap.size > k) heap.pop(); // drop the smallest of the k + 1
  }
  return heap.items.sort((a, b) => b - a);
}`,
        },
        { kind: 'h', text: 'Patterns' },
        {
          kind: 'diagram',
          layout: 'hub',
          caption:
            'Reach for a heap whenever you repeatedly need “the smallest or largest so far”.',
          center: { label: 'Heap', detail: 'cheap min or max' },
          around: [
            { label: 'Top k', detail: 'size-k heap' },
            { label: 'Merge k sorted lists', detail: 'heap of list heads' },
            { label: 'Running median', detail: 'two heaps' },
            { label: 'Shortest paths', detail: 'Dijkstra' },
            { label: 'Scheduling', detail: 'next deadline first' },
          ],
        },
        {
          kind: 'list',
          items: [
            'Top k largest: a min-heap of size k. Each new item either beats the current k-th largest (the root) or is discarded. O(n log k), much better than sorting when k is small.',
            'Merge k sorted lists: put the head of each list in a min-heap, pop the smallest, push the next item from the same list. O(N log k) for N total items.',
            'Running median: a max-heap for the lower half and a min-heap for the upper half, rebalanced so their sizes differ by at most one. The median is at the roots.',
            'Dijkstra’s shortest path: a min-heap of (distance, node) always expands the closest unvisited node next.',
          ],
        },
        {
          kind: 'example',
          title: 'Timers in the Node.js event loop',
          text: 'Node.js runs on libuv, which keeps active timers in a min-heap ordered by expiry time. On each turn of the event loop, libuv peeks at the root to find the nearest deadline, and uses it to decide how long it can block waiting for I/O. When timers expire, it pops them in order and runs their callbacks. With thousands of pending `setTimeout` calls, finding the next one is O(1) and adding or removing one is O(log n), instead of scanning every timer.',
        },
        {
          kind: 'note',
          text: 'Interview tip: for the k largest items, use a min-heap, not a max-heap. The min-heap of size k keeps the weakest of your current top k at the root, so you can cheaply decide whether a new item belongs. A max-heap of all n items also works but costs O(n) memory and O(k log n) pops on top of building it.',
        },
      ],
      takeaways: [
        'A binary heap keeps the minimum (or maximum) at the root, stored compactly in an array.',
        'Push and pop are O(log n), peek is O(1), and building a heap from n items is O(n).',
        'A heap is not sorted and cannot search efficiently; it only knows where the extreme is.',
        'Top k, merge k sorted lists, running median, Dijkstra and schedulers are heap problems.',
      ],
      interview: [
        {
          question: 'Find the k largest elements in an array of n numbers. What are your options?',
          answer:
            'Sorting the whole array and taking the last k costs O(n log n). A min-heap of size k is better when k is small: push each number, and when the heap grows past k, pop the minimum. At the end the heap holds the k largest, with the k-th largest at the root. That is O(n log k) time and O(k) space, and it works on a stream where I cannot hold all the data. If I only need the k-th largest value and can modify the array, quickselect partitions like quicksort but recurses into one side only, giving O(n) average time but O(n²) in the worst case.',
        },
        {
          question: 'Why is building a heap from an array O(n) and not O(n log n)?',
          answer:
            'Bottom-up heapify sifts down each non-leaf node, starting from the last parent and moving to the root. The cost of sifting down a node is its height, not the tree height. About half of the nodes are leaves and cost nothing, a quarter sit one level up and cost at most one swap, an eighth cost at most two, and so on. Summing n/4 × 1 + n/8 × 2 + n/16 × 3 and so on gives a series bounded by n. Inserting items one by one with sift-up is O(n log n), because many nodes end up deep in the tree and each insert may climb to the root.',
        },
        {
          question:
            'Design a structure that returns the median of a stream of numbers at any time.',
          answer:
            'I keep two heaps: a max-heap for the smaller half of the numbers and a min-heap for the larger half. Every value in the max-heap is less than or equal to every value in the min-heap. To add a number, I push it into the max-heap, then move the max-heap’s root into the min-heap so the ordering holds, and if the min-heap is now larger, I move its root back. The sizes then differ by at most one. The median is the max-heap’s root when the count is odd, or the average of both roots when it is even. Adding is O(log n) and reading the median is O(1).',
        },
      ],
    },

    // 7
    {
      slug: 'graphs-bfs-dfs',
      title: 'Graphs: BFS, DFS and topological sort',
      summary:
        'You will be able to model a problem as a graph, choose between breadth-first and depth-first search, find shortest paths in unweighted graphs and order tasks with dependencies.',
      blocks: [
        {
          kind: 'p',
          text: 'A graph is a set of nodes (vertices) connected by edges. Edges can be directed (a follows b) or undirected (a is friends with b), and weighted (a road with a length) or unweighted. Trees and linked lists are special graphs. Many problems that do not mention graphs are graph problems in disguise: a grid of cells, words that differ by one letter, courses with prerequisites, or states of a puzzle.',
        },
        { kind: 'h', text: 'Representing a graph' },
        {
          kind: 'list',
          items: [
            'Adjacency list: for each node, a list of its neighbours, for example `{ a: ["b", "c"], b: ["c"] }`. Space O(V + E). The default choice, because most real graphs are sparse.',
            'Adjacency matrix: a V × V grid where cell `[i][j]` says whether an edge exists. O(1) edge checks but O(V²) space, so only for small or dense graphs.',
            'Edge list: an array of `[from, to]` pairs. Often how the input arrives; convert it to an adjacency list first.',
            'Implicit graph: neighbours are computed on the fly, such as the four cells around a grid position.',
          ],
        },
        { kind: 'h', text: 'Breadth-first search' },
        {
          kind: 'p',
          text: 'BFS explores in rings: first the start node, then all nodes one edge away, then two edges away, and so on. It uses a queue. Because it reaches nodes in order of distance, the first time BFS reaches a node is along a path with the fewest edges, which makes it the tool for shortest paths in unweighted graphs and for anything “by levels”.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'BFS with a queue. Every node and edge is handled once: O(V + E).',
          steps: [
            { label: 'Enqueue start', detail: 'mark it visited' },
            { label: 'Dequeue a node' },
            { label: 'Check neighbours', detail: 'skip visited ones' },
            { label: 'Enqueue new ones', detail: 'mark visited now' },
          ],
          loop: 'until the queue is empty',
        },
        { kind: 'h', text: 'Depth-first search' },
        {
          kind: 'p',
          text: 'DFS goes as deep as possible along one path before backing up. It uses recursion or an explicit stack. It does not find shortest paths, but it is natural for exploring everything reachable: counting connected components or islands in a grid, detecting cycles, finding any path, and producing a topological order. Both BFS and DFS are O(V + E) time and need a visited set so cycles do not trap them.',
        },
        {
          kind: 'table',
          head: ['Algorithm', 'Data structure', 'Finds', 'Cost'],
          rows: [
            ['BFS', 'Queue', 'Fewest-edge paths, levels', 'O(V + E)'],
            ['DFS', 'Stack or recursion', 'Reachability, components, cycles', 'O(V + E)'],
            [
              'Topological sort (Kahn)',
              'Queue of in-degree 0 nodes',
              'Order respecting dependencies',
              'O(V + E)',
            ],
            ['Dijkstra', 'Min-heap', 'Shortest paths, non-negative weights', 'O((V + E) log V)'],
          ],
        },
        { kind: 'h', text: 'Topological sort' },
        {
          kind: 'p',
          text: 'A directed acyclic graph (DAG) can be put in an order where every edge points forward: every task comes after everything it depends on. Kahn’s algorithm counts incoming edges (in-degree) for each node, starts with nodes that have none, and each time it outputs a node, it decrements its neighbours’ counts and adds any that reach zero. If some nodes never reach zero, the graph has a cycle and no valid order exists.',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// graph: adjacency list, node -> array of neighbours.
// BFS: fewest edges from start to every reachable node. O(V + E)
function shortestHops(graph, start) {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (const next of graph[node] ?? []) {
      if (dist.has(next)) continue;
      dist.set(next, dist.get(node) + 1); // mark when enqueued, not when dequeued
      queue.push(next);
    }
  }
  return dist;
}

// Kahn's algorithm. edges are [before, after] pairs.
// Returns an order that respects every edge, or null if there is a cycle. O(V + E)
function topoSort(nodes, edges) {
  const indegree = new Map(nodes.map((n) => [n, 0]));
  const out = new Map(nodes.map((n) => [n, []]));
  for (const [before, after] of edges) {
    out.get(before).push(after);
    indegree.set(after, indegree.get(after) + 1);
  }
  const ready = nodes.filter((n) => indegree.get(n) === 0); // any order works; a stack is simplest
  const order = [];
  while (ready.length > 0) {
    const node = ready.pop();
    order.push(node);
    for (const next of out.get(node)) {
      indegree.set(next, indegree.get(next) - 1);
      if (indegree.get(next) === 0) ready.push(next);
    }
  }
  return order.length === nodes.length ? order : null;
}`,
        },
        {
          kind: 'p',
          text: 'For weighted graphs, plain BFS is wrong: a path with more edges can be shorter in total. Dijkstra’s algorithm replaces the queue with a min-heap keyed by distance, so it always expands the closest unsettled node. It requires non-negative weights; with negative weights you need Bellman-Ford.',
        },
        {
          kind: 'example',
          title: 'Workspace builds in topological order',
          text: 'In a monorepo, packages depend on each other: the web app imports a shared UI package, which imports a utilities package. Running `pnpm -r run build` builds workspace packages in topological order, so every package is built after the packages it depends on. Make, Bazel and Turborepo do the same with their task graphs, running independent tasks in parallel. A circular dependency between packages is exactly the cycle that makes a topological order impossible.',
        },
        {
          kind: 'example',
          title: 'Routing in map apps',
          text: 'Road networks are weighted directed graphs: intersections are nodes and road segments are edges weighted by travel time. Route planners build on Dijkstra’s algorithm and its goal-directed variant A*. On continent-sized maps, production systems add preprocessing such as contraction hierarchies, used in open-source routers like OSRM, so that queries over millions of nodes answer in milliseconds instead of exploring the whole graph.',
        },
        {
          kind: 'note',
          text: 'Common mistake: marking a node visited when you dequeue it instead of when you enqueue it. The same node can then be added to the queue many times by different neighbours, which wastes time and, on dense graphs, memory. Mark it as soon as you first discover it.',
        },
      ],
      takeaways: [
        'Model the problem first: what are the nodes, what are the edges, are they directed or weighted?',
        'Store sparse graphs as adjacency lists; BFS and DFS are both O(V + E) with a visited set.',
        'BFS gives fewest-edge shortest paths; DFS is for reachability, components and cycles.',
        'Topological sort orders a DAG by dependencies and detects cycles when it cannot finish.',
        'Weighted shortest paths need Dijkstra (non-negative weights) with a min-heap.',
      ],
      interview: [
        {
          question: 'When would you use BFS versus DFS?',
          answer:
            'I use BFS when distance in edges matters: the shortest path in an unweighted graph, the minimum number of moves in a puzzle, or processing a tree level by level. BFS reaches nodes in order of distance, so the first time it reaches the target is optimal. I use DFS when I need to explore everything reachable or reason about paths: counting connected components, detecting cycles, topological sort, or backtracking through choices. DFS uses memory proportional to the depth, while BFS can hold an entire wide level in its queue. Both are O(V + E). If the graph is very deep, I write DFS with an explicit stack to avoid a stack overflow.',
        },
        {
          question:
            'Given a grid of land and water cells, count the islands. How do you approach it?',
          answer:
            'I treat each land cell as a node connected to its land neighbours up, down, left and right. Then the number of islands is the number of connected components. I scan every cell; when I find unvisited land, I increment the count and run a DFS or BFS from it that marks every connected land cell as visited. Each cell is visited once and has at most four neighbours, so the cost is O(rows × cols) time. Space is O(rows × cols) for the visited markers, or I can overwrite land with water if modifying the input is allowed. I mention that a recursive DFS on a huge grid can overflow the stack, so an explicit stack or BFS is safer.',
        },
        {
          question:
            'You have courses with prerequisites. Can a student finish all of them, and in what order?',
          answer:
            'Courses are nodes and each prerequisite is a directed edge from the required course to the course that needs it. Finishing everything is possible exactly when the graph has no cycle, and a valid order is a topological order. I use Kahn’s algorithm: compute in-degrees, start a queue with courses that have no prerequisites, and repeatedly take one, add it to the order and decrement the in-degree of the courses it unlocks, enqueuing any that reach zero. If the order contains every course, that is the answer; if not, the remaining courses are stuck in a cycle. It runs in O(V + E).',
        },
        {
          question:
            'Why does BFS not find shortest paths in a weighted graph, and what do you use instead?',
          answer:
            'BFS minimises the number of edges, not the total weight. A direct road of 100 km is one edge, while a detour of three 10 km roads is three edges but only 30 km, and BFS would pick the direct road. Dijkstra’s algorithm fixes this by always expanding the unvisited node with the smallest known distance, using a min-heap, and relaxing its edges. With non-negative weights, the first time a node is popped its distance is final, giving O((V + E) log V). If weights can be negative I use Bellman-Ford, and if every weight is 0 or 1, a deque-based BFS works in O(V + E).',
        },
      ],
    },

    // 8
    {
      slug: 'sorting-and-binary-search',
      title: 'Sorting and binary search',
      summary:
        'You will know how the main sorting algorithms compare, what JavaScript’s sort actually does, and how to write binary search correctly, including binary search on the answer.',
      blocks: [
        {
          kind: 'p',
          text: 'Sorting is rarely the goal by itself. It is a preparation step that makes other things cheap: once data is sorted, duplicates sit next to each other, two pointers work, intervals can be merged in one pass, and any value can be found in O(log n) with binary search. A common interview move is “sort first, then the problem becomes easy”, at a cost of O(n log n).',
        },
        { kind: 'h', text: 'The main sorting algorithms' },
        {
          kind: 'table',
          head: ['Algorithm', 'Average', 'Worst', 'Extra space', 'Stable'],
          rows: [
            ['Insertion sort', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
            ['Merge sort', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
            ['Quicksort', 'O(n log n)', 'O(n²)', 'O(log n) stack', 'No'],
            ['Heap sort', 'O(n log n)', 'O(n log n)', 'O(1)', 'No'],
            ['Counting sort', 'O(n + k)', 'O(n + k)', 'O(k)', 'Yes'],
            ['Timsort', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
          ],
        },
        {
          kind: 'list',
          items: [
            'Merge sort splits the array in half, sorts each half and merges them. Predictable and stable, but needs extra memory.',
            'Quicksort picks a pivot, partitions smaller items to the left and larger to the right, and recurses. Fast in practice and in place, but a bad pivot on already-sorted data degrades it to O(n²), which is why implementations pick random or median-of-three pivots.',
            'Insertion sort is O(n²) in general but very fast on small or nearly sorted arrays, which is why hybrid sorts use it for short runs.',
            'Counting and radix sort avoid comparisons altogether and beat O(n log n) when keys are small integers in a known range.',
            'Any sort that only compares pairs of items needs Ω(n log n) comparisons in the worst case; that is a proven lower bound.',
          ],
        },
        {
          kind: 'p',
          text: 'Stability means equal items keep their original relative order. It matters when you sort by one key after another: sort a list of orders by date, then stably by customer, and each customer’s orders stay in date order. Since ES2019, `Array.prototype.sort` is required to be stable, and V8 implements it with Timsort, a merge sort and insertion sort hybrid that is very fast on partly sorted data.',
        },
        { kind: 'h', text: 'Binary search' },
        {
          kind: 'p',
          text: 'Binary search finds a value in a sorted array by comparing with the middle element and discarding the half that cannot contain it. Each step halves the range, so it needs about log₂ n steps: 20 for a million items, 30 for a billion. The idea is simple; the details are where bugs hide. The safest habit is to state an invariant and keep it true on every step.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Lower bound: find the first index whose value is at least the target.',
          steps: [
            { label: 'Range [lo, hi)', detail: 'answer is inside it' },
            { label: 'Pick mid', detail: 'lo + (hi - lo) / 2' },
            { label: 'Test arr[mid]', detail: 'less than target?' },
            { label: 'Shrink', detail: 'lo = mid + 1 or hi = mid' },
          ],
          loop: 'while lo < hi',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// Merge sort: O(n log n) time in every case, stable, O(n) extra space
function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = arr.length >> 1;
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const merged = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    // <= takes from the left on ties, which keeps the sort stable
    if (left[i] <= right[j]) merged.push(left[i++]);
    else merged.push(right[j++]);
  }
  return merged.concat(left.slice(i), right.slice(j));
}

// Lower bound: first index with arr[i] >= target, or arr.length if none.
// Invariant: everything before lo is < target; everything from hi on is >= target.
function lowerBound(arr, target) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// Binary search on the answer: the smallest ship capacity that carries all
// packages, in order, within the given number of days. O(n log(sum of weights))
function minCapacity(weights, days) {
  let lo = Math.max(...weights); // must fit the heaviest package
  let hi = weights.reduce((a, b) => a + b, 0); // everything in one day
  while (lo < hi) {
    const capacity = lo + ((hi - lo) >> 1);
    if (daysNeeded(weights, capacity) <= days) hi = capacity;
    else lo = capacity + 1;
  }
  return lo;
}

function daysNeeded(weights, capacity) {
  let days = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w > capacity) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}`,
        },
        {
          kind: 'p',
          text: 'The last function shows the most powerful form: binary search on the answer. You do not search an array; you search the range of possible answers. It works whenever there is a yes/no check that is monotonic: if capacity 15 is enough, every capacity above 15 is too. Then you binary search for the boundary between “no” and “yes”. Minimum speed, minimum time, maximum minimum distance and many “minimise the maximum” problems follow this shape.',
        },
        {
          kind: 'example',
          title: '`git bisect` is binary search over history',
          text: 'When a bug appears and you know a commit where it did not exist, `git bisect` checks out the commit halfway between the known good and known bad points. You test it and mark it good or bad, and Git halves the range again. Among 1,000 commits it finds the first bad one in about 10 steps instead of 1,000. It relies on the same monotonic property as binary search on the answer: once the bug appears, every later commit in the range has it. With `git bisect run`, a test script can mark each commit automatically.',
        },
        {
          kind: 'note',
          text: 'Common mistake: calling `[10, 9, 1].sort()` and getting `[1, 10, 9]`. Without a compare function, JavaScript converts elements to strings and sorts them alphabetically. Always pass a comparator for numbers: `nums.sort((a, b) => a - b)`. Also remember that `sort` mutates the array in place; use `toSorted` or copy first if the caller still needs the original order.',
        },
      ],
      takeaways: [
        'Sorting first often turns a hard problem into a linear scan, at a cost of O(n log n).',
        'Merge sort is stable and predictable; quicksort is fast in place but has an O(n²) worst case.',
        'JavaScript’s default `sort` compares strings; always pass a comparator for numbers.',
        'Write binary search around an explicit invariant, such as a half-open range [lo, hi).',
        'Binary search on the answer works whenever a yes/no check is monotonic.',
      ],
      interview: [
        {
          question: 'Compare quicksort and merge sort. When would you choose each?',
          answer:
            'Both are O(n log n) on average. Merge sort is O(n log n) in every case and stable, but needs O(n) extra memory for merging. It is the natural choice for linked lists, for external sorting of data larger than memory, and when stability matters. Quicksort sorts in place with only O(log n) stack space and has excellent cache behaviour, so it is usually faster on arrays in memory. Its weakness is an O(n²) worst case when pivots are bad, which random pivots or introsort, which switches to heap sort after too much recursion, avoid. In practice I use the language’s built-in sort and choose based on stability and memory.',
        },
        {
          question: 'How do you avoid off-by-one errors in binary search?',
          answer:
            'I pick one convention and state the invariant before writing code. I like a half-open range [lo, hi): the answer is always inside it, everything before lo fails the condition and everything from hi on passes. The loop runs while lo < hi, mid is lo + (hi - lo) / 2 rounded down, and I set lo = mid + 1 when mid fails or hi = mid when it passes, so the range always shrinks. When the loop ends, lo equals hi and is the first passing index. Then I test the edge cases out loud: an empty array, one element, a target smaller than everything and a target larger than everything.',
        },
        {
          question:
            'Ship packages in order within D days. What is the minimum ship capacity? Approach?',
          answer:
            'Simulating every capacity is slow, but the question has a monotonic structure: if capacity C ships everything in D days, any larger capacity does too. That means I can binary search on the capacity. The lowest possible answer is the heaviest single package, since it must fit, and the highest is the sum of all weights, which ships everything in one day. For a candidate capacity, a greedy pass counts the days needed by filling each day until the next package would not fit. If the count is within D, I search lower; otherwise higher. That is O(n log S), where S is the total weight.',
        },
        {
          question: 'Can you sort faster than O(n log n)?',
          answer:
            'Not with comparisons alone. A comparison sort must distinguish between all n! possible orderings, and each comparison gives one bit of information, so it needs at least log₂(n!) comparisons, which is about n log n. You can beat it when you know more about the keys. Counting sort handles integers in a small range k in O(n + k) by counting occurrences. Radix sort sorts fixed-width keys digit by digit with a stable counting sort, in O(d × (n + b)) for d digits in base b. Bucket sort is O(n) on average for uniformly distributed values. They trade generality and memory for speed.',
        },
      ],
    },

    // 9
    {
      slug: 'recursion-and-backtracking',
      title: 'Recursion and backtracking',
      summary:
        'You will be able to write recursive functions with confidence, reason about their cost using the call stack and recursion tree, and use the choose-explore-unchoose template to generate subsets, permutations and constrained solutions.',
      blocks: [
        {
          kind: 'p',
          text: 'A recursive function solves a problem by calling itself on a smaller version of the same problem. Every correct recursive function has two parts: a base case that answers the smallest inputs directly, and a recursive case that reduces the input and trusts the recursive call to do its job. The trust is the hard part for beginners: you do not trace every level in your head, you check that the base case is right and that each call moves toward it.',
        },
        {
          kind: 'list',
          items: [
            'Base case: the input is small enough to answer immediately, such as an empty list or `n === 0`.',
            'Progress: every recursive call is on a strictly smaller input, otherwise the recursion never ends.',
            'Combine: build the answer for the current input from the answers of the smaller ones.',
          ],
        },
        { kind: 'h', text: 'The call stack' },
        {
          kind: 'p',
          text: 'Each call gets its own stack frame with its arguments and local variables. Frames pile up until a base case returns, then unwind in reverse order. That is why recursion uses O(depth) memory even when it allocates nothing, and why very deep recursion throws `RangeError: Maximum call stack size exceeded` in JavaScript, typically somewhere around ten thousand frames depending on the engine and frame size.',
        },
        {
          kind: 'diagram',
          layout: 'layers',
          caption: 'The call stack while computing factorial(3); the most recent call is on top.',
          layers: [
            { label: 'factorial(1)', detail: 'base case, returns 1' },
            { label: 'factorial(2)', detail: 'waits, then 2 × 1' },
            { label: 'factorial(3)', detail: 'waits, then 3 × 2' },
            { label: 'caller', detail: 'receives 6' },
          ],
        },
        {
          kind: 'p',
          text: 'To find the time cost, draw the recursion tree: each call is a node and its recursive calls are its children. Total time is the number of nodes times the work per node. A function that calls itself twice on `n - 1` has a tree with about 2ⁿ nodes. A function that calls itself twice on `n / 2` and does O(n) work per level, like merge sort, has log n levels of O(n) each: O(n log n).',
        },
        { kind: 'h', text: 'Backtracking' },
        {
          kind: 'p',
          text: 'Backtracking is recursion that builds a solution one choice at a time and undoes each choice after exploring it. It is a depth-first search over a tree of partial solutions. At each step you choose an option, explore everything that follows from it, then unchoose it to restore the state before trying the next option. Pruning, giving up on a branch as soon as it cannot lead to a valid answer, is what makes backtracking practical.',
        },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'The backtracking template, repeated for every option at every level.',
          steps: [
            { label: 'Check', detail: 'complete? record it' },
            { label: 'Prune', detail: 'invalid? stop here' },
            { label: 'Choose', detail: 'add an option' },
            { label: 'Explore', detail: 'recurse deeper' },
            { label: 'Unchoose', detail: 'undo the option' },
          ],
          loop: 'next option',
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// All subsets: 2^n subsets, O(n * 2^n) total including the copies.
function subsets(nums) {
  const result = [];
  const path = [];
  function explore(start) {
    result.push([...path]); // every partial path is a valid subset
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]); // choose
      explore(i + 1); // explore: only later elements, so no repeats
      path.pop(); // unchoose
    }
  }
  explore(0);
  return result;
}

// All permutations of distinct values: n! orderings, O(n * n!) total.
function permutations(nums) {
  const result = [];
  const path = [];
  const used = new Array(nums.length).fill(false);
  function explore() {
    if (path.length === nums.length) {
      result.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      explore();
      path.pop();
      used[i] = false;
    }
  }
  explore();
  return result;
}`,
        },
        {
          kind: 'table',
          head: ['Problem', 'Number of results', 'Typical cost', 'Key trick'],
          rows: [
            ['Subsets', '2ⁿ', 'O(n × 2ⁿ)', 'Only consider later elements'],
            ['Permutations', 'n!', 'O(n × n!)', '`used` flags per index'],
            [
              'Combinations of size k',
              'C(n, k)',
              'O(k × C(n, k))',
              'Stop when the path has k items',
            ],
            ['Combination sum', 'varies', 'exponential', 'Sort, prune when the sum is too big'],
            ['N-Queens, Sudoku', 'varies', 'exponential', 'Sets of used columns, rows, diagonals'],
          ],
        },
        {
          kind: 'example',
          title: 'A regex that took down Cloudflare',
          text: 'Most regular expression engines, including the ones in JavaScript, Python and PCRE, match by backtracking: when one way of matching fails, they back up and try another. On 2 July 2019, Cloudflare deployed a firewall rule whose regex contained patterns like `.*(?:.*=.*)`. On certain inputs the number of ways to split the text exploded, the engine backtracked enormously, and CPUs across its network hit 100%, causing a global outage of about half an hour. Their post-mortem listed moving to a regex engine with linear-time guarantees as a follow-up. Backtracking without pruning grows exponentially, even inside a library.',
        },
        {
          kind: 'note',
          text: 'Common mistake: pushing `path` itself into the results instead of a copy. Every entry then points to the same array, which is empty by the time backtracking finishes. Push `[...path]`. The second classic bug is forgetting to undo state, such as a `used` flag, after the recursive call returns.',
        },
      ],
      takeaways: [
        'Every recursive function needs a correct base case and progress toward it on every call.',
        'Recursion costs O(depth) stack space; very deep recursion overflows the call stack.',
        'Count the nodes of the recursion tree to find the time complexity.',
        'Backtracking is choose, explore, unchoose; prune early to cut whole branches.',
        'Generating all subsets or permutations is inherently exponential: 2ⁿ and n!.',
      ],
      interview: [
        {
          question: 'Generate all subsets of a set of distinct numbers. Walk me through it.',
          answer:
            'Each element is either in or out of a subset, so there are 2ⁿ subsets and any algorithm needs at least that much output. I use backtracking with a shared `path`. The recursive function receives a start index, records a copy of the current path as a subset, then for each index from start onward pushes that element, recurses with the next index, and pops it. Starting from later indexes only means each combination is produced once in one order. Time is O(n × 2ⁿ) because of copying, and extra space is O(n) for the path and recursion depth, not counting the output. An iterative alternative doubles the result list for each new element.',
        },
        {
          question: 'What is the difference between recursion and backtracking?',
          answer:
            'Recursion is the general technique of a function calling itself on smaller inputs, for example computing a tree’s height or merge sort. Backtracking is a specific use of recursion to search through choices: build a candidate step by step, and when a choice leads nowhere or has been fully explored, undo it and try the next one. Its defining features are shared mutable state, such as a path or a board, that is modified before the recursive call and restored after it, and pruning, which skips branches that cannot succeed. In short, every backtracking solution is recursive, but most recursive functions do not backtrack.',
        },
        {
          question: 'How would you solve N-Queens, and how do you make it fast enough?',
          answer:
            'I place one queen per row, which already removes all row conflicts. For row r, I try every column. A column is allowed if no earlier queen shares the column or either diagonal. On one diagonal, row minus column is constant; on the other, row plus column is constant. So I keep three sets: used columns, used r − c values and used r + c values, which makes each safety check O(1). If the column is safe, I add it to the sets, recurse into row r + 1 and remove it afterwards. Reaching row n means a full solution. Pruning invalid columns immediately keeps the search far smaller than trying all n! arrangements.',
        },
        {
          question:
            'Your recursive solution crashes with a stack overflow on large inputs. What do you do?',
          answer:
            'First I check that it is not infinite recursion from a missing or wrong base case. If the recursion is just deep, such as DFS on a long chain or a huge grid, I convert it to iteration with an explicit stack: push the starting state, and loop while the stack is not empty, popping a state and pushing its children. The explicit stack lives on the heap, which is far larger than the call stack. For simple linear recursion I can often write a plain loop. Tail-call optimisation is not a reliable fix in JavaScript, since most engines do not implement it.',
        },
      ],
    },

    // 10
    {
      slug: 'dynamic-programming',
      title: 'Dynamic programming',
      summary:
        'You will be able to recognise problems with overlapping subproblems, define a state and a recurrence, and solve them top-down with memoisation or bottom-up with a table.',
      blocks: [
        {
          kind: 'p',
          text: 'Dynamic programming (DP) is recursion that remembers. Many recursive solutions solve the same smaller problem again and again. The naive recursive Fibonacci computes `fib(30)` with over a million calls because `fib(28)` is computed twice, `fib(27)` three times, and so on. If you store each answer the first time and reuse it, there are only 31 distinct subproblems, and the cost drops from exponential to linear.',
        },
        {
          kind: 'list',
          items: [
            'Overlapping subproblems: the same smaller problems appear many times in the recursion tree. Without overlap, as in merge sort, caching does not help.',
            'Optimal substructure: the best answer for a problem can be built from the best answers of its subproblems.',
            'When both hold, DP turns exponential brute force into polynomial time: number of states × work per state.',
          ],
        },
        { kind: 'h', text: 'Designing a DP solution' },
        {
          kind: 'diagram',
          layout: 'flow',
          caption: 'Most DP problems are solved by answering these five questions in order.',
          steps: [
            { label: 'Define the state', detail: 'what dp[i] means' },
            { label: 'Write the recurrence', detail: 'dp[i] from smaller states' },
            { label: 'Base cases', detail: 'smallest inputs' },
            { label: 'Order', detail: 'smaller states first' },
            { label: 'Answer', detail: 'which cell, and its cost' },
          ],
        },
        {
          kind: 'p',
          text: 'The state is the most important decision. A good state captures exactly what the future depends on and nothing more. For “ways to climb n stairs taking 1 or 2 steps”, the state is the stair number, and the recurrence is `ways(i) = ways(i - 1) + ways(i - 2)`, because the last move was either one step or two.',
        },
        { kind: 'h', text: 'Memoisation versus tabulation' },
        {
          kind: 'list',
          items: [
            'Top-down (memoisation): write the natural recursive solution, then cache each result in a map or array keyed by the state. Easy to derive and it only computes states that are actually needed, but it uses the call stack and has function-call overhead.',
            'Bottom-up (tabulation): fill a table from the base cases upward in an order where every state’s dependencies are already filled. No recursion, usually faster, and it makes space optimisation visible: if `dp[i]` depends only on the previous row or two values, keep only those.',
          ],
        },
        {
          kind: 'code',
          lang: 'js',
          code: `// Top-down: recursion plus a cache. O(n) time, O(n) space.
function climbStairsMemo(n, memo = new Map()) {
  if (n <= 1) return 1;
  if (memo.has(n)) return memo.get(n);
  const ways = climbStairsMemo(n - 1, memo) + climbStairsMemo(n - 2, memo);
  memo.set(n, ways);
  return ways;
}

// Bottom-up, keeping only the last two states: O(n) time, O(1) space.
function climbStairs(n) {
  let prev = 1; // ways(i - 2)
  let curr = 1; // ways(i - 1)
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}

// Edit distance: fewest inserts, deletes and substitutions turning a into b.
// dp[i][j] = distance between the first i characters of a and the first j of b.
// O(m * n) time and space.
function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i; // delete everything
  for (let j = 0; j <= b.length; j++) dp[0][j] = j; // insert everything
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]; // last characters match: no cost
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[a.length][b.length];
}`,
        },
        { kind: 'h', text: 'Common DP families' },
        {
          kind: 'table',
          head: ['Problem', 'State', 'Transition', 'Cost'],
          rows: [
            [
              'Climbing stairs, Fibonacci',
              '`dp[i]`: ways to reach i',
              '`dp[i-1] + dp[i-2]`',
              'O(n)',
            ],
            [
              'House robber',
              '`dp[i]`: best loot from first i houses',
              '`max(dp[i-1], dp[i-2] + value[i])`',
              'O(n)',
            ],
            [
              'Coin change (fewest coins)',
              '`dp[x]`: fewest coins for amount x',
              '`min(dp[x - coin] + 1)`',
              'O(amount × coins)',
            ],
            [
              '0/1 knapsack',
              '`dp[i][w]`: best value, first i items, capacity w',
              'skip item or take it',
              'O(n × W)',
            ],
            [
              'Longest common subsequence',
              '`dp[i][j]`: LCS of prefixes',
              'match: diagonal + 1, else max of neighbours',
              'O(m × n)',
            ],
            [
              'Edit distance',
              '`dp[i][j]`: edits between prefixes',
              'match: diagonal, else 1 + min of three',
              'O(m × n)',
            ],
          ],
        },
        {
          kind: 'example',
          title: 'Diff tools, spell checkers and DNA alignment',
          text: 'Comparing two files means finding the fewest line insertions and deletions that turn one into the other, which is closely tied to the longest common subsequence. The classic Unix `diff` was built on this idea, and Git’s default diff uses Myers’ algorithm, a refinement that is fast when the files are similar. Spell checkers suggest dictionary words with a small edit distance from what you typed. In biology, the Needleman-Wunsch and Smith-Waterman algorithms align DNA and protein sequences with the same kind of 2D table, using scores for matches, mismatches and gaps.',
        },
        {
          kind: 'note',
          text: 'Interview tip: do not try to write the table first. Start with the brute-force recursion, say out loud which arguments define a subproblem, notice the repeated calls, then add a cache. Converting that memoised solution to a bottom-up table and shrinking it to one or two rows are good follow-ups to offer once it works.',
        },
      ],
      takeaways: [
        'DP applies when subproblems overlap and the optimal answer builds from optimal sub-answers.',
        'Define the state precisely; the cost is the number of states times the work per state.',
        'Memoisation is recursion plus a cache; tabulation fills a table from the base cases up.',
        'If a state depends only on the previous row or values, keep only those to save memory.',
      ],
      interview: [
        {
          question:
            'What is the difference between memoisation and tabulation? When do you prefer each?',
          answer:
            'Both store answers to subproblems so each is computed once. Memoisation is top-down: I write the recursive solution and cache results by their arguments. It is quick to derive from brute force and only visits states that are reachable, which helps when the state space is sparse. Tabulation is bottom-up: I fill an array in dependency order starting from the base cases. It avoids recursion overhead and stack overflow on deep inputs, and it makes space optimisation easy when each row depends only on the previous one. In an interview I often start with memoisation for correctness, then convert to tabulation if depth or memory is a concern.',
        },
        {
          question:
            'Given coin denominations and an amount, find the fewest coins that make the amount. Approach?',
          answer:
            'Greedy, always taking the largest coin, fails for some systems: with coins 1, 3 and 4, greedy makes 6 as 4 + 1 + 1 but 3 + 3 is better. So I use DP. The state `dp[x]` is the fewest coins to make amount x. The base case is `dp[0] = 0`, and every other entry starts at infinity. For each amount from 1 up to the target, I try every coin c not larger than x and take the minimum of `dp[x - c] + 1`. The answer is `dp[amount]`, or -1 if it is still infinity. That is O(amount × number of coins) time and O(amount) space.',
        },
        {
          question: 'How do you recognise that a problem needs dynamic programming?',
          answer:
            'I look for a few signals. The question asks for a count of ways, a minimum or maximum, or whether something is possible, rather than listing every solution. The choices are made in a sequence, and a decision now constrains later ones, so greedy choices are risky. When I sketch the brute-force recursion, the same arguments appear in many branches. And the inputs are small enough for a table, such as n up to a few thousand or two strings of moderate length. Once I suspect DP, I write the recursion, identify which arguments change, and those become the state.',
        },
        {
          question: 'Explain how you would compute the edit distance between two strings.',
          answer:
            'Let `dp[i][j]` be the minimum edits to turn the first i characters of a into the first j characters of b. Base cases: `dp[i][0] = i`, deleting everything, and `dp[0][j] = j`, inserting everything. For other cells, if the last characters match, `dp[i][j] = dp[i-1][j-1]`. Otherwise I take one plus the minimum of three moves: delete from a, which is `dp[i-1][j]`; insert into a, `dp[i][j-1]`; or substitute, `dp[i-1][j-1]`. Filling the table row by row gives the answer in the bottom-right cell in O(m × n) time. Because each row depends only on the previous one, I can cut space to O(min(m, n)).',
        },
      ],
    },
  ],
  resources: [
    {
      label: 'Big-O Cheat Sheet',
      note: 'One page with the time and space complexity of common data structure operations and sorting algorithms.',
      href: 'https://www.bigocheatsheet.com/',
    },
    {
      label: 'VisuAlgo',
      note: 'Step-by-step animations of sorting, linked lists, heaps, BSTs, graph traversal and shortest paths.',
      href: 'https://visualgo.net/en',
    },
    {
      label: 'Algorithms by Jeff Erickson',
      note: 'A free, rigorous textbook from the University of Illinois; excellent chapters on recursion, backtracking and dynamic programming.',
      href: 'https://jeffe.cs.illinois.edu/teaching/algorithms/',
    },
    {
      label: 'MIT 6.006 Introduction to Algorithms',
      note: 'The full free MIT course with lecture videos, notes and problem sets covering everything in this track.',
      href: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
    },
    {
      label: 'Tech Interview Handbook: Algorithms',
      note: 'A free study guide with a cheatsheet per topic, common patterns and a practice plan for coding interviews.',
      href: 'https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/',
    },
    {
      label: 'MDN: Map',
      note: 'Reference for JavaScript’s `Map`, including how it differs from plain objects; see also `Set` and `Array.prototype.sort`.',
      href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map',
    },
  ],
};
