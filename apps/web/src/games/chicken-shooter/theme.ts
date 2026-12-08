// Giao diện của Chicken Shooter theo banner của chủ dự án: vũ trụ tím xanh, khối bóng bẩy viền đậm
// (viên thuốc xanh dương, khối vàng cho điểm và lựa chọn, nút đỏ cho hành động chính), biển gỗ như tấm
// "ONLINE" trên banner. Grandstander cho chữ to tròn mập, Lexend cho chữ thường.

export const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Grandstander:wght@800;900&family=Lexend:wght@500;700;800&display=swap';

export const DISPLAY = "font-['Grandstander',sans-serif] font-black";

/** Lớp CSS dùng chung (gắn ở thẻ gốc). */
export const CSS = `
.cs-root{color:#fff;font-family:Lexend,sans-serif;background:linear-gradient(170deg,#0c0a3e 0%,#1d1470 38%,#2a1a8a 60%,#0e2f8f 100%)}
:where(.cs-root) :where(h1,h2,h3){color:inherit}
.cs-root ::selection{background:#ffc21a;color:#2a1300}
/* Tiêu đề nhận focus bằng code khi mở bảng (tabindex=-1) chỉ để trình đọc màn hình đọc từ đó, không cần vòng sáng. */
.cs-root :focus-visible:not([tabindex="-1"]){outline:3px solid #ffd23d;outline-offset:3px}
.cs-cap{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:linear-gradient(#3d86ff,#1d4fc9);border:3px solid #0b1650;box-shadow:inset 0 3px 0 rgb(255 255 255/.35),inset 0 -4px 0 rgb(0 0 0/.18),0 4px 0 #0b1650;font-family:Grandstander,sans-serif;font-weight:900;text-shadow:0 2px 0 #0b1650}
.cs-gold{background:linear-gradient(#ffe27a,#ffb514 60%,#f08c0a);border-color:#6a3200;color:#fff;text-shadow:0 2px 0 #8a4200;box-shadow:inset 0 3px 0 rgb(255 255 255/.55),inset 0 -4px 0 rgb(150 60 0/.25),0 4px 0 #6a3200}
.cs-gold-dark{background:linear-gradient(#ffe27a,#ffb514);border-color:#6a3200;color:#3a1a00;text-shadow:none;box-shadow:inset 0 3px 0 rgb(255 255 255/.55),0 4px 0 #6a3200}
.cs-red{background:linear-gradient(#ff7a6e,#ff3b2f 55%,#c8170e);border:4px solid #5a0d08;box-shadow:inset 0 4px 0 rgb(255 255 255/.4),0 6px 0 #5a0d08;color:#fff;text-shadow:0 3px 0 #5a0d08;font-family:Grandstander,sans-serif;font-weight:900}
.cs-cap.grid{display:grid;place-items:center}
.cs-plank{display:inline-flex;align-items:center;gap:6px;border-radius:10px;background:linear-gradient(#e0a463,#b9773a);border:3px solid #5a2a00;box-shadow:inset 0 2px 0 rgb(255 230 190/.55),0 3px 0 #5a2a00;color:#3a1800;font-family:Grandstander,sans-serif;font-weight:900}
.cs-panel{border-radius:22px;background:rgb(11 22 80/.72);border:3px solid #3d86ff;box-shadow:0 10px 24px -10px rgb(0 0 0/.6)}
.cs-press{transition:transform .1s ease-out,box-shadow .1s ease-out}
.cs-press:active{transform:translateY(3px)}
/* :where giữ độ ưu tiên 0 để nút nào muốn khác (thẻ phi thuyền khoá: disabled:opacity-100) thắng được. */
:where(.cs-press:disabled){opacity:.5}
.cs-logo{display:block;font-family:Grandstander,sans-serif;font-weight:900;line-height:.88;-webkit-text-stroke:3px #2a1300;paint-order:stroke fill}
@keyframes cs-pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}
.cs-pop{animation:cs-pop .45s cubic-bezier(.2,.8,.3,1.2) both}
@keyframes cs-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.cs-bob{animation:cs-bob 2.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.cs-pop,.cs-bob{animation:none}.cs-press{transition:none}}
`;
