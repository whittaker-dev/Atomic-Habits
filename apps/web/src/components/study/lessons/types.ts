// Shared lesson format. Each track's content lives in its own file in this folder
// (ai.ts, design.ts, architecture.ts); the UI only reads it through the types below.
//
// In every text string, a span between two backticks (`like this`) renders as inline code.
// No other formatting is supported: no markdown, no HTML.

/** One box in a diagram. */
export type DiagramNode = {
  label: string;
  /** Optional short line under the label (a few words). */
  detail?: string;
};

export type Diagram =
  /** Steps left to right (top to bottom on phones), joined by arrows. 3–6 steps. */
  | {
      kind: 'diagram';
      layout: 'flow';
      caption: string;
      steps: DiagramNode[];
      /** If set, draws an arrow from the last step back to the first, labelled with this text. */
      loop?: string;
    }
  /** Stacked layers, first item drawn on top. 3–5 layers. */
  | { kind: 'diagram'; layout: 'layers'; caption: string; layers: DiagramNode[] }
  /** One centre node with related nodes around it. 3–6 around. */
  | {
      kind: 'diagram';
      layout: 'hub';
      caption: string;
      center: DiagramNode;
      around: DiagramNode[];
    };

export type Block =
  /** A paragraph. */
  | { kind: 'p'; text: string }
  /** A sub-heading inside the lesson. */
  | { kind: 'h'; text: string }
  /** A bullet list. */
  | { kind: 'list'; items: string[] }
  /** A code block. lang is only shown as a label (ts, python, json, css, sql, bash, text). */
  | { kind: 'code'; lang: string; code: string }
  /** A callout: tip, common mistake, or misconception. */
  | { kind: 'note'; text: string }
  /** A small comparison table. */
  | { kind: 'table'; head: string[]; rows: string[][] }
  /** A concrete real-world example: a named company/product or a realistic scenario. */
  | { kind: 'example'; title: string; text: string }
  | Diagram;

export type InterviewQuestion = {
  question: string;
  /** How a strong candidate would answer, 60–150 words. */
  answer: string;
};

export type Lesson = {
  /** Used in the URL: lowercase ASCII words joined by hyphens. */
  slug: string;
  title: string;
  /** One sentence: what you will understand after this lesson. */
  summary: string;
  blocks: Block[];
  /** 3–5 short points, shown at the end of the lesson. */
  takeaways: string[];
  /** 3–4 questions an interviewer might ask on this topic. */
  interview: InterviewQuestion[];
};

export type Resource = {
  label: string;
  note: string;
  href: string;
};

export type Track = {
  id: 'ai' | 'design' | 'architecture';
  name: string;
  tagline: string;
  /** The track's accent colour, set as the CSS variable --accent. */
  accent: string;
  lessons: Lesson[];
  resources: Resource[];
};
