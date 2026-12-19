import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import type { MessageKey } from '../i18n/messages';
import {
  ConversationGrammar,
  ConversationLine,
  GrammarExample,
  GrammarPoint,
  GrammarTable,
  GrammarUsage,
  Lesson,
  LessonIndexEntry,
  LessonKind,
  LessonSummary,
  VerbEntry,
  VocabularyWord,
  isJlptLevel,
} from './vocabulary.model';
import { TOPIC_CATALOG } from '../topics/topic-catalog.generated';
import { topicSummary } from '../topics/topic.model';
import { sanitizeGrammarRefs, sanitizeTranslationSets } from '../translation/translation.model';
import { readJson, writeJson } from '../services/local-storage';

const CUSTOM_LESSONS_KEY = 'jp-practice:custom-lessons';

/**
 * Id của mọi chủ đề, để `getLesson` biết khi nào đáng nạp phần nặng.
 *
 * Tra bằng Set chứ không quét mảng: `getLesson` chạy ở mỗi lần mở bài, và danh
 * mục sẽ còn dài thêm.
 */
const TOPIC_IDS = new Set(TOPIC_CATALOG.map((topic) => topic.id));
const LESSONS_BASE_PATH = 'lessons/';

/**
 * Id của thẻ <script type="application/json"> chứa sẵn toàn bộ bài học.
 * Chỉ bản build offline (npm run build:offline) mới nhúng thẻ này, để mở được bằng
 * file:// — nơi mà fetch() bị trình duyệt chặn vì lý do bảo mật.
 */
const EMBEDDED_LESSONS_ID = 'jp-embedded-lessons';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

/** Ghép đường dẫn tài nguyên theo <base href> để chạy đúng cả khi deploy vào thư mục con. */
function assetUrl(path: string): string {
  const base = typeof document !== 'undefined' && document.baseURI ? document.baseURI : '/';
  return new URL(path, base).href;
}

/**
 * Luôn hỏi lại server trước khi dùng bản trình duyệt đã lưu. GitHub Pages cho giữ
 * file 10 phút, nên vừa deploy xong mà dùng bản lưu thì danh sách bài cũ (bài đã
 * xoá, số từ cũ) vẫn hiện, bấm vào ra bài trống. File không đổi thì server trả 304
 * nhờ ETag, không tải lại.
 */
const REVALIDATE = { cache: 'no-cache' as const };

/**
 * Nguồn bài học của ứng dụng, gộp ba chỗ:
 *  - `public/lessons/*.json` do `npm run generate` sinh ra (origin = 'builtin')
 *  - các chủ đề ở `core/topics/` — cũng là 'builtin' nhưng nằm THẲNG trong mã
 *    nguồn nên có sẵn ngay cả khi index.json tải hỏng
 *  - bài do người dùng nạp qua giao diện, lưu ở localStorage (origin = 'custom')
 *
 * Chủ đề đi qua đây chứ không có kho riêng, để màn hình chi tiết bài, Favorite,
 * phiên luyện tập và màn hình kết quả dùng lại được y nguyên — chủ đề chỉ là một
 * `Lesson` có `kind: 'topic'`.
 */
@Injectable({ providedIn: 'root' })
export class LessonStore {
  private readonly http = inject(HttpClient);

  private readonly builtinIndex = signal<LessonIndexEntry[]>([]);
  private readonly customLessons = signal<Lesson[]>(
    sanitizeLessons(readJson<unknown[]>(CUSTOM_LESSONS_KEY, [])),
  );

  /** Nội dung bài học đã tải, tránh gọi mạng lại khi quay lại cùng một bài. */
  private readonly loaded = new Map<string, Lesson>();
  private indexRequest: Promise<void> | null = null;

  readonly status = signal<LoadStatus>('idle');
  /** Khoá thông điệp lỗi, để hiển thị theo ngôn ngữ đang chọn. */
  readonly errorKey = signal<MessageKey | null>(null);

  /** Danh sách tóm tắt để hiển thị ngoài trang chủ: bài có sẵn trước, bài tự nạp sau. */
  readonly summaries = computed<LessonSummary[]>(() => [
    ...this.builtinIndex().map((entry) => ({
      id: entry.id,
      name: entry.name,
      description: entry.description ?? '',
      kind: entry.kind,
      itemCount: entry.itemCount,
      lessonNumber: entry.lessonNumber,
      level: entry.level,
      preview: entry.preview,
      origin: 'builtin' as const,
    })),
    // Chủ đề đứng giữa: sau bài giáo trình vì nó là cách gom thêm chứ không phải
    // nội dung mới, và trước bài tự nạp để phần "của app" nằm liền một khối.
    //
    // Dựng từ DANH MỤC nhẹ (`topic-catalog.generated.ts`) chứ không từ bài học đầy đủ: danh
    // sách này chỉ cần tên và số từ, mà bài đầy đủ thì kéo theo 130 KB từ vựng.
    ...TOPIC_CATALOG.map(topicSummary),
    ...this.customLessons().map((lesson) => ({
      id: lesson.id,
      name: lesson.name,
      description: lesson.description,
      kind: lesson.kind,
      itemCount: lesson.itemCount,
      level: lesson.level,
      origin: 'custom' as const,
    })),
  ]);

  readonly hasCustomLessons = computed(() => this.customLessons().length > 0);

  /** Tải `lessons/index.json`. Gọi nhiều lần chỉ thực sự chạy một lần. */
  loadIndex(force = false): Promise<void> {
    if (force) {
      this.indexRequest = null;
      this.loaded.clear();
    }
    this.indexRequest ??= this.fetchIndex();
    return this.indexRequest;
  }

  private async fetchIndex(): Promise<void> {
    this.status.set('loading');
    this.errorKey.set(null);

    // Bản offline đã có sẵn dữ liệu trong trang, không cần gọi mạng.
    const embedded = readEmbeddedLessons();
    if (embedded) {
      this.builtinIndex.set(
        embedded.map((lesson) => ({
          id: lesson.id,
          name: lesson.name,
          description: lesson.description,
          kind: lesson.kind,
          itemCount: lesson.itemCount,
          lessonNumber: lesson.lessonNumber,
          level: lesson.level,
          file: '',
        })),
      );
      for (const lesson of embedded) this.loaded.set(lesson.id, lesson);
      this.status.set('ready');
      return;
    }

    try {
      const file = await firstValueFrom(
        this.http.get<unknown>(assetUrl(`${LESSONS_BASE_PATH}index.json`), REVALIDATE),
      );
      this.builtinIndex.set(sanitizeIndex(file));
      this.status.set('ready');
    } catch {
      this.builtinIndex.set([]);
      this.status.set('error');
      this.errorKey.set('error.lessonIndex');
      // Bài tự nạp vẫn dùng được nên không ném lỗi ra ngoài.
    }
  }

  /** Lấy bài học đầy đủ kèm từ vựng. Trả về null nếu không tìm thấy. */
  async getLesson(id: string): Promise<Lesson | null> {
    const findCustom = () => this.customLessons().find((lesson) => lesson.id === id) ?? null;

    // Chủ đề tra trước hết: nội dung nằm trong mã nguồn nên không phải chờ
    // index.json, và mở thẳng /tu-vung/chu-de/<id> lúc mạng hỏng vẫn học được.
    //
    // Nạp ĐỘNG: chỉ lúc này mới thật sự cần tới từ vựng của chủ đề, và chỉ chủ đề
    // đang mở mới đáng để tải 130 KB đó. Danh mục nhẹ ở trên đã đủ cho mọi màn
    // hình khác. Kết quả được nhớ ở `loaded` nên lần sau vào lại không tải nữa.
    if (TOPIC_IDS.has(id)) {
      const cachedTopic = this.loaded.get(id);
      if (cachedTopic) return cachedTopic;

      const { topicLesson } = await import('../topics/topic-entries');
      const topic = topicLesson(id);
      if (topic) {
        this.loaded.set(id, topic);
        return topic;
      }
    }

    const custom = findCustom();
    if (custom) return custom;

    const cached = this.loaded.get(id);
    if (cached) return cached;

    await this.loadIndex();

    // Bản offline nạp sẵn toàn bộ nội dung ngay khi dựng index.
    const afterLoad = this.loaded.get(id);
    if (afterLoad) return afterLoad;

    const entry = this.builtinIndex().find((item) => item.id === id);
    // Bài tự nạp có thể vừa được thêm sau khi index đã tải.
    if (!entry?.file) return findCustom();

    try {
      const raw = await firstValueFrom(
        this.http.get<unknown>(assetUrl(`${LESSONS_BASE_PATH}${entry.file}`), REVALIDATE),
      );
      const lesson = sanitizeLesson(raw, 'builtin');
      if (!lesson) return null;
      this.loaded.set(id, lesson);
      return lesson;
    } catch {
      return null;
    }
  }

  /** Thêm mới hoặc ghi đè một bài học do người dùng nạp. */
  saveCustomLesson(lesson: Lesson): void {
    const normalized: Lesson = {
      ...lesson,
      origin: 'custom',
      itemCount: countItems(lesson),
    };
    const others = this.customLessons().filter((item) => item.id !== normalized.id);
    const next = [...others, normalized].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    this.customLessons.set(next);
    writeJson(CUSTOM_LESSONS_KEY, next);
  }

  deleteCustomLesson(id: string): void {
    const next = this.customLessons().filter((lesson) => lesson.id !== id);
    this.customLessons.set(next);
    writeJson(CUSTOM_LESSONS_KEY, next);
  }

  /** Id đã bị chiếm (kể cả bài có sẵn), dùng để cảnh báo khi nạp bài mới. */
  isIdTaken(id: string): boolean {
    return this.summaries().some((lesson) => lesson.id === id);
  }
}

const KNOWN_KINDS: readonly LessonKind[] = [
  'vocabulary',
  'verb',
  'conversation',
  'grammar',
  'translation',
];

function sanitizeKind(raw: unknown): LessonKind {
  return KNOWN_KINDS.includes(raw as LessonKind) ? (raw as LessonKind) : 'vocabulary';
}

/** Số mục của một bài, tuỳ loại mà đếm mảng nào. */
function countItems(
  lesson: Pick<Lesson, 'kind' | 'words' | 'verbs' | 'lines' | 'grammarPoints' | 'translationSets'>,
): number {
  if (lesson.kind === 'verb') return lesson.verbs.length;
  if (lesson.kind === 'conversation') return lesson.lines.length;
  // Bài ngữ pháp đếm theo số MẪU chứ không theo số câu ví dụ: "3 mẫu ngữ pháp" là
  // thứ người học nhìn vào để biết bài nặng hay nhẹ, còn số ví dụ chỉ là hệ quả.
  if (lesson.kind === 'grammar') return lesson.grammarPoints.length;
  // Bài luyện dịch thì ngược lại: đếm CÂU, vì câu mới là thứ đem ra luyện.
  if (lesson.kind === 'translation') {
    return lesson.translationSets.reduce((sum, set) => sum + set.lines.length, 0);
  }
  return lesson.words.length;
}

function sanitizeIndex(raw: unknown): LessonIndexEntry[] {
  const lessons: unknown = (raw as { lessons?: unknown } | null)?.lessons;
  if (!Array.isArray(lessons)) return [];

  return lessons.flatMap((entry): LessonIndexEntry[] => {
    if (!entry || typeof entry !== 'object') return [];
    const { id, name, file, itemCount, description, kind, lessonNumber, level, preview } =
      entry as Record<string, unknown>;
    if (typeof id !== 'string' || !id) return [];
    if (typeof file !== 'string' || !file) return [];
    return [
      {
        id,
        file,
        name: typeof name === 'string' && name ? name : id,
        description: typeof description === 'string' ? description : '',
        kind: sanitizeKind(kind),
        itemCount: typeof itemCount === 'number' ? itemCount : 0,
        // Bài cũ sinh trước khi có trường này thì đơn giản là không có cấp độ.
        ...(typeof lessonNumber === 'number' ? { lessonNumber } : {}),
        ...(isJlptLevel(level) ? { level } : {}),
        ...(Array.isArray(preview) ? { preview: preview.filter((word) => typeof word === 'string') } : {}),
      },
    ];
  });
}

function sanitizeWords(raw: unknown): VocabularyWord[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();

  return raw.flatMap((item): VocabularyWord[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, hanViet, japanese, reading, vietnamese, example, exampleVietnamese } =
      item as Record<string, unknown>;
    if (
      typeof id !== 'string' ||
      typeof hanViet !== 'string' ||
      typeof japanese !== 'string' ||
      typeof vietnamese !== 'string'
    ) {
      return [];
    }
    // `hanViet` KHÔNG nằm trong danh sách bắt buộc: từ katakana và trạng từ thuần
    // kana của 総まとめ N3 không có âm Hán Việt, loại chúng ở đây thì bài N3 sẽ mất
    // phần lớn số từ mà không báo gì cả. Xem ghi chú cùng nội dung ở vocab-core.mjs.
    if (!id || !japanese || !vietnamese || seen.has(id)) return [];
    seen.add(id);
    // Dữ liệu sinh trước khi có cột ví dụ / cách đọc thì thiếu trường tương ứng —
    // coi như rỗng thay vì loại bỏ cả từ, để bài tự nạp từ trước vẫn dùng được.
    return [
      {
        id,
        hanViet,
        japanese,
        reading: typeof reading === 'string' ? reading : '',
        vietnamese,
        example: typeof example === 'string' ? example : '',
        exampleVietnamese: typeof exampleVietnamese === 'string' ? exampleVietnamese : '',
      },
    ];
  });
}

function sanitizeVerbs(raw: unknown): VerbEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();

  return raw.flatMap((item): VerbEntry[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, hanViet, masu, vietnamese, group, deceptive } = item as Record<string, unknown>;
    if (
      typeof id !== 'string' ||
      typeof hanViet !== 'string' ||
      typeof masu !== 'string' ||
      typeof vietnamese !== 'string'
    ) {
      return [];
    }
    if (group !== 1 && group !== 2 && group !== 3) return [];
    if (!id || !hanViet || !masu || !vietnamese || seen.has(id)) return [];
    seen.add(id);
    return [{ id, hanViet, masu, vietnamese, group, deceptive: deceptive === true }];
  });
}

function sanitizeLines(raw: unknown): ConversationLine[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();

  return raw.flatMap((item): ConversationLine[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, section, speaker, japanese, vietnamese, grammar } = item as Record<string, unknown>;
    if (typeof id !== 'string' || typeof japanese !== 'string' || typeof vietnamese !== 'string') {
      return [];
    }
    if (!id || !japanese || !vietnamese || seen.has(id)) return [];
    seen.add(id);
    // Tiêu đề nhóm và người nói đều tuỳ chọn — thiếu thì coi như rỗng.
    const notes = sanitizeConversationGrammar(grammar);
    return [
      {
        id,
        section: typeof section === 'string' ? section : '',
        speaker: typeof speaker === 'string' ? speaker : '',
        japanese,
        vietnamese,
        ...(notes.length > 0 ? { grammar: notes } : {}),
      },
    ];
  });
}

/** Ngữ pháp của một câu hội thoại: bỏ mục hỏng thay vì bỏ cả câu. */
function sanitizeConversationGrammar(raw: unknown): ConversationGrammar[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): ConversationGrammar[] => {
    if (!item || typeof item !== 'object') return [];
    const { lesson, point, note } = item as Record<string, unknown>;
    if (typeof point !== 'string' || !point || typeof note !== 'string' || !note) return [];
    return [{ lesson: typeof lesson === 'number' && lesson > 0 ? lesson : null, point, note }];
  });
}

/** Danh sách chuỗi: bỏ phần tử không phải chuỗi và phần tử rỗng. */
function sanitizeTextList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function sanitizeGrammarTables(raw: unknown): GrammarTable[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item): GrammarTable[] => {
    if (!item || typeof item !== 'object') return [];
    const { caption, headers, rows } = item as Record<string, unknown>;
    if (!Array.isArray(rows)) return [];

    const parsedRows = rows
      .filter((row): row is unknown[] => Array.isArray(row))
      .map((row) => row.map((cell) => (typeof cell === 'string' ? cell : '')))
      .filter((row) => row.length > 0);
    if (parsedRows.length === 0) return [];

    // Tiêu đề cột giữ lại ô rỗng (bảng so sánh hay để trống ô góc), chỉ bỏ cả hàng
    // khi không ô nào có chữ — xem ghi chú cùng nội dung trong scripts/vocab-core.mjs.
    const parsedHeaders = Array.isArray(headers)
      ? headers.map((cell) => (typeof cell === 'string' ? cell : ''))
      : [];

    return [
      {
        caption: typeof caption === 'string' ? caption : '',
        headers: parsedHeaders.some((cell) => cell.length > 0) ? parsedHeaders : [],
        rows: parsedRows,
      },
    ];
  });
}

/**
 * Câu ví dụ của bài ngữ pháp. `seen` dùng chung cho cả bài (không phải từng cách
 * dùng) vì id là khoá của dấu ★ — hai câu trùng id thì bấm sao ở câu này sẽ sáng
 * luôn ở câu kia.
 */
function sanitizeGrammarExamples(raw: unknown, seen: Set<string>): GrammarExample[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item): GrammarExample[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, japanese, reading, vietnamese, note } = item as Record<string, unknown>;
    if (typeof id !== 'string' || typeof japanese !== 'string' || typeof vietnamese !== 'string') {
      return [];
    }
    if (!id || !japanese || !vietnamese || seen.has(id)) return [];
    seen.add(id);
    return [
      {
        id,
        japanese,
        reading: typeof reading === 'string' ? reading : '',
        vietnamese,
        note: typeof note === 'string' ? note : '',
      },
    ];
  });
}

function sanitizeGrammarUsages(raw: unknown, seen: Set<string>): GrammarUsage[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item, index): GrammarUsage[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, title, detail, examples } = item as Record<string, unknown>;
    if (typeof title !== 'string' || !title) return [];

    const parsedExamples = sanitizeGrammarExamples(examples, seen);
    if (parsedExamples.length === 0) return [];

    return [
      {
        id: typeof id === 'string' && id ? id : `u${index + 1}`,
        title,
        detail: typeof detail === 'string' ? detail : '',
        examples: parsedExamples,
      },
    ];
  });
}

function sanitizeGrammarPoints(raw: unknown): GrammarPoint[] {
  if (!Array.isArray(raw)) return [];
  const seenPointIds = new Set<string>();
  const seenExampleIds = new Set<string>();

  return raw.flatMap((item): GrammarPoint[] => {
    if (!item || typeof item !== 'object') return [];
    const { id, title, summary, structures, explanation, notes, tables, usages } = item as Record<
      string,
      unknown
    >;
    if (typeof id !== 'string' || !id || typeof title !== 'string' || !title) return [];
    if (seenPointIds.has(id)) return [];

    const parsedUsages = sanitizeGrammarUsages(usages, seenExampleIds);
    // Mẫu không còn ví dụ nào thì không luyện được, và trang lý thuyết cũng trống —
    // bỏ hẳn còn hơn hiện ra một mục cụt.
    if (parsedUsages.length === 0) return [];
    seenPointIds.add(id);

    return [
      {
        id,
        title,
        summary: typeof summary === 'string' ? summary : '',
        structures: sanitizeTextList(structures),
        explanation: sanitizeTextList(explanation),
        notes: sanitizeTextList(notes),
        tables: sanitizeGrammarTables(tables),
        usages: parsedUsages,
      },
    ];
  });
}

function sanitizeLesson(raw: unknown, origin: Lesson['origin']): Lesson | null {
  if (!raw || typeof raw !== 'object') return null;
  const {
    id,
    name,
    description,
    words,
    verbs,
    lines,
    grammarPoints,
    translationSets,
    grammarRefs,
    kind,
    lessonNumber,
    level,
  } = raw as Record<string, unknown>;
  if (typeof id !== 'string' || !id) return null;

  const lessonKind = sanitizeKind(kind);
  const isTranslation = lessonKind === 'translation';
  const parsedWords = lessonKind === 'vocabulary' ? sanitizeWords(words) : [];
  const parsedVerbs = lessonKind === 'verb' ? sanitizeVerbs(verbs) : [];
  const parsedLines = lessonKind === 'conversation' ? sanitizeLines(lines) : [];
  const parsedPoints = lessonKind === 'grammar' ? sanitizeGrammarPoints(grammarPoints) : [];
  const parsedSets = isTranslation ? sanitizeTranslationSets(translationSets) : [];
  const itemCount = countItems({
    kind: lessonKind,
    words: parsedWords,
    verbs: parsedVerbs,
    lines: parsedLines,
    grammarPoints: parsedPoints,
    translationSets: parsedSets,
  });
  if (itemCount === 0) return null;

  return {
    id,
    name: typeof name === 'string' && name ? name : id,
    description: typeof description === 'string' ? description : '',
    kind: lessonKind,
    itemCount,
    ...(typeof lessonNumber === 'number' ? { lessonNumber } : {}),
    // Cấp độ chỉ nhận khi đúng là một cấp đã biết: một bài tự nạp ghi bừa
    // "level": "N9" thì bỏ qua, để nó rơi về đường suy từ số bài như trước.
    ...(isJlptLevel(level) ? { level } : {}),
    words: parsedWords,
    verbs: parsedVerbs,
    lines: parsedLines,
    grammarPoints: parsedPoints,
    translationSets: parsedSets,
    grammarRefs: isTranslation ? sanitizeGrammarRefs(grammarRefs) : {},
    origin,
  };
}

function sanitizeLessons(raw: unknown, origin: Lesson['origin'] = 'custom'): Lesson[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    const lesson = sanitizeLesson(item, origin);
    return lesson ? [lesson] : [];
  });
}

/** Đọc dữ liệu bài học nhúng sẵn trong index.html của bản build offline. */
function readEmbeddedLessons(): Lesson[] | null {
  if (typeof document === 'undefined') return null;

  const element = document.getElementById(EMBEDDED_LESSONS_ID);
  const content = element?.textContent?.trim();
  if (!content) return null;

  try {
    const parsed = JSON.parse(content) as { lessons?: unknown };
    const lessons = sanitizeLessons(parsed?.lessons, 'builtin');
    return lessons.length > 0 ? lessons : null;
  } catch {
    return null;
  }
}
