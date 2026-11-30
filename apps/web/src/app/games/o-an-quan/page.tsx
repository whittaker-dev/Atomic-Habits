import type { Metadata, Viewport } from 'next';
import { OAnQuan } from '@/games/o-an-quan/o-an-quan';

export const metadata: Metadata = {
  title: 'Ô Ăn Quan — Games',
  description: 'Trò ô ăn quan cho hai người trên một máy, bàn gỗ và sỏi 3D.',
};

// Chặn trình duyệt phóng to cả trang khi chụm hai ngón: cử chỉ đó dành cho phóng to bàn 3D.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function OAnQuanPage() {
  return <OAnQuan />;
}
