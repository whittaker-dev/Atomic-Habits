import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  parseClaudeChangelog,
  parseCodexChangelog,
  parseDevinNotes,
  parseGithubReleases,
} from './ai-updates';

// Mẫu rút gọn từ feed thật của từng hãng (14/12/2026).
const CLAUDE = `<rss><channel><title>Claude changelog</title>
<item>
  <title>Admin API for project tags is now available</title>
  <link>https://claude.com/changelog/project-tags-admin-api-beta</link>
  <pubDate>Thu, 10 Dec 2026 21:21:03 GMT</pubDate>
</item>
</channel></rss>`;

const CLAUDE_CODE = `<feed><title>Release notes from claude-code</title>
<entry>
  <updated>2026-12-11T19:54:56Z</updated>
  <link rel="alternate" type="text/html" href="https://github.com/anthropics/claude-code/releases/tag/v2.1.346"/>
  <title>v2.1.346</title>
  <content type="html">&lt;h2&gt;What&#39;s changed&lt;/h2&gt;
&lt;ul&gt;
&lt;li&gt;Added &lt;code&gt;sandbox.allowNewRepositories&lt;/code&gt; for macOS&lt;/li&gt;
&lt;li&gt;Added a warning to &lt;code&gt;claude plugin uninstall&lt;/code&gt;&lt;/li&gt;
&lt;li&gt;Added &lt;code&gt;OTEL_LOG_SYSTEM_PROMPTS&lt;/code&gt;&lt;/li&gt;
&lt;li&gt;Fourth item is cut&lt;/li&gt;
&lt;/ul&gt;</content>
</entry>
<entry>
  <updated>2026-12-10T10:00:00Z</updated>
  <link rel="alternate" type="text/html" href="https://github.com/x/y/releases/tag/v2.2.0-beta.1"/>
  <title>v2.2.0-beta.1</title>
  <content type="html">&lt;p&gt;beta&lt;/p&gt;</content>
</entry>
</feed>`;

const DEVIN = `<rss><channel>
<item>
  <title><![CDATA[December 9, 2026]]></title>
  <link>https://docs.devin.ai/release-notes/overview#december-9-2026</link>
  <pubDate>Fri, 11 Dec 2026 02:23:47 GMT</pubDate>
  <content:encoded><![CDATA[<h2>Sessions &#x26; Workspace</h2>
<h3>Session workspace tab redesign</h3>
<p>Session workspace tabs now take equal dynamic widths.</p>
<h2>Devin Review</h2>
<h3>Inline git blame in the <code>IDE</code></h3>
<p>The embedded IDE now shows inline git blame.</p>]]></content:encoded>
</item>
</channel></rss>`;

const CODEX = `<rss><channel>
<item><title>Codex CLI Release: 0.177.0</title><link>https://developers.openai.com/codex/changelog/#github-release-1</link><pubDate>Fri, 11 Dec 2026 00:00:00 GMT</pubDate><content:encoded>&lt;h2&gt;New Features&lt;/h2&gt;
&lt;ul&gt;
&lt;li&gt;Search installed plugins with &lt;code&gt;/plugins&lt;/code&gt;. (&lt;a href=&quot;https://github.com/openai/codex/pull/66558&quot;&gt;#66558&lt;/a&gt;, &lt;a href=&quot;https://github.com/openai/codex/pull/66567&quot;&gt;#66567&lt;/a&gt;)&lt;/li&gt;
&lt;/ul&gt;</content:encoded></item>
<item><title>Codex CLI Release: 0.177.4</title><link>https://developers.openai.com/codex/changelog/#github-release-3</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate><content:encoded>&lt;h2&gt;Changelog&lt;/h2&gt;
&lt;p&gt;Full Changelog: &lt;a href=&quot;https://github.com/openai/codex/compare/a...b&quot;&gt;a...b&lt;/a&gt;&lt;/p&gt;</content:encoded></item>
<item><title>Codex CLI Release: 0.178.0-alpha.5</title><link>https://developers.openai.com/codex/changelog/#github-release-2</link><pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate><content:encoded>alpha</content:encoded></item>
<item><title>Codex app</title><link>https://developers.openai.com/codex/changelog/#codex-2026-12-10-app</link><pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate><content:encoded># Codex app

### New features

- Choose **Collapse all projects** from the **Projects** menu in the sidebar
  to hide the chats under each project.
- Open [Settings](/codex/settings) &gt; \`Code Review\`.
</content:encoded></item>
<item><title>Retiring GPT-5.6 Sol and Terra in Codex</title><link>https://developers.openai.com/codex/changelog/#retire</link><pubDate>Wed, 02 Dec 2026 00:00:00 GMT</pubDate><content:encoded># Retiring

GPT-5.6 Sol and Terra leave Codex on January 5.
</content:encoded></item>
<item><title>ChatGPT for iOS</title><link>https://developers.openai.com/codex/changelog/#ios</link><pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate><content:encoded>- Not Codex</content:encoded></item>
</channel></rss>`;

test('parseClaudeChangelog reads title-only items', () => {
  assert.deepEqual(parseClaudeChangelog(CLAUDE), [
    {
      id: 'https://claude.com/changelog/project-tags-admin-api-beta',
      product: 'claude',
      title: 'Admin API for project tags is now available',
      url: 'https://claude.com/changelog/project-tags-admin-api-beta',
      version: null,
      highlights: [],
      publishedAt: '2026-12-10T21:21:03.000Z',
    },
  ]);
});

test('parseGithubReleases keeps stable releases with their first three changes', () => {
  const [release, ...rest] = parseGithubReleases(CLAUDE_CODE, 'Claude Code', 'claude');
  assert.equal(rest.length, 0, 'beta release is dropped');
  assert.equal(release?.title, 'Claude Code 2.1.346');
  assert.equal(release?.version, '2.1.346');
  assert.equal(release?.url, 'https://github.com/anthropics/claude-code/releases/tag/v2.1.346');
  assert.deepEqual(release?.highlights, [
    'Added sandbox.allowNewRepositories for macOS',
    'Added a warning to claude plugin uninstall',
    'Added OTEL_LOG_SYSTEM_PROMPTS',
  ]);
});

test('parseDevinNotes splits a day into one update per feature', () => {
  const updates = parseDevinNotes(DEVIN);
  assert.deepEqual(
    updates.map((u) => [u.title, u.highlights]),
    [
      ['Session workspace tab redesign', ['Session workspace tabs now take equal dynamic widths.']],
      ['Inline git blame in the IDE', ['The embedded IDE now shows inline git blame.']],
    ],
  );
  assert.equal(new Set(updates.map((u) => u.id)).size, 2, 'ids stay unique within a day');
  assert.ok(updates.every((u) => u.product === 'devin'));
});

test('parseCodexChangelog keeps Codex items and reads both HTML and Markdown bodies', () => {
  const updates = parseCodexChangelog(CODEX);
  assert.deepEqual(
    updates.map((u) => [u.title, u.version, u.highlights]),
    [
      ['Codex CLI 0.177.0', '0.177.0', ['Search installed plugins with /plugins.']],
      ['Codex CLI 0.177.4', '0.177.4', []],
      [
        'Codex app',
        null,
        [
          'Choose Collapse all projects from the Projects menu in the sidebar to hide the chats under each project.',
          'Open Settings > Code Review.',
        ],
      ],
      [
        'Retiring GPT-5.6 Sol and Terra in Codex',
        null,
        ['GPT-5.6 Sol and Terra leave Codex on January 5.'],
      ],
    ],
  );
});
