// Các mô hình trong bộ sưu tập /model-figure. Thêm món mới: bỏ file GLB (bản làm nhẹ) và ảnh thu nhỏ
// cùng tên vào public/figures rồi khai một mục ở đây.

export type Finish = 'metal' | 'gloss' | 'matte';

export const FINISHES: { id: Finish; label: string }[] = [
  { id: 'metal', label: 'Kim loại' },
  { id: 'gloss', label: 'Men bóng' },
  { id: 'matte', label: 'Nhám mờ' },
];

export type Model = {
  id: string;
  name: string;
  url: string;
  /** Màu tô ban đầu. File đã có màu sẵn thì để trắng: màu là lớp nhuộm nhân lên trên. */
  color: string;
  /** Chỉ có ở file đã có màu sẵn: màu nhấn của trang khi chưa nhuộm gì. */
  accent?: string;
  /** Xoay quanh trục đứng (radian) để mặt đẹp quay ra trước. */
  turn?: number;
  /** Đứng trên mặt đế; không khai thì lơ lửng giữa khung. */
  stands?: boolean;
};

export const MODELS: Model[] = [
  {
    id: 'beast-gohan',
    name: 'Beast Gohan',
    url: '/figures/beast-gohan.glb',
    color: '#ffffff',
    accent: '#5b43c4',
    turn: -0.35,
    stands: true,
  },
  {
    id: 'silver-storm',
    name: 'Silver Storm',
    url: '/figures/silver-storm.glb',
    color: '#ffffff',
    accent: '#8a3ff0',
    stands: true,
  },
  {
    id: 'riu-pha-le',
    name: 'Rìu pha lê',
    url: '/figures/riu-pha-le.glb',
    color: '#ffffff',
    accent: '#4fb4d8',
    turn: Math.PI / 2,
  },
  { id: 'dao-reaver', name: 'Dao Reaver', url: '/figures/dao-reaver.glb', color: '#a83c30' },
  { id: 'karambit', name: 'Karambit', url: '/figures/karambit.glb', color: '#c8ced2' },
  {
    id: 'karambit-prime',
    name: 'Karambit Prime',
    url: '/figures/karambit-prime.glb',
    color: '#2f7f6d',
  },
  { id: 'riu-prime', name: 'Rìu Prime', url: '/figures/riu-prime.glb', color: '#3a63a8' },
  {
    id: 'sung-luc-reaver',
    name: 'Súng lục Reaver',
    url: '/figures/sung-luc-reaver.glb',
    color: '#b8843f',
  },
  {
    id: 'ke-laptop',
    name: 'Kệ laptop',
    url: '/figures/ke-laptop.glb',
    color: '#7a5aa6',
    stands: true,
  },
];
