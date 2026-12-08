/**
 * Tìm MẪU NGỮ PHÁP trong câu ví dụ của bài ngữ pháp, để tô nó lên và để khoét nó làm câu
 * "Kiểm tra nhanh".
 *
 * Bài ngữ pháp không ghi riêng "phần nào của câu là mẫu" — chỉ có dòng công thức
 * ("V て ください", "N1 は N2 より Aです"). Phần chữ Nhật của công thức (て ください, は, より,
 * です) chính là thứ cần nhìn thấy trong câu; ký hiệu chỗ trống (N, V, A…) và lời tiếng Việt
 * thì không.
 *
 * File thuần — không Angular — để `npm run verify:grammar-visual` soát được trên toàn bộ
 * 50 bài.
 */

import { rubySegments } from '../translation/markup';
import type { RubySegment } from '../translation/markup';

/** Một khúc liền của câu (đếm trên chữ hiển thị, CÓ khoảng trắng), [start, end). */
export interface MarkRange {
  start: number;
  end: number;
}

const JAPANESE = /[ぁ-ゟ゠-ヿ一-鿿々]/;
const JAPANESE_RUN = /[ぁ-ゟ゠-ヿ一-鿿々]+/g;
const SPACES = /[\s　]/;

/** Ký hiệu chỗ trống có kana dính liền: "Aい", "Aな" — chữ い / な ở đây không phải chữ của mẫu. */
const SLOT_WITH_KANA = /(?<![A-Za-zÀ-ỹ])A[いな](?![ぁ-ゟ])/g;

/**
 * Trợ từ một chữ đứng sau danh từ. Một chữ kana thì câu nào cũng có, nên chỉ nhận khi nó
 * đứng đúng chỗ trợ từ — ngay trước khoảng trắng hoặc dấu câu (sách Minna viết cách sau
 * trợ từ: 「{昨日|きのう}は {雨|あめ}でした」).
 */
const AFTER_PARTICLE = /^[\s　、。？！?!」』）]|^$/;

/** Động từ viết bằng kana ở thể ます: きます, あげました. */
const KANA_VERB = /^[ぁ-ゟ]+(ます|ません|ました|ましょう)$/;

/**
 * Gốc động từ do `structureCores` cắt ra (なり, あげ). Chung cho mọi công thức: gốc của một
 * động từ ở công thức này thì ở công thức khác vẫn là gốc động từ.
 */
const KANA_STEMS = new Set<string>();

function isKanaVerb(core: string): boolean {
  return KANA_VERB.test(core) || KANA_STEMS.has(core);
}

/** Mẫu mà chữ Nhật của nó chỉ là đuôi lịch sự chung — tô lên thì câu nào cũng sáng, không nói lên gì. */
const GENERIC = new Set(['です', 'ます', 'ですか', 'ますか']);

/**
 * Các đoạn chữ Nhật của công thức, dài trước ngắn sau.
 *
 * "V て ください" → ["てください", "ください", "て"]: đoạn ghép (bỏ khoảng trắng giữa các
 * mảnh liền nhau) đứng trước, từng mảnh đứng sau làm dự phòng — câu 「{読|よ}んで ください」
 * không có "てください" nhưng vẫn có "ください".
 *
 * Bỏ phần trong ngoặc ("N（nơi chốn）", "V（bỏ ます）"): đó là lời chú thích cho chỗ trống.
 */
export function structureCores(structures: readonly string[]): string[] {
  const cores = new Set<string>();
  for (const structure of structures) {
    const clean = structure
      .replace(/[（(][^）)]*[）)]/g, ' ')
      .replace(SLOT_WITH_KANA, ' ')
      .replace(/～|〜/g, ' ');
    // Mỗi vế tách bởi ／ + → là một cách nói riêng.
    for (const side of clean.split(/[／/＋+→、。？！?!]/)) {
      const pieces = [...side.matchAll(/[ぁ-ゟ゠-ヿ一-鿿々]+(?:[\s　]+[ぁ-ゟ゠-ヿ一-鿿々]+)*/g)].map((m) => m[0]);
      for (const piece of pieces) {
        const whole = piece.replace(/[\s　]+/g, '');
        const words = piece.match(JAPANESE_RUN) ?? [];
        for (const core of [whole, ...words]) {
          cores.add(core);
          // Công thức ghi thể ます, câu ví dụ hay ở quá khứ / nghi vấn: 「お{買|か}いに なりました」
          // không có "になります" nhưng có "になり". Gốc phải còn từ hai chữ, kẻo "ます" → "".
          const stem = core.replace(/(ます|ません|ました|ましょう)$/, '');
          if (stem !== core && stem.length >= 2) {
            cores.add(stem);
            if (/^[ぁ-ゟ]+$/.test(stem)) KANA_STEMS.add(stem);
          }
        }
      }
    }
  }
  return [...cores].sort((a, b) => b.length - a.length);
}

/** Chữ hiển thị của câu viết theo cú pháp furigana — CÓ khoảng trắng, đúng như các mảnh RubyText vẽ. */
export function baseText(segments: readonly RubySegment[]): string {
  return segments.map((segment) => segment.base).join('');
}

/**
 * Các khúc của câu là mẫu ngữ pháp.
 *
 * Tìm trên chữ đã bỏ khoảng trắng (công thức viết "て ください", câu có khi viết liền), rồi
 * quy vị trí về câu gốc. Mỗi đoạn lấy chỗ xuất hiện ĐẦU TIÊN, không chồng lên khúc đã chọn;
 * đoạn dài xét trước nên "てください" thắng "て". Đoạn một chữ kana chỉ nhận ở chỗ trợ từ.
 * Đoạn chung chung (です, ます) chỉ tô khi công thức không có gì khác để tô.
 */
export function markRanges(text: string, cores: readonly string[]): MarkRange[] {
  // compact[i] là chữ thứ i bỏ khoảng trắng; at[i] là vị trí của nó trong câu gốc.
  let compact = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (SPACES.test(text[i])) continue;
    compact += text[i];
    at.push(i);
  }

  const specific = cores.filter((core) => !GENERIC.has(core));
  const ranges: MarkRange[] = [];
  const overlaps = (start: number, end: number) => ranges.some((r) => start < r.end && end > r.start);

  const take = (list: readonly string[]) => {
    for (const core of list) {
      if (!JAPANESE.test(core)) continue;
      let from = 0;
      while (from <= compact.length - core.length) {
        const found = compact.indexOf(core, from);
        if (found < 0) break;
        from = found + 1;
        const start = at[found];
        const end = at[found + core.length - 1] + 1;
        if (overlaps(start, end)) continue;
        if (core.length === 1 && !/[一-鿿]/.test(core) && !AFTER_PARTICLE.test(text.slice(end, end + 1))) continue;
        // Động từ công thức viết bằng kana mà đứng sát sau chữ Hán là đuôi của một động từ
        // khác: "きます" trong 「{行|い}きます」 không phải 来ます.
        if (isKanaVerb(core) && start > 0 && /[一-鿿々]/.test(text[start - 1])) continue;
        ranges.push({ start, end });
        break;
      }
    }
  };

  take(specific);
  if (ranges.length === 0) take(cores.filter((core) => GENERIC.has(core)));
  return ranges.sort((a, b) => a.start - b.start);
}

/** Khúc mẫu ngữ pháp của một câu viết theo cú pháp furigana. */
export function grammarMarks(source: string, structures: readonly string[]): MarkRange[] {
  return markRanges(baseText(rubySegments(source)), structureCores(structures));
}

/**
 * Câu ví dụ đã khoét khúc mẫu DÀI NHẤT thành（　　）, cho câu "Kiểm tra nhanh".
 *
 * Trả về câu viết lại theo cú pháp furigana (giữ furigana của phần còn lại, chỗ trống là
 * 〈（　　）〉 để `RubyText` gạch chân), câu đã điền (khúc đó trong 〈〉) và chữ của khúc
 * khoét. Chữ có furigana mà chạm vào khúc thì khoét cả chữ — không cắt đôi được 「{雨|あめ}」.
 * null khi câu không có khúc nào.
 */
export function blankOut(
  source: string,
  structures: readonly string[],
): { prompt: string; complete: string; answer: string } | null {
  const segments = rubySegments(source);
  const ranges = markRanges(baseText(segments), structureCores(structures));
  if (ranges.length === 0) return null;
  const target = ranges.reduce((best, r) => (r.end - r.start > best.end - best.start ? r : best));

  let before = '';
  let inside = '';
  let after = '';
  let answer = '';
  let pos = 0;
  const write = (segment: RubySegment, part: string) =>
    segment.reading === null ? escapeText(part) : `{${segment.base}|${segment.reading}}`;
  for (const segment of segments) {
    const from = pos;
    const to = pos + segment.base.length;
    pos = to;
    if (to <= target.start) {
      before += write(segment, segment.base);
    } else if (from >= target.end) {
      after += write(segment, segment.base);
    } else if (segment.reading !== null) {
      inside += write(segment, segment.base);
      answer += segment.base;
    } else {
      const cutStart = Math.max(target.start - from, 0);
      const cutEnd = Math.min(target.end - from, segment.base.length);
      before += escapeText(segment.base.slice(0, cutStart));
      inside += escapeText(segment.base.slice(cutStart, cutEnd));
      answer += segment.base.slice(cutStart, cutEnd);
      after += escapeText(segment.base.slice(cutEnd));
    }
  }
  return {
    prompt: `${before}〈（　　）〉${after}`,
    complete: `${before}〈${inside}〉${after}`,
    answer: answer.replace(/[\s　]+/g, ' ').trim(),
  };
}

/**
 * Chữ thường viết lại vào cú pháp furigana. Không có gì phải thoát: `rubySegments` đã chọn
 * xong mọi [a/b], nên chữ thường còn lại không chứa ký hiệu nào của cú pháp ({ } [ ] |), còn
 * dấu / đứng ngoài [...] là chữ thường.
 */
function escapeText(text: string): string {
  return text;
}
