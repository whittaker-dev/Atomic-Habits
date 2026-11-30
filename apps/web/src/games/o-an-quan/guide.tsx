'use client';

import { useEffect, useRef } from 'react';
import { IconClose } from './icons';
import { QUAN_NON_MIN, QUAN_VALUE, ROW, START_DAN } from './rules';
import { Plank } from './screens';
import { DISPLAY, PALETTE, SEAT } from './theme';

// Cẩm nang: luật Ô ăn quan đúng như rules.ts đang tính (số dân, giá quan, quan non lấy thẳng từ đó).

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: 'Bày bàn',
    body: [
      `Bàn có 10 ô dân chia hai hàng, mỗi người một hàng ${ROW[0].length} ô trước mặt, và hai ô quan hình bán nguyệt ở hai đầu.`,
      `Mỗi ô dân bày ${START_DAN} viên sỏi, mỗi ô quan đặt một viên quan (đá lớn).`,
      'Đặt máy nằm giữa hai người: mỗi người đọc tên, số quân và lời nhắc quay về phía mình.',
    ],
  },
  {
    title: 'Một lượt',
    body: [
      'Chạm một ô có dân trên hàng của bạn, rồi chạm mũi tên trái hoặc phải để chọn hướng rải.',
      'Bốc hết sỏi trong ô, rải mỗi ô một viên theo hướng đã chọn, đi vòng qua cả ô quan và hàng của người kia.',
      'Rải hết mà ô kế tiếp còn dân: bốc ô đó lên rải tiếp, cứ thế cho tới khi phải dừng.',
      'Ô kế tiếp là ô quan còn quân: hết lượt (ô quan không bao giờ được bốc lên rải).',
    ],
  },
  {
    title: 'Ăn quân',
    body: [
      'Rải xong mà ô kế tiếp trống: ăn hết quân ở ô liền sau ô trống đó.',
      'Sau ô vừa ăn lại là một ô trống rồi một ô có quân: ăn tiếp, cứ "một trống, một có" là ăn liền mấy ô.',
      'Hai ô trống liền nhau: hết lượt, không ăn gì.',
      `Ăn được quan thì một quan tính bằng ${QUAN_VALUE} dân.`,
    ],
  },
  {
    title: 'Luật quan non (bật tắt ở màn đầu)',
    body: [
      `Ô quan còn viên quan mà có ít hơn ${QUAN_NON_MIN} dân là quan non: chưa ăn được, tới đó là hết lượt.`,
      'Tắt luật này thì ăn quan lúc nào cũng được.',
    ],
  },
  {
    title: 'Hết dân trên hàng',
    body: [
      `Tới lượt mà hàng mình không còn viên nào: lấy ${ROW[0].length} dân đã ăn rải mỗi ô một viên rồi đi tiếp.`,
      'Không đủ thì vay người kia; cuối ván trả lại đủ số đã vay khi tính điểm.',
      'Cả hai cùng không đủ để rải thì ván dừng và tính điểm luôn.',
    ],
  },
  {
    title: 'Hết ván',
    body: [
      'Ăn xong cả hai viên quan là hết ván ("hết quan, tàn dân").',
      'Dân còn trên hàng của ai thì về người đó. Dân còn nằm trong ô quan lúc hết ván không tính cho ai.',
      `Điểm = số dân ăn được + ${QUAN_VALUE} × số quan, trừ phần còn nợ. Ai nhiều điểm hơn thắng.`,
      'Ván sau đổi người đi trước. Tải lại trang hay đóng máy rồi mở lại vẫn chơi tiếp được ván dở.',
    ],
  },
];

export function Guide({ onClose }: { onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="oq-guide"
      className="oq-mat fixed inset-0 z-40 overflow-y-auto"
    >
      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-4 px-4 pb-10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <Plank className="px-5 pb-1 pt-2">
            <h1
              id="oq-guide"
              ref={heading}
              tabIndex={-1}
              className={`${DISPLAY} oq-carve text-[34px] leading-tight outline-none`}
            >
              Cẩm nang
            </h1>
          </Plank>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cẩm nang"
            className="oq-plank oq-press oq-carve grid h-12 w-12 shrink-0 place-items-center rounded-full"
          >
            <IconClose className="h-6 w-6" />
          </button>
        </div>

        <Plank className="p-4">
          <BoardDiagram />
        </Plank>

        {SECTIONS.map((s) => (
          <Plank as="section" key={s.title} className="flex flex-col gap-2 p-4">
            <h2 className={`${DISPLAY} oq-carve text-[22px] leading-tight`}>{s.title}</h2>
            <ul className="flex flex-col gap-1.5">
              {s.body.map((b) => (
                <li
                  key={b}
                  className="oq-carve flex gap-2 text-[15.5px] font-semibold leading-relaxed"
                >
                  <span
                    aria-hidden
                    className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-[color:var(--oq-pebbleDark)]"
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </Plank>
        ))}
      </div>
    </div>
  );
}

/** Sơ đồ bàn nhìn từ trên: hàng của mỗi người tô màu người đó, mũi tên chỉ vòng rải. */
function BoardDiagram() {
  const cell = (x: number, y: number, seat: 0 | 1, key: string) => (
    <rect
      key={key}
      x={x}
      y={y}
      width={44}
      height={52}
      rx={10}
      fill={PALETTE.woodDeep}
      stroke={SEAT[seat].color}
      strokeWidth={3}
    />
  );
  return (
    <svg
      viewBox="0 0 380 186"
      className="w-full"
      role="img"
      aria-label="Sơ đồ bàn: hai ô quan ở hai đầu, hàng năm ô của mỗi bên ở giữa"
    >
      <rect
        x="4"
        y="20"
        width="372"
        height="146"
        rx="26"
        fill={PALETTE.wood}
        stroke={PALETTE.rim}
        strokeWidth="4"
      />
      <ellipse cx="38" cy="93" rx="24" ry="60" fill={PALETTE.woodDeep} />
      <ellipse cx="342" cy="93" rx="24" ry="60" fill={PALETTE.woodDeep} />
      <circle cx="38" cy="78" r="11" fill={PALETTE.quan} />
      <circle cx="342" cy="108" r="11" fill={PALETTE.quan} />
      {[0, 1, 2, 3, 4].map((i) => cell(76 + i * 48, 32, 1, `b${i}`))}
      {[0, 1, 2, 3, 4].map((i) => cell(76 + i * 48, 102, 0, `a${i}`))}
      <text x="190" y="14" textAnchor="middle" fontSize="14" fontWeight="700" fill={SEAT[1].deep}>
        hàng bên Xanh
      </text>
      <text x="190" y="183" textAnchor="middle" fontSize="14" fontWeight="700" fill={SEAT[0].deep}>
        hàng bên Đỏ
      </text>
    </svg>
  );
}
