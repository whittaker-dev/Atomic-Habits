import { useId } from 'react';
import type { LogoId } from './settings';

// The logos you can pick in settings. Each is a gradient tile with a white glyph drawn on a 24×24
// grid. They are plain data so the same drawing renders as a React <svg> in the page and as an SVG
// string for the browser-tab icon.

type Logo = {
  id: LogoId;
  name: string;
  from: string;
  to: string;
  /** Stroked white paths. */
  strokes?: string[];
  /** Filled white paths. */
  fills?: string[];
  /** Filled white circles: [cx, cy, r]. */
  dots?: [number, number, number][];
};

export const LOGOS: readonly Logo[] = [
  {
    id: 'notebook',
    name: 'Notebook',
    from: '#6366f1',
    to: '#a855f7',
    strokes: [
      'M4 5.5c2.7-.8 5.4-.5 8 1.5 2.6-2 5.3-2.3 8-1.5V18c-2.7-.8-5.4-.5-8 1.5-2.6-2-5.3-2.3-8-1.5z',
      'M12 7v12.5',
    ],
  },
  {
    id: 'spark',
    name: 'Spark',
    from: '#f97316',
    to: '#ec4899',
    fills: ['M11 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z'],
    dots: [[18.5, 18.5, 1.8]],
  },
  {
    id: 'graph',
    name: 'Graph',
    from: '#14b8a6',
    to: '#3b82f6',
    strokes: ['M8.3 8l2.6 6.8', 'M15.7 8l-2.6 6.8', 'M8.6 6.5h6.8'],
    dots: [
      [6.5, 6.5, 2.5],
      [17.5, 6.5, 2.5],
      [12, 17.5, 2.5],
    ],
  },
  {
    id: 'prompt',
    name: 'Prompt',
    from: '#27272a',
    to: '#52525b',
    strokes: ['M6 8l4 4-4 4', 'M12.5 16.5H18'],
  },
];

function logoById(id: LogoId): Logo {
  return LOGOS.find((logo) => logo.id === id) ?? LOGOS[0]!;
}

export function LogoMark({ id, size = 32 }: { id: LogoId; size?: number }) {
  const logo = logoById(id);
  const gradientId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={logo.from} />
          <stop offset="1" stopColor={logo.to} />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={`url(#${gradientId})`} />
      <g transform="translate(4 4)">
        {logo.strokes?.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {logo.fills?.map((d) => (
          <path key={d} d={d} fill="white" />
        ))}
        {logo.dots?.map(([cx, cy, r]) => (
          <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} fill="white" />
        ))}
      </g>
    </svg>
  );
}

/** The same drawing as LogoMark, as a data URL for <link rel="icon">. */
export function logoDataUrl(id: LogoId): string {
  const logo = logoById(id);
  const strokes = (logo.strokes ?? [])
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join('');
  const fills = (logo.fills ?? []).map((d) => `<path d="${d}" fill="white"/>`).join('');
  const dots = (logo.dots ?? [])
    .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="white"/>`)
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${logo.from}"/><stop offset="1" stop-color="${logo.to}"/>` +
    `</linearGradient></defs>` +
    `<rect width="32" height="32" rx="8" fill="url(#g)"/>` +
    `<g transform="translate(4 4)">${strokes}${fills}${dots}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
