'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { AiProduct, AiUpdate } from '@/lib/trend-radar/ai-updates';
import type {
  AiModel,
  AiUpdatesFeed,
  DevArticle,
  HnStory,
  Paged,
  Repo,
  TechSource,
} from '@/lib/trend-radar/sources';
import { cn } from '@/lib/utils';
import { FullNewsRow, TimeAgo } from './blocks';
import { useTrendRadar } from './context';
import { clockTime, compactNumber } from './format';
import { ROUTES } from './shell';
import {
  FOCUS,
  IconChip,
  IconComment,
  IconDownload,
  IconHeart,
  FetchMoreButton,
  IconStar,
  LoadMoreButton,
  PageHeader,
  Panel,
  SourceNotice,
  Tabs,
} from './ui';

// Trang /trend-radar/cong-nghe và các danh sách dùng chung với khối Công nghệ ở trang chủ. Mỗi nguồn là một tab
// để không phải cuộn dài (yêu cầu của chủ dự án); thứ tự: cập nhật AI, Hugging Face, Hacker News, GitHub, Dev.to,
// tin tiếng Việt. Hình ảnh lấy từ chính các nguồn (avatar, ảnh giới thiệu repo, ảnh bìa bài viết, favicon) để
// trang không chỉ toàn chữ.

const RETRY = 'Trang sẽ tự thử lại sau ít phút.';

// ---------------------------------------------------------------------------
// Màu theo loại
// ---------------------------------------------------------------------------

type Tone = 'blue' | 'violet' | 'pink' | 'amber' | 'teal' | 'slate';

const TONE_CLASS: Record<Tone, string> = {
  blue: 'bg-[#e8effd] text-[#1749c4]',
  violet: 'bg-[#efe9fd] text-[#5b34c9]',
  pink: 'bg-[#fde8f1] text-[#b0246a]',
  amber: 'bg-[#fdf1e0] text-[#9a5a06]',
  teal: 'bg-[#e1f5f2] text-[#0f7466]',
  slate: 'bg-[#eef1f5] text-[#4b5a75]',
};

/** Tên tiếng Việt và màu cho loại việc của model theo cách Hugging Face phân loại; loại lạ giữ tên gốc. */
const TASKS: Record<string, [string, Tone]> = {
  'text-generation': ['Sinh văn bản', 'blue'],
  'image-text-to-text': ['Hiểu ảnh và chữ', 'violet'],
  'text-to-image': ['Tạo ảnh', 'pink'],
  'image-to-image': ['Sửa ảnh', 'pink'],
  'text-to-video': ['Tạo video', 'pink'],
  'image-to-video': ['Ảnh thành video', 'pink'],
  'text-to-speech': ['Chữ thành giọng nói', 'amber'],
  'text-to-audio': ['Tạo âm thanh', 'amber'],
  'automatic-speech-recognition': ['Nhận dạng giọng nói', 'amber'],
  'feature-extraction': ['Embedding', 'teal'],
  'sentence-similarity': ['So sánh câu', 'teal'],
  'any-to-any': ['Đa phương thức', 'violet'],
  translation: ['Dịch', 'blue'],
};

function TaskChip({ task }: { task: string | null }) {
  if (!task) return null;
  const [label, tone] = TASKS[task] ?? [task, 'slate' as Tone];
  return (
    <span
      className={cn(
        'inline-block rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold',
        TONE_CLASS[tone],
      )}
    >
      {label}
    </span>
  );
}

/** Màu ngôn ngữ theo bảng màu GitHub dùng (linguist), cho chấm màu cạnh tên ngôn ngữ. */
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Rust: '#dea584',
  Go: '#00add8',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Shell: '#89e051',
  HTML: '#e34c26',
  Zig: '#ec915c',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Dart: '#00b4ab',
};

function Avatar({ src, name, size }: { src: string | null; name: string; size: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-[color:var(--tr-blue-wash)] text-[13px] font-bold uppercase text-[color:var(--tr-blue-deep)]"
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image src={src} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        name.slice(0, 2)
      )}
    </span>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 tabular-nums" title={label}>
      {icon}
      {compactNumber(value)}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Hugging Face
// ---------------------------------------------------------------------------

function splitId(id: string): [string, string] {
  const [owner, name] = id.includes('/') ? id.split('/') : ['', id];
  return [owner ?? '', name ?? id];
}

function ModelSpotlight({ model, rank }: { model: AiModel; rank: number }) {
  const [owner, name] = splitId(model.id);
  return (
    <li>
      <a
        href={model.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'group flex h-full flex-col rounded-2xl border border-[color:var(--tr-line)] bg-[linear-gradient(160deg,#ffffff_0%,#f3f7ff_100%)] p-4 transition-[border-color,box-shadow] hover:border-[color:var(--tr-blue)] hover:shadow-[0_8px_24px_-12px_rgba(31,98,240,0.35)]',
          FOCUS,
        )}
      >
        <span className="flex items-start justify-between gap-3">
          <Avatar src={model.avatar} name={owner || name} size={48} />
          <span className="rounded-full bg-[color:var(--tr-ink)] px-2 py-0.5 text-[12px] font-bold tabular-nums text-white">
            #{rank}
          </span>
        </span>
        <span className="mt-3 block text-[12.5px] text-[color:var(--tr-ink-faint)]">{owner}</span>
        <span className="block break-words text-[18px] font-bold leading-tight tracking-[-0.01em] text-[color:var(--tr-ink)] group-hover:text-[color:var(--tr-blue-deep)]">
          {name}
        </span>
        <span className="mt-2">
          <TaskChip task={model.task} />
        </span>
        <span className="mt-auto flex items-center gap-4 pt-4 text-[13px] text-[color:var(--tr-ink-soft)]">
          <Stat icon={<IconHeart />} value={model.likes} label="lượt thích" />
          <Stat icon={<IconDownload />} value={model.downloads} label="lượt tải" />
          {model.createdAt && (
            <TimeAgo
              iso={model.createdAt}
              className="text-[12.5px] text-[color:var(--tr-ink-faint)]"
            />
          )}
        </span>
      </a>
    </li>
  );
}

/** Danh sách model dạng dòng có avatar; `startRank` để đánh số tiếp khi chia nhiều cột. */
export function ModelList({
  models,
  startRank = 1,
  columns = false,
}: {
  models: AiModel[];
  startRank?: number;
  /** Xếp thành 3 cột trên màn hình rộng (đọc theo hàng) thay vì một cột */
  columns?: boolean;
}) {
  return (
    <ol
      className={cn('-mx-2', columns ? 'grid grid-cols-1 gap-x-6 md:grid-cols-3' : 'flex flex-col')}
      start={startRank}
    >
      {models.map((m, i) => {
        const [owner, name] = splitId(m.id);
        return (
          <li key={m.id}>
            <a
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[color:var(--tr-ground)]',
                FOCUS,
              )}
            >
              <span className="w-5 shrink-0 text-right text-[13px] font-semibold tabular-nums text-[color:var(--tr-ink-faint)]">
                {startRank + i}
              </span>
              <Avatar src={m.avatar} name={owner || name} size={36} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-semibold text-[color:var(--tr-ink)]">
                  {name}
                </span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-[color:var(--tr-ink-faint)]">
                  {owner && <span className="truncate">{owner}</span>}
                  <TaskChip task={m.task} />
                  <Stat icon={<IconHeart />} value={m.likes} label="lượt thích" />
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Hacker News
// ---------------------------------------------------------------------------

function SiteIcon({ domain }: { domain: string | null }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[color:var(--tr-line)] bg-white">
      {domain ? (
        // eslint-disable-next-line @next/next/no-img-element -- favicon 32px của trang gốc, tối ưu ảnh của Next không giúp thêm
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
          alt=""
          width={18}
          height={18}
          loading="lazy"
        />
      ) : (
        <span className="text-[10px] font-bold text-[#ff6600]">HN</span>
      )}
    </span>
  );
}

export function HackerNewsList({
  items,
  limit,
  startRank = 1,
  columns = false,
}: {
  items: HnStory[];
  limit: number;
  startRank?: number;
  /** Xếp thành 2 cột trên màn hình rộng (đọc theo hàng) thay vì một cột */
  columns?: boolean;
}) {
  return (
    <ol
      className={cn('-mx-2', columns ? 'grid grid-cols-1 gap-x-6 lg:grid-cols-2' : 'flex flex-col')}
      start={startRank}
    >
      {items.slice(0, limit).map((h, i) => (
        <li
          key={h.id}
          className="flex items-start gap-3 rounded-xl px-2 py-2.5 hover:bg-[color:var(--tr-ground)]"
        >
          <span className="w-5 shrink-0 pt-2 text-right text-[13px] font-semibold tabular-nums text-[color:var(--tr-ink-faint)]">
            {startRank + i}
          </span>
          <SiteIcon domain={h.domain} />
          <div className="min-w-0 flex-1">
            <a
              href={h.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'line-clamp-2 rounded text-[14.5px] font-medium leading-snug text-[color:var(--tr-ink)] hover:text-[color:var(--tr-blue-deep)]',
                FOCUS,
              )}
            >
              {h.title}
            </a>
            <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[color:var(--tr-ink-faint)]">
              <span className="rounded-md bg-[#e6f4ea] px-1.5 py-0.5 text-[12px] font-bold tabular-nums text-[color:var(--tr-up)]">
                {h.points.toLocaleString('vi-VN')} điểm
              </span>
              <a
                href={h.discussionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center gap-1 rounded tabular-nums hover:underline',
                  FOCUS,
                )}
              >
                <IconComment />
                {h.comments.toLocaleString('vi-VN')}
                <span className="sr-only"> bình luận</span>
              </a>
              {h.domain && <span className="truncate">{h.domain}</span>}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// GitHub
// ---------------------------------------------------------------------------

function RepoCard({ repo }: { repo: Repo }) {
  const [owner] = repo.name.split('/');
  return (
    <li>
      <a
        href={repo.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-2xl border border-[color:var(--tr-line)] bg-white transition-[border-color,box-shadow] hover:border-[color:var(--tr-blue)] hover:shadow-[0_8px_24px_-12px_rgba(14,26,51,0.25)]',
          FOCUS,
        )}
      >
        {/* Ảnh GitHub tự vẽ cho repo đã có tên, mô tả và số liệu; phần dưới chỉ thêm những gì ảnh không có. */}
        <span className="relative block aspect-[2/1] bg-[color:var(--tr-ground)]">
          <Image
            src={repo.image}
            alt={`${repo.name}: ${repo.description ?? 'repo trên GitHub'}`}
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 100vw"
            className="object-cover"
          />
        </span>
        <span className="flex items-center gap-2.5 border-t border-[color:var(--tr-line)] px-3.5 py-3 text-[12.5px] text-[color:var(--tr-ink-soft)]">
          {repo.ownerAvatar && (
            <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full">
              <Image src={repo.ownerAvatar} alt="" fill sizes="20px" className="object-cover" />
            </span>
          )}
          <span className="min-w-0 flex-1 truncate">{owner}</span>
          <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-[color:var(--tr-ink)]">
            <IconStar />
            {compactNumber(repo.stars)}
          </span>
          {repo.language && (
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: LANGUAGE_COLORS[repo.language] ?? '#9aa5b8' }}
              />
              {repo.language}
            </span>
          )}
        </span>
      </a>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Dev.to
// ---------------------------------------------------------------------------

function DevCard({ article }: { article: DevArticle }) {
  return (
    <li>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-2xl border border-[color:var(--tr-line)] bg-white transition-[border-color,box-shadow] hover:border-[color:var(--tr-blue)] hover:shadow-[0_8px_24px_-12px_rgba(14,26,51,0.25)]',
          FOCUS,
        )}
      >
        <span className="relative block aspect-[2/1] overflow-hidden bg-[linear-gradient(135deg,#e8effd_0%,#efe9fd_100%)]">
          {article.cover ? (
            <Image
              src={article.cover}
              alt=""
              fill
              sizes="(min-width: 1280px) 380px, (min-width: 768px) 45vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center px-6 text-center text-[15px] font-semibold text-[color:var(--tr-blue-deep)]">
              {article.tags
                .slice(0, 2)
                .map((t) => `#${t}`)
                .join(' ') || 'Dev.to'}
            </span>
          )}
        </span>
        <span className="flex flex-1 flex-col p-3.5">
          <span className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-[color:var(--tr-ink)] group-hover:text-[color:var(--tr-blue-deep)]">
            {article.title}
          </span>
          <span className="mt-1 truncate text-[12.5px] text-[color:var(--tr-ink-faint)]">
            {article.author} · {article.readingMinutes} phút đọc
          </span>
          {article.tags.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1">
              {article.tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-[color:var(--tr-ground)] px-1.5 py-0.5 text-[11.5px] text-[color:var(--tr-ink-soft)]"
                >
                  #{t}
                </span>
              ))}
            </span>
          )}
          <span className="mt-auto flex items-center gap-4 pt-3 text-[12.5px] text-[color:var(--tr-ink-soft)]">
            <Stat icon={<IconHeart />} value={article.reactions} label="lượt thích" />
            <Stat icon={<IconComment />} value={article.comments} label="bình luận" />
            <TimeAgo
              iso={article.publishedAt}
              className="text-[12.5px] text-[color:var(--tr-ink-faint)]"
            />
          </span>
        </span>
      </a>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Cập nhật AI: Claude, Devin, Codex
// ---------------------------------------------------------------------------

const PRODUCTS: readonly { id: AiProduct; label: string; tone: Tone }[] = [
  { id: 'claude', label: 'Claude', tone: 'amber' },
  { id: 'devin', label: 'Devin', tone: 'teal' },
  { id: 'codex', label: 'Codex', tone: 'slate' },
];

const UPDATES_PAGE = 12;

function UpdateRow({ update }: { update: AiUpdate }) {
  const product = PRODUCTS.find((p) => p.id === update.product);
  return (
    <li>
      <a
        href={update.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'flex h-full flex-col gap-1.5 rounded-xl px-3 py-3 transition-colors hover:bg-[color:var(--tr-ground)]',
          FOCUS,
        )}
      >
        <span className="flex flex-wrap items-center gap-2">
          {product && (
            <span
              className={cn(
                'rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold',
                TONE_CLASS[product.tone],
              )}
            >
              {product.label}
            </span>
          )}
          {update.version && (
            <span className="rounded-md border border-[color:var(--tr-line-strong)] px-1.5 py-0.5 text-[11.5px] font-medium text-[color:var(--tr-ink-soft)]">
              Bản phát hành
            </span>
          )}
          <TimeAgo iso={update.publishedAt} className="text-[color:var(--tr-ink-faint)]" />
        </span>
        <span className="line-clamp-2 text-[15px] font-semibold leading-snug text-[color:var(--tr-ink)]">
          {update.title}
        </span>
        {update.highlights.length > 0 && (
          <ul className="flex flex-col gap-0.5 text-[13.5px] leading-relaxed text-[color:var(--tr-ink-soft)]">
            {update.highlights.map((h) => (
              <li key={h} className="flex gap-1.5">
                <span aria-hidden className="text-[color:var(--tr-ink-faint)]">
                  •
                </span>
                <span className="line-clamp-2">{h}</span>
              </li>
            ))}
          </ul>
        )}
      </a>
    </li>
  );
}

function AiUpdatesPanel({ feed }: { feed: AiUpdatesFeed }) {
  const [product, setProduct] = useState<AiProduct | 'all'>('all');
  const [limit, setLimit] = useState(UPDATES_PAGE);
  const items = product === 'all' ? feed.items : feed.items.filter((u) => u.product === product);
  const failed = PRODUCTS.filter(
    (p) => feed.failed.includes(p.id) && (product === 'all' || product === p.id),
  );
  const chips = [
    { id: 'all' as const, label: 'Tất cả', count: feed.items.length },
    ...PRODUCTS.map((p) => ({
      id: p.id,
      label: p.label,
      count: feed.items.filter((u) => u.product === p.id).length,
    })),
  ];

  return (
    <Panel id="cap-nhat-ai" title="Cập nhật mới của Claude, Devin, Codex" icon={<IconChip />}>
      {feed.error ? (
        <SourceNotice>
          {feed.error} {RETRY}
        </SourceNotice>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo sản phẩm">
            {chips.map((c) => {
              const active = c.id === product;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setProduct(c.id);
                    setLimit(UPDATES_PAGE);
                  }}
                  className={cn(
                    'h-8 rounded-full border px-3 text-[13px] font-medium transition-colors',
                    active
                      ? 'border-[color:var(--tr-blue)] bg-[color:var(--tr-blue)] text-white'
                      : 'border-[color:var(--tr-line)] bg-white text-[color:var(--tr-ink-soft)] hover:border-[color:var(--tr-blue)] hover:text-[color:var(--tr-blue-deep)]',
                    FOCUS,
                  )}
                >
                  {c.label} <span className="tabular-nums opacity-75">{c.count}</span>
                </button>
              );
            })}
          </div>
          {failed.length > 0 && (
            <p className="mb-2 text-[12.5px] text-[color:var(--tr-red)]">
              Chưa tải được đủ cập nhật của {failed.map((p) => p.label).join(', ')} lúc này. {RETRY}
            </p>
          )}
          {items.length === 0 ? (
            <SourceNotice>Không có cập nhật nào trong 30 ngày qua.</SourceNotice>
          ) : (
            <>
              <ul className="-mx-3 grid grid-cols-1 lg:grid-cols-2 lg:gap-x-4">
                {items.slice(0, limit).map((u) => (
                  <UpdateRow key={u.id} update={u} />
                ))}
              </ul>
              {items.length > limit && (
                <LoadMoreButton
                  remaining={Math.min(UPDATES_PAGE, items.length - limit)}
                  onClick={() => setLimit(limit + UPDATES_PAGE)}
                />
              )}
            </>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-[color:var(--tr-ink-faint)]">
            Nguồn: changelog chính thức của từng hãng (claude.com/changelog, bản phát hành Claude
            Code trên GitHub, ghi chú phát hành Devin, changelog Codex), 30 ngày gần nhất, bỏ bản
            thử nghiệm. Bài bằng tiếng Anh.
          </p>
        </>
      )}
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// Trang
// ---------------------------------------------------------------------------

const SECTIONS = [
  { id: 'ai', label: 'Cập nhật AI' },
  { id: 'models', label: 'Model AI' },
  { id: 'hn', label: 'Hacker News' },
  { id: 'github', label: 'GitHub' },
  { id: 'devto', label: 'Dev.to' },
  { id: 'vn', label: 'Tin Việt Nam' },
] as const;

type Section = (typeof SECTIONS)[number]['id'];

const NEWS_PAGE = 10;

/**
 * Danh sách có phân trang: bắt đầu từ trang 1 đã tải sẵn ở layout, nút "Xem thêm" gọi route của server lấy trang
 * kế theo mã `next` rồi nối vào, bỏ mục trùng (bảng xếp hạng có thể đổi giữa hai lần tải).
 */
function usePaged<T>(initial: Paged<T>, source: TechSource, keyOf: (item: T) => string) {
  const [items, setItems] = useState(initial.items);
  const [next, setNext] = useState(initial.next);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    if (!next || loading) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ nguon: source, tiep: next });
      const res = await fetch(`${ROUTES.tech}/them?${params}`);
      const page = (await res.json()) as Paged<T>;
      if (!res.ok || page.error) throw new Error(page.error ?? `HTTP ${res.status}`);
      setItems((prev) => {
        const seen = new Set(prev.map(keyOf));
        return [...prev, ...page.items.filter((item) => !seen.has(keyOf(item)))];
      });
      setNext(page.next);
    } catch {
      setError('Không tải thêm được lúc này, thử lại sau ít phút.');
    } finally {
      setLoading(false);
    }
  }

  return { items, hasMore: Boolean(next), loading, error, loadMore };
}

function MoreFromSource({
  paged,
  shown,
}: {
  paged: { hasMore: boolean; loading: boolean; error: string | null; loadMore: () => void };
  shown: number;
}) {
  return (
    <div className="mt-4 flex flex-col items-center gap-1.5">
      {paged.hasMore ? (
        <FetchMoreButton loading={paged.loading} onClick={paged.loadMore} />
      ) : (
        <p className="text-[12.5px] text-[color:var(--tr-ink-faint)]">Đã hiện hết {shown} mục.</p>
      )}
      {paged.error && <p className="text-[12.5px] text-[color:var(--tr-red)]">{paged.error}</p>}
    </div>
  );
}

export function TechPage() {
  const { data } = useTrendRadar();
  const { news } = data.tech;
  const [newsLimit, setNewsLimit] = useState(NEWS_PAGE);
  const models = usePaged(data.tech.models, 'hf', (m) => m.id);
  const hackerNews = usePaged(data.tech.hackerNews, 'hn', (h) => h.id);
  const repos = usePaged(data.tech.repos, 'github', (r) => r.url);
  const devto = usePaged(data.tech.devto, 'devto', (a) => String(a.id));
  // Các danh sách phân trang giữ ở đây chứ không trong từng tab, để đổi tab rồi quay lại không mất mục đã tải thêm.
  const [section, setSection] = useState<Section>('ai');

  return (
    <>
      <PageHeader
        icon={<IconChip />}
        title="Công nghệ"
        description={
          <>
            Cập nhật AI mới, model AI, chuyện dân kỹ thuật đang bàn, dự án mã nguồn mở và bài lập
            trình đang nổi · cập nhật lúc{' '}
            <time dateTime={data.fetchedAt} className="tabular-nums">
              {clockTime(data.fetchedAt)}
            </time>
          </>
        }
      />
      <div className="mb-4">
        <Tabs label="Mục công nghệ" tabs={SECTIONS} value={section} onChange={setSection} />
      </div>
      <div role="tabpanel">
        {section === 'ai' && <AiUpdatesPanel feed={data.tech.aiUpdates} />}

        {section === 'models' && (
          <Panel id="model-ai" title="Model AI đang thịnh hành" icon={<IconChip />}>
            {data.tech.models.error || models.items.length === 0 ? (
              <SourceNotice>
                {data.tech.models.error ?? 'Hugging Face chưa trả về model nào.'} {RETRY}
              </SourceNotice>
            ) : (
              <>
                <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {models.items.slice(0, 3).map((m, i) => (
                    <ModelSpotlight key={m.id} model={m} rank={i + 1} />
                  ))}
                </ol>
                <div className="mt-4">
                  <ModelList models={models.items.slice(3)} startRank={4} columns />
                </div>
                <MoreFromSource paged={models} shown={models.items.length} />
                <p className="mt-3 text-[12px] text-[color:var(--tr-ink-faint)]">
                  Nguồn: Hugging Face, xếp theo mức thịnh hành của chính Hugging Face.
                </p>
              </>
            )}
          </Panel>
        )}

        {section === 'hn' && (
          <Panel id="hacker-news" title="Dân kỹ thuật đang bàn gì" icon={<IconChip />}>
            {data.tech.hackerNews.error || hackerNews.items.length === 0 ? (
              <SourceNotice>
                {data.tech.hackerNews.error ?? 'Chưa có bài nào đủ 10 điểm trong 24 giờ qua.'}{' '}
                {RETRY}
              </SourceNotice>
            ) : (
              <>
                <HackerNewsList items={hackerNews.items} limit={hackerNews.items.length} columns />
                <MoreFromSource paged={hackerNews} shown={hackerNews.items.length} />
                <p className="mt-3 text-[12px] leading-relaxed text-[color:var(--tr-ink-faint)]">
                  Nguồn: Hacker News, các bài đăng trong 24 giờ qua có từ 10 điểm (điểm do người đọc
                  bình chọn). Bài bằng tiếng Anh.
                </p>
              </>
            )}
          </Panel>
        )}

        {section === 'github' && (
          <Panel id="github" title="Dự án mã nguồn mở đang nổi" icon={<IconChip />}>
            {data.tech.repos.error || repos.items.length === 0 ? (
              <SourceNotice>
                {data.tech.repos.error ?? 'GitHub chưa trả về repo nào.'} {RETRY}
              </SourceNotice>
            ) : (
              <>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {repos.items.map((r) => (
                    <RepoCard key={r.url} repo={r} />
                  ))}
                </ul>
                <MoreFromSource paged={repos} shown={repos.items.length} />
                <p className="mt-3 text-[12px] text-[color:var(--tr-ink-faint)]">
                  Nguồn: GitHub, các repo tạo trong 7 ngày qua, nhiều sao nhất trước.
                </p>
              </>
            )}
          </Panel>
        )}

        {section === 'devto' && (
          <Panel id="devto" title="Bài lập trình được thích nhất tuần" icon={<IconChip />}>
            {data.tech.devto.error || devto.items.length === 0 ? (
              <SourceNotice>
                {data.tech.devto.error ?? 'Dev.to chưa trả về bài nào.'} {RETRY}
              </SourceNotice>
            ) : (
              <>
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {devto.items.map((a) => (
                    <DevCard key={a.id} article={a} />
                  ))}
                </ul>
                <MoreFromSource paged={devto} shown={devto.items.length} />
                <p className="mt-3 text-[12px] text-[color:var(--tr-ink-faint)]">
                  Nguồn: Dev.to, bài được thích nhiều nhất trong 7 ngày qua. Bài bằng tiếng Anh.
                </p>
              </>
            )}
          </Panel>
        )}

        {section === 'vn' && (
          <Panel id="tin-cong-nghe" title="Tin công nghệ Việt Nam" icon={<IconChip />}>
            {news.error || news.items.length === 0 ? (
              <SourceNotice>
                {news.error ?? 'Chưa có tin công nghệ.'} {RETRY}
              </SourceNotice>
            ) : (
              <>
                <ul className="-mx-1 grid divide-y divide-[color:var(--tr-line)] lg:grid-cols-2 lg:gap-x-6 lg:divide-y-0">
                  {news.items.slice(0, newsLimit).map((item) => (
                    <FullNewsRow key={item.id} item={item} />
                  ))}
                </ul>
                {news.items.length > newsLimit && (
                  <LoadMoreButton
                    remaining={Math.min(NEWS_PAGE, news.items.length - newsLimit)}
                    onClick={() => setNewsLimit(newsLimit + NEWS_PAGE)}
                  />
                )}
                <p className="mt-3 text-[12px] text-[color:var(--tr-ink-faint)]">
                  Nguồn: GenK, Tinh tế, VnExpress Số hoá.
                </p>
              </>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}
