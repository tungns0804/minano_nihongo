/**
 * "Kiểm tra nhanh" ngay dưới mỗi mẫu ngữ pháp: ba câu ví dụ của chính mẫu đó, khoét phần
 * mẫu thành（　　）, chọn phần còn thiếu trong vài lựa chọn. Đọc xong một mẫu là biết
 * mình đã nắm chưa, không phải đợi tới phiên luyện ở cuối trang.
 *
 * Không vào lịch ôn, không lưu gì: đây là bước tự soát khi đang đọc, phiên luyện ở cuối
 * trang mới là chỗ luyện thật.
 *
 * File thuần để `npm run verify:grammar-visual` soát được: mọi câu phải có đáp án duy
 * nhất trong các lựa chọn.
 */

import { blankOut } from '../japanese/grammar-marks';
import type { GrammarExample, GrammarPoint } from './vocabulary.model';

export interface GrammarCheckQuestion {
  example: GrammarExample;
  /** Câu có chỗ trống, cú pháp furigana + 〈（　　）〉. */
  prompt: string;
  /** Câu đã điền, phần mẫu trong 〈〉 — hiện sau khi trả lời. */
  complete: string;
  answer: string;
  choices: string[];
}

/** Số câu mỗi lần kiểm tra — đủ để biết đã nắm chưa, ngắn để không ngắt mạch đọc. */
export const CHECK_SIZE = 3;

const CHOICE_COUNT = 4;

/**
 * Các cặp dùng thay nhau được trong nhiều câu: đặt chung một câu hỏi thì có hai đáp án
 * đúng (京都へ / 京都に 行きます).
 */
const INTERCHANGEABLE: readonly (readonly string[])[] = [
  ['に', 'へ'],
  ['て', 'で'],
  ['ても', 'でも'],
  ['たら', 'ば', 'と', 'なら'],
  ['から', 'ので'],
  ['じゃ', 'では'],
];

/**
 * Từ chỉ định こ・そ・あ・ど: đứng trong câu nào cũng thay nhau được về ngữ pháp
 * (ここは / こちらは 食堂です, お国は どこ / どちらですか) — chỉ ngữ cảnh mới phân biệt.
 */
const DEMONSTRATIVE = /あそこ|[こそあど](?:の|れ|こ|ちら)/g;

function clash(a: string, b: string): boolean {
  if (a === b) return true;
  if (INTERCHANGEABLE.some((group) => group.includes(a) && group.includes(b))) return true;
  const plain = (text: string) => text.replace(DEMONSTRATIVE, '＊');
  return plain(a) !== a && plain(a) === plain(b);
}

/** Đáp án (phần khoét) của mọi câu ví dụ trong một mẫu. */
function answersOf(point: GrammarPoint): string[] {
  return point.usages.flatMap((usage) =>
    usage.examples.flatMap((example) => blankOut(example.japanese, point.structures)?.answer ?? []),
  );
}

/**
 * Lựa chọn nhiễu: phần mẫu khoét từ câu của các mẫu KHÁC trong cùng bài — chính những thứ
 * người học vừa đọc và dễ lẫn nhất. Ưu tiên độ dài gần với đáp án đúng, để không đoán
 * được bằng cách nhìn lựa chọn nào dài nhất.
 */
function distractors(answer: string, pool: readonly string[], shuffle: <T>(items: readonly T[]) => T[]): string[] {
  const unique = [...new Set(pool)].filter((other) => !clash(other, answer) && !other.includes(answer) && !answer.includes(other));
  const ranked = shuffle(unique).sort(
    (a, b) => Math.abs(a.length - answer.length) - Math.abs(b.length - answer.length),
  );
  const picked: string[] = [];
  for (const other of ranked) {
    if (picked.some((p) => clash(p, other))) continue;
    picked.push(other);
    if (picked.length === CHOICE_COUNT - 1) break;
  }
  return picked;
}

/**
 * Tối đa `CHECK_SIZE` câu cho một mẫu. Câu nào không khoét được hoặc không đủ hai lựa
 * chọn thì bỏ. `shuffle` truyền vào để script kiểm được mà không phụ thuộc ngẫu nhiên.
 */
export function grammarCheck(
  point: GrammarPoint,
  lessonPoints: readonly GrammarPoint[],
  shuffle: <T>(items: readonly T[]) => T[],
): GrammarCheckQuestion[] {
  const pool = lessonPoints.filter((other) => other.id !== point.id).flatMap(answersOf);
  const candidates = point.usages.flatMap((usage) =>
    usage.examples.flatMap((example) => {
      const blank = blankOut(example.japanese, point.structures);
      if (!blank || !blank.answer) return [];
      const others = distractors(blank.answer, pool, shuffle);
      if (others.length === 0) return [];
      return [{ example, ...blank, choices: shuffle([blank.answer, ...others]) }];
    }),
  );
  return shuffle(candidates).slice(0, CHECK_SIZE);
}
