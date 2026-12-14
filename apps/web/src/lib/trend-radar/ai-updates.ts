// Đọc changelog chính thức của các trợ lý lập trình AI mà chủ dự án theo dõi: Claude, Devin, Codex. Mỗi hãng viết
// changelog một kiểu (RSS chỉ có tiêu đề, Atom của GitHub, RSS mỗi ngày một mục gồm nhiều tính năng, Markdown hoặc
// HTML trong cùng một feed), nên mỗi nguồn một hàm đọc, cùng trả về AiUpdate. Việc tải nằm ở sources.ts.

import { blocks, stripHtml, tagText, toIso } from './rss';

export type AiProduct = 'claude' | 'devin' | 'codex';

export type AiUpdate = {
  id: string;
  product: AiProduct;
  title: string;
  url: string;
  /** Số phiên bản với bản phát hành CLI, ví dụ "2.1.346"; null với tin tính năng */
  version: string | null;
  /** Vài ý chính, tối đa 3; rỗng khi nguồn chỉ có tiêu đề */
  highlights: string[];
  /** ISO 8601 */
  publishedAt: string;
};

const MAX_HIGHLIGHTS = 3;

/** Bản thử nghiệm (alpha, nightly...) ra nhiều lần mỗi ngày và hay đổi; chỉ giữ bản chính thức. */
const PRERELEASE = /-(alpha|beta|rc|nightly|preview)/i;

/** Bỏ dãy số PR GitHub gắn cuối ý, ví dụ "(#66558, #66567)". */
function withoutPrRefs(text: string): string {
  return text.replace(/\s*\(\s*#\d+(?:\s*,\s*#\d+)*\s*\)/g, '').trim();
}

/** Chữ thuần từ HTML; stripHtml thay thẻ bằng khoảng trắng nên "<code>x</code>." thành "x ." — gỡ khoảng đó. */
function plainHtml(html: string): string {
  return withoutPrRefs(stripHtml(html)).replace(/\s+([.,;:!?])/g, '$1');
}

function listItems(html: string): string[] {
  return (html.match(/<li[^>]*>[\s\S]*?<\/li>/g) ?? [])
    .map(plainHtml)
    .filter(Boolean)
    .slice(0, MAX_HIGHLIGHTS);
}

/**
 * Ý chính từ Markdown: các gạch đầu dòng cấp ngoài cùng (dòng tiếp theo thụt vào được nối lại); không có gạch đầu
 * dòng thì lấy đoạn văn đầu tiên không phải tiêu đề.
 */
function markdownHighlights(markdown: string): string[] {
  const lines = markdown.replace(/\n {2,}/g, ' ').split('\n');
  const plain = (line: string) =>
    withoutPrRefs(
      line
        .replace(/^[-*]\s+/, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/\*\*|`/g, ''),
    );
  const bullets = lines.filter((l) => /^[-*]\s/.test(l)).map(plain);
  if (bullets.length) return bullets.slice(0, MAX_HIGHLIGHTS);
  const paragraph = lines.find((l) => l.trim() && !l.startsWith('#'));
  return paragraph ? [plain(paragraph)] : [];
}

/** claude.com/changelog: RSS chỉ có tiêu đề, đường dẫn và ngày. */
export function parseClaudeChangelog(xml: string): AiUpdate[] {
  return blocks(xml, 'item').flatMap((item) => {
    const title = tagText(item, 'title');
    const url = tagText(item, 'link');
    const publishedAt = toIso(tagText(item, 'pubDate'));
    if (!title || !url || !publishedAt) return [];
    return [{ id: url, product: 'claude', title, url, version: null, highlights: [], publishedAt }];
  });
}

/** Feed Atom các bản phát hành của một repo GitHub, ví dụ Claude Code; `name` đứng trước số phiên bản. */
export function parseGithubReleases(xml: string, name: string, product: AiProduct): AiUpdate[] {
  return blocks(xml, 'entry').flatMap((entry) => {
    const tag = tagText(entry, 'title');
    const url = entry.match(/<link[^>]*\shref="([^"]+)"/)?.[1];
    const publishedAt = toIso(tagText(entry, 'updated'));
    if (!tag || !url || !publishedAt || PRERELEASE.test(tag)) return [];
    const version = tag.replace(/^v/, '');
    return [
      {
        id: url,
        product,
        title: `${name} ${version}`,
        url,
        version,
        highlights: listItems(tagText(entry, 'content') ?? ''),
        publishedAt,
      },
    ];
  });
}

/**
 * docs.devin.ai: mỗi mục RSS là một ngày, tiêu đề chỉ là ngày tháng, trong nội dung mỗi tính năng là một <h3> kèm
 * đoạn mô tả. Tách thành từng tính năng để người xem thấy được mỗi cập nhật có gì.
 */
export function parseDevinNotes(xml: string): AiUpdate[] {
  return blocks(xml, 'item').flatMap((item) => {
    const url = tagText(item, 'link');
    const publishedAt = toIso(tagText(item, 'pubDate'));
    const body = tagText(item, 'content:encoded') ?? tagText(item, 'description');
    if (!url || !publishedAt || !body) return [];
    return body
      .split(/<h3[^>]*>/)
      .slice(1)
      .flatMap((section, i) => {
        const [heading = '', rest = ''] = section.split(/<\/h3>/);
        const title = plainHtml(heading);
        const paragraph = rest.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1];
        if (!title) return [];
        return [
          {
            id: `${url}|${i}`,
            product: 'devin' as const,
            title,
            url,
            version: null,
            highlights: paragraph ? [plainHtml(paragraph)] : [],
            publishedAt,
          },
        ];
      });
  });
}

/**
 * developers.openai.com/codex/changelog: feed chung của ChatGPT và Codex, nên chỉ giữ mục có chữ "Codex". Bản phát
 * hành CLI có nội dung HTML (danh sách <li>), các mục còn lại viết bằng Markdown.
 */
export function parseCodexChangelog(xml: string): AiUpdate[] {
  return blocks(xml, 'item').flatMap((item) => {
    const rawTitle = tagText(item, 'title');
    const url = tagText(item, 'link');
    const publishedAt = toIso(tagText(item, 'pubDate'));
    if (!rawTitle || !url || !publishedAt || !/codex/i.test(rawTitle)) return [];
    const version = rawTitle.match(/^Codex CLI Release:\s*(\S+)/)?.[1] ?? null;
    if (version && PRERELEASE.test(version)) return [];
    const body = tagText(item, 'content:encoded') ?? '';
    return [
      {
        id: url,
        product: 'codex',
        title: version ? `Codex CLI ${version}` : rawTitle,
        url,
        version,
        // Bản CLI chỉ có dòng "Full Changelog" thì không có <li> nào: không có ý chính, chứ không đọc nó như Markdown.
        highlights: /<[a-z][^>]*>/i.test(body) ? listItems(body) : markdownHighlights(body),
        publishedAt,
      },
    ];
  });
}
