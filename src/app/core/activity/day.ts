/**
 * Ngày dưới dạng SỐ NGUYÊN (số ngày từ 1970-01-01), dùng cho chuỗi ngày học, lịch ôn
 * và số lượt luyện.
 *
 * Vì sao không dùng `Date` trực tiếp: mọi phép so sánh ở đây là so sánh NGÀY, mà
 * `new Date('2026-12-10')` là nửa đêm UTC — ở múi giờ âm nó lùi về ngày 9. Chuyển sang
 * số nguyên ngay tại cửa vào thì phần còn lại không còn cơ hội sai vì múi giờ nữa.
 */
export type DayNumber = number;

const MS_PER_DAY = 86_400_000;

/**
 * Hôm nay theo LỊCH ĐỊA PHƯƠNG của người dùng.
 *
 * Lấy từ `getFullYear/getMonth/getDate` chứ không phải `toISOString`: người học ở
 * UTC+7, lúc 06:00 sáng ngày 10 thì `toISOString()` vẫn còn ghi ngày 9.
 */
export function todayDay(now: Date = new Date()): DayNumber {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY);
}

/** Ngày `day` thành chữ theo ngôn ngữ giao diện (`vi-VN`, `ja-JP`…), ví dụ "12/02/2027". */
export function formatDay(day: DayNumber, locale: string): string {
  // Ngày đã là nửa đêm UTC (xem `todayDay`) nên định dạng cũng phải theo UTC, không thì lùi một ngày.
  return new Date(day * MS_PER_DAY).toLocaleDateString(locale, {
    timeZone: 'UTC',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
