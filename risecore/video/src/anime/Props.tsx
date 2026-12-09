import React, {useMemo} from 'react';
import {rng} from '../voxel/data';

// Đạo cụ/hiệu ứng riêng của từng cảnh, dùng trong Scene2D. Ghi chú ở mỗi cái nói nó vẽ theo toạ độ nào:
// "thế giới" = khung 1080×1920 trước khi zoom; "nhân vật" = gốc ở chân nhân vật, trước khi nhân với FIG.
const INK = '#16121E';

/** Sao 5 cánh tâm (0,0) bán kính r */
const star = (r: number) =>
  Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');

/**
 * Phi thuyền tròn lao xuống mặt đất (thế giới). `k` 0→1 = quãng bay tới lúc chạm đất; `since` = số khung sau khi chạm
 * (âm = chưa chạm): sau đó là hố sáng + bụi toả ra.
 */
export const Pod: React.FC<{k: number; since: number; groundY: number}> = ({k, since, groundY}) => {
  const x = 1150 + (560 - 1150) * k;
  const y = -120 + (groundY - 50 - -120) * k;
  const dust = Math.max(0, since) / 40;
  return (
    <g>
      {since < 0 ? (
        <g>
          {/* Vệt lửa phía sau */}
          <line x1={x + 360} y1={y - 520} x2={x} y2={y} stroke="#FF9A3A" strokeWidth={70} strokeLinecap="round" opacity={0.35} />
          <line x1={x + 220} y1={y - 320} x2={x} y2={y} stroke="#FFE2A0" strokeWidth={30} strokeLinecap="round" opacity={0.8} />
          <circle cx={x} cy={y} r={64} fill="#D8DCE6" stroke={INK} strokeWidth={8} />
          <circle cx={x - 14} cy={y - 8} r={24} fill="#E0303A" stroke={INK} strokeWidth={6} />
        </g>
      ) : (
        <g>
          <ellipse cx={560} cy={groundY + 10} rx={170 + 400 * dust} ry={30 + 40 * dust} fill="#B89A80" opacity={Math.max(0, 0.7 - dust)} />
          <ellipse cx={560} cy={groundY + 4} rx={140} ry={26} fill="#2A1A10" />
          <circle cx={560} cy={groundY - 40} r={60} fill="#D8DCE6" stroke={INK} strokeWidth={8} />
          <circle cx={546} cy={groundY - 48} r={22} fill="#E0303A" stroke={INK} strokeWidth={6} />
          <circle cx={560} cy={groundY - 40} r={150} fill="#FFE2A0" opacity={Math.max(0, 0.6 - dust)} />
        </g>
      )}
    </g>
  );
};

/** Ông lão hiền: áo dài xanh, râu trắng, mũ tròn, chống gậy (nhân vật, đứng bên trái đứa bé) */
export const Grandpa: React.FC<{x: number}> = ({x}) => {
  const stroke = {stroke: INK, strokeWidth: 9, strokeLinejoin: 'round' as const};
  return (
    <g transform={`translate(${x},0)`}>
      <line x1={-130} y1={-480} x2={-150} y2={0} stroke="#6A4A2A" strokeWidth={18} strokeLinecap="round" />
      <path d="M-110,0 L110,0 L80,-520 L-80,-520 Z" fill="#4E8A5A" {...stroke} />
      <path d="M-30,-520 L30,-520 L0,-420 Z" fill="#E8DCC0" {...stroke} />
      <rect x={-100} y={-260} width={200} height={34} fill="#C0A060" {...stroke} />
      <path d="M-80,-500 L-130,-300" stroke={INK} strokeWidth={50} strokeLinecap="round" />
      <path d="M-80,-500 L-130,-300" stroke="#4E8A5A" strokeWidth={32} strokeLinecap="round" />
      <g transform="translate(0,-610)">
        <ellipse cx={0} cy={0} rx={70} ry={80} fill="#F2C49B" {...stroke} />
        <path d="M-56,20 Q0,140 56,20 Q30,50 0,46 Q-30,50 -56,20 Z" fill="#F4F4F0" {...stroke} />
        <path d="M-34,-6 L-14,-6 M14,-6 L34,-6" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M-74,-30 Q0,-130 74,-30 Z" fill="#3A5A8A" {...stroke} />
        <circle cx={0} cy={-90} r={14} fill="#E0303A" {...stroke} />
      </g>
    </g>
  );
};

/** Sao xoay vòng quanh đầu (choáng), tâm (0, cy) theo toạ độ nhân vật */
export const DizzyStars: React.FC<{cy: number; t: number}> = ({cy, t}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = t * 5 + (i * Math.PI * 2) / 3;
      return (
        <polygon
          key={i}
          points={star(30)}
          transform={`translate(${Math.cos(a) * 150},${cy + Math.sin(a) * 34})`}
          fill="#FFD23F"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
          opacity={Math.sin(a) > -0.2 ? 1 : 0.55}
        />
      );
    })}
  </g>
);

/** 7 viên ngọc cam có sao đỏ bay vòng quanh (nhân vật) */
export const DragonBalls: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 7}, (_, i) => {
      const a = t * 1.4 + (i * Math.PI * 2) / 7;
      const x = Math.cos(a) * 420;
      const y = -470 + Math.sin(a) * 140 + Math.sin(t * 3 + i) * 14;
      const n = i + 1;
      return (
        <g key={i} transform={`translate(${x},${y})`}>
          <circle r={70} fill="#FFB347" opacity={0.3} />
          <circle r={46} fill="#FF9A1E" stroke={INK} strokeWidth={7} />
          <circle cx={-14} cy={-16} r={12} fill="#FFFFFF" opacity={0.7} />
          {/* Số sao 1–7 xếp vòng nhỏ */}
          {Array.from({length: n}, (_, j) => {
            const b = (j * Math.PI * 2) / n;
            const rr = n === 1 ? 0 : 16;
            return <polygon key={j} points={star(n === 1 ? 14 : 8)} transform={`translate(${Math.cos(b) * rr},${Math.sin(b) * rr + 4})`} fill="#E0303A" />;
          })}
        </g>
      );
    })}
  </g>
);

/**
 * Quả cầu năng lượng giữa 2 tay rồi bắn thẳng về phía máy quay (nhân vật). `since` < 0: đang gom (cầu lớn dần);
 * sau đó: vòng sáng nở ra phủ màn hình.
 */
export const ChargeBlast: React.FC<{since: number; cx: number; cy: number; t: number}> = ({since, cx, cy, t}) => {
  if (since < 0) {
    // Lớn dần trong 2 giây trước lúc bắn
    const grow = Math.min(1, Math.max(0.2, 1 + since / 60));
    const rr = (30 + 80 * grow) * (1 + 0.08 * Math.sin(t * 30));
    return (
      <g>
        <circle cx={cx} cy={cy} r={rr * 2} fill="#7FD0FF" opacity={0.3} />
        <circle cx={cx} cy={cy} r={rr} fill="#BFE8FF" />
        <circle cx={cx} cy={cy} r={rr * 0.55} fill="#FFFFFF" />
      </g>
    );
  }
  const k = Math.min(1, since / 26);
  return (
    <g opacity={1 - Math.max(0, (since - 30) / 30)}>
      <circle cx={cx} cy={cy} r={140 + 1500 * k} fill="#7FD0FF" opacity={0.35} />
      <circle cx={cx} cy={cy} r={110 + 1100 * k} fill="#CFF0FF" opacity={0.6} />
      <circle cx={cx} cy={cy} r={90 + 700 * k} fill="#FFFFFF" opacity={0.85} />
    </g>
  );
};

/** Giấy kim tuyến rơi (thế giới) */
export const Confetti: React.FC<{frame: number}> = ({frame}) => {
  const bits = useMemo(() => {
    const r = rng(77);
    const colors = ['#FFD23F', '#FF4D5E', '#2EE6A6', '#3DA5FF', '#FFFFFF'];
    return Array.from({length: 70}, () => ({x: r() * 1080, ph: r(), w: 14 + 14 * r(), c: colors[Math.floor(r() * colors.length)], spin: r() * 10}));
  }, []);
  return (
    <g>
      {bits.map((b, i) => {
        const y = ((b.ph + frame * 0.012) % 1) * 2100 - 100;
        const x = b.x + Math.sin(frame / 12 + b.spin) * 30;
        return <rect key={i} x={x} y={y} width={b.w} height={b.w * 0.5} fill={b.c} transform={`rotate(${frame * 8 + b.spin * 40},${x},${y})`} />;
      })}
    </g>
  );
};

/** Dải mây trắng hồng ở chân trời (thế giới), trôi chậm */
export const Clouds: React.FC<{t: number; y: number}> = ({t, y}) => (
  <g fill="#FFF4F0" opacity={0.85}>
    {Array.from({length: 9}, (_, i) => {
      const x = ((i * 170 + t * 20) % 1500) - 200;
      return (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={130} ry={46} />
          <ellipse cx={x + 60} cy={y - 34} rx={80} ry={50} />
          <ellipse cx={x - 60} cy={y - 20} rx={70} ry={40} />
        </g>
      );
    })}
  </g>
);

/**
 * 2 luồng chưởng đẩy nhau (nhân vật): xanh từ tay nhân vật (hx, hy) sang phải, tím từ mép phải sang trái,
 * điểm chạm lắc qua lại.
 */
export const ClashBeams: React.FC<{hx: number; hy: number; t: number}> = ({hx, hy, t}) => {
  const mid = hx + 250 + 50 * Math.sin(t * 2.4) + 12 * Math.sin(t * 23);
  const w = 74 + 8 * Math.sin(t * 31);
  return (
    <g>
      <line x1={hx} y1={hy} x2={mid} y2={hy} stroke="#4FB8FF" strokeWidth={w * 1.7} opacity={0.4} />
      <line x1={hx} y1={hy} x2={mid} y2={hy} stroke="#CFF0FF" strokeWidth={w} />
      <line x1={mid} y1={hy} x2={hx + 2000} y2={hy} stroke="#B04AFF" strokeWidth={w * 1.7} opacity={0.4} />
      <line x1={mid} y1={hy} x2={hx + 2000} y2={hy} stroke="#F0C8FF" strokeWidth={w} />
      <circle cx={mid} cy={hy} r={130 + 20 * Math.sin(t * 27)} fill="#FFFFFF" opacity={0.55} />
      <circle cx={mid} cy={hy} r={80} fill="#FFFFFF" />
    </g>
  );
};

/**
 * Quả cầu Nguyên Khí trên đầu (nhân vật): lớn dần khi gom, các vệt sáng bay vào; `since` ≥ 0 thì cầu lao về phía
 * máy quay (phóng to + mờ dần).
 */
export const SpiritBomb: React.FC<{grow: number; since: number; frame: number}> = ({grow, since, frame}) => {
  const streaks = useMemo(() => {
    const r = rng(91);
    return Array.from({length: 30}, () => ({a: r() * Math.PI * 2, ph: r()}));
  }, []);
  const cy = -1520;
  const throwK = since < 0 ? 0 : Math.min(1, since / 24);
  const R = (90 + 250 * grow) * (1 + 3 * throwK);
  return (
    <g opacity={1 - throwK * 0.9}>
      {since < 0
        ? streaks.map((s, i) => {
            const k = 1 - ((s.ph + frame / 40) % 1);
            const d = R + 60 + 900 * k;
            return (
              <line
                key={i}
                x1={Math.cos(s.a) * d}
                y1={cy + Math.sin(s.a) * d}
                x2={Math.cos(s.a) * (d + 120)}
                y2={cy + Math.sin(s.a) * (d + 120)}
                stroke="#CFF0FF"
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.9 * (1 - k)}
              />
            );
          })
        : null}
      <circle cx={0} cy={cy + 200 * throwK} r={R * 1.35} fill="#7FD0FF" opacity={0.3} />
      <circle cx={0} cy={cy + 200 * throwK} r={R} fill="#BFE8FF" stroke="#FFFFFF" strokeWidth={10} />
      <circle cx={-R * 0.3} cy={cy - R * 0.3 + 200 * throwK} r={R * 0.35} fill="#FFFFFF" opacity={0.6} />
    </g>
  );
};

/** Bóng người tóc dài tới gối, mắt đỏ, đứng sau bên trái (thế giới) — đối thủ chung chung */
export const LongHairRival: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(190,1290) scale(1.05)">
    <g fill="#0C0608" stroke="#FF5A4A" strokeWidth={3} strokeLinejoin="round" opacity={0.96}>
      <path d="M-70,-760 L-150,-640 L-170,-380 L-200,-120 L-140,-260 L-120,-60 L-80,-300 L80,-300 L120,-60 L140,-260 L200,-120 L170,-380 L150,-640 L70,-760 Z" />
      <path d="M-50,0 L-70,-420 L-130,-560 L-110,-640 L110,-640 L130,-560 L70,-420 L50,0 Z" />
      <ellipse cx={0} cy={-720} rx={62} ry={74} />
    </g>
    <g fill="#FF3A3A" opacity={0.75 + 0.25 * Math.sin(t * 6)}>
      <path d="M-40,-724 L-12,-716 L-16,-706 L-38,-712 Z" />
      <path d="M40,-724 L12,-716 L16,-706 L38,-712 Z" />
    </g>
  </g>
);

/** Bàn học + chồng sách + đèn bàn, đứng trước nhân vật (toạ độ nhân vật) — che phần dưới người */
export const Desk: React.FC = () => {
  const stroke = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round' as const};
  const books = [
    {x: -230, w: 150, h: 34, c: '#C0402A'},
    {x: -220, w: 130, h: 30, c: '#2A6AB0'},
    {x: -236, w: 160, h: 36, c: '#3A9A5A'},
    {x: -226, w: 140, h: 30, c: '#E0A030'},
  ];
  let y = -440;
  return (
    <g>
      <rect x={-200} y={-430} width={26} height={430} fill="#6A3E22" {...stroke} />
      <rect x={174} y={-430} width={26} height={430} fill="#6A3E22" {...stroke} />
      <rect x={-290} y={-460} width={580} height={44} rx={6} fill="#A8683A" {...stroke} />
      {books.map((b, i) => {
        y -= b.h;
        return <rect key={i} x={b.x} y={y} width={b.w} height={b.h} rx={4} fill={b.c} {...stroke} strokeWidth={6} />;
      })}
      {/* Vở mở + đèn bàn */}
      <path d="M-40,-470 L40,-462 L120,-470 L120,-460 L-40,-460 Z" fill="#F4F0E0" {...stroke} strokeWidth={5} />
      <path d="M200,-460 L200,-600 L150,-660" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M110,-690 L190,-640 L160,-610 Z" fill="#E0C040" {...stroke} strokeWidth={6} />
      <ellipse cx={160} cy={-600} rx={60} ry={24} fill="#FFF0A0" opacity={0.35} />
    </g>
  );
};

/** Lửa trại lập loè (toạ độ nhân vật) */
export const Campfire: React.FC<{x: number; t: number}> = ({x, t}) => {
  const f = (k: number) => 1 + 0.18 * Math.sin(t * 13 + k) + 0.1 * Math.sin(t * 29 + k * 2);
  return (
    <g transform={`translate(${x},0)`}>
      <ellipse cx={0} cy={-40} rx={170} ry={120} fill="#FF9A3A" opacity={0.18} />
      <rect x={-90} y={-30} width={180} height={28} rx={12} fill="#5A3420" stroke={INK} strokeWidth={6} transform="rotate(-12)" />
      <rect x={-90} y={-30} width={180} height={28} rx={12} fill="#6A3E22" stroke={INK} strokeWidth={6} transform="rotate(12)" />
      <path d={`M-50,-20 Q-60,${-90 * f(0)} 0,${-170 * f(1)} Q60,${-90 * f(2)} 50,-20 Z`} fill="#FF7A2A" />
      <path d={`M-28,-20 Q-30,${-70 * f(3)} 0,${-110 * f(4)} Q30,${-70 * f(5)} 28,-20 Z`} fill="#FFD060" />
    </g>
  );
};

/** Thanh kiếm cắm xuống đất (toạ độ nhân vật) */
export const Sword: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x},0) rotate(8)`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M-14,30 L-14,-330 L0,-360 L14,-330 L14,30 Z" fill="#D8E0EA" />
    <rect x={-56} y={-352} width={112} height={22} rx={8} fill="#8A6A3A" />
    <rect x={-12} y={-460} width={24} height={110} rx={6} fill="#5A3A8A" />
    <circle cx={0} cy={-470} r={16} fill="#E0B040" />
  </g>
);

/**
 * Người thầy cao lớn che chắn phía trước (toạ độ nhân vật): da xanh, khăn quấn đầu trắng, áo choàng trắng, 2 tay
 * dang ra; 1 luồng chưởng từ mép phải đâm vào ngực. Dáng chung chung, không đồ lại hình gốc.
 */
export const Guardian: React.FC<{t: number}> = ({t}) => {
  const stroke = {stroke: INK, strokeWidth: 10, strokeLinejoin: 'round' as const};
  const skin = '#6CC04A';
  const w = 70 + 8 * Math.sin(t * 31);
  return (
    <g transform="translate(330,0)">
      <line x1={0} y1={-620} x2={1600} y2={-620} stroke="#FFD06A" strokeWidth={w * 1.7} opacity={0.4} />
      <line x1={40} y1={-620} x2={1600} y2={-620} stroke="#FFF3C0" strokeWidth={w} />
      {/* Áo choàng sau lưng */}
      <path d="M-170,-760 L170,-760 L230,0 L-230,0 Z" fill="#F4F0E8" {...stroke} />
      <path d="M-60,-30 L-70,-430 M60,-30 L70,-430" stroke={INK} strokeWidth={96} strokeLinecap="round" />
      <path d="M-60,-30 L-70,-430 M60,-30 L70,-430" stroke="#5A3A9A" strokeWidth={76} strokeLinecap="round" />
      <path d="M-120,-430 L120,-430 L150,-760 L-150,-760 Z" fill="#5A3A9A" {...stroke} />
      <rect x={-124} y={-470} width={248} height={40} rx={10} fill="#3A8ACA" {...stroke} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 150},-740 L${s * 330},-700`} stroke={INK} strokeWidth={92} strokeLinecap="round" />
          <path d={`M${s * 150},-740 L${s * 330},-700`} stroke={skin} strokeWidth={72} strokeLinecap="round" />
          <circle cx={s * 340} cy={-700} r={42} fill={skin} {...stroke} />
        </g>
      ))}
      <g transform="translate(0,-850)">
        <ellipse cx={0} cy={0} rx={70} ry={84} fill={skin} {...stroke} />
        <path d="M-74,-10 Q-80,-110 0,-112 Q80,-110 74,-10 Q0,-46 -74,-10 Z" fill="#F4F0E8" {...stroke} />
        <path d="M-50,10 L-14,20 L-16,30 L-46,24 Z M50,10 L14,20 L16,30 L46,24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <path d="M-56,-6 L-10,10 M56,-6 L10,10" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M-18,56 Q0,48 18,56" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
      <circle cx={30} cy={-620} r={110 + 14 * Math.sin(t * 27)} fill="#FFFFFF" opacity={0.5} />
    </g>
  );
};

/** Dãy nhà cao tầng có cửa sổ (thế giới, lớp xa) */
export const Skyline: React.FC<{y: number}> = ({y}) => {
  const r = rng(77);
  const blocks = Array.from({length: 11}, (_, i) => ({x: -120 + i * 125, w: 100 + 40 * r(), h: 200 + 300 * r()}));
  return (
    <g>
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={y - b.h} width={b.w} height={b.h + 200} fill={i % 2 ? '#4A6A8E' : '#3A5A7E'} />
          {Array.from({length: Math.floor(b.h / 60)}, (_, j) => (
            <rect key={j} x={b.x + 16} y={y - b.h + 24 + j * 60} width={b.w - 32} height={18} fill="#BFD8F0" opacity={0.45} />
          ))}
        </g>
      ))}
    </g>
  );
};

/** Tia khoan xoắn: lõi vàng thẳng + 2 dải tím xoắn quanh, bắn từ tay (hx, hy) sang mép phải (toạ độ nhân vật) */
export const SpiralBeam: React.FC<{hx: number; hy: number; t: number}> = ({hx, hy, t}) => {
  const helix = (phase: number) => {
    let d = '';
    for (let x = 0; x <= 1500; x += 20) {
      const y = hy + 44 * Math.sin(x / 38 - t * 18 + phase);
      d += `${x === 0 ? 'M' : ' L'}${hx + x},${y.toFixed(1)}`;
    }
    return d;
  };
  return (
    <g fill="none" strokeLinecap="round">
      <line x1={hx} y1={hy} x2={hx + 1500} y2={hy} stroke="#FFE070" strokeWidth={60} opacity={0.35} />
      <line x1={hx} y1={hy} x2={hx + 1500} y2={hy} stroke="#FFF6C0" strokeWidth={26} />
      <path d={helix(0)} stroke="#C060FF" strokeWidth={12} />
      <path d={helix(Math.PI)} stroke="#E8A0FF" strokeWidth={8} opacity={0.8} />
      <circle cx={hx} cy={hy} r={46 + 6 * Math.sin(t * 25)} fill="#FFF6C0" stroke="none" />
    </g>
  );
};
