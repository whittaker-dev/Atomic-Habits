'use client';

import { motion } from 'framer-motion';
import { Fragment, type CSSProperties } from 'react';
import type { Diagram, DiagramNode } from './lessons';

// Diagrams are drawn with plain HTML boxes rather than a charting library: three layouts cover every
// lesson, they reflow on phones, and the text stays selectable. Each one builds itself up the first
// time it scrolls into view — boxes appear in reading order, then the connectors draw in.

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: '0px 0px -60px 0px' };

export function DiagramView({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="rounded-2xl border border-hairline-tertiary bg-surface-1 p-4 sm:p-6">
      {diagram.layout === 'flow' && <Flow steps={diagram.steps} loop={diagram.loop} />}
      {diagram.layout === 'layers' && <Layers layers={diagram.layers} />}
      {diagram.layout === 'hub' && <Hub center={diagram.center} around={diagram.around} />}
      <figcaption className="mt-4 text-center text-[13px] text-ink-tertiary">
        {diagram.caption}
      </figcaption>
    </figure>
  );
}

function Box({ node, strong = false }: { node: DiagramNode; strong?: boolean }) {
  return (
    <div
      className="flex h-full flex-col items-center justify-center rounded-xl border px-2.5 py-3 text-center"
      style={{
        borderColor: `color-mix(in srgb, var(--accent) ${strong ? 70 : 35}%, transparent)`,
        background: `color-mix(in srgb, var(--accent) ${strong ? 18 : 8}%, var(--color-surface-2))`,
      }}
    >
      <span className="text-[13px] font-semibold leading-tight text-ink">{node.label}</span>
      {node.detail && (
        <span className="mt-1 text-[11px] leading-snug text-ink-subtle">{node.detail}</span>
      )}
    </div>
  );
}

function Flow({ steps, loop }: { steps: DiagramNode[]; loop?: string }) {
  const nodeDelay = (i: number) => i * 0.12;
  return (
    <div>
      <div className="flex flex-col items-stretch gap-1 sm:flex-row sm:items-stretch">
        {steps.map((step, i) => (
          <Fragment key={step.label}>
            {i > 0 && (
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.4 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={VIEWPORT}
                transition={{ delay: nodeDelay(i) - 0.04, duration: 0.25 }}
                className="flex shrink-0 items-center justify-center text-[color:var(--accent)]"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="rotate-90 sm:rotate-0"
                >
                  <path
                    d="M4 12h15M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.span>
            )}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ delay: nodeDelay(i), duration: 0.4, ease: EASE }}
              className="min-w-0 flex-1"
            >
              <Box node={step} strong={i === 0} />
            </motion.div>
          </Fragment>
        ))}
      </div>

      {loop && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={VIEWPORT}
          transition={{ delay: nodeDelay(steps.length), duration: 0.4 }}
          className="relative mt-1"
        >
          {/* The return path: a dashed U from under the last box back to the first. */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT}
            transition={{ delay: nodeDelay(steps.length), duration: 0.6, ease: EASE }}
            style={{ originX: 1 } as CSSProperties}
            className="mx-[8%] hidden h-5 rounded-b-xl border-x-2 border-b-2 border-dashed border-[color:color-mix(in_srgb,var(--accent)_55%,transparent)] sm:block"
          />
          <p className="mt-2 flex items-center justify-center gap-1.5 text-[12px] font-medium text-[color:var(--accent)]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {loop}
          </p>
        </motion.div>
      )}
    </div>
  );
}

function Layers({ layers }: { layers: DiagramNode[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {layers.map((layer, i) => (
        <motion.div
          key={layer.label}
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VIEWPORT}
          transition={{ delay: i * 0.1, duration: 0.4, ease: EASE }}
          className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3"
          style={{
            // Deeper layers get a stronger tint, so the stack reads as a foundation.
            borderColor: `color-mix(in srgb, var(--accent) ${25 + i * 10}%, transparent)`,
            background: `color-mix(in srgb, var(--accent) ${5 + i * 4}%, var(--color-surface-2))`,
          }}
        >
          <span className="text-[14px] font-semibold text-ink">{layer.label}</span>
          {layer.detail && (
            <span className="text-right text-[12px] text-ink-subtle">{layer.detail}</span>
          )}
        </motion.div>
      ))}
    </div>
  );
}

function Hub({ center, around }: { center: DiagramNode; around: DiagramNode[] }) {
  // Spread the outer nodes evenly on an ellipse, starting at the top.
  const points = around.map((_, i) => {
    const angle = (i / around.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + 38 * Math.cos(angle), y: 50 + 38 * Math.sin(angle) };
  });

  return (
    <>
      {/* Wide screens: a radial map. */}
      <div className="relative mx-auto hidden aspect-[16/10] w-full max-w-[560px] sm:block">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          {points.map((p, i) => (
            <motion.line
              key={i}
              x1="50"
              y1="50"
              x2={p.x}
              y2={p.y}
              stroke="var(--accent)"
              strokeOpacity={0.45}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={VIEWPORT}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.5, ease: EASE }}
            />
          ))}
        </svg>
        {/* Positioning lives on a plain wrapper: framer-motion writes its own transform, which
            would replace the Tailwind translate that centres the box. */}
        <div className="absolute left-1/2 top-1/2 w-[150px] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <Box node={center} strong />
          </motion.div>
        </div>
        {around.map((node, i) => {
          const p = points[i]!;
          return (
            <div
              key={node.label}
              className="absolute w-[128px] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={VIEWPORT}
                transition={{ delay: 0.45 + i * 0.07, duration: 0.35, ease: EASE }}
              >
                <Box node={node} />
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Phones: the centre on top, the rest in a grid under it. */}
      <div className="sm:hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT}
          className="mx-auto w-2/3"
        >
          <Box node={center} strong />
        </motion.div>
        <div className="mx-auto h-4 w-px bg-[color:color-mix(in_srgb,var(--accent)_50%,transparent)]" />
        <div className="grid grid-cols-2 gap-2">
          {around.map((node, i) => (
            <motion.div
              key={node.label}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ delay: 0.1 + i * 0.06, duration: 0.35, ease: EASE }}
            >
              <Box node={node} />
            </motion.div>
          ))}
        </div>
      </div>
    </>
  );
}
