import type { CSSProperties } from 'react';

// Bảng màu và font riêng của Ô Ăn Quan: chơi trên sân nhà nắng ấm, bàn gỗ khắc ô đặt trên chiếu cói
// viền đỏ, tiêu đề và nút là biển gỗ khắc chữ. Người chơi A luôn là đỏ, B luôn là xanh lá, ở mọi màn.
// Giao diện React đọc màu qua biến CSS (--oq-*) gắn ở thẻ gốc; cảnh 3D đọc thẳng PALETTE.

export const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Paytone+One&family=Quicksand:wght@500;600;700&display=swap';

export const PALETTE = {
  wood: '#c98a4b', // mặt bàn và biển gỗ
  woodLight: '#dda468',
  woodDeep: '#a86a34',
  rim: '#7a4a22', // mép gỗ sẫm
  carve: '#5b3214', // chữ khắc trên gỗ
  straw: '#d8b46a', // chiếu cói
  strawDeep: '#b8924a',
  border: '#b8322a', // viền chiếu
  red: '#c0392b', // người chơi A
  redDeep: '#8e2418',
  green: '#2f7a3b', // người chơi B
  greenDeep: '#1f5528',
  pebble: '#efe8da', // sỏi trắng
  pebbleDark: '#2d2723', // sỏi đen
  quan: '#5b626c', // viên quan: đá lớn xám xanh
  ground: '#cdb58c', // sân gạch đá
  sun: '#fff4dc', // chữ sáng trên nền gỗ sẫm
} as const;

export const VARS = Object.fromEntries(
  Object.entries(PALETTE).map(([k, v]) => [`--oq-${k}`, v]),
) as CSSProperties;

/** Chữ biển gỗ: tiêu đề, số đếm, nút. Chữ thường dùng Quicksand. */
export const DISPLAY = "font-['Paytone_One',sans-serif]";

/** Màu từng người chơi: ghế 0 (A) đỏ, ghế 1 (B) xanh lá. */
export const SEAT = [
  { color: PALETTE.red, deep: PALETTE.redDeep },
  { color: PALETTE.green, deep: PALETTE.greenDeep },
] as const;
