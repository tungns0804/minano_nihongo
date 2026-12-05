/**
 * Tiến độ của tab "Luyện thi N3": mỗi phần / mỗi loại đã thuộc bao nhiêu, còn bao nhiêu,
 * và theo nhịp học hiện tại thì khoảng ngày nào xong.
 *
 * Không có kho riêng cho "đã học": nguồn sự thật là lịch ôn (`ReviewStore`). Mục nào đã
 * luyện ít nhất một lần thì có thẻ `jk:` / `jv:` / `jg:` + id mục (xem `reviewRefOf`), nên
 *
 *  chưa học   chưa có thẻ
 *  đang học   có thẻ, chưa tới `MASTERED_STAGE`
 *  đã thuộc   thẻ ở nấc `MASTERED_STAGE` trở lên (đã nhớ qua khoảng ôn 14 ngày)
 *
 * Thẻ không ghi ngày học lần đầu, nên NHỊP HỌC (mục mới mỗi ngày) đo bằng nhật ký nhỏ:
 * mỗi lần mở tab ghi số mục đã bắt đầu của từng phần vào ngày hôm đó (`recordStarted`),
 * rồi so với một ngày trước đó (`paceOf`).
 *
 * File thuần — không Angular, không localStorage — để `npm run verify:n3-exam` kiểm được.
 */

import type { DayNumber } from '../activity/day';
import { INTERVAL_DAYS, MASTERED_STAGE, reviewKey } from '../review/review.model';
import type { ReviewCard, ReviewItemType } from '../review/review.model';
import type { N3Item, N3Part } from './n3-exam';

export const N3_CARD_TYPE: Readonly<Record<N3Part, ReviewItemType>> = {
  kanji: 'jk',
  vocab: 'jv',
  grammar: 'jg',
};

export function n3CardKey(item: N3Item): string {
  return reviewKey(N3_CARD_TYPE[item.part], item.id);
}

/**
 * Số ngày ít nhất từ lần học đầu tới lúc "đã thuộc", nếu ôn đúng hạn và lần nào cũng
 * đúng ngay: nấc 0→1 hẹn 1 ngày, 1→2 hẹn 3, 2→3 hẹn 7, lần ôn thứ tư đưa lên nấc 4.
 */
export function daysToMasterFrom(stage: number): number {
  return INTERVAL_DAYS.slice(stage, MASTERED_STAGE - 1).reduce((sum, days) => sum + days, 0);
}

export const DAYS_TO_MASTER = daysToMasterFrom(0);

export interface N3Progress {
  total: number;
  /** Đã luyện, chưa thuộc. */
  learning: number;
  mastered: number;
  /** Mục đang đến hạn ôn (hôm nay hoặc quá hạn). */
  due: number;
  /** Ngày ít nhất để mọi mục ĐÃ BẮT ĐẦU lên tới "đã thuộc"; 0 khi không còn mục đang học. */
  daysToMaster: number;
}

export function started(progress: N3Progress): number {
  return progress.learning + progress.mastered;
}

export function remaining(progress: N3Progress): number {
  return progress.total - started(progress);
}

export function progressOf(
  items: readonly N3Item[],
  cardOf: (key: string) => ReviewCard | null,
  today: DayNumber,
): N3Progress {
  const result: N3Progress = { total: items.length, learning: 0, mastered: 0, due: 0, daysToMaster: 0 };
  for (const item of items) {
    const card = cardOf(n3CardKey(item));
    if (!card) continue;
    if (card.due <= today) result.due++;
    if (card.stage >= MASTERED_STAGE) {
      result.mastered++;
      continue;
    }
    result.learning++;
    const days = Math.max(0, card.due - today) + daysToMasterFrom(card.stage);
    result.daysToMaster = Math.max(result.daysToMaster, days);
  }
  return result;
}

/** Cộng tiến độ của nhiều phần — dòng "Tổng" của bảng. */
export function sumProgress(list: readonly N3Progress[]): N3Progress {
  return list.reduce<N3Progress>(
    (sum, item) => ({
      total: sum.total + item.total,
      learning: sum.learning + item.learning,
      mastered: sum.mastered + item.mastered,
      due: sum.due + item.due,
      daysToMaster: Math.max(sum.daysToMaster, item.daysToMaster),
    }),
    { total: 0, learning: 0, mastered: 0, due: 0, daysToMaster: 0 },
  );
}

// ── Nhịp học ─────────────────────────────────────────────────────────────

/** Ngày → số mục đã bắt đầu của từng phần vào ngày đó. */
export type N3StartedLog = Readonly<Record<number, Readonly<Record<N3Part, number>>>>;

/** Nhịp đo trên tối đa bấy nhiêu ngày gần nhất — đủ dài để một hôm nghỉ không kéo về 0. */
export const PACE_WINDOW = 14;

/** Nhật ký giữ bấy nhiêu ngày; cũ hơn thì bỏ để localStorage không phình mãi. */
const LOG_KEEP_DAYS = 60;

export function recordStarted(
  log: N3StartedLog,
  today: DayNumber,
  counts: Readonly<Record<N3Part, number>>,
): N3StartedLog {
  const next: Record<number, Readonly<Record<N3Part, number>>> = {};
  for (const [day, entry] of Object.entries(log)) {
    if (Number(day) >= today - LOG_KEEP_DAYS && Number(day) < today) next[Number(day)] = entry;
  }
  next[today] = { ...counts };
  return next;
}

/**
 * Mục mới mỗi ngày của một phần (`part`), hoặc của cả ba phần khi `part` là null.
 *
 * So hôm nay với ngày CŨ NHẤT còn trong cửa sổ `PACE_WINDOW`; cửa sổ trống thì lấy ngày
 * gần nhất trước nó (người học bỏ tab vài tuần vẫn có nhịp trung bình). Chưa có ngày nào
 * trước hôm nay thì null — một ngày chưa đủ để nói nhịp.
 */
export function paceOf(log: N3StartedLog, today: DayNumber, part: N3Part | null): number | null {
  const now = log[today];
  if (!now) return null;
  const days = Object.keys(log)
    .map(Number)
    .filter((day) => day < today)
    .sort((a, b) => a - b);
  if (days.length === 0) return null;
  const base = days.find((day) => day >= today - PACE_WINDOW) ?? days[days.length - 1];
  const count = (entry: Readonly<Record<N3Part, number>>) =>
    part ? entry[part] ?? 0 : Object.values(entry).reduce((sum, value) => sum + (value ?? 0), 0);
  return Math.max(0, (count(now) - count(log[base])) / (today - base));
}

/**
 * Còn bao nhiêu ngày thì mọi mục đều "đã thuộc", với `pace` mục mới mỗi ngày.
 *
 * Học hết mục mới mất ⌈còn lại / nhịp⌉ ngày, mục cuối cùng cần thêm `DAYS_TO_MASTER`
 * ngày ôn. Hết mục mới thì chỉ còn chờ các mục đang học lên nấc. Null khi còn mục mới
 * mà nhịp là 0 / chưa đo được — không có ngày nào để hứa.
 */
export function daysToFinish(progress: N3Progress, pace: number | null): number | null {
  const left = remaining(progress);
  if (left === 0) return progress.daysToMaster;
  if (!pace || pace <= 0) return null;
  return Math.max(progress.daysToMaster, Math.ceil(left / pace) + DAYS_TO_MASTER);
}

/** Nhật ký đọc từ localStorage, bỏ những gì không đúng dạng. */
export function sanitizeStartedLog(raw: unknown): N3StartedLog {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<number, Record<N3Part, number>> = {};
  for (const [day, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (!Number.isInteger(Number(day)) || !entry || typeof entry !== 'object') continue;
    const value = entry as Record<string, unknown>;
    const num = (key: string) => (Number.isFinite(value[key]) ? Math.max(0, Number(value[key])) : 0);
    result[Number(day)] = { kanji: num('kanji'), vocab: num('vocab'), grammar: num('grammar') };
  }
  return result;
}
