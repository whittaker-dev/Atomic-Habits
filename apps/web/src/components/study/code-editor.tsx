'use client';

import { javascript } from '@codemirror/lang-javascript';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { useResolvedTheme } from './settings';

// The practice editor. It is its own module so practice-view can load it with next/dynamic:
// CodeMirror is the heaviest thing on /study and only the practice screen needs it.

// The built-in light theme or One Dark supplies the syntax colours, following the page theme; this
// only swaps the chrome for the page's own surfaces so the editor sits inside the panel instead of
// looking like a pasted-in IDE. Text follows the text-size setting.
const chrome = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'transparent',
    fontSize: 'calc(13.5px * var(--study-font-scale, 1))',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono), ui-monospace, monospace', lineHeight: '1.65' },
  '.cm-content': { padding: '12px 0' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    borderRight: '1px solid var(--color-hairline-tertiary)',
    color: 'var(--color-ink-tertiary)',
  },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--color-surface-2)' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)' },
});

const extensions = [
  javascript(),
  chrome,
  EditorView.contentAttributes.of({ 'aria-label': 'Code editor' }),
];

export default function CodeEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const theme = useResolvedTheme();
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={theme}
      extensions={extensions}
      basicSetup={{ foldGutter: false, searchKeymap: false }}
      height="100%"
      className="h-full"
    />
  );
}
