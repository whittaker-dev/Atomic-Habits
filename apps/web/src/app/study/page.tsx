import type { Metadata } from 'next';
import { Notebook } from '@/components/study/notebook';

export const metadata: Metadata = {
  title: 'Engineering Study',
  description:
    'Private lessons on AI engineering, design systems, software architecture, and data structures and algorithms.',
  // Private page: keep it out of search engines.
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Notebook />;
}
