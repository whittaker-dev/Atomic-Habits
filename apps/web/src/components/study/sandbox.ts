import type { ExerciseTest } from './lessons';

// Runs learner code in a Web Worker (public/study-sandbox.js) and collects what it printed and which
// tests passed. One worker per run: it is terminated when the run ends, which also stops leftover
// timers, and on a timeout, which is the only way to stop an infinite loop.

const WORKER_URL = '/study-sandbox.js';
const TIMEOUT_MS = 5000;

export type LogLine = { level: 'log' | 'info' | 'warn' | 'error'; text: string };

export type TestResult = { name: string; pass: boolean; message?: string };

export type RunResult = {
  logs: LogLine[];
  /** A syntax error, an uncaught throw, or the timeout. */
  error: string | null;
  /** null for a plain Run. On Submit, one entry per test that finished. */
  tests: TestResult[] | null;
  ms: number;
};

type WorkerMessage =
  | { type: 'log'; level: LogLine['level']; text: string }
  | { type: 'error'; message: string }
  | { type: 'test'; index: number; pass: boolean; message?: string }
  | { type: 'done' };

export function runCode(code: string, tests: ExerciseTest[] | null): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = performance.now();
    const logs: LogLine[] = [];
    const results: TestResult[] | null = tests ? [] : null;
    let error: string | null = null;

    const worker = new Worker(WORKER_URL);

    const finish = () => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ logs, error, tests: results, ms: Math.round(performance.now() - started) });
    };

    const timer = setTimeout(() => {
      error = `Stopped after ${TIMEOUT_MS / 1000} s. Is there an infinite loop, or a promise that never settles?`;
      finish();
    }, TIMEOUT_MS);

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      switch (message.type) {
        case 'log':
          logs.push({ level: message.level, text: message.text });
          break;
        case 'error':
          // Keep the first one: later errors are usually knock-on effects of it.
          error ??= message.message;
          break;
        case 'test':
          results?.push({
            name: tests?.[message.index]?.name ?? `Test ${message.index + 1}`,
            pass: message.pass,
            message: message.message,
          });
          break;
        case 'done':
          finish();
          break;
      }
    };

    // Only fires when the worker script itself cannot load; errors in learner code come through
    // onmessage.
    worker.onerror = (event) => {
      event.preventDefault();
      error ??= 'Could not start the sandbox. Reload the page and try again.';
      finish();
    };

    worker.postMessage({
      code,
      tests: tests?.map((t) => ({ name: t.name, code: t.code })) ?? null,
    });
  });
}
