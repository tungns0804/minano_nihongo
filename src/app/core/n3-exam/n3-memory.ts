/**
 * "Gợi ý nhớ" của tab Luyện thi N3 — dựng từ dữ liệu đã có trong ứng dụng, không viết tay
 * cho từng mục:
 *
 *  - ÂM HÁN VIỆT của cả từ (規則 → QUY TẮC): với người Việt đây là móc nhớ mạnh nhất, vì
 *    phần lớn từ Hán Nhật đọc lên đã gần đúng nghĩa tiếng Việt.
 *  - CHIẾT TỰ từng chữ Hán (規 QUY = 夫 PHU + 見 KIẾN), lấy từ bảng chiết tự của khu Bộ thủ
 *    qua `directParts` — cùng nguồn với dòng "Cấu tạo" ở trang một chữ.
 *  - DỄ NHẦM: mục cùng cách đọc (熱い / 暑い / 厚い — đúng cái bẫy của câu hỏi 表記), mục
 *    cùng nghĩa (やっと / ようやく), mẫu ngữ pháp chung một đoạn chữ (ように / ようにする).
 *  - CÙNG CHỮ HÁN: từ khác trong danh sách dùng chung một chữ, học chữ một lần nhớ mấy từ.
 *
 * Mẫu ngữ pháp không có âm Hán Việt cả mẫu, nhưng chữ Hán trong mẫu (比べて, 代わりに) vẫn
 * được chiết tự như thường.
 */

import { directParts } from '../kanji/kanji-composition';
import { kanjiByChar } from '../kanji/kanji-entries';
import { PATH, itemPath } from '../paths';
import { N3_ITEMS, n3SharesMeaning, patternCores } from './n3-exam';
// `import type` riêng: `npm run verify:n3-exam` nạp file này bằng --experimental-strip-types.
import type { N3Item } from './n3-exam';

const KANJI_CHAR = /[一-鿿]/;

/** Số mục tối đa mỗi danh sách — gợi ý dài quá thì không ai đọc. */
const MAX_RELATED = 3;

export interface N3KanjiPart {
  char: string;
  /** Rỗng khi bảng chiết tự không có âm của mảnh này. */
  hanViet: string;
}

export interface N3KanjiTip {
  char: string;
  hanViet: string;
  /** Trang của chữ trong khu Kanji; null khi khu Kanji chưa có chữ này. */
  link: string | null;
  /** Thành phần tầng ngoài cùng; rỗng với chữ độc thể. */
  parts: N3KanjiPart[];
}

export interface N3MemoryTip {
  /** Âm Hán Việt cả từ; rỗng khi từ không có chữ Hán, là mẫu ngữ pháp, hoặc thiếu âm một chữ. */
  hanViet: string;
  kanji: N3KanjiTip[];
  /** Mục khác chữ mà cùng cách đọc. */
  sameReading: N3Item[];
  /** Mục cùng một ý nghĩa, hoặc mẫu ngữ pháp chung một đoạn chữ. */
  similar: N3Item[];
  /** Từ khác dùng chung ít nhất một chữ Hán. */
  sameKanji: N3Item[];
}

/** Mọi mục có chữ (Kanji + Từ vựng), theo thứ tự tài liệu — hai phần có từ trùng nhau. */
const WORD_ITEMS: readonly N3Item[] = [...N3_ITEMS.kanji, ...N3_ITEMS.vocab];

let byReading: Map<string, N3Item[]> | null = null;
let byChar: Map<string, N3Item[]> | null = null;

/** Dựng chỉ mục một lần, lúc lần đầu có người hỏi — bảng học có thể không bao giờ mở gợi ý. */
function indexes(): { byReading: Map<string, N3Item[]>; byChar: Map<string, N3Item[]> } {
  if (!byReading || !byChar) {
    byReading = new Map();
    byChar = new Map();
    for (const item of WORD_ITEMS) {
      if (item.reading) push(byReading, item.reading, item);
      for (const ch of new Set(item.word)) if (KANJI_CHAR.test(ch)) push(byChar, ch, item);
    }
  }
  return { byReading, byChar };
}

function push(map: Map<string, N3Item[]>, key: string, item: N3Item): void {
  const list = map.get(key);
  if (list) list.push(item);
  else map.set(key, [item]);
}

/** Mỗi chữ một lần, bỏ chính từ đang xem và những từ đã có ở danh sách trước. */
function distinct(items: readonly N3Item[], item: N3Item, seen: Set<string>): N3Item[] {
  const out: N3Item[] = [];
  for (const other of items) {
    if (out.length >= MAX_RELATED) break;
    if (other.word === item.word || seen.has(other.word)) continue;
    seen.add(other.word);
    out.push(other);
  }
  return out;
}

function kanjiTipOf(char: string): N3KanjiTip {
  const entry = kanjiByChar(char);
  return {
    char,
    hanViet: entry?.hanViet ?? '',
    link: entry ? itemPath(PATH.kanji, entry.id) : null,
    parts: directParts(char).map((part) => ({ char: part.char, hanViet: part.hanViet })),
  };
}

/** Âm Hán Việt cả từ — chỉ khi MỌI chữ Hán của từ đều có âm, thiếu một chữ thì thà bỏ. */
function wordHanViet(kanji: readonly N3KanjiTip[]): string {
  if (kanji.length === 0 || kanji.some((tip) => !tip.hanViet)) return '';
  return kanji.map((tip) => tip.hanViet).join(' ');
}

/** Mẫu ngữ pháp chung một đoạn chữ — cùng luật với đáp án nhiễu (`n3Conflicts`). */
function patternsOverlap(a: N3Item, b: N3Item): boolean {
  const mine = patternCores(a.word).filter((core) => core.length >= 2);
  const theirs = patternCores(b.word).filter((core) => core.length >= 2);
  return mine.some((x) => theirs.some((y) => x.includes(y) || y.includes(x)));
}

const CACHE = new Map<string, N3MemoryTip>();

export function n3MemoryTip(item: N3Item): N3MemoryTip {
  const cached = CACHE.get(item.id);
  if (cached) return cached;

  const chars = [...new Set([...item.word].filter((ch) => KANJI_CHAR.test(ch)))];
  const kanji = chars.map(kanjiTipOf);
  const seen = new Set<string>([item.word]);
  const index = indexes();

  const sameReading =
    item.part === 'grammar' || !item.reading
      ? []
      : distinct(index.byReading.get(item.reading) ?? [], item, seen);

  const pool = item.part === 'grammar' ? N3_ITEMS.grammar : WORD_ITEMS;
  const similar = distinct(
    pool.filter(
      (other) =>
        other.id !== item.id &&
        (n3SharesMeaning(item, other) || (item.part === 'grammar' && patternsOverlap(item, other))),
    ),
    item,
    seen,
  );

  const sameKanji =
    item.part === 'grammar' ? [] : distinct(chars.flatMap((ch) => index.byChar.get(ch) ?? []), item, seen);

  const tip: N3MemoryTip = {
    hanViet: item.part === 'grammar' ? '' : wordHanViet(kanji),
    kanji,
    sameReading,
    similar,
    sameKanji,
  };
  CACHE.set(item.id, tip);
  return tip;
}

/** Gợi ý có gì để hiện không — mục thuần kana không có chữ Hán lẫn mục dễ nhầm thì bỏ hẳn. */
export function hasMemoryTip(tip: N3MemoryTip): boolean {
  return (
    tip.kanji.length > 0 || tip.sameReading.length > 0 || tip.similar.length > 0 || tip.sameKanji.length > 0
  );
}

// ── Chữ thường, cho phần phản hồi sau khi chấm ────────────────────────────

/** "規 QUY = 夫 PHU + 見 KIẾN" — chữ độc thể thì chỉ "見 KIẾN". */
export function kanjiTipText(tip: N3KanjiTip): string {
  const head = tip.hanViet ? `${tip.char} ${tip.hanViet}` : tip.char;
  if (tip.parts.length === 0) return head;
  return `${head} = ${tip.parts.map((part) => (part.hanViet ? `${part.char} ${part.hanViet}` : part.char)).join(' + ')}`;
}

/**
 * "厚い（あつい）dày" — mẫu ngữ pháp và từ katakana không có cách đọc riêng. Nghĩa nhiều ý
 * (mỗi ý một dòng) thì xuống dòng ngay sau mẫu, để các ý thẳng hàng với nhau.
 */
export function relatedText(item: N3Item): string {
  const reading = item.reading && item.reading !== item.word ? `（${item.reading}）` : '';
  return `${item.word}${reading}${item.meaning.includes('\n') ? '\n' : ' '}${item.meaning}`;
}
