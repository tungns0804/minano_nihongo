import type { ExerciseMode } from '../exercises/exercise.model';
import { counterById } from '../exercises/counters';
import { EXERCISE_VERBS } from '../exercises/exercise-verbs';
import { GrammarBook, loadGrammarBooks } from '../exercises/grammar-books';
import { flattenN4Examples, meaningPoints } from '../exercises/n4-grammar.model';
import { TRANSITIVITY_PAIRS } from '../exercises/transitive-pairs';
import { KANJI_SESSION_ID } from '../kanji/kanji.model';
import { KANJI_QUIZ_ID, kanjiQuizQuestionById } from '../kanji/kanji-quiz';
import { RADICAL_SESSION_ID } from '../radical/radical.model';
import {
  PracticeConfig,
  PracticeQuestion,
  VerbPracticeMode,
  practiceConfig,
} from './practice.model';
import { Lesson, flattenGrammarExamples } from '../lessons/vocabulary.model';
import {
  ReviewAnswerMode,
  ReviewDirection,
  ReviewRef,
  parseReviewKey,
} from '../review/review.model';
import { pickRandom } from '../utils/random';
import {
  BASIC_EXERCISE_FORMS,
  buildTransitivityQuestions,
  buildVerbFormQuestions,
} from './exercise-questions';
import { buildCounterQuestions } from './counter-questions';
import { buildGrammarQuestions } from './grammar-questions';
import { buildKanjiHanVietQuestions, buildKanjiWordQuestions } from './kanji-questions';
import { buildKanjiQuizQuestions } from './kanji-quiz-questions';
import { buildN4ExampleQuestions, buildN4MeaningQuestions } from './n4-grammar-questions';
import { buildRadicalHanVietQuestions } from './radical-questions';
import { FORMS_BY_MODE, buildVerbQuestions } from './verb-questions';
import { buildVocabularyQuestions } from './vocabulary-questions';

export type LessonLoader = (id: string) => Promise<Lesson | null>;

export interface ReviewQuestionOptions {
  answerMode: ReviewAnswerMode;
  direction: ReviewDirection;
  /** Hiện ảnh minh họa trên thẻ câu hỏi — cùng lựa chọn với khu từ vựng (`ImagePreference`). */
  showImages?: boolean;
}

/** Loại mục nằm trong file bài học — phải tải bài về mới dựng lại được câu hỏi. */
const LESSON_TYPES: ReadonlySet<string> = new Set(['w', 'g', 'v']);

/** Loại mục của các "sách ngữ pháp" — mỗi sách một gói tải riêng, chỉ nạp khi phiên ôn cần. */
const GRAMMAR_BOOK_TYPES: ReadonlySet<string> = new Set(['ne', 'nm']);

/**
 * Loại mục cần dữ liệu khu Kanji / Bộ thủ. Hai kho đó nặng gần 700 kB; nhập thẳng thì
 * mở trang Ôn tập là tải đủ, kể cả hôm không có chữ Hán nào đến hạn. Thẻ `kc` sinh ở
 * khu Bộ thủ (chữ ghép từ một bộ) vẫn tra ở kho Kanji.
 */
const KANJI_TYPES: ReadonlySet<string> = new Set(['kc', 'kw']);
const RADICAL_TYPES: ReadonlySet<string> = new Set(['rc']);
/** Dữ liệu tab Luyện thi N3 (~240 kB) — cũng chỉ tải khi phiên ôn có thẻ của nó. */
const N3_EXAM_TYPES: ReadonlySet<string> = new Set(['jk', 'jv', 'jg']);

/** Dữ liệu đã tải cho một phiên ôn — phần nào phiên không cần thì rỗng. */
interface ReviewData {
  lessons: ReadonlyMap<string, Lesson | null>;
  books: readonly GrammarBook[];
  kanji: typeof import('../kanji/kanji-entries') | null;
  radical: typeof import('../radical/radical-entries') | null;
  n3exam: typeof import('./n3-exam-questions') | null;
}

/**
 * Dựng lại câu hỏi cho các mục trong lịch ôn, giữ nguyên thứ tự `refs`.
 *
 * Không có bộ dựng câu hỏi riêng cho phiên ôn: mỗi mục đi qua ĐÚNG bộ dựng của khu
 * nó thuộc về, với một thiết lập dựng tạm cho riêng mục đó. Nhờ vậy câu ôn hỏi,
 * chấm và hiện phần ôn lại y như lúc luyện ở khu gốc.
 *
 * Mục không dựng lại được thì bỏ qua chứ không báo lỗi: bài tự nạp đã bị xoá, dữ
 * liệu đổi id sau khi sửa nguồn, hay bài chưa tải được vì mất mạng. Lịch của mục đó
 * vẫn giữ nguyên — mất mạng một lúc không được làm mất lịch ôn.
 */
export async function buildReviewQuestions(
  refs: readonly ReviewRef[],
  loadLesson: LessonLoader,
  options: ReviewQuestionOptions,
): Promise<PracticeQuestion[]> {
  const sources = new Set(
    refs
      .filter((ref) => LESSON_TYPES.has(parseReviewKey(ref.key)?.type ?? ''))
      .map((ref) => ref.source),
  );

  const lessons = new Map<string, Lesson | null>();
  await Promise.all(
    [...sources].map(async (id) => {
      lessons.set(id, await loadLesson(id));
    }),
  );

  const has = (types: ReadonlySet<string>) =>
    refs.some((ref) => types.has(parseReviewKey(ref.key)?.type ?? ''));
  const [books, kanji, radical, n3exam] = await Promise.all([
    has(GRAMMAR_BOOK_TYPES) ? loadGrammarBooks() : [],
    has(KANJI_TYPES) ? import('../kanji/kanji-entries') : null,
    has(RADICAL_TYPES) ? import('../radical/radical-entries') : null,
    has(N3_EXAM_TYPES) ? import('./n3-exam-questions') : null,
  ]);
  const data: ReviewData = { lessons, books, kanji, radical, n3exam };

  return refs.flatMap((ref) => {
    const question = buildOne(ref, data, options);
    return question ? [{ ...question, review: ref }] : [];
  });
}

function buildOne(
  ref: ReviewRef,
  data: ReviewData,
  options: ReviewQuestionOptions,
): PracticeQuestion | null {
  const { lessons, books, kanji, radical, n3exam } = data;
  const parsed = parseReviewKey(ref.key);
  if (!parsed) return null;

  const { type, id } = parsed;
  const toJapanese = options.direction === 'vi-jp';
  // Mặc định gõ đáp án: chỉ hai khu có trắc nghiệm mới đè lại bằng lựa chọn của người học.
  const configOf = (
    overrides: Partial<PracticeConfig> & Pick<PracticeConfig, 'lessonKind'>,
  ): PracticeConfig =>
    practiceConfig({
      lessonId: ref.source,
      answerMode: 'typing',
      direction: options.direction,
      ...overrides,
    });

  switch (type) {
    case 'w': {
      const lesson = lessons.get(ref.source);
      const word = lesson?.words.find((item) => item.id === id);
      if (!lesson || !word) return null;
      return (
        buildVocabularyQuestions(
          [word],
          // Đáp án nhiễu lấy từ cả bài chứa từ đó, như lúc luyện ở bài gốc.
          lesson.words,
          configOf({
            lessonKind: lesson.kind,
            answerMode: options.answerMode,
            showImages: options.showImages ?? true,
          }),
        )[0] ?? null
      );
    }

    case 'g': {
      const lesson = lessons.get(ref.source);
      const example = lesson
        ? flattenGrammarExamples(lesson.grammarPoints).find((item) => item.example.id === id)
        : undefined;
      if (!example) return null;
      // Luôn hiện mẫu ngữ pháp làm gợi ý, như mặc định của trang ngữ pháp.
      return buildGrammarQuestions([example], configOf({ lessonKind: 'grammar', showGrammarHint: true }))[0] ?? null;
    }

    case 'v': {
      const lesson = lessons.get(ref.source);
      const verb = lesson?.verbs.find((item) => item.id === id);
      if (!lesson || !verb) return null;
      const verbMode: VerbPracticeMode = toJapanese ? 'meaning-to-form' : 'masu-to-form';
      return (
        buildVerbQuestions(
          [verb],
          lesson.verbs,
          configOf({
            lessonKind: 'verb',
            answerMode: options.answerMode,
            verbMode,
            // Mỗi lần ôn hỏi một thể bất kỳ: lịch ôn tính theo ĐỘNG TỪ, không theo thể.
            verbForms: pickRandom(FORMS_BY_MODE[verbMode], 1),
          }),
        )[0] ?? null
      );
    }

    case 'kw': {
      const entry = kanji?.kanjiById(ref.source);
      const word = entry?.words.find((item) => item.id === id);
      if (!entry || !word) return null;
      return (
        buildKanjiWordQuestions(
          [word],
          entry,
          configOf({ lessonKind: 'kanji', kanjiMode: toJapanese ? 'word-reading' : 'word-meaning' }),
        )[0] ?? null
      );
    }

    case 'kc': {
      const entry = kanji?.kanjiById(id);
      if (!entry?.hanViet) return null;
      return (
        buildKanjiHanVietQuestions(
          [entry],
          configOf({ lessonKind: 'kanji', lessonId: KANJI_SESSION_ID, kanjiMode: 'kanji-hanviet' }),
        )[0] ?? null
      );
    }

    case 'rc': {
      const entry = radical?.radicalById(id);
      if (!entry?.hanViet) return null;
      // Thẻ có thể sinh từ câu viết bộ; khi ôn luôn hỏi âm Hán Việt như thẻ chữ Hán `kc`.
      return (
        buildRadicalHanVietQuestions(
          [entry],
          configOf({ lessonKind: 'radical', lessonId: RADICAL_SESSION_ID, radicalMode: 'radical-hanviet' }),
        )[0] ?? null
      );
    }

    case 'ev': {
      const verb = EXERCISE_VERBS.find((item) => item.id === id);
      if (!verb) return null;
      return (
        buildVerbFormQuestions(
          [verb],
          configOf({
            lessonKind: 'exercise',
            exercise: 'chuyen-the-dong-tu',
            exerciseMode: toJapanese ? 'form-to-masu' : 'masu-to-form',
            verbForms: pickRandom(BASIC_EXERCISE_FORMS, 1),
            // Hiện nghĩa như mặc định của khu Bài tập: động từ trơ không có nghĩa thì
            // nhiều từ gần giống nhau không phân biệt nổi.
            showHanViet: true,
          }),
        )[0] ?? null
      );
    }

    case 'tp': {
      const pair = TRANSITIVITY_PAIRS.find((item) => item.id === id);
      if (!pair) return null;
      const exerciseMode = pickRandom<ExerciseMode>(['to-transitive', 'to-intransitive'], 1)[0];
      return (
        buildTransitivityQuestions(
          [pair],
          configOf({ lessonKind: 'exercise', exercise: 'tu-tha-dong-tu', exerciseMode, showHanViet: true }),
        )[0] ?? null
      );
    }

    case 'ct': {
      const item = counterById(id);
      if (!item) return null;
      // Chiều Nhật → Việt là đọc 3本; trắc nghiệm hay gõ theo lựa chọn của người học.
      const exerciseMode: ExerciseMode = toJapanese
        ? 'counter-vi-jp'
        : options.answerMode === 'choice'
          ? 'counter-choice'
          : 'counter-reading';
      return (
        buildCounterQuestions(
          [item],
          configOf({
            lessonKind: 'exercise',
            exercise: 'so-dem',
            exerciseMode,
            answerMode: exerciseMode === 'counter-choice' ? 'choice' : 'typing',
            showHanViet: true,
          }),
        )[0] ?? null
      );
    }

    case 'kq': {
      // Đề trắc nghiệm chỉ có lựa chọn: hỏi lại đúng câu đó.
      const question = kanjiQuizQuestionById(id);
      if (!question) return null;
      return (
        buildKanjiQuizQuestions(
          [question],
          configOf({
            lessonKind: 'exercise',
            exercise: KANJI_QUIZ_ID,
            exerciseMode: 'kq-all',
            answerMode: 'choice',
            showFurigana: true,
          }),
        )[0] ?? null
      );
    }

    case 'jk':
    case 'jv':
    case 'jg': {
      const item = n3exam?.n3ItemById(id);
      if (!n3exam || !item) return null;
      // Chiều Việt → Nhật hỏi ra chữ / từ / mẫu; chiều kia hỏi cách đọc hoặc nghĩa. Ngữ pháp
      // ưu tiên câu điền chỗ trống — đúng dạng của đề — khi câu ví dụ khoét được. Cách trả lời
      // theo lựa chọn của trang Ôn tập, như mọi khu khác.
      const exerciseMode: ExerciseMode =
        type === 'jk'
          ? toJapanese ? 'n3k-writing' : 'n3k-reading'
          : type === 'jv'
            ? toJapanese ? 'n3v-word' : 'n3v-meaning'
            : toJapanese ? 'n3g-pattern' : item.blank ? 'n3g-blank' : 'n3g-meaning';
      return (
        n3exam.buildN3ExamQuestions(
          [item],
          // Câu ví dụ trên đề như mặc định của chính tab.
          configOf({
            lessonKind: 'exercise',
            exercise: n3exam.N3_EXAM_ID,
            exerciseMode,
            answerMode: options.answerMode,
            showExample: true,
          }),
        )[0] ?? null
      );
    }

    case 'ne': {
      // Khoá thẻ không ghi sách: tìm trong mọi sách, câu thuộc sách nào thì hỏi như sách đó.
      const found = findInBooks(books, (book) =>
        flattenN4Examples(book.sections).find((item) => item.example.id === id),
      );
      if (!found) return null;
      const [example, book] = found;
      // Luôn hiện mẫu ngữ pháp làm gợi ý, như mặc định của chính bài tập.
      return (
        buildN4ExampleQuestions(
          [example],
          configOf({
            lessonKind: 'exercise',
            exercise: book.id,
            exerciseMode: toJapanese ? 'example-vi-jp' : 'example-jp-vi',
            showGrammarHint: true,
          }),
        )[0] ?? null
      );
    }

    case 'nm': {
      const found = findInBooks(books, (book) =>
        meaningPoints(book.sections).find((item) => item.point.id === id),
      );
      if (!found) return null;
      const [point, book] = found;
      // Luôn trắc nghiệm, kể cả khi người học chọn "gõ": ý nghĩa là một câu mô tả dài,
      // gõ lại cho khớp từng chữ thì không còn là nhớ ngữ pháp.
      return (
        buildN4MeaningQuestions(
          [point],
          configOf({
            lessonKind: 'exercise',
            exercise: book.id,
            exerciseMode: toJapanese ? 'meaning-to-pattern' : 'pattern-to-meaning',
            answerMode: 'choice',
          }),
        )[0] ?? null
      );
    }
  }
}

/** Mục đầu tiên tìm thấy qua các sách ngữ pháp, kèm sách chứa nó. */
function findInBooks<T>(
  books: readonly GrammarBook[],
  find: (book: GrammarBook) => T | undefined,
): [T, GrammarBook] | null {
  for (const book of books) {
    const item = find(book);
    if (item) return [item, book];
  }
  return null;
}
