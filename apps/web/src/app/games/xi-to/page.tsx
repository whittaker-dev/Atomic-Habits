import type { Metadata, Viewport } from 'next';
import { XiTo } from '@/games/xi-to/xi-to';

export const metadata: Metadata = {
  title: 'Xì Tố — Games',
  description:
    'Xì Tố 3D cho hai người online: bài năm lá, tố theo úp, thua khi lật bài thì bóp cò khẩu súng sáu ổ.',
};

// Chặn zoom bằng hai ngón để chạm vào bàn không làm phóng to trang.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function XiToPage() {
  return <XiTo />;
}
