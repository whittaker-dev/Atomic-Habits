import { NextResponse, type NextRequest } from 'next/server';
import { loadTechPage, type TechSource } from '@/lib/trend-radar/sources';

// Trang kế tiếp của một nguồn trên trang Công nghệ, cho nút "Xem thêm". Đi qua server để mọi lời gọi nguồn ngoài
// nằm chung một chỗ (sources.ts) và mỗi trang được cache như dữ liệu chung.
const SOURCES: readonly TechSource[] = ['hn', 'github', 'hf', 'devto'];

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get('nguon') as TechSource | null;
  const next = request.nextUrl.searchParams.get('tiep') ?? '';
  const task = source && SOURCES.includes(source) ? loadTechPage(source, next) : null;
  if (!task) {
    return NextResponse.json(
      { items: [], next: null, error: 'Yêu cầu không hợp lệ.' },
      { status: 400 },
    );
  }
  const page = await task;
  return NextResponse.json(page, { status: page.error ? 502 : 200 });
}
