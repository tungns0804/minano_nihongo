/**
 * Tab "Luyện thi N3" của nhóm Luyện tập: ba tài liệu "đã xuất hiện trong đề JLPT N3"
 * (Kanji, Từ vựng, Ngữ pháp — xem `n3-exam.data.ts`) thành ba PHẦN để chọn.
 *
 * Mỗi phần có hơn hai trăm mục, nên không luyện cả phần một lúc: phần chia theo LOẠI
 * (danh từ, động từ… — đúng tiêu đề của tài liệu), loại chia thành NHÓM 20 mục liền nhau.
 * Người học chọn một phần → một loại → vài nhóm, học xong nhóm này mới sang nhóm sau.
 *
 * Về mặt phiên luyện, đây là một "bài tập" (`lessonKind: 'exercise'`, id `N3_EXAM_ID`)
 * có trang riêng `/luyen-tap/luyen-thi-n3` — cùng cách với trắc nghiệm Kanji: màn kết quả
 * quay về đúng trang, ★ và lịch ôn lưu theo id này.
 *
 * Id mục `kanji-12` = phần · STT trong tài liệu. KHÔNG đổi cách đặt: đó là khoá ★ và khoá
 * lịch ôn.
 */

import type { ExerciseMode } from '../exercises/exercise.model';
import { N3_GRAMMAR_DATA, N3_KANJI_DATA, N3_VOCAB_DATA } from './n3-exam.data';
import { N3_GRAMMAR_EXPLAIN } from './n3-grammar-explain';
// `import type` riêng: `npm run verify:n3-exam` nạp file này bằng --experimental-strip-types,
// chế độ đó không bóc được tên kiểu lẫn trong import giá trị.
import type { RawN3Grammar, RawN3Section, RawN3Word } from './n3-exam.data';

export const N3_EXAM_ID = 'luyen-thi-n3';

export type N3Part = 'kanji' | 'vocab' | 'grammar';

export const N3_PARTS: readonly N3Part[] = ['kanji', 'vocab', 'grammar'];

/**
 * Số mục một nhóm. 20 vì một phiên mặc định 10 câu: một nhóm là hai phiên, đủ ngắn để
 * nhớ được trong một buổi, đủ dài để đáp án nhiễu không lặp đi lặp lại.
 */
export const N3_GROUP_SIZE = 20;

export interface N3Item {
  id: string;
  part: N3Part;
  /** STT trong tài liệu — hiện ở bảng để người học dò lại bản giấy. */
  no: number;
  category: string;
  /** Từ, hoặc mẫu ngữ pháp với phần Ngữ pháp. */
  word: string;
  /** Cách đọc; rỗng với mẫu ngữ pháp. Từ katakana thì chính là từ đó. */
  reading: string;
  meaning: string;
  /** Lời giảng cách dùng của mẫu ngữ pháp (`n3-grammar-explain.ts`); rỗng với từ. */
  explain: string;
  exampleJp: string;
  exampleVi: string;
  /**
   * Câu ví dụ đã khoét mẫu ngữ pháp thành chỗ trống, và phần bị khoét. null khi không tìm
   * được mẫu nguyên văn trong câu (mẫu đã chia thể: てしまう → てしまいました) — mục đó
   * không có dạng "điền vào chỗ trống".
   */
  blank: { before: string; target: string; after: string } | null;
}

export interface N3Group {
  /** Thứ tự nhóm trong loại, đếm từ 0 — là thứ được nhớ giữa hai lần mở trang. */
  index: number;
  /** Vị trí đầu và cuối trong loại, đếm từ 1 ("1–20"). */
  from: number;
  to: number;
  items: readonly N3Item[];
}

export interface N3Category {
  id: string;
  part: N3Part;
  items: readonly N3Item[];
  groups: readonly N3Group[];
}

// ── Dựng từ dữ liệu thô ──────────────────────────────────────────────────

const HAS_KANJI = /[一-鿿々]/;

/** Ký hiệu chỗ đặt từ trong mẫu: Vます, Vる, Vて, V, N — không phải chữ của mẫu. */
const PLACEHOLDER = /Vます|Vる|Vて|V|N/g;

/**
 * Những đoạn chữ thật của một mẫu ngữ pháp, để tìm mẫu trong câu ví dụ.
 *
 * "～に・と比べて" → ["に", "と比べて"]; "おVますになります" → ["お", "になります"];
 * "～ほど～ない" → ["ほど", "ない"]. Bỏ phần ghi chú trong ngoặc ("（liệt kê)", "（目的）").
 */
export function patternCores(pattern: string): string[] {
  return pattern
    .replace(/[（(][^）)]*[）)]/g, '')
    .split(/[・/～〜、\s]+/)
    .flatMap((part) => part.split(PLACEHOLDER))
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * Đoạn dài nhất của mẫu có mặt nguyên văn trong câu — chính chỗ sẽ khoét làm chỗ trống.
 * Đoạn một chữ chỉ tính khi là chữ Hán (時, 間): một chữ kana như に, で thì câu nào cũng có.
 */
function blankOf(pattern: string, sentence: string): N3Item['blank'] {
  const cores = patternCores(pattern)
    .filter((core) => core.length >= 2 || HAS_KANJI.test(core))
    .sort((a, b) => b.length - a.length);
  const target = cores.find((core) => sentence.includes(core));
  if (!target) return null;
  const at = sentence.indexOf(target);
  return { before: sentence.slice(0, at), target, after: sentence.slice(at + target.length) };
}

function wordItems(part: N3Part, data: readonly RawN3Section<RawN3Word>[]): N3Item[] {
  return data.flatMap(({ category, items }) =>
    items.map(([no, word, reading, meaning, exampleJp, exampleVi]) => ({
      id: `${part}-${no}`,
      part,
      no,
      category,
      word,
      reading,
      meaning,
      explain: '',
      exampleJp,
      exampleVi,
      blank: null,
    })),
  );
}

function grammarItems(data: readonly RawN3Section<RawN3Grammar>[]): N3Item[] {
  return data.flatMap(({ category, items }) =>
    items.map(([no, pattern, meaning, exampleJp, exampleVi]) => ({
      id: `grammar-${no}`,
      part: 'grammar' as const,
      no,
      category,
      word: pattern,
      reading: '',
      meaning,
      explain: N3_GRAMMAR_EXPLAIN[no] ?? '',
      exampleJp,
      exampleVi,
      blank: blankOf(pattern, exampleJp),
    })),
  );
}

function categoriesOf(part: N3Part, items: readonly N3Item[]): N3Category[] {
  const ids = [...new Set(items.map((item) => item.category))];
  return ids.map((id) => {
    const inCategory = items.filter((item) => item.category === id);
    const groups: N3Group[] = [];
    for (let start = 0; start < inCategory.length; start += N3_GROUP_SIZE) {
      const slice = inCategory.slice(start, start + N3_GROUP_SIZE);
      groups.push({ index: groups.length, from: start + 1, to: start + slice.length, items: slice });
    }
    return { id, part, items: inCategory, groups };
  });
}

export const N3_ITEMS: Readonly<Record<N3Part, readonly N3Item[]>> = {
  kanji: wordItems('kanji', N3_KANJI_DATA),
  vocab: wordItems('vocab', N3_VOCAB_DATA),
  grammar: grammarItems(N3_GRAMMAR_DATA),
};

export const N3_CATEGORIES: Readonly<Record<N3Part, readonly N3Category[]>> = {
  kanji: categoriesOf('kanji', N3_ITEMS.kanji),
  vocab: categoriesOf('vocab', N3_ITEMS.vocab),
  grammar: categoriesOf('grammar', N3_ITEMS.grammar),
};

const BY_ID: ReadonlyMap<string, N3Item> = new Map(
  N3_PARTS.flatMap((part) => N3_ITEMS[part].map((item) => [item.id, item] as const)),
);

export function n3ItemById(id: string): N3Item | null {
  return BY_ID.get(id) ?? null;
}

// ── Dạng bài ─────────────────────────────────────────────────────────────

/**
 * Dạng bài của từng phần, dạng đầu là mặc định. Mỗi phần một bộ id riêng chứ không dùng
 * chung "n3-meaning": tên, ví dụ và cách hỏi của "nghĩa" ở phần Ngữ pháp khác phần Từ vựng,
 * và lịch ôn đọc phần từ tiền tố của dạng bài (xem `review.model.ts`).
 */
export const N3_PART_MODES: Readonly<Record<N3Part, readonly ExerciseMode[]>> = {
  kanji: ['n3k-reading', 'n3k-writing', 'n3k-meaning'],
  vocab: ['n3v-meaning', 'n3v-word', 'n3v-reading'],
  grammar: ['n3g-blank', 'n3g-meaning', 'n3g-pattern'],
};

export function isN3ExamMode(mode: ExerciseMode): boolean {
  return mode.startsWith('n3k-') || mode.startsWith('n3v-') || mode.startsWith('n3g-');
}

export function partOfMode(mode: ExerciseMode): N3Part {
  return mode.startsWith('n3k-') ? 'kanji' : mode.startsWith('n3v-') ? 'vocab' : 'grammar';
}

/** Mục hỏi được ở dạng bài này: hỏi cách đọc cần từ có chữ Hán, điền chỗ trống cần câu khoét được. */
export function itemFitsMode(item: N3Item, mode: ExerciseMode): boolean {
  if (mode === 'n3v-reading') return HAS_KANJI.test(item.word) && item.reading !== item.word;
  if (mode === 'n3g-blank') return item.blank !== null;
  return true;
}

// ── Đáp án nhiễu ─────────────────────────────────────────────────────────

/**
 * Các ý của một nghĩa, đã chuẩn hoá để so: "Cuối cùng, rốt cuộc" → {"cuối cùng", "rốt cuộc"}.
 * Bỏ phần trong ngoặc, số thứ tự "1.", chữ "sự / việc" đứng đầu và dấu lửng.
 */
function meaningKeys(meaning: string): Set<string> {
  return new Set(
    meaning
      .toLowerCase()
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\d+\./g, ',')
      .split(/[,;/、。\n]|\s-\s/)
      .map((part) =>
        part
          .replace(/[….!?"'“”]+/g, ' ')
          .replace(/^\s*(sự|việc)\s+/, '')
          .replace(/\s+/g, ' ')
          .trim(),
      )
      .filter((part) => part.length >= 2),
  );
}

const MEANING_KEYS = new Map<string, Set<string>>();

function keysOf(item: N3Item): Set<string> {
  let keys = MEANING_KEYS.get(item.id);
  if (!keys) {
    keys = meaningKeys(item.meaning);
    MEANING_KEYS.set(item.id, keys);
  }
  return keys;
}

/** Hai mục chung ít nhất một ý nghĩa: やっと, ようやく, とうとう đều là "Cuối cùng". */
export function n3SharesMeaning(a: N3Item, b: N3Item): boolean {
  const keys = keysOf(b);
  for (const key of keysOf(a)) if (keys.has(key)) return true;
  return false;
}

/**
 * Hai mục mà đặt cạnh nhau trong một câu hỏi thì có thể thành hai đáp án đúng.
 *
 *  - cùng chữ hoặc cùng cách đọc: 熱い / 厚い đều đọc あつい, hỏi "あつい viết thế nào?" mà
 *    có cả hai là câu không có đáp án duy nhất;
 *  - nghĩa chung một ý: やっと, ようやく, とうとう đều là "Cuối cùng";
 *  - mẫu ngữ pháp chung một đoạn chữ: ～てしまう (N3) và Vてしまう (N4).
 */
export function n3Conflicts(a: N3Item, b: N3Item): boolean {
  if (a.id === b.id || a.word === b.word) return true;
  if (a.reading && a.reading === b.reading) return true;
  if (n3SharesMeaning(a, b)) return true;
  if (a.part === 'grammar') {
    const mine = patternCores(a.word).filter((core) => core.length >= 2);
    const theirs = patternCores(b.word).filter((core) => core.length >= 2);
    if (mine.some((x) => theirs.some((y) => coresOverlap(x, y)))) return true;
  }
  return false;
}

/**
 * Hai đoạn mẫu trùng nhau: đoạn này chứa đoạn kia (ように / ようにする), hoặc chung ba chữ
 * liền nhau (に比べて / と比べて — cùng một mẫu, tài liệu ghi hai lần).
 */
function coresOverlap(x: string, y: string): boolean {
  if (x.includes(y) || y.includes(x)) return true;
  for (let at = 0; at + 3 <= x.length; at++) if (y.includes(x.slice(at, at + 3))) return true;
  return false;
}

/**
 * Mục làm đáp án nhiễu cho `item`: không mâu thuẫn với nó, ưu tiên cùng loại (danh từ đi
 * với danh từ — khác loại thì đoán được bằng đuôi từ), thiếu thì lấy thêm cả phần.
 *
 * Câu điền chỗ trống còn loại mẫu có mặt sẵn trong câu: mẫu đó đặt vào chỗ trống cũng
 * có thể vừa.
 */
export function n3DistractorPool(item: N3Item, mode: ExerciseMode): { near: N3Item[]; far: N3Item[] } {
  const sentence = item.exampleJp;
  const usable = (other: N3Item) =>
    !n3Conflicts(item, other) &&
    (mode !== 'n3g-blank' || !patternCores(other.word).some((core) => core.length >= 2 && sentence.includes(core)));
  const all = N3_ITEMS[item.part].filter(usable);
  return {
    near: all.filter((other) => other.category === item.category),
    far: all.filter((other) => other.category !== item.category),
  };
}

/** Nhãn nguồn của một mục — "Kanji N3 · 12": STT theo đúng tài liệu. */
export function n3Source(item: N3Item): string {
  const part = item.part === 'kanji' ? 'Kanji' : item.part === 'vocab' ? '語彙' : '文法';
  return `JLPT N3 ${part} · ${item.no}`;
}
