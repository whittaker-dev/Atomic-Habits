'use client';

import { javascript } from '@codemirror/lang-javascript';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';

// The practice editor. It is its own module so practice-view can load it with next/dynamic:
// CodeMirror is the heaviest thing on /study and only the practice screen needs it.

// One Dark supplies the syntax colours; this only swaps its chrome for the page's own surfaces so
// the editor sits inside the panel instead of looking like a pasted-in VS Code window.
const chrome = EditorView.theme(
  {
    '&': { height: '100%', backgroundColor: 'transparent', fontSize: '13.5px' },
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
  },
  { dark: true },
);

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
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme="dark"
      extensions={extensions}
      basicSetup={{ foldGutter: false, searchKeymap: false }}
      height="100%"
      className="h-full"
    />
  );
}
