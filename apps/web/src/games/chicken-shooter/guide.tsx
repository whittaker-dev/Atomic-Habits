'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { BigButton, SpriteIcon } from './battle';
import {
  CHAPTERS,
  LEGS_PER_MISSILE,
  MAX_LEVEL,
  NOEL_EVERY,
  SHIELD_S,
  SHIPS,
  SHIP_IDS,
  START_LIVES,
  WAVES,
  WEAPONS,
  bolt,
  volley,
} from './engine';
import { ShipArt, SpaceBackdrop } from './screens';
import { DISPLAY } from './theme';

// Cẩm nang: cách chơi lấy thẳng từ luật (engine.ts): số đợt, số chương, số đùi gà đổi tên lửa, số tia
// của từng súng theo cấp, thông số từng phi thuyền.

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cs-panel flex flex-col gap-2 p-4">
      <h2 className={`${DISPLAY} text-[22px] text-[#ffd23d]`}>{title}</h2>
      {children}
    </section>
  );
}

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[15px] font-semibold leading-snug">
      <span className="grid h-11 w-11 shrink-0 place-items-center">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export function Guide({ onClose }: { onClose: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    head.current?.focus();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const bubble = (id: string) => (
    <svg viewBox="0 0 60 60" className="h-11 w-11" aria-hidden>
      <use href="#bubble" width="60" height="60" />
      <use href={`#${id}`} x="16" y="16" width="28" height="28" />
    </svg>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-guide"
      className="cs-root fixed inset-0 z-40 overflow-y-auto"
    >
      <SpaceBackdrop />
      <div className="relative mx-auto flex w-full max-w-[560px] flex-col gap-4 px-4 pb-10 pt-[max(14px,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <h1
            id="cs-guide"
            ref={head}
            tabIndex={-1}
            className="cs-logo text-[40px] text-[#ffc21a] outline-none [text-shadow:0_4px_0_#6a3200]"
          >
            Cẩm nang
          </h1>
          <button type="button" onClick={onClose} className="cs-cap cs-press h-11 px-4 text-[16px]">
            Đóng
          </button>
        </div>

        <Card title="Điều khiển">
          <p className="text-[15px] font-semibold leading-relaxed">
            Điện thoại: chạm và kéo ở đâu trên màn cũng được, phi thuyền đi theo ngón tay mà không
            bị ngón tay che. Máy tính: phi thuyền bám theo chuột, hoặc dùng phím mũi tên / WASD. Phi
            thuyền tự bắn liên tục. Bấm nút đỏ (hoặc phím cách) để phóng tên lửa.
          </p>
        </Card>

        <Card title="Ba loại súng">
          {(['vang', 'laze', 'set'] as const).map((w) => (
            <Row
              key={w}
              icon={
                <SpriteIcon
                  id={w === 'vang' ? 'bolt' : `bolt-${w}`}
                  vb="0 0 24 80"
                  className="h-11 w-4"
                />
              }
            >
              <b>{WEAPONS[w].name}</b>:{' '}
              {w === 'vang'
                ? `bắn toả quạt, cấp 1 một tia, cấp ${MAX_LEVEL} ${volley(MAX_LEVEL).length} tia.`
                : w === 'laze'
                  ? 'một luồng sáng liền quét thẳng lên, đốt mọi con gà trong cột; cấp cao thì luồng to và nóng hơn.'
                  : `tự phóng vào con gà gần nhất rồi nhảy sang con bên cạnh; cấp ${MAX_LEVEL} một phát trúng ${bolt(MAX_LEVEL).chain} con.`}
            </Row>
          ))}
          <p className="text-[14px] font-semibold opacity-85">
            Súng có {MAX_LEVEL} cấp. Mất một mạng thì súng tụt 2 cấp.
          </p>
        </Card>

        <Card title="Vật phẩm rơi ra">
          <Row icon={bubble('i-gun-yellow')}>
            Pha lê vàng, xanh lá, xanh dương: cùng màu súng đang dùng thì lên một cấp, khác màu thì
            đổi sang súng đó và giữ nguyên cấp.
          </Row>
          <Row icon={bubble('i-star')}>Ngôi sao: súng lên một cấp.</Row>
          <Row icon={bubble('i-shield')}>
            Khiên: {SHIELD_S} giây không sợ trứng, không sợ va chạm.
          </Row>
          <Row icon={bubble('i-life')}>Trái tim: thêm một mạng (hiếm, trùm nào cũng rơi).</Row>
          <Row icon={<SpriteIcon id="drumstick" vb="0 0 44 44" className="h-10 w-10" />}>
            Đùi gà: nhặt đủ {LEGS_PER_MISSILE} cái thì có thêm một tên lửa. Tên lửa nổ giữa sân, hạ
            hết gà thường và làm trùm mất 15% máu.
          </Row>
        </Card>

        <Card title="Đàn gà côn đồ">
          <Row icon={<SpriteIcon id="hen-b" vb="-2 -10 94 90" className="h-11 w-12" />}>
            Gà thường (đủ màu, màu nào cũng như nhau): trúng 1 phát là xong (càng về sau càng bền),
            thả trứng rơi thẳng.
          </Row>
          <Row icon={<SpriteIcon id="cool" vb="-2 -10 94 90" className="h-11 w-12" />}>
            Gà kính đen: bền gấp đôi, thả trứng nhắm vào bạn.
          </Row>
          <Row icon={<SpriteIcon id="helm" vb="-2 -10 94 90" className="h-11 w-12" />}>
            Gà mũ bảo hiểm: bền gấp bốn.
          </Row>
          <Row icon={<SpriteIcon id="boss" vb="-2 -10 94 90" className="h-11 w-12" />}>
            Gà Vua (vương miện, áo choàng đỏ): trùm đợt {WAVES} của mỗi chương, thả cả quạt trứng.
          </Row>
        </Card>

        <Card title="Chiến dịch">
          <p className="text-[15px] font-semibold leading-relaxed">
            {CHAPTERS} chương, mỗi chương {WAVES} đợt, đợt cuối là trùm. Cứ {NOEL_EVERY} chương lại
            một đêm Noel: tuyết rơi, gà đội mũ ông già Noel, trùm là Gà Vua đội mũ Noel. Bắt đầu với{' '}
            {START_LIVES} mạng. Qua chương nào thì lần sau được chọn bắt đầu từ chương đó; chơi một
            mình thì ván được lưu ở đầu mỗi chương để hôm sau chơi tiếp.
          </p>
        </Card>

        <Card title="Phi thuyền">
          {SHIP_IDS.map((id) => (
            <Row key={id} icon={<ShipArt id={id} className="h-11 w-9" />}>
              <b>{SHIPS[id].name}</b>: chịu {SHIPS[id].armor} đòn mỗi mạng
              {SHIPS[id].power > 1
                ? `, đạn mạnh hơn ${Math.round((SHIPS[id].power - 1) * 100)}%`
                : ''}
              {SHIPS[id].speed >= 620
                ? ', bay nhanh'
                : SHIPS[id].speed < 500
                  ? ', bay chậm hơn'
                  : ''}
              {SHIPS[id].unlock ? ` · mở khi qua chương ${SHIPS[id].unlock}` : ''}.
            </Row>
          ))}
        </Card>

        <Card title="Chơi với bạn">
          <p className="text-[15px] font-semibold leading-relaxed">
            Một người tạo phòng và gửi mã hoặc QR, người kia nhập mã để vào. Hai phi thuyền cùng bắn
            một chiến dịch, mỗi người một máy, mỗi người tự nhặt đồ và có mạng riêng; gà bền hơn một
            chút cho cân. Chủ phòng tải lại trang thì phòng đóng.
          </p>
        </Card>

        <BigButton onClick={onClose} red>
          Vào bắn thôi
        </BigButton>
      </div>
    </div>
  );
}
