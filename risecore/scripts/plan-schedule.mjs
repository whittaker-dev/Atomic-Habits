// Tính lịch đăng theo nhịp cố định và đúng thứ tự Nháp, chỉ đọc Facebook (không đổi gì).
// In ra stdout các tham số cho schedule-draft.mjs (chỉ những video cần hẹn mới / đổi giờ, trong cửa sổ 29 ngày),
// bảng tóm tắt in ra stderr. Áp dụng:
//   node scripts/plan-schedule.mjs > /tmp/args.txt && xargs -n 1 node scripts/schedule-draft.mjs < /tmp/args.txt
import fs from 'node:fs';
import {GRAPH, graph, loadEnv, need} from './lib.mjs';

// Nhịp đăng (người dùng chốt 2026-11-30): 10 video/tuần — 07:00 mỗi ngày, thêm 11:00 vào T6, T7, CN. Chỉ buổi sáng.
const MORNING = 7;
const SECOND = {hour: 11, days: [5, 6, 0]}; // getUTCDay của giờ VN: 0 = CN
// Thứ tự lên Nháp — người dùng không muốn xen kẽ series. Series mới thêm vào cuối.
const ORDER = [
  /^queue\/bai-\d\d-/,
  /^queue\/doan-tu-\d\d-/,
  /^queue\/voxel-\d\d-.*-v2\./,
  /^queue\/su-that-\d\d-/,
  /^queue\/chuyen-that-\d\d-/,
  /^queue\/anime-\d\d-/,
];

loadEnv();
need('FB_PAGE_TOKEN');
const token = process.env.FB_PAGE_TOKEN;
const posted = JSON.parse(fs.readFileSync('posted.json', 'utf8')).filter((p) => p.state !== 'DELETED');
const list = ORDER.flatMap((re) => posted.filter((p) => re.test(p.file)).sort((a, b) => a.file.localeCompare(b.file)));

const now = Date.now() / 1000;
const maxTs = now + 29 * 86400 - 3600; // Facebook chỉ nhận lịch trong 29 ngày; chừa 1 giờ cho thời gian chạy
const vn = (ts) => new Date(ts * 1000 + 7 * 3600000);
const slots = [];
for (let day = Math.floor(vn(now).getTime() / 86400000) * 86400000; slots.length < list.length; day += 86400000) {
  const ymd = new Date(day).toISOString().slice(0, 10);
  const dow = new Date(day).getUTCDay();
  for (const hh of [MORNING, SECOND.hour]) {
    if (hh === SECOND.hour && !SECOND.days.includes(dow)) continue;
    const ts = Math.floor(new Date(`${ymd}T${String(hh).padStart(2, '0')}:00:00+07:00`).getTime() / 1000);
    if (ts > now + 900) slots.push({ymd, hh, ts}); // schedule-draft cần ít nhất 10 phút
  }
}

let i = 0;
for (const p of list) {
  const v = await graph('GET', `${GRAPH()}/${p.videoId}`, {access_token: token, fields: 'published,status'});
  if (v.published) continue;
  const s = slots[i++];
  const name = p.file.replace('queue/', '').replace(/\.mp4$/, '');
  const phase = v.status?.publishing_phase;
  const curTs = phase?.publish_status === 'scheduled' ? Math.floor(new Date(phase.publish_time).getTime() / 1000) : null;
  const when = `${s.ymd} ${String(s.hh).padStart(2, '0')}:00`;
  if (s.ts > maxTs) {
    console.error(`  ${when}  ${name}  (chưa hẹn được: quá 29 ngày)`);
  } else if (curTs === s.ts) {
    console.error(`  ${when}  ${name}  (giữ nguyên)`);
  } else {
    console.error(`  ${when}  ${name}  (${curTs ? 'đổi giờ' : 'nháp → hẹn'})`);
    console.log(`${name}=${s.ymd}${s.hh === MORNING ? '' : `T${s.hh}:00`}`);
  }
}
