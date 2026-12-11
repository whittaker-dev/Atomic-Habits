import { isRed, rankLabel, SUIT_SYMBOL, type Card } from './cards';

// Hình vẽ bằng canvas của Xì Tố: mặt bài, lưng bài, chip, nỉ bàn và sàn gỗ. Mặt bài dùng chung cho
// cảnh 3D (texture) và cho hai nút chọn lá trong giao diện (data URL), để hai nơi nhìn giống hệt nhau.
// Lá J, Q, K vẽ chữ lớn trong khung hoa văn, không vẽ hình người.

export const CARD_W = 256;
export const CARD_H = 358;

const INK_RED = '#b3122e';
const INK_BLACK = '#17141a';
const PAPER = '#f4ecdc';
const GOLD = '#c9a24a';

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function corner(g: CanvasRenderingContext2D, card: Card) {
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = '800 58px "Playfair Display", Georgia, serif';
  g.fillText(rankLabel(card.rank), 38, 66);
  g.font = '700 42px system-ui, sans-serif';
  g.fillText(SUIT_SYMBOL[card.suit], 38, 108);
}

export function drawCardFace(g: CanvasRenderingContext2D, card: Card) {
  const ink = isRed(card.suit) ? INK_RED : INK_BLACK;
  g.clearRect(0, 0, CARD_W, CARD_H);
  roundRect(g, 0, 0, CARD_W, CARD_H, 20);
  g.fillStyle = PAPER;
  g.fill();
  // Giấy cũ: viền ố nhẹ.
  const edge = g.createRadialGradient(
    CARD_W / 2,
    CARD_H / 2,
    CARD_H * 0.3,
    CARD_W / 2,
    CARD_H / 2,
    CARD_H * 0.7,
  );
  edge.addColorStop(0, 'rgba(120,90,40,0)');
  edge.addColorStop(1, 'rgba(120,90,40,0.22)');
  g.fillStyle = edge;
  g.fill();

  g.fillStyle = ink;
  corner(g, card);
  g.save();
  g.translate(CARD_W, CARD_H);
  g.rotate(Math.PI);
  corner(g, card);
  g.restore();

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (card.rank >= 11 && card.rank <= 13) {
    // Lá hình: khung hai lớp, chữ lớn, chất nhỏ ở trên và dưới.
    g.strokeStyle = ink;
    g.lineWidth = 3;
    g.strokeRect(70, 60, CARD_W - 140, CARD_H - 120);
    g.lineWidth = 1.5;
    g.strokeRect(78, 68, CARD_W - 156, CARD_H - 136);
    g.fillStyle = GOLD;
    g.globalAlpha = 0.25;
    g.fillRect(78, 68, CARD_W - 156, CARD_H - 136);
    g.globalAlpha = 1;
    g.fillStyle = ink;
    g.font = '800 120px "Playfair Display", Georgia, serif';
    g.fillText(rankLabel(card.rank), CARD_W / 2, CARD_H / 2 + 8);
    g.font = '700 34px system-ui, sans-serif';
    g.fillText(SUIT_SYMBOL[card.suit], CARD_W / 2, 100);
    g.fillText(SUIT_SYMBOL[card.suit], CARD_W / 2, CARD_H - 96);
  } else {
    g.font = `700 ${card.rank === 14 ? 170 : 130}px system-ui, sans-serif`;
    g.fillText(SUIT_SYMBOL[card.suit], CARD_W / 2, CARD_H / 2 + 6);
    if (card.rank !== 14) {
      g.font = '800 44px "Playfair Display", Georgia, serif';
      g.globalAlpha = 0.85;
      g.fillStyle = PAPER;
      g.fillText(rankLabel(card.rank), CARD_W / 2, CARD_H / 2 + 14);
      g.globalAlpha = 1;
    }
  }
}

export function drawCardBack(g: CanvasRenderingContext2D) {
  g.clearRect(0, 0, CARD_W, CARD_H);
  roundRect(g, 0, 0, CARD_W, CARD_H, 20);
  g.fillStyle = PAPER;
  g.fill();
  roundRect(g, 12, 12, CARD_W - 24, CARD_H - 24, 12);
  g.fillStyle = '#5b0f1c';
  g.fill();
  g.save();
  g.clip();
  // Lưới trám chéo màu vàng đồng.
  g.strokeStyle = 'rgba(201,162,74,0.45)';
  g.lineWidth = 2;
  for (let i = -CARD_H; i < CARD_W + CARD_H; i += 22) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + CARD_H, CARD_H);
    g.moveTo(i, CARD_H);
    g.lineTo(i + CARD_H, 0);
    g.stroke();
  }
  g.restore();
  // Huy hiệu giữa: hình thoi lồng vòng tròn, chữ XT.
  const cx = CARD_W / 2;
  const cy = CARD_H / 2;
  g.fillStyle = '#5b0f1c';
  g.strokeStyle = GOLD;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx, cy - 70);
  g.lineTo(cx + 52, cy);
  g.lineTo(cx, cy + 70);
  g.lineTo(cx - 52, cy);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, 30, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = GOLD;
  g.font = '800 30px "Playfair Display", Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('XT', cx, cy + 2);
}

export function cardCanvas(card: Card | null): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = CARD_W;
  c.height = CARD_H;
  const g = c.getContext('2d')!;
  if (card) drawCardFace(g, card);
  else drawCardBack(g);
  return c;
}

const urlCache = new Map<string, string>();
/** Ảnh mặt bài cho giao diện (nút chọn lá). Vẽ sau khi font đã nạp để chữ đúng kiểu. */
export function cardDataUrl(card: Card): string {
  const key = `${card.rank}-${card.suit}`;
  let url = urlCache.get(key);
  if (!url) {
    url = cardCanvas(card).toDataURL('image/png');
    urlCache.set(key, url);
  }
  return url;
}

/** Màu chip theo cột; mỗi cột một màu để chồng chip nhìn có mệnh giá. */
export const CHIP_COLORS = ['#b3122e', '#1f4fa3', '#e8e1d0', '#1d1a20', '#2f7d3a'];

/** Cạnh chip: nền màu, sáu vạch trắng. */
export function drawChipSide(g: CanvasRenderingContext2D, w: number, h: number, color: string) {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  g.fillStyle = color === '#e8e1d0' ? '#b3122e' : '#f4ecdc';
  for (let i = 0; i < 6; i++) g.fillRect((i / 6) * w + w / 24, 0, w / 16, h);
}

/** Mặt chip: vòng vạch quanh mép, lõi tròn có viền. */
export function drawChipTop(g: CanvasRenderingContext2D, s: number, color: string) {
  const c = s / 2;
  g.fillStyle = color;
  g.fillRect(0, 0, s, s);
  const mark = color === '#e8e1d0' ? '#b3122e' : '#f4ecdc';
  g.strokeStyle = mark;
  g.lineWidth = s * 0.09;
  g.setLineDash([s * 0.12, s * 0.14]);
  g.beginPath();
  g.arc(c, c, s * 0.42, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.lineWidth = s * 0.025;
  g.beginPath();
  g.arc(c, c, s * 0.28, 0, Math.PI * 2);
  g.stroke();
}

/** Nỉ bàn xanh rêu: hạt nhiễu, giữa sáng dưới đèn, một vòng chỉ vàng quanh chỗ đặt tiền. */
export function drawFelt(g: CanvasRenderingContext2D, s: number) {
  g.fillStyle = '#123a2c';
  g.fillRect(0, 0, s, s);
  const img = g.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 18;
    img.data[i] = Math.max(0, img.data[i]! + n);
    img.data[i + 1] = Math.max(0, img.data[i + 1]! + n);
    img.data[i + 2] = Math.max(0, img.data[i + 2]! + n);
  }
  g.putImageData(img, 0, 0);
  const light = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  light.addColorStop(0, 'rgba(80,140,100,0.35)');
  light.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = light;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(201,162,74,0.55)';
  g.lineWidth = s * 0.004;
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.17, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.4, 0, Math.PI * 2);
  g.stroke();
}

/** Sàn ván gỗ sẫm. */
export function drawPlanks(g: CanvasRenderingContext2D, s: number) {
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const y = (r / rows) * s;
    const base = 34 + ((r * 37) % 13);
    g.fillStyle = `rgb(${base + 18},${base + 6},${base - 6})`;
    g.fillRect(0, y, s, s / rows);
    g.strokeStyle = 'rgba(0,0,0,0.3)';
    g.lineWidth = 1;
    for (let k = 0; k < 14; k++) {
      const yy = y + Math.random() * (s / rows);
      g.beginPath();
      g.moveTo(0, yy);
      g.bezierCurveTo(s * 0.3, yy + 3, s * 0.6, yy - 3, s, yy + 1);
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.6)';
    g.fillRect(0, y, s, 2);
    const joint = ((r * 0.37) % 1) * s;
    g.fillRect(joint, y, 2, s / rows);
  }
}

/** Đốm sáng tròn mềm: bụi bay trong quầng đèn, chớp nòng súng. */
export function drawGlow(g: CanvasRenderingContext2D, s: number, inner: string, outer: string) {
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
}
