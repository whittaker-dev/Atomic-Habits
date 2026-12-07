'use client';

import { motion, useAnimationControls } from 'framer-motion';
import { useEffect, useState, type FormEvent } from 'react';
import { IconLock } from './ui';

// The password only keeps casual visitors out: it ships in the JS bundle, so anyone with DevTools can
// read it. The owner accepted that because the page holds study notes, nothing secret.
const PASSWORD = 'Minhtaiday3214';
const STORAGE_KEY = 'study:unlocked';

type Status = 'checking' | 'locked' | 'unlocked';

function readUnlocked(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeUnlocked(unlocked: boolean) {
  try {
    if (unlocked) localStorage.setItem(STORAGE_KEY, '1');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked (private mode): still unlock for this visit, it just will not be remembered.
  }
}

export function useUnlock() {
  // localStorage exists only in the browser, so the server render is always 'checking' and shows
  // nothing until the check has run.
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    setStatus(readUnlocked() ? 'unlocked' : 'locked');
  }, []);

  return {
    status,
    unlock: () => {
      writeUnlocked(true);
      setStatus('unlocked');
    },
    lock: () => {
      writeUnlocked(false);
      setStatus('locked');
    },
  };
}

export function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const shake = useAnimationControls();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (value === PASSWORD) {
      onUnlock();
      return;
    }
    setWrong(true);
    setValue('');
    void shake.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.45 } });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -16, scale: 0.97 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <motion.form
          animate={shake}
          onSubmit={submit}
          className="rounded-2xl border border-hairline bg-surface-1 p-6 sm:p-8"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-3 text-ink-muted">
            <IconLock />
          </span>
          <h1 className="mt-5 text-[24px] leading-tight tracking-[-0.02em]">Engineering Study</h1>
          <p className="mt-2 text-body-sm text-ink-subtle">
            Private page. Enter the password once and this browser will remember it.
          </p>

          <label htmlFor="study-password" className="mt-6 block text-body-sm text-ink-muted">
            Password
          </label>
          <input
            id="study-password"
            type="password"
            autoFocus
            autoComplete="current-password"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setWrong(false);
            }}
            aria-invalid={wrong}
            aria-describedby={wrong ? 'study-error' : undefined}
            className="mt-2 w-full rounded-lg border border-hairline-strong bg-surface-2 px-3.5 py-2.5 text-body text-ink outline-none transition-colors placeholder:text-ink-tertiary focus:border-primary aria-[invalid=true]:border-error"
          />
          {wrong && (
            <p id="study-error" role="alert" className="mt-2 text-body-sm text-error">
              Wrong password, try again.
            </p>
          )}

          <button
            type="submit"
            disabled={value.length === 0}
            className="mt-5 w-full rounded-full bg-primary px-4 py-2.5 text-button font-semibold text-on-primary transition-[background-color,transform] hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Unlock
          </button>
        </motion.form>
      </motion.div>
    </main>
  );
}
