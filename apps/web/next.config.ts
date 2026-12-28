import type { NextConfig } from 'next';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname, '../..'),
  experimental: {
    // Google Fonts thỉnh thoảng trả CSS khác nhau giữa hai lần hỏi. next/font chỉ nhớ CSS trong bộ nhớ
    // của một process, nên nếu server và client build ở hai worker riêng thì tên class có thể lệch nhau
    // và cả web mất font mà build vẫn xanh. Build chung một process để cả hai dùng cùng một bản.
    webpackBuildWorker: false,
  },
  images: {
    // Ảnh tin của /trend-radar. VnExpress chỉ trả ảnh 1200px (URL có chữ ký, không đổi cỡ được),
    // nên để Next thu nhỏ lại thay vì bắt người xem tải vài MB ảnh cho mấy ô thumbnail.
    remotePatterns: [
      { protocol: 'https', hostname: '*.vnecdn.net' },
      { protocol: 'https', hostname: '*.mediacdn.vn' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
      { protocol: 'https', hostname: '*.gstatic.com' },
      // Ảnh địa điểm (Wikipedia) và ảnh khách sạn (TripAdvisor) ở trang Du lịch.
      // Mỗi bên phát ảnh từ vài tên miền con (Wikipedia: upload., thumb.), nên cho cả tên miền.
      { protocol: 'https', hostname: '**.wikimedia.org' },
      { protocol: 'https', hostname: '**.tripadvisor.com' },
      // Ảnh trang Công nghệ: avatar Hugging Face, ảnh giới thiệu và avatar GitHub, ảnh bìa Dev.to.
      { protocol: 'https', hostname: 'cdn-avatars.huggingface.co' },
      { protocol: 'https', hostname: 'opengraph.githubassets.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: '**.dev.to' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/vung-tau-trip',
        destination: '/plan-trip',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
