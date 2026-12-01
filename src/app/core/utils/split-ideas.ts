/**
 * Tách một đoạn giải thích thành từng Ý riêng để hiện thành gạch đầu dòng.
 *
 * Dữ liệu ngữ pháp viết thành đoạn văn: "なります là biến đổi tự nhiên; します là CÓ
 * NGƯỜI làm cho nó biến đổi." hay "Nhóm II bỏ ます thêm ない. Nhóm III học thuộc: …".
 * Đọc trên màn hình, hai ý không liên quan dính vào một dòng là người học phải tự
 * tách lấy. Hàm này cắt đoạn ở hai chỗ:
 *
 *  - hết câu: dấu . ! ? 。 rồi khoảng trắng, và câu sau mở đầu như một câu mới (chữ
 *    hoa, ×, ○, 「…) — "v.v. rồi" hay "Aな." giữa câu thì không cắt;
 *  - dấu chấm phẩy "; " — người viết dùng nó đúng để nối hai ý ngang hàng.
 *
 * Không bao giờ cắt bên trong 「」『』() （）"": ví dụ tiếng Nhật trong ngoặc có thể
 * chứa dấu câu của riêng nó. Dấu hai chấm mở một liệt kê ("Ba dạng: A, B, C") thì
 * giữ nguyên — các phần liệt kê chỉ có nghĩa khi đi cùng câu dẫn.
 *
 * Hàm thuần, không biết gì về Angular; kiểm tra bằng `npm run verify:ideas`.
 */

const OPEN = new Set(['「', '『', '(', '（', '“', '[']);
const CLOSE = new Set(['」', '』', ')', '）', '”', ']']);
const SENTENCE_END = new Set(['.', '!', '?', '。', '！', '？']);
/** Ký tự mở đầu một câu mới sau dấu chấm. */
const NEW_SENTENCE = /^[\p{Lu}\d×○✗✓→「『(（"“]/u;

export function splitIdeas(text: string): string[] {
  const source = text.trim();
  if (!source) return [];

  const ideas: string[] = [];
  let depth = 0;
  let inQuote = false;
  let start = 0;

  const push = (end: number, next: number) => {
    const piece = tidy(source.slice(start, end));
    if (piece) ideas.push(piece);
    start = next;
  };

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (OPEN.has(ch)) depth++;
    else if (CLOSE.has(ch)) depth = Math.max(0, depth - 1);
    else if (ch === '"') inQuote = !inQuote;
    if (depth > 0 || inQuote) continue;

    const rest = source.slice(i + 1);
    const gap = /^\s+/.exec(rest)?.[0].length ?? 0;
    if (gap === 0) continue;
    const after = rest.slice(gap);

    if (ch === ';') {
      push(i, i + 1 + gap);
    } else if (SENTENCE_END.has(ch) && NEW_SENTENCE.test(after) && !isAbbreviation(source, i)) {
      push(i + 1, i + 1 + gap);
    }
  }
  push(source.length, source.length);
  return ideas;
}

/** Tách cả danh sách đoạn; mỗi đoạn có thể thành nhiều ý. */
export function splitAllIdeas(paragraphs: readonly string[]): string[] {
  return paragraphs.flatMap(splitIdeas);
}

/** "v.v." , "VD." , "tr." … — dấu chấm của chữ viết tắt không phải hết câu. */
function isAbbreviation(source: string, dot: number): boolean {
  const word = /(\S+)$/.exec(source.slice(0, dot))?.[1] ?? '';
  return /^(v\.v|vd|VD|v\.d|tr|N\.B|e\.g|i\.e)$/i.test(word);
}

/** Bỏ dấu ; thừa ở cuối và viết hoa chữ đầu (ý sau dấu ; thường bắt đầu bằng chữ thường). */
function tidy(piece: string): string {
  const trimmed = piece.trim().replace(/[;,]$/, '').trim();
  if (!trimmed) return '';
  const first = trimmed[0];
  return /\p{Ll}/u.test(first) && /[a-zà-ỹđ]/i.test(first) ? first.toUpperCase() + trimmed.slice(1) : trimmed;
}

// --- Nhấn đậm trong một ý ---------------------------------------------------

/**
 * Loại của từng mẩu trong một ý, để giao diện có chỗ đậm chỗ nhạt:
 *  - `lead`: câu dẫn trước dấu hai chấm ("Mẹo nhớ:", "Ngoại lệ nhóm I:");
 *  - `jp`: chữ tiếng Nhật và cụm trong 「」 — thứ người học cần nhìn;
 *  - `strong`: từ người viết cố ý viết HOA để nhấn (KHÔNG, CÙNG, NGUYÊN NHÂN);
 *  - `wrong` / `right`: câu sai (×…) và câu đúng (○…);
 *  - `text`: phần lời giải thích còn lại.
 */
export type IdeaPartKind = 'lead' | 'jp' | 'strong' | 'wrong' | 'right' | 'text';

export interface IdeaPart {
  kind: IdeaPartKind;
  text: string;
}

const JP = '\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Han}ー～〜々';
/** Một cụm 「…」, hoặc một chuỗi chữ Nhật (cho phép khoảng trắng, 。、 xen giữa các chữ). */
const JP_RUN = new RegExp(`[「『][^」』]*[」』]|[${JP}](?:[${JP}。、・？！]|[ 　](?=[${JP}]))*`, 'gu');
/** Từ viết HOA từ hai chữ trở lên, có thể nối nhiều từ: "NGUYÊN NHÂN". */
const CAPS = /(?<![\p{L}\d])(?![IVX]+(?![\p{L}\d]))\p{Lu}{2,}(?: \p{Lu}{2,})*(?![\p{L}\d])/gu;
/** Câu dẫn: tối đa 6 từ, không có chữ Nhật, kết thúc bằng dấu hai chấm. */
const LEAD = new RegExp(`^([^:：${JP}「」()]{2,40}?[:：])\\s`, 'u');
const MARK = /^([×○✗✓])\s*/u;

/** Cắt một ý thành các mẩu đậm/nhạt. Ghép lại các `text` luôn ra đúng chuỗi ban đầu. */
export function emphasize(idea: string): IdeaPart[] {
  const parts: IdeaPart[] = [];
  let rest = idea;

  const lead = LEAD.exec(rest);
  if (lead && lead[1].trim().split(/\s+/).length <= 6) {
    parts.push({ kind: 'lead', text: lead[1] });
    rest = rest.slice(lead[1].length);
  }

  const mark = MARK.exec(rest);
  if (mark) {
    // Cả ý là một câu ví dụ đúng/sai: tô nguyên câu.
    parts.push({ kind: mark[1] === '×' || mark[1] === '✗' ? 'wrong' : 'right', text: rest });
    return parts;
  }

  parts.push(...splitInline(rest));
  return parts.filter((part) => part.text.length > 0);
}

function splitInline(text: string): IdeaPart[] {
  const hits: { start: number; end: number; kind: IdeaPartKind }[] = [];
  for (const m of text.matchAll(JP_RUN)) {
    hits.push({ start: m.index, end: m.index + m[0].length, kind: markedKind(text, m.index) ?? 'jp' });
  }
  for (const m of text.matchAll(CAPS)) {
    const start = m.index;
    const end = start + m[0].length;
    if (!hits.some((hit) => start < hit.end && end > hit.start)) hits.push({ start, end, kind: 'strong' });
  }
  hits.sort((a, b) => a.start - b.start);

  const parts: IdeaPart[] = [];
  let cursor = 0;
  for (const hit of hits) {
    // × / ○ ngay trước một câu Nhật thuộc về câu đó.
    const start = hit.kind === 'jp' || hit.kind === 'strong' ? hit.start : hit.start - 1;
    if (start > cursor) parts.push({ kind: 'text', text: text.slice(cursor, start) });
    parts.push({ kind: hit.kind, text: text.slice(start, hit.end) });
    cursor = hit.end;
  }
  if (cursor < text.length) parts.push({ kind: 'text', text: text.slice(cursor) });
  return parts;
}

/** Câu Nhật đứng ngay sau × hoặc ○ là câu sai / câu đúng. */
function markedKind(text: string, index: number): IdeaPartKind | null {
  const before = text[index - 1];
  if (before === '×' || before === '✗') return 'wrong';
  if (before === '○' || before === '✓') return 'right';
  return null;
}
