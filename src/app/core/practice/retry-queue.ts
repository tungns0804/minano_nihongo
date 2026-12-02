/**
 * Câu sai quay lại ngay trong phiên — phần tính toán thuần, không đụng tới Angular.
 *
 * Trước đây câu sai chỉ hiện đáp án một lần rồi đi tiếp, tới màn kết quả mới có nút
 * "Luyện lại câu sai". Nhìn đáp án vài giây rồi bỏ qua thì không nhớ được: trí nhớ
 * hình thành lúc PHẢI TỰ NHỚ LẠI. Nên câu bị lộ đáp án được chèn lại sau vài câu nữa,
 * và phiên chỉ xong khi mọi câu đã đúng ít nhất một lần.
 *
 * Quy tắc (mỗi quy tắc có một ca trong `npm run verify:retry`):
 *  - Chỉ câu LỘ ĐÁP ÁN (`revealed`: hết lượt hoặc bấm xem đáp án) mới quay lại. Câu
 *    đúng sau một lần sai thì người học đã tự sửa được rồi.
 *  - Câu quay lại cách câu vừa sai `RETRY_GAP` câu — đủ xa để không chép lại đáp án
 *    vừa thấy, đủ gần để vẫn còn trong trí nhớ ngắn hạn. Gần cuối phiên thì xếp cuối.
 *  - Một câu quay lại nhiều nhất `MAX_RETRIES` lần: bí thật thì để dành cho lịch ôn,
 *    đừng giữ người học trong một vòng lặp không thoát ra được.
 *  - Lượt làm lại KHÔNG ghi vào lịch ôn: lịch ôn chấm theo lần trả lời đầu tiên, vì
 *    đúng ngay sau khi vừa thấy đáp án không có nghĩa là đã nhớ.
 */

/** Số câu khác chen giữa câu vừa sai và lần nó quay lại. */
export const RETRY_GAP = 4;
/** Một câu quay lại nhiều nhất ngần này lần trong một phiên. */
export const MAX_RETRIES = 3;

/** Câu ở lượt `round` (0 = lần đầu) vừa có kết quả `status` thì có quay lại không. */
export function shouldRetry(status: string, round: number): boolean {
  return status === 'revealed' && round < MAX_RETRIES;
}

/** Vị trí chèn bản làm lại của câu đang ở `index`, trong danh sách dài `length`. */
export function retryPosition(index: number, length: number): number {
  return Math.min(index + 1 + RETRY_GAP, length);
}

/** Chèn `item` vào vị trí `at` — trả mảng mới, không sửa mảng cũ. */
export function insertAt<T>(list: readonly T[], at: number, item: T): T[] {
  return [...list.slice(0, at), item, ...list.slice(at)];
}
