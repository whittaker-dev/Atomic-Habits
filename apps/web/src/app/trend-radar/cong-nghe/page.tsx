import type { Metadata } from 'next';
import { TechPage } from '@/components/trend-radar/tech';

export const metadata: Metadata = {
  title: 'Công nghệ — TrendRadar VN',
  description:
    'Tin công nghệ Việt Nam, bài đang được bàn nhiều trên Hacker News, repo GitHub và model AI đang nổi.',
};

export default function Page() {
  return <TechPage />;
}
