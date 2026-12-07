'use client';

import { AnimatePresence, motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { BlockView } from './lesson-view';
import type { Exercise, Lesson, Track } from './lessons';
import { clearCode, exerciseKey, loadCode, markSolved, saveCode, useSolved } from './progress';
import { runCode, type RunResult } from './sandbox';
import { FOCUS, IconArrow, IconCheck, lessonHref } from './ui';

// The practice screen, laid out like LeetCode: the problem on the left, the editor on the right with
// the console and test results under it. Run executes the code and shows console output; Submit
// also runs the exercise's tests and marks the exercise solved when all of them pass.

const CodeEditor = dynamic(() => import('./code-editor'), {
  ssr: false,
  loading: () => <div className="h-full bg-surface-1" />,
});

const EASE = [0.22, 1, 0.36, 1] as const;

const DIFFICULTY_STYLE: Record<Exercise['difficulty'], string> = {
  Easy: 'text-success bg-[color:color-mix(in_srgb,var(--color-semantic-success)_14%,transparent)]',
  Medium:
    'text-warning bg-[color:color-mix(in_srgb,var(--color-semantic-warning)_14%,transparent)]',
  Hard: 'text-error bg-[color:color-mix(in_srgb,var(--color-semantic-error)_14%,transparent)]',
};

type Mode = 'run' | 'submit';

export function PracticeView({
  track,
  lesson,
  index,
  exercise,
}: {
  track: Track;
  lesson: Lesson;
  index: number;
  exercise: Exercise;
}) {
  const key = exerciseKey(track, lesson);
  const solved = useSolved().has(key);
  const [code, setCode] = useState(() => loadCode(key) ?? exercise.starter);
  const [running, setRunning] = useState<Mode | null>(null);
  // The console shows whatever ran last; the test list keeps the last Submit, so a quick Run to
  // debug does not wipe the failing tests you are working through.
  const [lastRun, setLastRun] = useState<RunResult | null>(null);
  const [lastSubmit, setLastSubmit] = useState<RunResult | null>(null);
  const [outputTab, setOutputTab] = useState<'console' | 'tests'>('console');

  function changeCode(value: string) {
    setCode(value);
    saveCode(key, value);
  }

  async function execute(mode: Mode) {
    if (running) return;
    setRunning(mode);
    const result = await runCode(code, mode === 'submit' ? exercise.tests : null);
    setRunning(null);
    setLastRun(result);
    if (mode === 'submit') {
      setLastSubmit(result);
      setOutputTab('tests');
      if (allPassed(result, exercise)) markSolved(key);
    } else {
      setOutputTab('console');
    }
  }

  function reset() {
    if (!window.confirm('Replace your code with the starter code? Your current code will be lost.'))
      return;
    clearCode(key);
    setCode(exercise.starter);
  }

  // Capture phase, so these win over CodeMirror's own Mod-Enter binding (insert blank line).
  function onEditorKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    event.stopPropagation();
    void execute(event.shiftKey ? 'submit' : 'run');
  }

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100vh-48px)]">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href={lessonHref(track, lesson)}
          className={cn(
            'group inline-flex min-w-0 items-center gap-1.5 rounded text-body-sm text-ink-tertiary transition-colors hover:text-ink',
            FOCUS,
          )}
        >
          <IconArrow direction="left" nudge />
          <span className="truncate">
            Lesson {index + 1}: {lesson.title}
          </span>
        </a>
        <AnimatePresence>
          {solved && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[color:color-mix(in_srgb,var(--color-semantic-success)_14%,transparent)] px-2.5 py-1 text-[12px] font-medium text-success"
            >
              <IconCheck />
              Solved
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ProblemPanel track={track} exercise={exercise} />

        <section
          aria-label="Code"
          className="flex flex-col overflow-hidden rounded-2xl border border-hairline-tertiary bg-surface-1 lg:min-h-0"
        >
          <div className="flex items-center gap-1.5 border-b border-hairline-tertiary px-3 py-2">
            <span className="pl-1 font-mono text-[12px] text-ink-tertiary">JavaScript</span>
            <span className="flex-1" />
            <button
              type="button"
              onClick={reset}
              className={cn(
                'rounded-lg px-3 py-1.5 text-body-sm text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink',
                FOCUS,
              )}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => void execute('run')}
              disabled={running !== null}
              title="Ctrl/⌘ + Enter"
              className={cn(
                'rounded-lg border border-hairline px-3.5 py-1.5 text-body-sm font-medium text-ink transition-colors hover:bg-surface-2 disabled:opacity-60',
                FOCUS,
              )}
            >
              {running === 'run' ? 'Running…' : 'Run'}
            </button>
            <button
              type="button"
              onClick={() => void execute('submit')}
              disabled={running !== null}
              title="Ctrl/⌘ + Shift + Enter"
              className={cn(
                'rounded-lg bg-[color:var(--accent)] px-3.5 py-1.5 text-body-sm font-semibold text-canvas transition-[filter] hover:brightness-110 disabled:opacity-60',
                FOCUS,
              )}
            >
              {running === 'submit' ? 'Testing…' : 'Submit'}
            </button>
          </div>

          <div
            onKeyDownCapture={onEditorKeyDown}
            className="h-[380px] lg:h-auto lg:min-h-0 lg:flex-1"
          >
            <CodeEditor value={code} onChange={changeCode} />
          </div>

          <OutputPanel
            tab={outputTab}
            onTab={setOutputTab}
            running={running}
            lastRun={lastRun}
            lastSubmit={lastSubmit}
            exercise={exercise}
          />
        </section>
      </div>
    </div>
  );
}

function allPassed(result: RunResult, exercise: Exercise) {
  return (
    result.tests !== null &&
    result.tests.length === exercise.tests.length &&
    result.tests.every((t) => t.pass)
  );
}

function ProblemPanel({ track, exercise }: { track: Track; exercise: Exercise }) {
  const [tab, setTab] = useState<'description' | 'hints' | 'solution'>('description');
  // Kept here rather than inside the tab bodies so switching tabs does not hide hints again.
  const [hintsShown, setHintsShown] = useState(0);
  const [solutionShown, setSolutionShown] = useState(false);

  return (
    <section
      aria-label="Problem"
      className="flex flex-col overflow-hidden rounded-2xl border border-hairline-tertiary bg-surface-1 lg:min-h-0"
    >
      <Tabs
        layoutId="problem-tab"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'description', label: 'Description' },
          { id: 'hints', label: `Hints (${exercise.hints.length})` },
          { id: 'solution', label: 'Solution' },
        ]}
      />
      <div className="flex-1 overflow-y-auto p-5 sm:p-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            {tab === 'description' && (
              <>
                <p className="font-mono text-[12px] text-[color:var(--accent)]">
                  Practice · {track.name}
                </p>
                <h1 className="mt-2 text-[24px] leading-tight tracking-[-0.02em]">
                  {exercise.title}
                </h1>
                <span
                  className={cn(
                    'mt-3 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium',
                    DIFFICULTY_STYLE[exercise.difficulty],
                  )}
                >
                  {exercise.difficulty}
                </span>
                <div className="mt-5 flex flex-col gap-4">
                  {exercise.prompt.map((block, i) => (
                    <BlockView key={i} block={block} />
                  ))}
                </div>
                <p className="mt-6 text-[12px] text-ink-tertiary">
                  Submit runs {exercise.tests.length} tests against your code.
                </p>
              </>
            )}

            {tab === 'hints' && (
              <div className="flex flex-col gap-3">
                {exercise.hints.slice(0, hintsShown).map((hint, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="rounded-xl bg-surface-2 px-4 py-3.5"
                  >
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--accent)]">
                      Hint {i + 1}
                    </p>
                    <div className="mt-1.5">
                      <BlockView block={{ kind: 'p', text: hint }} />
                    </div>
                  </motion.div>
                ))}
                {hintsShown < exercise.hints.length ? (
                  <div>
                    {hintsShown === 0 && (
                      <p className="mb-4 text-body-sm text-ink-subtle">
                        Stuck? Each hint gives away a little more than the one before.
                      </p>
                    )}
                    <SecondaryButton onClick={() => setHintsShown((n) => n + 1)}>
                      Show hint {hintsShown + 1}
                    </SecondaryButton>
                  </div>
                ) : (
                  <p className="text-body-sm text-ink-tertiary">That is every hint.</p>
                )}
              </div>
            )}

            {tab === 'solution' &&
              (solutionShown ? (
                <BlockView block={{ kind: 'code', lang: 'js', code: exercise.solution }} />
              ) : (
                <div>
                  <p className="text-body-sm text-ink-subtle">
                    Give it a real try first: the struggle is where the learning happens. Reading
                    the answer after you have attempted it teaches far more than reading it before.
                  </p>
                  <div className="mt-4">
                    <SecondaryButton onClick={() => setSolutionShown(true)}>
                      Show solution
                    </SecondaryButton>
                  </div>
                </div>
              ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function OutputPanel({
  tab,
  onTab,
  running,
  lastRun,
  lastSubmit,
  exercise,
}: {
  tab: 'console' | 'tests';
  onTab: (tab: 'console' | 'tests') => void;
  running: Mode | null;
  lastRun: RunResult | null;
  lastSubmit: RunResult | null;
  exercise: Exercise;
}) {
  const passed = lastSubmit?.tests?.filter((t) => t.pass).length ?? 0;

  return (
    <div className="flex h-[280px] flex-col border-t border-hairline-tertiary lg:h-[38%] lg:min-h-[180px]">
      <Tabs
        layoutId="output-tab"
        value={tab}
        onChange={onTab}
        tabs={[
          {
            id: 'console',
            label: lastRun?.logs.length ? `Console (${lastRun.logs.length})` : 'Console',
          },
          {
            id: 'tests',
            label: lastSubmit?.tests ? `Tests ${passed}/${exercise.tests.length}` : 'Tests',
          },
        ]}
        trailing={
          lastRun && !running ? (
            <span className="font-mono text-[11px] text-ink-tertiary">{lastRun.ms} ms</span>
          ) : null
        }
      />
      <div className="flex-1 overflow-y-auto px-4 py-3" aria-live="polite">
        {running ? (
          <p className="text-body-sm text-ink-tertiary">
            {running === 'run' ? 'Running…' : `Running ${exercise.tests.length} tests…`}
          </p>
        ) : tab === 'console' ? (
          <ConsoleOutput result={lastRun} />
        ) : (
          <TestOutput result={lastSubmit} exercise={exercise} />
        )}
      </div>
    </div>
  );
}

const LOG_COLOR = {
  log: 'text-ink-muted',
  info: 'text-info',
  warn: 'text-warning',
  error: 'text-error',
} as const;

function ConsoleOutput({ result }: { result: RunResult | null }) {
  if (!result)
    return (
      <p className="text-body-sm text-ink-tertiary">
        Run your code to see console.log output here. Shortcuts: Ctrl/⌘ + Enter to run, add Shift to
        submit.
      </p>
    );
  if (result.logs.length === 0 && !result.error)
    return (
      <p className="text-body-sm text-ink-tertiary">
        No output. Use console.log to print values while you work.
      </p>
    );
  return (
    <div className="flex flex-col font-mono text-[12.5px] leading-[1.6]">
      {result.logs.map((line, i) => (
        <pre
          key={i}
          className={cn(
            'whitespace-pre-wrap break-words border-b border-hairline-tertiary py-1 last:border-0',
            LOG_COLOR[line.level],
          )}
        >
          {line.text}
        </pre>
      ))}
      {result.error && (
        <pre className="whitespace-pre-wrap break-words py-1 text-error">{result.error}</pre>
      )}
    </div>
  );
}

function TestOutput({ result, exercise }: { result: RunResult | null; exercise: Exercise }) {
  if (!result?.tests)
    return (
      <p className="text-body-sm text-ink-tertiary">
        Submit to run the {exercise.tests.length} tests against your code.
      </p>
    );

  const accepted = allPassed(result, exercise);
  const passed = result.tests.filter((t) => t.pass).length;
  const notRun = exercise.tests.slice(result.tests.length);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 6, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
        className="flex items-baseline gap-3"
      >
        <span
          className={cn(
            'text-[18px] font-bold tracking-[-0.01em]',
            accepted ? 'text-success' : 'text-error',
          )}
        >
          {accepted ? 'Accepted' : result.tests.length === 0 ? 'Error' : 'Wrong answer'}
        </span>
        <span className="text-body-sm text-ink-tertiary">
          {passed} / {exercise.tests.length} tests passed
        </span>
      </motion.div>

      {result.error && (
        <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[12.5px] text-error">
          {result.error}
        </pre>
      )}

      <ul className="mt-3 flex flex-col gap-1.5">
        {result.tests.map((test, i) => (
          <motion.li
            key={test.name}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: i * 0.04, ease: EASE }}
            className="flex gap-2.5 text-body-sm"
          >
            <span className={cn('mt-0.5', test.pass ? 'text-success' : 'text-error')}>
              {test.pass ? <IconCheck /> : <IconCross />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={test.pass ? 'text-ink-muted' : 'text-ink'}>{test.name}</span>
              {test.message && (
                <span className="mt-0.5 block whitespace-pre-wrap break-words font-mono text-[12px] text-error">
                  {test.message}
                </span>
              )}
            </span>
          </motion.li>
        ))}
        {notRun.map((test) => (
          <li key={test.name} className="flex gap-2.5 text-body-sm text-ink-tertiary">
            <span className="mt-0.5 w-4 text-center">–</span>
            <span>{test.name} (not run)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId,
  trailing,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  layoutId: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-1 border-b border-hairline-tertiary px-2">
      <div role="tablist" className="flex gap-1 overflow-x-auto">
        {tabs.map((t) => {
          const active = t.id === value;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(t.id)}
              className={cn(
                'relative shrink-0 rounded-md px-3 py-2.5 text-body-sm transition-colors',
                FOCUS,
                active ? 'text-ink' : 'text-ink-tertiary hover:text-ink-muted',
              )}
            >
              {t.label}
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-[color:var(--accent)]"
                />
              )}
            </button>
          );
        })}
      </div>
      {trailing && <span className="ml-auto pr-2">{trailing}</span>}
    </div>
  );
}

function SecondaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-lg border border-hairline px-3.5 py-2 text-body-sm font-medium text-ink transition-colors hover:bg-surface-2',
        FOCUS,
      )}
    >
      {children}
    </button>
  );
}

function IconCross() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
