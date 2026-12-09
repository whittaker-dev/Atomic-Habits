# Rise Core Day — bối cảnh dự án cho Claude

Luôn trả lời người dùng bằng **tiếng Việt**, giọng thân thiện, ngắn gọn.

## Dự án là gì
Kênh Facebook Page **Rise Core Day** (https://www.facebook.com/risecoreday): video hoạt hình ngắn 9:16
hướng dẫn **tập gym và ăn uống cho người mới**. Video làm bằng **Remotion**, đăng tự động bằng GitHub Actions.
Thư mục `risecore/` nằm trong repo Atomic-Habits (repo **public**) — không đụng tới code ngoài `risecore/`
và `.github/workflows/risecore-post-reel.yml`.

```
risecore/
├── CLAUDE.md            ← file này
├── video/               ← project Remotion (nhân vật, các cảnh, nhạc)
├── scripts/             ← lấy Page token, viết caption bằng Claude, đăng Reels
├── queue/               ← video chờ đăng: <tên>.mp4 + <tên>.json (brief) [+ <tên>.caption.txt]
└── posted.json          ← lịch sử đã đăng (bot tự ghi)
```

## Skill cần cài cho Claude Code
- Remotion Agent Skills: `npx skills add remotion-dev/skills` (chạy trong `risecore/video/`).
  Làm theo các skill đó khi viết code Remotion (interpolate inline, `Interactive.*`, không dùng CSS animation…).
- Người dùng cho phép thêm các gói `@remotion/*` mà skill Remotion cần, không cần hỏi lại
  (`npx remotion add <gói>` để đúng version với project).

## Quy ước video (giữ đồng nhất cả series)
- 1080×1920, 30fps, 60–90 giây (Reels tối đa 90s). Cảnh ghép bằng `TransitionSeries`, chuyển cảnh 12 frame.
- Font **Be Vietnam Pro** (local, `video/public/fonts`, nạp trong `src/fonts.ts`) — có dấu tiếng Việt.
- Không dùng emoji trong video (Chrome headless không có font emoji) — vẽ icon bằng SVG.
- Bảng màu: nền `#0E1220`, đỏ `#FF4D4D`, vàng `#FFD23F`, mint `#2EE6A6`, xanh `#3DA5FF`.
- Vùng an toàn: chữ quan trọng cách mép ≥80px, giữ nội dung chính trong khoảng y 110–1550
  (đáy màn hình bị UI của Reels/TikTok che). Tiêu đề ≥84px, chữ phụ ≥40px.
- Cấu trúc 1 video bài tập: Hook (2 nhân vật nói chuyện) → Giáo án tổng quan → Khởi động →
  4 bài tập (layout `ExerciseLayout`: tên VN + tên EN, sân khấu có nhân vật diễn động tác + đếm REP,
  3 ô hiệp/rep/nghỉ, 2 lưu ý của Coach) → Lỗi hay gặp (SAI/ĐÚNG) → Ăn uống/phục hồi → CTA sang tập kế tiếp.

## Nhân vật (bản gốc, tự vẽ bằng SVG — không dùng nhân vật có bản quyền)
- **Coach Tạ**: HLV, da nâu, băng đô vàng, áo ba lỗ đỏ, có còi. Tự tin, hay nhắc kỹ thuật.
- **Tí**: bạn mới tập, tóc rối nâu, áo thun xanh, má hồng. Hay làm sai để Coach sửa.
- Rig trong `video/src/rig/`:
  - `FrontChar` — nhìn chính diện: `who`, `x`, `y` (chân), `s`, `handL/handR` (toạ độ tay, IK tự tính khuỷu),
    `mouth` (0–1, nói), `mood` (happy/sad/shock/proud), `blink`.
  - `SideLifter` — nhìn nghiêng để diễn bài tập; tư thế tính trong `rig/poses.ts`
    (`benchPose`, `inclinePose`, `pushupPose`), số rep bằng `rep()` trong `rig/math.ts`.
  - Dụng cụ: `rig/equipment.tsx` (ghế phẳng, ghế dốc, cáp, thảm).
- Muốn thêm bài mới (ví dụ kéo xà, chèo tạ): viết hàm pose mới trong `poses.ts` theo cùng cách.

## Âm thanh
Nhạc nền + SFX tự tổng hợp bằng `video/scripts/make_audio.py` (numpy) → `video/public/audio/`.
Không dùng nhạc/âm thanh có bản quyền. Người dùng có thể thay nhạc trending khi đăng tay.

## Render (trên máy)
```bash
cd risecore/video && npm i
npx remotion studio                       # xem trước
npx remotion render NgayTapNguc out/video.mp4
```
Trước khi bỏ vào hàng đợi, chuẩn hoá cho Reels (yuv420p, GOP đóng 2s, AAC 48kHz):
```bash
ffmpeg -i out/video.mp4 -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -r 30 -g 60 -keyint_min 60 \
  -sc_threshold 0 -flags +cgop -c:a aac -b:a 160k -ar 48000 -ac 2 -movflags +faststart ../queue/<tên>.mp4
```
Kèm `../queue/<tên>.json` (brief: title, characters, content[], fallbackCaption) — xem `queue/ngay-tap-nguc.json`.
Tên file đặt theo ngày (`2026-11-05-ngay-tap-lung.mp4`) vì hàng đợi đăng theo thứ tự tên.

## Series "Tiếng Anh mỗi ngày" (đang làm, đăng chung Page Rise Core)
- **Không có lịch cố định**: người dùng tự đăng khi rảnh. KHÔNG nhắc ngày/lịch đăng (vd "thứ 2-4-6")
  trong video, lời thoại hay caption; kêu gọi chỉ nói "Follow để học bài tiếp theo".
- Trình độ mới bắt đầu (trẻ em + người lớn mất gốc), sau này tăng dần. ~45–60 giây/bài.
- **Lời thoại 100% tiếng Anh**, phụ đề tiếng Việt (màu vàng) dưới từng câu. Coach Tạ và Tí không xuất hiện.
- Nhân vật là **ảnh hoạt hình 3D kiểu Pixar, nửa người, vẽ bằng AI** (người dùng không muốn kiểu sticker
  viền trắng, cũng không vẽ bằng SVG). Mặt Cơm giống bộ sticker gốc của người dùng.
  - **Cơm** — nhân vật chính (tóc đen, kính đen, áo thun đen, đồng hồ), lặp lại câu mẫu. Giọng Liam.
  - **Mia** — cô gái tóc nâu búi rối, mắt nâu to, khuyên bạc, áo thun trắng; nói câu mẫu. Giọng Jessica.
  - Bảng gốc: `video/characters/source/<ai>-sheet.webp` (3×4 ô, nền #00FF00). Prompt: `video/characters/PROMPTS.md`
    (người dùng vẽ bằng ChatGPT). Cắt: `cd video && scripts/cut-sheet.sh characters/source/<ai>-sheet.webp <ai> despill`
    (`despill` xoá viền xanh trên tóc; bỏ nếu nhân vật mặc đồ xanh lá) → `public/characters/<ai>/<pose>.png`.
    12 pose theo thứ tự ô: wave talk cheer embarrassed wow think thumbs point laugh confused announce clap.
    Không có pose "đứng yên" (AI vẽ ô đó thành vẫy tay).
  - Ảnh bị cắt ngang thắt lưng; khung phụ đề luôn hiện và đè lên đáy nhân vật để che đường cắt.
  - Bối cảnh: quán cà phê xoá phông vẽ bằng code (`src/english/CafeBackground.tsx`: hình khối + blur + lớp phủ
    tối phía trên cho chữ dễ đọc). Có thể thay bằng ảnh AI (prompt ở PROMPTS.md mục 3) nếu người dùng gửi.
  - Mỗi câu trong kịch bản có `pose` (người nói) và `listen` (người nghe); lúc đếm ngược cả 2 tự chuyển `think`.
- Cấu trúc: hook (tình huống quen) → 3 câu mẫu (Mia nói, Cơm lặp) → đố vui A/B đếm ngược 3s → kêu gọi bình luận bằng tiếng Anh.
- Mỗi bài là 1 file kịch bản `video/public/lessons/bai-NN-<slug>.json` (scenes: hook/phrase/quiz/cta; hook có
  `cliche` = câu "quốc dân" bị gạch; mỗi câu có `speaker`, `say` tiếng Anh, `vi` phụ đề, `pose`/`listen`,
  `burst` chữ nổ tuỳ chọn, `pauseBefore` giây). Đăng ký bài trong `video/src/english/lessons.ts` → composition
  `TiengAnh-NN-<Ten>` tự có trong Root (folder `TiengAnh`), độ dài tự tính theo giọng đọc.
- Khung video (LessonVideo) có sẵn "action": phụ đề karaoke theo từng từ, người nói to lên/người nghe tối đi,
  nhảy khi đổi sang cheer/clap/wow/laugh, rung màn hình khi có pose `wow`, chữ nổ trên đầu, card trượt + whoosh.
- **Làm 1 bài trọn gói**: `cd video && scripts/build-lesson.sh <id> <composition>` (giọng → render → chuẩn hoá →
  `queue/<id>.mp4` + `<id>.cover.jpg` + brief + caption), rồi `cd .. && node scripts/run-next.mjs` để tải lên Nháp.
- **Ảnh bìa** (`src/english/LessonCover.tsx`, Still `TiengAnh-Cover`): Facebook mặc định lấy khung hình đầu làm ảnh
  preview (chỉ có nền trống), nên mỗi bài có ảnh bìa riêng — "Đừng chỉ nói" + câu nhàm bị gạch + 2 nhân vật.
  `run-next.mjs` tự gắn sau khi upload; gắn tay cho video đã có: `node scripts/set-thumbnail.mjs <video_id> <ảnh.jpg>`
  (Graph `POST /{video_id}/thumbnails`, `is_preferred=true`).
- Giọng đọc (`scripts/make-voice.mjs`): ElevenLabs with-timestamps (lấy mốc từng chữ cho karaoke), Cơm = Liam,
  Mia = Jessica (giọng premade). Mỗi câu mới được speech-to-text nghe lại, lệch thì in ⚠️ — đọc từng cảnh báo:
  tên "Cơm" → "Com/come", "A!/B!" → "Hey/Be", số → chữ số là bình thường; sai nghĩa (vd "won" → "want") thì sửa câu.
  Key `ELEVENLABS_API_KEY` ở `risecore/.env`. Gói Free: 10.000 ký tự/tháng (bài ~350–470 ký tự),
  **không gọi API được giọng Voice Library**, không có giấy phép thương mại (nâng Starter khi Page kiếm tiền).
  Câu đã tạo được dùng lại, sửa câu nào thì chỉ tạo lại câu đó.
- Đã làm: bài 1–11 (How are you, Thank you, You're welcome, Sorry, Order coffee, Compliments, Say no, What?,
  Yes, Really?, Goodbye) và bài 12–21 (Hungry, Tired, I don't know, Wait, Busy, Help, Good luck, Delicious,
  Happy, Hurry up) — tất cả đã lên mục Nháp 2026-11-03 kèm ảnh bìa. Bài 1–4 đã đăng. Từ 9/11 nhịp là **5 clip/tuần:
  T2-T4-T6-T7-CN lúc 07:00 sáng VN** (T7, CN luôn có clip; không đăng buổi tối); bài 5–21 đã hẹn giờ 10/11 → 2/12 (bài 5 riêng T3 10/11). Facebook chỉ cho hẹn
  trước ≤29 ngày, nên clip mới phải hẹn trong khoảng đó: `node scripts/schedule-draft.mjs bai-22=2026-12-04 …`.
  Hẹn giờ chỉ đổi ngày đăng, caption và ảnh bìa giữ nguyên. Lịch này chỉ ở Facebook — vẫn KHÔNG nhắc lịch trong video/caption.
  Bài 22 trở đi: chủ đề mới, không lặp lại các câu trên. ElevenLabs tháng 11 gần hết ký tự (reset 2026-12-03).

## Series "Đoán từ tiếng Anh" (người dùng đã duyệt khung 2026-11-04)
- Mỗi clip 1 chủ đề (bắt đầu: Đi học), 8 từ xếp dễ → khó, ~74 giây. Cùng Cơm, Mia, nền quán cà phê, khung phụ đề.
- Mỗi từ: chữ tiếng Việt to ở trên + hình SVG trong vòng đếm ngược 5 giây (tích tắc mỗi giây) + ô trống theo số chữ cái,
  còn 2 giây thì lộ chữ đầu → "ding", lật ô ra đáp án, Mia đọc từ, Cơm lặp lại. Lúc đếm ngược 2 nhân vật tự "think".
- Mở đầu: Mia mời chơi; kết: bảng ôn cả 8 từ (hình + EN + VN), hỏi "Bạn đúng mấy từ?" + follow.
- Kịch bản `video/public/lessons/doan-tu-NN-<chủ đề>.json` (cảnh intro → word… → outro; mỗi word có `vi`, `en`, `icon`,
  câu đầu `pauseBefore: 5`). Khung: `src/english/WordQuizVideo.tsx` (dùng chung buildTimeline/Stickers/Subtitle với bài học).
  Hình minh hoạ nằm trong `ICONS` của file đó — chủ đề mới thì vẽ thêm icon. Composition `DoanTu-NN-<Ten>` (folder `DoanTu`).
- Giọng: `node scripts/make-voice.mjs doan-tu-NN-<chủ đề>` (~270 ký tự/clip). Ảnh bìa: Still `DoanTu-Cover`
  ("Bạn đoán được mấy từ?" + 4 hình đầu có dấu ?). `build-lesson.sh` chưa hỗ trợ loại này (đọc cảnh `hook`) nên làm tay:
  render → chuẩn hoá ffmpeg như trên → `queue/<id>.mp4` + `.cover.jpg` + brief `.json` + `.caption.txt` → `run-next.mjs`.
  Caption KHÔNG ghi đáp án (lộ trò chơi), chỉ hook + chủ đề + kêu gọi bình luận số từ đúng.
- Clip 1 (Đi học: Book, Pencil, Teacher, Ruler, Eraser, Backpack, Classroom, Homework) đã lên Nháp 2026-11-04
  (video_id 1819687389162882) kèm ảnh bìa.

## Series "Tiếng Anh 3D" (người dùng đã duyệt khung 2026-11-10 — **video tiếp theo làm theo dạng này**)
- Reel ~30 giây, 1080×1920: Cơm và Mia dạng khối hộp (voxel) dựng bằng Three.js trong Remotion (`@remotion/three`),
  sân khấu đêm có lưới phát sáng + đốm bokeh. Không phải video AI: mọi chuyển động tính từ số khung hình.
- Nội dung: 1 mẹo/lỗi sai tiếng Anh. Hook 3 giây đầu (nêu lỗi), giải thích ngắn, Mia đọc các bước "Step one…", Cơm lặp lại,
  có twist hài, kết bằng kêu gọi bình luận (hộp vàng + pháo giấy). Câu 3–10 từ.
- **Từ clip 12 là bản dài (~38–42 giây, ~370 ký tự kịch bản, thực tế ElevenLabs trừ ~400/clip)**: thêm cảnh `practice` (Cơm và Mia dùng câu đúng trong 1 tình huống,
  thẻ ghi tình huống) và `quiz` (Mia hỏi "Quick quiz! A or B?", thẻ có `options` + `answer`, câu trả lời của Cơm có
  `pauseBefore: 3` — khoảng nghỉ đó là đồng hồ đếm 3-2-1 có tích tắc, rồi gạch đáp án sai, ✓ đáp án đúng).
  Kịch bản bản dài sinh bằng hàm `reel()` trong 1 script Python tạm (cấu trúc cố định: wrong → rule → 3 step → practice → quiz → cta).
- Máy quay cắt theo từng câu (`shot`: `close` cận mặt người nói / `wide` toàn cảnh), đẩy chậm vào trong mỗi cảnh.
  Miệng mở theo mốc từng chữ của ElevenLabs. Phụ đề EN hiện từng chữ (từ khoá vàng) + dòng tiếng Việt bên dưới.
  Nhãn trên cùng (`chip`, phần *…* tô vàng) + vạch tiến độ các bước. Thẻ: `wrong` (gạch + dấu SAI!), `rule` (dấu ✗),
  `phrase` (đánh chữ đúng lúc đọc + dấu ✓), `practice`, `quiz`, `cta`. `mood`: `serious` (lông mày/mắt | |) hoặc `happy` (mắt ^ ^, giơ tay).
- Kịch bản `video/public/lessons/voxel-NN-<chủ đề>.json`. Code: `src/voxel/` (data.ts, Voxel3D.tsx = thế giới/nhân vật/máy quay,
  VoxelReel.tsx = chữ/thẻ/âm thanh). Composition `Voxel-NN-<Ten>` (folder `Voxel3D`).
- **Render phải có `--gl=angle`** (Chrome headless mới có WebGL): `npx remotion render Voxel-01-VeryLike out/x.mp4 --gl=angle`
  (~30 giây). Sau đó chuẩn hoá ffmpeg như bài học, rồi `loudnorm=I=-14:TP=-1.5:LRA=11` (bản thô chỉ ~−19 LUFS).
  Soi trước bằng ảnh tĩnh mỗi câu: `npx remotion still … --frame=N --gl=angle --scale=0.5` rồi ghép bằng `ffmpeg tile`.
- Giọng ~280 ký tự/clip. Ảnh bìa: Still `Voxel-Cover`, chữ lấy từ `cover` trong kịch bản (kicker đỏ / tiêu đề vàng /
  dòng phụ), 2 nhân vật giơ tay vui. Caption lấy từ trường `caption` của kịch bản.
- Đóng gói 1 reel: thêm dòng vào `src/voxel/reels.ts`, rồi `scripts/build-voxel.sh <id> <Composition>` (giọng → render
  → chuẩn hoá + −14 LUFS → `queue/<id>.mp4` + `.cover.jpg` + brief + caption) → `node scripts/run-next.mjs` trong risecore/.
  Script make-voice cảnh báo câu nghe lại bị lệch: sửa câu (vd "side" bị nghe thành "site", "Want to" bị đọc thành
  "Wanna") chứ đừng để phụ đề lệch tiếng.
- Clip 1 (`voxel-01-very-like`: "I very like it" → really / love / obsessed, twist "milk tea") đã lên Nháp 2026-11-10
  (video_id 1667525041398015) kèm ảnh bìa, chưa hẹn giờ.
- Clip 2–11 đã lên Nháp 2026-11-10 kèm ảnh bìa, chưa hẹn giờ: I'm boring/bored, I'm agree, open the light, make a photo,
  go to home, repeat again, borrow me, discuss about, explain me, go to play (id trong `posted.json`). Lần tải đầu của
  clip 9 lỗi nhưng vẫn tạo ra bản nháp trùng (đã xoá 2026-11-10): `run-next.mjs` báo lỗi chưa chắc là Facebook không nhận.
- Clip 12–21 (bản dài) đã lên Nháp 2026-11-10 kèm ảnh bìa, chưa hẹn giờ: I have 20 years old, same same, the party was funny,
  I am understand, nice to meet you (gặp lại), informations, listen music, the price is cheap, marry with, return back.
- Clip 22–28 (bản dài) đã lên Nháp 2026-11-12 kèm ảnh bìa, chưa hẹn giờ: How to say it?, by foot, take care yourself,
  many money, make a party, I lost the bus, you can't win me. ElevenLabs còn ~100 ký tự → hết credit tới 2026-12-10 22:41.
  Thực tế ElevenLabs trừ ~1,07× số ký tự kịch bản, và số dư trên API cập nhật trễ vài phút — đo lại sau khi tạo xong.
- **Lịch đăng (từ 2026-11-30): 10 video/tuần** — mỗi ngày 07:00 VN, thêm 11:00 vào T6, T7, CN (chỉ buổi sáng).
  **Hẹn theo đúng thứ tự lên Nháp** (người dùng không muốn xen kẽ series): bài → đoán từ → 3D 01–28 (-v2) → Sự thật kỳ lạ
  01–40 → Chuyện thật khó tin 01–20. Nhịp và thứ tự nằm trong `scripts/plan-schedule.mjs` (chỉ đọc Facebook, in tham số cho
  những video cần hẹn/đổi giờ trong cửa sổ 29 ngày). Khi người dùng nói "lên lịch":
  `node scripts/plan-schedule.mjs > /tmp/args.txt && xargs -n 1 node scripts/schedule-draft.mjs < /tmp/args.txt`
  (gặp lỗi Graph `(#4)` thì chờ vài phút chạy lại — lệnh tự bỏ qua video đã đúng giờ). 2026-11-30 đã hẹn tới 29/12
  (Sự thật 12-v2); phần sau hẹn dần, có lời nhắc 11/12.
  Facebook KHÔNG đưa được video đã hẹn về Nháp (finish DRAFT lỗi 6000, `published=false` không bỏ lịch) — muốn rút lại thì
  phải xoá rồi tải lại (vì vậy Sự thật 06–17 là bản `-v2`). `schedule-draft.mjs`: ngày = 07:00 VN, thêm `THH:MM` cho giờ khác;
  bỏ qua bản đã xoá. Trong zsh truyền tham số qua `xargs`, vì zsh không tự tách chuỗi trong biến.
  `posted.json` không ghi lịch hẹn — xem bằng Graph `GET /{id}?fields=status`.
  Giới hạn 30 lần tải Reels/24h tính theo cửa sổ trượt — kiểm tra `at` trong posted.json trước khi tải hàng loạt.
- **Nhãn AI:** luôn gửi `is_ai_generated=true`. 2026-11-30 người dùng hỏi bỏ nhãn; sau khi nghe rủi ro (Meta yêu cầu nhãn cho
  giọng AI nghe như thật) đã chọn giữ nhãn.
- **Hook chữ Việt (2026-11-25):** view rất thấp (16 Reel đầu: 0–10 view, 0 like), nên mỗi kịch bản có thêm `hook` —
  1 câu tiếng Việt riêng (≤ ~8 chữ, *…* tô đỏ, KHÔNG emoji, không số liệu bịa) hiện trong khung vàng ngay khung hình 0,
  giữ ~2,6 giây (`HookBanner` trong VoxelReel.tsx). Clip mới nhớ viết `hook`.
  28 clip đã render lại, tải lên thành `queue/voxel-NN-…-v2` (id trong `posted.json`); bản -v2 1–14 hẹn lại đúng ngày cũ,
  15–28 ở Nháp. Bản cũ đã xoá trên Facebook (`state: DELETED`, `replacedBy`). Lịch hẹn 15–28 ở trên áp cho bản `-v2`
  (`node scripts/schedule-draft.mjs voxel-15-understand-v2=2026-12-25 …` — phải ghi đủ tên -v2, vì tiền tố ngắn khớp bản cũ trước).
  Render lại không cần make-voice (giọng có sẵn, khỏi tốn credit); khi chạy vòng lặp shell nhớ `< /dev/null` hoặc đọc
  danh sách qua fd khác, vì `npx remotion` ăn stdin. Tải ~28 video + xoá liên tục dễ dính giới hạn Graph `(#4)`: chờ rồi chạy tiếp.

## Series "Sự thật kỳ lạ" (bắt đầu 2026-11-26)
- Reel ~1 phút, 1080×1920: sự thật khoa học/động vật/đời sống, **đọc tiếng Anh** (Kokoro `af_heart`, chạy trên máy)
  + phụ đề karaoke tiếng Anh và dòng tiếng Việt. Dựng bằng **HyperFrames** (HTML/GSAP), không phải Remotion.
- Project NGOÀI repo: `~/TrySomeThign/OpenMontage/projects/su-that-ky-la/` — `scripts.py` (kịch bản: hook/stat/compare/
  chips/hero/outro, cảnh thêm trong `EXTRA`), `captions.py`, `engine/build.py` (giọng + mốc chữ Whisper + HTML; chạy bằng
  `~/TrySomeThign/OpenMontage/.venv/bin/python`), `review.py` (chụp soát), `publish.sh <id…>` (render → −14 LUFS →
  `risecore/queue/su-that-NN-*`). Rồi `node scripts/run-next.mjs` để lên Nháp, xong xoá `out/ review/ clips/`.
- 2026-11-30 người dùng xoá project; đã dựng lại từ lịch sử phiên (cùng engine, cùng 4 bản nhạc Pixabay tải lại bằng tool
  `pixabay_music` của OpenMontage, font copy từ `video/public/fonts` + Noto Color Emoji). Model Kokoro tự tải lại khi chạy
  `HYPERFRAMES_PYTHON=~/TrySomeThign/OpenMontage/.venv/bin/python npx hyperframes@0.9.40 tts "Hi" -o t.wav`.
- Lưu ý engine: giá trị `stat` là số thuần sẽ chạy đếm và hiện dấu chấm nghìn (2017 → "2.017") — năm thì dùng cảnh `hero`;
  hậu tố dài (" km", "+ năm") dễ rớt dòng với số 5 chữ số — đưa đơn vị vào `label`.
- Đợt 1 (01–20) đã lên Facebook (01–05 đã hẹn, 06–20 ở Nháp). **Đợt 2 (21–40) lên Nháp 2026-11-30**, chưa hẹn giờ:
  mèo, chó, Mặt Trăng, bộ xương, voi, cú mèo, sao Thổ, con lười, cà phê, hồng hạc, gấu túi, Everest, vẹt, tắc kè hoa,
  ngáp, cá sấu, tre, bướm, mưa kim cương, dứa. Theo thứ tự Nháp thì 21–40 xếp sau su-that-20 (từ 2027-01-09).
- Khi người dùng nói "tạo tiếp": tự chọn chủ đề phổ biến chưa làm, dựng và đẩy Nháp như trên.

## Series "Chuyện thật khó tin" (bắt đầu 2026-11-30, cùng engine với Sự thật kỳ lạ)
- Kể 1 câu chuyện có thật ~50–70 giây: mở bằng câu gây tò mò → bối cảnh → bước ngoặt → kết → bài học/câu tiếng Anh.
  Kịch bản bằng `story(id, num, …)` trong `scripts.py` (id `ctNN-slug`, nhãn "Chuyện thật khó tin · #NN", hàng đợi
  `chuyen-that-NN-slug`); mỗi cảnh đổi hình bằng `"char"` (emoji) hoặc `"svg"` (vd `"eiffel"` — emoji 🗼 là tháp Tokyo).
  Caption trong `captions.py` (dict `STORY`: câu hỏi riêng, hashtag #chuyenthat).
- Chỉ dùng chuyện có ghi chép rõ, nói "the story goes / some accounts say" với chi tiết còn tranh cãi; tránh tôn vinh
  người gây hại (đã bỏ Hiroo Onoda). Tên riêng Kokoro đọc dễ lệch (Poisson → "poison"): nhắc tên 1 lần rồi gọi vai trò.
- Đợt 1 (01–20): Eiffel, Hachiko, penicillin, mì gói, chiến tranh đà điểu emu, Apollo 13, giấy nhớ, lò vi sóng,
  Violet Jessop, dịch nhảy múa 1518, trộm Mona Lisa, Juliane Koepcke, Corrigan bay nhầm, cậu bé cối xay gió, Velcro,
  bồ câu Cher Ami, kem que, màng xốp hơi, Trịnh Nhất Tẩu, Roy Sullivan. 01–10 lên Nháp 2026-11-30, 11–20 tải 1/12.

## Series "Hồ sơ nhân vật anime" (bắt đầu 2026-12-09)
- Tóm tắt **trọn cuộc đời/hành trình** 1 nhân vật anime, ≤ 89,5 giây (giới hạn Reels API 90s; dài hơn thì hỏi người dùng
  tách phần hay đăng dạng video thường). Thời lượng mỗi nhân vật tuỳ nội dung. Gần cuối có cảnh `recap` (thẻ liệt kê
  `items`, mỗi ý bật ra khi giọng đọc tới chữ đầu của ý) → bài học → hỏi "nhân vật tiếp theo?".
- **Kể tiếng Việt** bằng ElevenLabs **Sarah** (`EXAVITQu4vr4xnSDxMaL`, mặc định `narrator` trong make-voice), model
  `eleven_turbo_v2_5` + `language_code: vi` (vì `multilingual_v2` đọc tiếng Việt lơ lớ), tốn ~0,5 credit/ký tự (~650/clip).
  Phụ đề tiếng Anh (`en`, *…* tô vàng) + 1 từ vựng mỗi câu. Ước độ dài trước khi tạo giọng: ~18 ký tự/giây + ~0,73s/cảnh.
- Hình 2D kiểu anime vẽ bằng SVG (`src/anime/Scene2D.tsx`: nhân vật đầu to, viền mực, viền sáng; trời/máy quay/tư thế
  theo `fx` từng cảnh). Chỉ minh hoạ na ná, không đồ lại hình gốc; caption ghi rõ video do fan làm, không liên kết hãng phim.
  Người dùng đã loại kiểu 3D voxel và kiểu bóng đen. Nhân vật mới cần màu `look` + có thể thêm `fx`/dáng tóc mới.
- Kịch bản `video/public/lessons/anime-NN-<tên>.json`; overlay/âm thanh/ảnh bìa ở `src/anime/AnimeReel.tsx`,
  composition `Anime-NN-<Ten>` + Still `Anime-Cover` (folder `Anime` trong Root).
- **Render bằng GPU:** `npx remotion render Anime-01-Vegeta out/x.raw.mp4 --gl=angle --concurrency=8` (~25s;
  không có `--gl=angle` thì bộ lọc SVG chạy CPU, >15 phút). Rồi chuẩn hoá ffmpeg + `loudnorm=I=-14:TP=-1.5:LRA=11`,
  đóng gói `queue/anime-NN-…` (.mp4 + .cover.jpg + brief .json + .caption.txt) → `node scripts/run-next.mjs`.
- Nhân vật khác nhau qua `look` trong kịch bản: `outfit` (`armor` giáp / `gi` võ phục), `hairStyle` (`flame`/`spiky`),
  `expression` (`smirk`/`smile`), `altHair`/`altAura`/`altStyle` cho dạng biến hình thứ 2 (cảnh `beyond`). Cảnh riêng
  của từng nhân vật là `fx` mới trong Scene2D (đạo cụ ở `src/anime/Props.tsx`); thẻ chữ chung qua `card`, sự kiện
  khớp đúng chữ qua `eventWord`. Mỗi cảnh trong kịch bản có thể đặt `size` (0.62 trẻ con, 0.8 thiếu niên — người nhỏ,
  đầu to), `look` (đổi trang phục riêng cảnh đó), `cam` (đè máy quay của `fx`), `partner` (người đứng cạnh: màu, vị trí,
  `ghost` = hồn mờ có hào quang, `kid` = đầu to). `look` còn có `hairStyle: 'turban'` (khăn quấn, biến hình vẫn giữ),
  `cape` (áo choàng + đệm vai), `ears: 'pointed'`, `brow` (màu lông mày), `glasses`.
- Caption ghi đúng độ dài clip (vd "trong hơn 1 phút"), đừng chép "90 giây" khi clip ngắn hơn.
- Trước khi render video: gửi người dùng ảnh mẫu từng cảnh để duyệt (người dùng muốn xem hình trước).
- Đã lên Nháp 2026-12-09, kèm ảnh bìa, chưa hẹn giờ: 01 Vegeta (video_id 1977437223231919), 02 Goku
  (video_id 29138633309169277), 03 Gohan (video_id 1174965781601632), 04 Piccolo (video_id 2180301135921367). Xếp sau Chuyện thật khó tin trong `plan-schedule.mjs`.

## Flow đăng Facebook (đã xong)
- **Làm xong video là tải lên mục Nháp ngay từ máy**: bỏ mp4 + brief vào `queue/` rồi chạy `node scripts/run-next.mjs`
  trong `risecore/` (dùng `FB_PAGE_ID`/`FB_PAGE_TOKEN` trong `risecore/.env`). Người dùng tự bấm đăng trong
  Meta Business Suite → Nội dung → Bản nháp. Không commit mp4 (script xoá mp4 sau khi đăng), chỉ commit brief, caption, `posted.json`.
- **Không giữ video trên máy (người dùng dặn 2026-11-30, tốn dung lượng):** tải lên Facebook xong và kiểm tra đã có
  thì xoá luôn bản render (`video/out/*`, file `.raw.mp4`, thư mục `out/` của project khác, ảnh soát). Bản test không đăng
  cũng xoá sau khi người dùng xem xong.
- Workflow `.github/workflows/risecore-post-reel.yml`: **không chạy theo lịch**, chỉ bấm tay (DRAFT/PUBLISHED) khi cần đăng từ GitHub.
- `scripts/run-next.mjs`: lấy video kế tiếp → `write-caption.mjs` (Claude API, model trong `CLAUDE_MODEL`;
  không có key thì dùng `<tên>.caption.txt` hoặc `fallbackCaption` trong brief)
  → `post-reel.mjs` (Reels API 3 bước: start → rupload → finish) → ghi `posted.json` → xoá mp4 đã đăng.
- Page Rise Core (id 644865365381501) thuộc Business portfolio nên không hiện trong `/me/accounts`;
  `get-page-token.mjs` tự tra theo handle `FB_PAGE_HANDLE`.
- Mặc định `FB_VIDEO_STATE=DRAFT` (nháp trong Meta Business Suite để người dùng duyệt). Luôn gửi `is_ai_generated=true`.
- Secrets trên GitHub: `FB_PAGE_ID`, `FB_PAGE_TOKEN`, `ANTHROPIC_API_KEY`. Lấy token: `scripts/get-page-token.mjs`.
- App Meta ID: 983371887652377. Graph API v26.0.
- Giới hạn Reels: 3–90s, ≥540×960, tối đa 30 Reels API/24h.
- `DRY_RUN=1 node scripts/run-next.mjs` để chạy thử không gọi Facebook.

## Quy tắc an toàn
- KHÔNG bao giờ commit `.env`, token, App Secret, API key (repo public). Chạy `git status` trước khi commit.
- KHÔNG in token ra log. Không thêm trigger `pull_request_target` vào workflow.
- Nội dung: chỉ đưa số liệu tập/dinh dưỡng phổ biến, có căn cứ (ví dụ đạm 1,6–2,2g/kg/ngày);
  không hứa kết quả ("lên 5kg cơ/tháng"), không body-shaming, nhắc người mới ưu tiên kỹ thuật hơn mức tạ.
- Nếu làm nội dung cho trẻ em: kênh/page riêng, chỉ vận động vui chơi, không tập tạ, không ăn kiêng.

## Việc tiếp theo (người dùng đã đồng ý hướng đi)
0. Ưu tiên: tiếng Anh. Bài 1–21 (khung sticker) đã lên Nháp 2026-11-03. **Từ 2026-11-10, video mới làm theo khung
   "Tiếng Anh 3D"** (xem mục trên), không làm thêm bài theo khung sticker.
   TikTok: người dùng đã tạo app (loại "Other") và để `TIKTOK_CLIENT_KEY`/`TIKTOK_CLIENT_SECRET` trong `risecore/.env`,
   nhưng tạm gác — làm Facebook Reels trước. Khi làm: Content Posting API, quyền `video.upload` (đẩy vào nháp TikTok).
1. (Series gym tạm dừng) Video **Ngày tập lưng** (cùng cấu trúc, cùng nhân vật).
2. Series gym tiếp: chân, vai, tay, + video ăn uống xen kẽ.
3. Nâng cấp: chuyển video thành template nhận JSON (props + `calculateMetadata`) để GitHub Actions
   tự viết kịch bản bằng Claude → render → đăng (giữ chế độ DRAFT để duyệt).
4. Có thể thêm TikTok sau (Content Posting API; app chưa audit thì bài bị ép riêng tư → nên dùng chế độ đẩy vào nháp).
