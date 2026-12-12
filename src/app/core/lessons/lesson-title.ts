import type { LessonSummary } from './vocabulary.model';

/**
 * Tên bài tách thành các phần để thẻ bài làm nổi đúng phần khác nhau giữa các bài.
 *
 * Vì sao cần: tên trong dữ liệu là tên ĐẦY ĐỦ ("皆の日本語 — Bài 12 · Từ vựng") — đúng
 * cho breadcrumb và tiêu đề trang, nhưng trên lưới 69 thẻ thì mắt phải đọc lại
 * "皆の日本語 — Bài … · Từ vựng" 69 lần mới tới được con số. Tab đang mở đã nói
 * "Từ vựng", nhóm cấp độ đã nói giáo trình nào; thứ duy nhất cần dò là số bài.
 */
export interface LessonTitle {
  /** Số bài, vẽ thành ô số lớn. Không có thì thẻ chỉ có tên. */
  number?: number;
  /** Tên giáo trình ("皆の日本語", "Mimikara N3"), dòng nhỏ phía trên. */
  series?: string;
  /** Dòng chính của thẻ: "Bài 12", hoặc nguyên tên nếu không tách được. */
  title: string;
  /** Mô tả, bỏ đi khi nó chỉ nói lại tên ("Từ vựng bài 12"). */
  description?: string;
}

/** "皆の日本語 — Bài 12 · Từ vựng" và "Mimikara N3 · Từ vựng — Bài 2". */
const NUMBERED = /^(.+?)\s*[—–-]\s*(Bài\s*\d+)\s*(?:·\s*.+)?$/u;

export function lessonTitle(lesson: Pick<LessonSummary, 'name' | 'description' | 'lessonNumber'>): LessonTitle {
  const description = redundant(lesson.description, lesson.name) ? undefined : lesson.description || undefined;
  const match = lesson.lessonNumber !== undefined ? NUMBERED.exec(lesson.name) : null;
  if (!match) return { title: lesson.name, description };

  // Bỏ phần loại bài ở cuối tên giáo trình ("Mimikara N3 · Từ vựng" → "Mimikara N3"):
  // tab đang mở đã nói loại bài.
  const series = match[1].split('·')[0].trim();
  return { number: lesson.lessonNumber, series, title: match[2].replace(/\s+/g, ' '), description };
}

/**
 * Mô tả đáng hiện dưới tiêu đề trang chi tiết; rỗng khi nó chỉ nói lại tên — "皆の日本語 —
 * Bài 29 · Từ vựng" mà phụ đề "Từ vựng bài 29" thì người đọc phải đọc hai lần một ý.
 */
export function meaningfulDescription(lesson: Pick<LessonSummary, 'name' | 'description'>): string {
  return redundant(lesson.description, lesson.name) ? '' : lesson.description;
}

/** Mô tả chỉ gồm những chữ đã có trong tên — nói lại tên theo thứ tự khác. */
function redundant(description: string, name: string): boolean {
  if (!description) return true;
  const words = (text: string) =>
    text
      .toLowerCase()
      .split(/[\s·—–\-,()]+/u)
      .filter(Boolean);
  const nameWords = new Set(words(name));
  return words(description).every((word) => nameWords.has(word));
}
