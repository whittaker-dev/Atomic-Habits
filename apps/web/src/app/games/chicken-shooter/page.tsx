import type { Metadata, Viewport } from 'next';
import { ChickenShooter } from '@/games/chicken-shooter/chicken-shooter';

export const metadata: Metadata = {
  title: 'Chicken Shooter Online — Games',
  description: 'Gà phi công bắn đàn gà côn đồ ngoài vũ trụ, một mình hoặc cùng bạn.',
};

// Chặn phóng to cả trang khi chạm hai ngón: kéo ngón tay là để lái phi thuyền.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function ChickenShooterPage() {
  return <ChickenShooter />;
}
