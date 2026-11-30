import { PALETTE } from './theme';

// Chất liệu vẽ bằng canvas của Ô Ăn Quan, dùng chung cho cảnh 3D (làm texture) và giao diện (làm ảnh
// nền CSS), để biển gỗ trên màn và mặt bàn 3D là cùng một thứ gỗ, chiếu ngoài màn chờ là cùng một tấm
// chiếu dưới bàn. Hạt giống cố định nên lần nào vẽ cũng ra giống hệt.

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  return cv;
}

/** Vân gỗ: nền mật ong, thớ dài lượn nhẹ theo chiều ngang, vài mắt gỗ. */
export function woodCanvas(base: string = PALETTE.wood, dark = '#6b3e18') {
  return paint(1024, 256, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 1024, 256);
    const rnd = seeded(11);
    for (let i = 0; i < 80; i++) {
      const y0 = rnd() * 256;
      c.strokeStyle = dark;
      c.globalAlpha = 0.05 + rnd() * 0.13;
      c.lineWidth = 0.8 + rnd() * 2.4;
      c.beginPath();
      const f = 60 + rnd() * 50;
      const a = 2 + rnd() * 5;
      for (let x = 0; x <= 1024; x += 16)
        c[x ? 'lineTo' : 'moveTo'](x, y0 + Math.sin(x / f + i) * a);
      c.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const x = 150 + rnd() * 700;
      const y = 40 + rnd() * 170;
      c.globalAlpha = 0.25;
      c.fillStyle = dark;
      c.beginPath();
      c.ellipse(x, y, 16 + rnd() * 10, 5 + rnd() * 3, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  });
}

/** Chiếu cói: sợi cói đan cài (một sợi nổi, một sợi chìm, so le từng hàng), viền vải đỏ trơn có
 * nẹp cói hai mép. */
export function matCanvas(withBorder = true) {
  const W = 1024;
  const H = 680;
  return paint(W, H, (c) => {
    c.fillStyle = '#e2b56c';
    c.fillRect(0, 0, W, H);
    const cell = 9;
    const rnd = seeded(3);
    for (let y = 0; y < H; y += cell)
      for (let x = 0; x < W; x += cell) {
        const over = (x / cell + y / cell) % 2 === 0;
        const t = 0.9 + rnd() * 0.2;
        c.fillStyle = over
          ? `rgb(${Math.round(236 * t)},${Math.round(184 * t)},${Math.round(112 * t)})`
          : `rgb(${Math.round(205 * t)},${Math.round(150 * t)},${Math.round(84 * t)})`;
        if (over) c.fillRect(x + 1, y + 2, cell - 2, cell - 4);
        else c.fillRect(x + 2, y + 1, cell - 4, cell - 2);
        // Bóng mảnh ở mép sợi để thấy sợi gối lên nhau.
        c.fillStyle = 'rgba(110,70,25,.22)';
        if (over) c.fillRect(x + 1, y + cell - 2, cell - 2, 1);
        else c.fillRect(x + cell - 2, y + 1, 1, cell - 2);
      }
    if (!withBorder) return;
    const band = 46;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.rect(band, band, W - 2 * band, H - 2 * band);
    c.clip('evenodd');
    c.fillStyle = PALETTE.border;
    c.fillRect(0, 0, W, H);
    // Thớ vải dệt mảnh, cùng tông đỏ.
    c.fillStyle = 'rgba(70,10,5,.12)';
    for (let i = 0; i < W; i += 4) c.fillRect(i, 0, 1, H);
    c.restore();
    // Nẹp cói hai mép viền.
    c.strokeStyle = '#d9a95e';
    c.lineWidth = 5;
    c.strokeRect(band - 2, band - 2, W - 2 * band + 4, H - 2 * band + 4);
    c.strokeRect(3, 3, W - 6, H - 6);
  });
}

/** Sân đá: phiến đá màu hồng đất xếp lệch nhau, mỗi phiến một cỡ, mạch vữa sẫm, rêu lấm tấm. */
export function flagstoneCanvas() {
  return paint(512, 512, (c) => {
    c.fillStyle = '#8f6b55';
    c.fillRect(0, 0, 512, 512);
    const rnd = seeded(5);
    let y = 0;
    while (y < 512) {
      const h = 70 + rnd() * 60;
      let x = -rnd() * 80;
      while (x < 512) {
        const w = 80 + rnd() * 90;
        const t = 0.88 + rnd() * 0.18;
        c.fillStyle = `rgb(${Math.round(206 * t)},${Math.round(158 * t)},${Math.round(128 * t)})`;
        const g = 5;
        c.beginPath();
        c.roundRect(x + g, y + g, w - 2 * g, h - 2 * g, 10 + rnd() * 8);
        c.fill();
        c.fillStyle = 'rgba(255,235,215,.12)';
        c.fillRect(x + g + 4, y + g + 3, w - 2 * g - 8, 3);
        x += w;
      }
      y += h;
    }
    c.fillStyle = 'rgba(90,120,60,.18)';
    for (let i = 0; i < 40; i++) {
      c.beginPath();
      c.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 6, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Rổ tre: nan tre đan chéo, nan sáng nan tối xen nhau. */
export function basketCanvas() {
  return paint(512, 128, (c) => {
    c.fillStyle = '#9c6f35';
    c.fillRect(0, 0, 512, 128);
    const cell = 16;
    for (let y = 0; y < 128; y += cell)
      for (let x = 0; x < 512; x += cell) {
        const over = (x / cell + y / cell) % 2 === 0;
        c.fillStyle = over ? '#d9ad66' : '#b98a48';
        c.fillRect(x + 1, y + 1, cell - 2, cell - 2);
        c.fillStyle = 'rgba(70,40,10,.3)';
        c.fillRect(x + (over ? 1 : cell - 3), y + 1, 2, cell - 2);
      }
  });
}

const urls = new Map<string, string>();

/** Ảnh data URL của một chất liệu, để làm nền CSS cho biển gỗ và chiếu (vẽ một lần, giữ lại). */
export function artUrl(kind: 'wood' | 'mat'): string {
  let u = urls.get(kind);
  if (!u) {
    u = (kind === 'wood' ? woodCanvas('#d39a5c', '#7a4a1e') : matCanvas(false)).toDataURL(
      'image/jpeg',
      0.85,
    );
    urls.set(kind, u);
  }
  return u;
}
