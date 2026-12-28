import type { Metadata, Viewport } from 'next';
import { FigureStudio } from '@/components/figures/figure-studio';

export const metadata: Metadata = {
  title: 'Bộ sưu tập mô hình 3D',
  description: 'Xoay xem từng món, đổi màu và chất liệu theo ý bạn.',
};

// Chụm hai ngón là để zoom mô hình, không phải phóng to cả trang.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function ModelFigurePage() {
  return <FigureStudio />;
}
