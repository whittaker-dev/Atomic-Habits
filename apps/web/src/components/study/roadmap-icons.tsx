'use client';

import { motion } from 'framer-motion';

// Line illustrations for roadmap stages, drawn on a 48×48 grid. Every shape is a single stroked
// path (circles and rounded boxes included), so each one can be "drawn in" with pathLength when it
// scrolls into view.

function circle(cx: number, cy: number, r: number) {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

function box(x: number, y: number, w: number, h: number, r = 4) {
  return (
    `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}` +
    `a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}` +
    `v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
  );
}

export const ROADMAP_ICONS = {
  globe: [
    circle(24, 24, 15),
    'M9 24h30',
    'M24 9c-5 4.5-7 9.5-7 15s2 10.5 7 15',
    'M24 9c5 4.5 7 9.5 7 15s-2 10.5-7 15',
  ],
  document: ['M14 7h14l8 8v26H14z', 'M28 7v8h8', 'M21 24l-4 4 4 4', 'M28 24l4 4-4 4'],
  palette: [
    'M24 8C15 8 8 15 8 23.5S14.5 40 22 40c2.5 0 3.5-1.5 3.5-3.2 0-2.3-1.8-2.8-1.8-4.8 0-1.6 1.3-3 3.3-3H31c5 0 9-3.4 9-8.5C40 13.5 33 8 24 8z',
    circle(16, 22, 2),
    circle(21, 15, 2),
    circle(29, 15, 2),
  ],
  braces: [
    'M18 9c-4 0-5 2-5 5v5c0 2.5-1.5 5-4 5 2.5 0 4 2.5 4 5v5c0 3 1 5 5 5',
    'M30 9c4 0 5 2 5 5v5c0 2.5 1.5 5 4 5-2.5 0-4 2.5-4 5v5c0 3-1 5-5 5',
    'M21 29l6-10',
  ],
  branch: [
    circle(15, 11, 4),
    circle(15, 37, 4),
    circle(33, 17, 4),
    'M15 15v18',
    'M33 21v1c0 5-4 7-9 8l-5 1.5',
  ],
  type: [box(10, 10, 28, 28, 5), 'M17 21h12', 'M23 21v12'],
  blocks: [
    box(8, 10, 13, 13, 3),
    box(27, 10, 13, 13, 3),
    box(8, 27, 13, 13, 3),
    'M33.5 26l6.5 6.5-6.5 6.5-6.5-6.5z',
  ],
  sync: ['M38 20a15 15 0 0 0-27-5', 'M11 9v6h6', 'M10 28a15 15 0 0 0 27 5', 'M37 39v-6h-6'],
  shield: ['M24 7l14 5v11c0 9-6 15-14 18-8-3-14-9-14-18V12z', 'M17 24l5 5 9-10'],
  rocket: [
    'M24 6c7 5 10 13 8 22l-4 6h-8l-4-6c-2-9 1-17 8-22z',
    circle(24, 19, 3),
    'M16 28l-5 5 1 5 6-3',
    'M32 28l5 5-1 5-6-3',
    'M21 38c0 2 1 4 3 5 2-1 3-3 3-5',
  ],
  terminal: [box(7, 10, 34, 28, 4), 'M15 20l5 4-5 4', 'M24 29h9'],
  container: ['M8 17l16-8 16 8v15l-16 8-16-8z', 'M8 17l16 8 16-8', 'M24 25v15'],
  database: [
    'M10 12c0-3 6-5 14-5s14 2 14 5-6 5-14 5-14-2-14-5z',
    'M10 12v24c0 3 6 5 14 5s14-2 14-5V12',
    'M10 24c0 3 6 5 14 5s14-2 14-5',
  ],
  plug: ['M18 6v8', 'M30 6v8', 'M13 14h22v8a11 11 0 0 1-22 0z', 'M24 33v9'],
  bolt: ['M27 5L11 27h12l-3 16 17-23H25z'],
  queue: [
    box(5, 15, 10, 12, 2),
    box(19, 15, 10, 12, 2),
    box(33, 15, 10, 12, 2),
    'M7 36h33',
    'M36 32l4 4-4 4',
  ],
  layers: ['M24 8l16 8-16 8-16-8z', 'M8 24l16 8 16-8', 'M8 32l16 8 16-8'],
  cloud: [
    'M15 36h19a8 8 0 0 0 1-16 11 11 0 0 0-21-2 9 9 0 0 0 1 18z',
    'M24 31v-9',
    'M20 26l4-4 4 4',
  ],
  split: [box(6, 10, 36, 28, 4), 'M24 10v28', 'M11 17h8', 'M11 22h5', 'M29 17h8', 'M29 22h5'],
  link: ['M20 28l8-8', 'M22 14l3-3a7 7 0 0 1 10 10l-3 3', 'M26 34l-3 3a7 7 0 0 1-10-10l3-3'],
  trend: ['M7 38h34', 'M10 32l9-9 6 6 12-13', 'M30 16h7v7'],
} satisfies Record<string, string[]>;

export type RoadmapIconId = keyof typeof ROADMAP_ICONS;

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The stage illustration on an accent-tinted tile. With `draw`, its strokes are drawn in one after
 * another the first time it scrolls into view.
 */
export function StageArt({
  icon,
  size = 56,
  draw = true,
}: {
  icon: RoadmapIconId;
  size?: number;
  draw?: boolean;
}) {
  const paths = ROADMAP_ICONS[icon];
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-2xl bg-[color:color-mix(in_srgb,var(--accent)_12%,transparent)] text-[color:var(--accent)]"
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 48 48" fill="none">
        {paths.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={draw ? { pathLength: 0, opacity: 0 } : false}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, margin: '0px 0px -60px 0px' }}
            transition={{
              pathLength: { duration: 0.7, delay: 0.15 + i * 0.12, ease: EASE },
              opacity: { duration: 0.1, delay: 0.15 + i * 0.12 },
            }}
          />
        ))}
      </svg>
    </span>
  );
}
