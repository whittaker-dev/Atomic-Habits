import { CHAPTERS, SHIP_IDS, isWeapon, type Carry, type ShipId } from './engine';

// Lưu trên máy của Chicken Shooter (localStorage): phi thuyền đang chọn, chương đã mở, điểm cao nhất,
// và ván đang dở của chế độ một mình (lưu ở đầu mỗi chương, để hôm sau chơi tiếp từ chương đó với
// đúng mạng, súng, tên lửa, đùi gà và điểm). Chơi với bạn thì không lưu ván.

const KEY = 'chickenshooter.save';

export type Save = {
  ship: ShipId;
  /** Chương cao nhất được chọn để bắt đầu (qua chương 1 thì mở chương 2…). */
  unlocked: number;
  best: number;
  run: { chapter: number; ship: ShipId; carry: Carry } | null;
};

const EMPTY: Save = { ship: 'vang', unlocked: 1, best: 0, run: null };

export function loadSave(): Save {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    if (!raw || typeof raw !== 'object') return { ...EMPTY };
    return {
      ship: SHIP_IDS.includes(raw.ship as ShipId) ? (raw.ship as ShipId) : 'vang',
      unlocked: Math.min(CHAPTERS, Math.max(1, Math.floor(Number(raw.unlocked) || 1))),
      best: Math.max(0, Math.floor(Number(raw.best) || 0)),
      run:
        raw.run && typeof raw.run === 'object' && typeof raw.run.chapter === 'number'
          ? {
              ...raw.run,
              // Ván lưu từ bản có Kim băng (đã bỏ): đổi sang Sét xanh, cùng màu pha lê xanh dương.
              carry: {
                ...raw.run.carry,
                weapon: isWeapon(raw.run.carry?.weapon) ? raw.run.carry.weapon : 'set',
                // Bản cũ đếm túi bắp (`corn`), nay là đùi gà.
                legs:
                  raw.run.carry?.legs ??
                  (raw.run.carry as { corn?: number } | undefined)?.corn ??
                  0,
              },
            }
          : null,
    };
  } catch {
    return { ...EMPTY };
  }
}

export function writeSave(s: Save) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Không lưu được (chế độ riêng tư, bộ nhớ đầy): vẫn chơi được, chỉ là không nhớ tiến độ.
  }
}
