'use client';

import { useEffect, useState } from 'react';
import { cleanName, nameError } from '../bong-bong-bum/name';
import { CODE_LENGTH, isValidCode, normalizeCode } from '../bong-bong-bum/net';
import { BOT_NAME } from './bot';
import { CHAMBERS, START_CHIPS, ANTE } from './engine';

// Màn vào bàn (tên, mở bàn, nhập mã, chơi với máy), luật chơi tóm tắt, và phòng chờ (mã bàn, QR,
// hai ghế).

const btn =
  'inline-flex min-h-12 items-center justify-center rounded-lg px-5 text-base font-extrabold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40';
export const PRIMARY = `${btn} bg-[color:var(--xt-amber)] text-[color:var(--xt-night)] hover:brightness-110`;
export const GHOST = `${btn} border border-[color:var(--xt-line)] text-[color:var(--xt-cream)] hover:bg-white/5`;

export function HomeScreen({
  name,
  onName,
  notice,
  pendingRoom,
  onHost,
  onJoin,
  onSolo,
}: {
  name: string;
  onName: (n: string) => void;
  notice: string | null;
  pendingRoom: string | null;
  onHost: () => void;
  onJoin: (code: string) => void;
  onSolo: () => void;
}) {
  const [draft, setDraft] = useState(name);
  const [code, setCode] = useState(pendingRoom ?? '');
  useEffect(() => setDraft(name), [name]);
  useEffect(() => {
    if (pendingRoom) setCode(pendingRoom);
  }, [pendingRoom]);
  const error = nameError(draft);
  const commit = () => onName(draft);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      <header className="flex flex-col gap-3 pt-4">
        <p className="text-sm font-bold tracking-[0.2em] text-[color:var(--xt-amber)] uppercase">
          Bài năm lá · hai người · online hoặc với máy
        </p>
        <h1 className="xt-display text-6xl leading-none sm:text-7xl">Xì Tố</h1>
        <p className="max-w-md text-lg text-[color:var(--xt-muted)]">
          Tố cho đã, nhưng thua khi lật bài thì phải cầm súng ổ xoay lên. Sáu ổ, một viên đạn. Ai
          gục trước là thua trận.
        </p>
      </header>

      {notice && (
        <p
          role="alert"
          className="rounded-lg border border-[color:var(--xt-blood)] bg-[rgba(142,20,38,0.15)] px-4 py-3 font-bold"
        >
          {notice}
        </p>
      )}

      <section className="flex flex-col gap-3">
        <label htmlFor="xt-name" className="font-bold">
          Tên bạn
        </label>
        <input
          id="xt-name"
          value={draft}
          onChange={(e) => setDraft(cleanName(e.target.value))}
          onBlur={commit}
          autoComplete="nickname"
          placeholder="Vd: Tư Mập"
          className="min-h-12 rounded-lg border border-[color:var(--xt-line)] bg-[color:var(--xt-panel)] px-4 text-lg font-bold outline-none focus:border-[color:var(--xt-amber)]"
        />
        {draft && error && <p className="text-sm text-[color:var(--xt-muted)]">{error}</p>}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--xt-line)] bg-[color:var(--xt-panel)] p-4">
          <h2 className="xt-display text-2xl">Mở bàn mới</h2>
          <p className="text-sm text-[color:var(--xt-muted)]">
            Nhận mã bàn và QR để mời một người.
          </p>
          <button
            type="button"
            className={`${PRIMARY} mt-auto`}
            disabled={!!error}
            onClick={() => {
              commit();
              onHost();
            }}
          >
            Mở bàn
          </button>
        </div>
        <form
          className="flex flex-col gap-3 rounded-xl border border-[color:var(--xt-line)] bg-[color:var(--xt-panel)] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            commit();
            onJoin(code);
          }}
        >
          <h2 className="xt-display text-2xl">Vào bàn bạn mở</h2>
          <label htmlFor="xt-code" className="text-sm text-[color:var(--xt-muted)]">
            Mã bàn {CODE_LENGTH} ký tự
          </label>
          <input
            id="xt-code"
            value={code}
            onChange={(e) => setCode(normalizeCode(e.target.value))}
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={CODE_LENGTH}
            placeholder="ABC234"
            className="min-h-12 rounded-lg border border-[color:var(--xt-line)] bg-[color:var(--xt-night)] px-4 text-center font-mono text-xl font-bold tracking-[0.3em] outline-none focus:border-[color:var(--xt-amber)]"
          />
          <button type="submit" className={PRIMARY} disabled={!!error || !isValidCode(code)}>
            Vào bàn
          </button>
        </form>
        <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--xt-line)] bg-[color:var(--xt-panel)] p-4 sm:col-span-2 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h2 className="xt-display text-2xl">Chơi với máy</h2>
            <p className="text-sm text-[color:var(--xt-muted)]">
              Chưa có ai rủ? Ngồi một mình với {BOT_NAME}, tay chơi lì đòn của quán. Không cần mạng.
            </p>
          </div>
          <button
            type="button"
            className={`${GHOST} shrink-0 sm:ml-auto`}
            disabled={!!error}
            onClick={() => {
              commit();
              onSolo();
            }}
          >
            Ngồi với máy
          </button>
        </div>
      </section>

      <Rules />
    </div>
  );
}

function Rules() {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[color:var(--xt-line)] p-5">
      <h2 className="xt-display text-2xl">Luật chơi</h2>
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-[color:var(--xt-muted)] marker:font-bold marker:text-[color:var(--xt-amber)]">
        <li>
          Bài 32 lá, từ 7 tới A. Mỗi người có {START_CHIPS.toLocaleString('vi-VN')} chip ảo, mỗi ván
          góp {ANTE} chip tiền gà.
        </li>
        <li>Chia 2 lá úp. Bạn chọn 1 lá lật ngửa, lá còn lại là tẩy, chỉ mình bạn thấy.</li>
        <li>
          Ai có bài ngửa lớn hơn nói trước: <b>Không tố</b>, <b>Theo</b>, <b>Tố</b> hoặc{' '}
          <b>Úp bỏ</b>. Mỗi lần tố không quá tiền trên bàn; lá thứ năm được <b>tố tất</b>.
        </li>
        <li>Chia thêm từng lá ngửa tới đủ 5 lá, mỗi lá một vòng tố. Cuối cùng lật tẩy so bài.</li>
        <li>
          Thua khi lật bài thì phải bóp cò khẩu súng của mình. Súng có {CHAMBERS} ổ, một viên đạn;
          mỗi lần thoát, ổ xoay sang ổ kế nên lần sau dễ trúng hơn. Úp bỏ thì chỉ mất chip.
        </li>
        <li>Hết chip cũng phải bóp cò; thoát thì được cấp lại vốn.</li>
      </ol>
      <p className="text-sm text-[color:var(--xt-muted)]">
        Mạnh tới yếu: Thùng phá sảnh, Tứ quý, <b>Thùng</b>, Cù lũ, Sảnh, Sám cô, Thú, Đôi, Mậu thầu.
        Bài rút gọn nên Thùng đứng trên Cù lũ. Bằng nhau thì so chất: Cơ › Rô › Chuồn › Bích.
      </p>
    </section>
  );
}

function RoomQr({ link }: { link: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!link) return;
    let alive = true;
    void import('qrcode').then((QR) =>
      QR.toDataURL(link, {
        margin: 1,
        width: 320,
        color: { dark: '#0b0807', light: '#f1e6d2' },
      }).then((url) => alive && setSrc(url)),
    );
    return () => {
      alive = false;
    };
  }, [link]);
  return (
    <div className="h-36 w-36 shrink-0 rounded-lg bg-[color:var(--xt-cream)] p-1.5">
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh QR sinh tại chỗ (data URL)
        <img src={src} alt="Mã QR để vào bàn" className="h-full w-full" />
      )}
    </div>
  );
}

export function LobbyScreen({
  code,
  link,
  names,
  isHost,
  onStart,
}: {
  code: string;
  link: string;
  names: [string, string];
  isHost: boolean;
  onStart: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const ready = names[1] !== '';
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 pt-2">
      <section className="flex items-center gap-5 rounded-xl border border-[color:var(--xt-line)] bg-[color:var(--xt-panel)] p-4">
        <RoomQr link={link} />
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-sm font-bold text-[color:var(--xt-muted)]">Mã bàn</p>
          <p className="font-mono text-4xl font-extrabold tracking-[0.2em] text-[color:var(--xt-amber)]">
            {code}
          </p>
          <button
            type="button"
            className={`${GHOST} min-h-10 self-start px-3 text-sm`}
            onClick={() => {
              void navigator.clipboard?.writeText(link).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              });
            }}
          >
            {copied ? 'Đã chép link' : 'Chép link mời'}
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        {names.map((n, i) => (
          <div
            key={i}
            className="flex min-h-14 items-center justify-between rounded-lg border border-[color:var(--xt-line)] px-4"
          >
            <span className={`text-lg font-bold ${n ? '' : 'text-[color:var(--xt-muted)]'}`}>
              {n || 'Đang chờ người vào…'}
            </span>
            <span className="text-sm text-[color:var(--xt-muted)]">
              {i === 0 ? 'Chủ bàn' : n ? 'Đã ngồi' : ''}
            </span>
          </div>
        ))}
      </section>

      {isHost ? (
        <button type="button" className={PRIMARY} disabled={!ready} onClick={onStart}>
          {ready ? 'Chia bài' : 'Chờ đủ hai người'}
        </button>
      ) : (
        <p className="text-center font-bold text-[color:var(--xt-muted)]">Chờ chủ bàn chia bài…</p>
      )}
    </div>
  );
}
