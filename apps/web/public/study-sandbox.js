// Runs learner code for the /study practice panel. It is loaded as a Web Worker, so the code runs
// off the main thread: an infinite loop cannot freeze the page, and the page kills the worker on a
// timeout. A fresh worker is made for every run, so nothing leaks from one run to the next.
//
// A worker shares the page's origin (it could call fetch with cookies). That is accepted: the only
// code it runs is what the page owner types into their own private page.
//
// This is a plain .js file in public/ rather than a bundled module so the exercise checker can load
// the exact same runJob in Node.

/* eslint-disable */

var MAX_LOG_LINES = 500;

function inspect(value, depth, seen) {
  depth = depth || 0;
  seen = seen || [];
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  var type = typeof value;
  if (type === 'string') return depth === 0 ? value : JSON.stringify(value);
  if (type === 'number' || type === 'boolean') return String(value);
  if (type === 'bigint') return String(value) + 'n';
  if (type === 'symbol') return value.toString();
  if (type === 'function') return '[Function ' + (value.name || 'anonymous') + ']';
  if (value instanceof Error) return value.name + ': ' + value.message;
  if (seen.indexOf(value) !== -1) return '[Circular]';
  if (depth > 4) return Array.isArray(value) ? '[Array]' : '[Object]';
  var next = seen.concat([value]);
  var inner = function (v) {
    return inspect(v, depth + 1, next);
  };
  if (Array.isArray(value)) return '[' + value.map(inner).join(', ') + ']';
  if (value instanceof Map) {
    var entries = [];
    value.forEach(function (v, k) {
      entries.push(inner(k) + ' => ' + inner(v));
    });
    return 'Map(' + value.size + ') {' + entries.join(', ') + '}';
  }
  if (value instanceof Set) {
    var items = [];
    value.forEach(function (v) {
      items.push(inner(v));
    });
    return 'Set(' + value.size + ') {' + items.join(', ') + '}';
  }
  if (value instanceof Date) return value.toISOString();
  if (typeof value.then === 'function') return 'Promise {}';
  var keys = Object.keys(value);
  var body = keys.map(function (k) {
    var key = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
    return key + ': ' + inner(value[k]);
  });
  var name = value.constructor && value.constructor.name;
  var prefix = name && name !== 'Object' ? name + ' ' : '';
  return prefix + (body.length ? '{ ' + body.join(', ') + ' }' : '{}');
}

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
    var same = true;
    a.forEach(function (v, k) {
      if (!b.has(k) || !deepEqual(v, b.get(k))) same = false;
    });
    return same;
  }
  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
    var all = true;
    a.forEach(function (v) {
      if (!b.has(v)) all = false;
    });
    return all;
  }
  var ka = Object.keys(a);
  var kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (var i = 0; i < ka.length; i++) {
    if (!Object.prototype.hasOwnProperty.call(b, ka[i])) return false;
    if (!deepEqual(a[ka[i]], b[ka[i]])) return false;
  }
  return true;
}

function AssertionError(message) {
  this.name = 'AssertionError';
  this.message = message;
}
AssertionError.prototype = Object.create(Error.prototype);

// The matchers tests may use. Keep this list in sync with the Exercise docs in lessons/types.ts.
function expect(actual) {
  function fail(message) {
    throw new AssertionError(message);
  }
  function show(v) {
    return inspect(v, 1);
  }
  return {
    toBe: function (expected) {
      if (!Object.is(actual, expected))
        fail('Expected ' + show(expected) + ', got ' + show(actual));
    },
    toEqual: function (expected) {
      if (!deepEqual(actual, expected))
        fail('Expected ' + show(expected) + ', got ' + show(actual));
    },
    toBeCloseTo: function (expected, digits) {
      var places = digits === undefined ? 2 : digits;
      if (typeof actual !== 'number' || !(Math.abs(expected - actual) < Math.pow(10, -places) / 2))
        fail('Expected a number close to ' + expected + ', got ' + show(actual));
    },
    toBeTruthy: function () {
      if (!actual) fail('Expected a truthy value, got ' + show(actual));
    },
    toBeFalsy: function () {
      if (actual) fail('Expected a falsy value, got ' + show(actual));
    },
    toBeGreaterThan: function (n) {
      if (!(actual > n)) fail('Expected a value greater than ' + n + ', got ' + show(actual));
    },
    toBeLessThan: function (n) {
      if (!(actual < n)) fail('Expected a value less than ' + n + ', got ' + show(actual));
    },
    toContain: function (item) {
      var found =
        typeof actual === 'string'
          ? actual.indexOf(item) !== -1
          : Array.isArray(actual) &&
            actual.some(function (x) {
              return deepEqual(x, item);
            });
      if (!found) fail('Expected ' + show(actual) + ' to contain ' + show(item));
    },
    toThrow: function (messagePart) {
      if (typeof actual !== 'function') fail('toThrow needs a function, got ' + show(actual));
      try {
        actual();
      } catch (e) {
        var message = e && e.message ? String(e.message) : String(e);
        if (messagePart !== undefined && message.indexOf(messagePart) === -1)
          fail('Expected an error containing ' + show(messagePart) + ', got ' + show(message));
        return;
      }
      fail('Expected the function to throw, but it returned normally');
    },
  };
}

function describeError(e) {
  if (e && typeof e === 'object' && 'message' in e) return (e.name || 'Error') + ': ' + e.message;
  return 'Thrown: ' + inspect(e, 1);
}

var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

// job: { code: string, tests: { name: string, code: string }[] | null }
// emit receives: { type: 'log', level, text } | { type: 'error', message }
//              | { type: 'test', index, pass, message? } | { type: 'done' }
async function runJob(job, emit) {
  var lines = 0;
  function makeLogger(level) {
    return function () {
      lines++;
      if (lines > MAX_LOG_LINES) {
        if (lines === MAX_LOG_LINES + 1)
          emit({
            type: 'log',
            level: 'warn',
            text: 'Output cut off after ' + MAX_LOG_LINES + ' lines.',
          });
        return;
      }
      emit({
        type: 'log',
        level: level,
        text: Array.prototype.map
          .call(arguments, function (a) {
            return inspect(a);
          })
          .join(' '),
      });
    };
  }
  console.log = makeLogger('log');
  console.info = makeLogger('info');
  console.debug = makeLogger('log');
  console.warn = makeLogger('warn');
  console.error = makeLogger('error');

  // The learner's code and every test share one scope, so tests can call the learner's functions
  // by name. The newline keeps a trailing // comment in the learner's code from eating the rest.
  var tests = job.tests;
  var source = tests
    ? job.code +
      '\n;return [' +
      tests
        .map(function (t) {
          return 'async () => {\n' + t.code + '\n}';
        })
        .join(',\n') +
      '];'
    : job.code;

  var fns;
  try {
    fns = await new AsyncFunction('expect', source)(expect);
  } catch (e) {
    emit({ type: 'error', message: describeError(e) });
    emit({ type: 'done' });
    return;
  }

  if (tests) {
    for (var i = 0; i < fns.length; i++) {
      try {
        await fns[i]();
        emit({ type: 'test', index: i, pass: true });
      } catch (e) {
        emit({ type: 'test', index: i, pass: false, message: describeError(e) });
      }
    }
  }
  emit({ type: 'done' });
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  // Errors thrown later, e.g. inside a setTimeout callback. Returning true reports it here only,
  // instead of also failing the whole worker on the page side.
  self.onerror = function (event) {
    self.postMessage({ type: 'error', message: String(event.message || event) });
    return true;
  };
  self.onunhandledrejection = function (event) {
    self.postMessage({
      type: 'error',
      message: 'Unhandled rejection: ' + describeError(event.reason),
    });
  };
  self.onmessage = function (event) {
    runJob(event.data, function (message) {
      self.postMessage(message);
    });
  };
}
