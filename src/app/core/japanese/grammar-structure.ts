/**
 * Tách một dòng công thức ngữ pháp ("N1 は N2 より Aです", "V（bỏ ます）＋ たいです") thành
 * các mảnh để tô màu: chỗ trống danh từ / động từ / tính từ mỗi loại một màu, phần chữ
 * Nhật của mẫu (thứ phải nhớ) đậm màu nhấn — cùng màu với phần được tô trong câu ví dụ —
 * còn lời chú thích tiếng Việt và dấu nối thì nhạt đi.
 *
 * Nhìn màu là thấy khung câu trước khi đọc chữ: "xanh dương ＋ は ＋ xanh dương ＋ より ＋ cam".
 *
 * File thuần để `npm run verify:grammar-visual` soát được.
 */

export type StructureTokenKind = 'noun' | 'verb' | 'adj' | 'jp' | 'note' | 'sym' | 'space';

export interface StructureToken {
  text: string;
  kind: StructureTokenKind;
}

const RULES: readonly (readonly [RegExp, StructureTokenKind | 'slot'])[] = [
  // Chú thích trong ngoặc: "（nơi chốn）", "（bỏ ます）" — cả cụm là lời giải thích cho chỗ trống.
  [/^[（(][^）)]*[）)]/, 'note'],
  [/^\[[^\]]*\]/, 'note'],
  // Ký hiệu chỗ trống, không dính chữ Latin hai bên: N, N1, V2, A, Aい, Aな — "Nhóm" thì không.
  [/^(?:N\d?|V\d?|A[いな]?)(?![A-Za-zÀ-ỹ0-9])/, 'slot'],
  [/^[ぁ-ゟ゠-ヿ一-鿿々「」『』。、？！]+/, 'jp'],
  [/^[＋+→／/;；~～〜…—–=]+/, 'sym'],
  [/^[\s　]+/, 'space'],
];

const SLOT_KIND: Record<string, StructureTokenKind> = { N: 'noun', V: 'verb', A: 'adj' };

export function structureTokens(structure: string): StructureToken[] {
  const tokens: StructureToken[] = [];
  const push = (text: string, kind: StructureTokenKind) => {
    const last = tokens.at(-1);
    // Lời tiếng Việt chạy liền thành một mảnh, kể cả khoảng trắng giữa các chữ.
    if (last && last.kind === kind && (kind === 'note' || kind === 'space')) last.text += text;
    else tokens.push({ text, kind });
  };

  let rest = structure;
  let prevLatin = false;
  while (rest) {
    let matched = false;
    for (const [rule, kind] of RULES) {
      const m = rule.exec(rest);
      if (!m) continue;
      // Ký hiệu chỗ trống phải đứng riêng: "Nhóm" bắt đầu bằng N nhưng là chữ.
      if (kind === 'slot' && prevLatin) continue;
      const text = m[0];
      push(text, kind === 'slot' ? SLOT_KIND[text[0]] : kind);
      rest = rest.slice(text.length);
      prevLatin = false;
      matched = true;
      break;
    }
    if (!matched) {
      const ch = rest[0];
      push(ch, 'note');
      prevLatin = /[A-Za-zÀ-ỹ0-9]/.test(ch);
      rest = rest.slice(1);
    }
  }
  // Khoảng trắng nằm giữa hai mảnh chú thích là một phần của câu chú thích: gộp lại để
  // "số lượng" là một mảnh, không phải ba.
  const merged: StructureToken[] = [];
  tokens.forEach((token, i) => {
    const between = token.kind === 'space' && tokens[i - 1]?.kind === 'note' && tokens[i + 1]?.kind === 'note';
    const kind = between ? 'note' : token.kind;
    const last = merged.at(-1);
    if (last && kind === 'note' && last.kind === 'note') last.text += token.text;
    else merged.push({ text: token.text, kind });
  });
  return merged;
}

/** Công thức có ít nhất một chỗ trống tô màu — dùng để biết có cần hiện chú giải màu không. */
export function hasSlots(structures: readonly string[]): boolean {
  return structures.some((s) => structureTokens(s).some((t) => t.kind === 'noun' || t.kind === 'verb' || t.kind === 'adj'));
}
