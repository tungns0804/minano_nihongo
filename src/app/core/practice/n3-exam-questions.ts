import type { ExerciseMode } from '../exercises/exercise.model';
import type { MessageKey } from '../i18n/messages';
import { N3Item, itemFitsMode, n3DistractorPool, n3Source } from '../n3-exam/n3-exam';
import { shuffle } from '../utils/random';
import {
  CHOICE_COUNT,
  PracticeConfig,
  PracticeQuestion,
  RecapItem,
  makeQuestion,
  recap,
  recapJp,
} from './practice.model';
import { limitAttempts } from './vocabulary-questions';

/**
 * Dựng câu hỏi cho tab "Luyện thi N3" (`core/n3-exam/`).
 *
 * Mọi câu đều bốn lựa chọn như đề thi thật: đề JLPT không có câu gõ, và người học dùng
 * tab này để quen với cách đề đánh lừa — chọn giữa bốn từ trông gần giống nhau — hơn là
 * để nhớ cách viết.
 */

interface ModeSpec {
  labelKey: MessageKey;
  /** Hỏi bằng cái gì, đáp bằng cái gì. */
  prompt: (item: N3Item) => string;
  answer: (item: N3Item) => string;
  promptIsJapanese: boolean;
  answerIsJapanese: boolean;
  /**
   * Gợi ý dưới đề. Hỏi "あつい viết thế nào?" mà không kèm nghĩa thì 熱い, 暑い, 厚い đều
   * đúng — đáp án nhiễu đã loại từ cùng cách đọc, nhưng người học không biết điều đó.
   */
  hint?: (item: N3Item) => string;
}

const SPEC: Partial<Record<ExerciseMode, ModeSpec>> = {
  'n3k-reading': {
    labelKey: 'n3exam.label.reading',
    prompt: (item) => item.word,
    answer: (item) => item.reading,
    promptIsJapanese: true,
    answerIsJapanese: true,
  },
  'n3k-writing': {
    labelKey: 'n3exam.label.writing',
    prompt: (item) => item.reading,
    answer: (item) => item.word,
    promptIsJapanese: true,
    answerIsJapanese: true,
    hint: (item) => item.meaning,
  },
  'n3k-meaning': {
    labelKey: 'n3exam.label.meaning',
    prompt: (item) => item.word,
    answer: (item) => item.meaning,
    promptIsJapanese: true,
    answerIsJapanese: false,
  },
  'n3v-meaning': {
    labelKey: 'n3exam.label.meaning',
    prompt: (item) => item.word,
    answer: (item) => item.meaning,
    promptIsJapanese: true,
    answerIsJapanese: false,
  },
  'n3v-word': {
    labelKey: 'n3exam.label.word',
    prompt: (item) => item.meaning,
    answer: (item) => item.word,
    promptIsJapanese: false,
    answerIsJapanese: true,
  },
  'n3v-reading': {
    labelKey: 'n3exam.label.reading',
    prompt: (item) => item.word,
    answer: (item) => item.reading,
    promptIsJapanese: true,
    answerIsJapanese: true,
  },
  'n3g-blank': {
    labelKey: 'n3exam.label.blank',
    prompt: (item) => `${item.blank?.before}（　　）${item.blank?.after}`,
    answer: (item) => item.word,
    promptIsJapanese: true,
    answerIsJapanese: true,
  },
  'n3g-meaning': {
    labelKey: 'exercise.label.patternToMeaning',
    prompt: (item) => item.word,
    answer: (item) => item.meaning,
    promptIsJapanese: true,
    answerIsJapanese: false,
  },
  'n3g-pattern': {
    labelKey: 'exercise.label.meaningToPattern',
    prompt: (item) => item.meaning,
    answer: (item) => item.word,
    promptIsJapanese: false,
    answerIsJapanese: true,
  },
};

/** Dạng bài mà đáp án là CHỮ (cách đọc / cách viết) — đáp án nhiễu nên trông giống đáp án đúng. */
const LOOKALIKE_MODES: ReadonlySet<ExerciseMode> = new Set(['n3k-reading', 'n3k-writing', 'n3v-reading']);

/** Số ứng viên giống nhất được bốc ngẫu nhiên — đủ rộng để hai lần hỏi cùng một từ không y hệt. */
const LOOKALIKE_SHORTLIST = 8;

/**
 * Độ giống nhau của hai đáp án: số chữ chung, cộng thêm nếu cùng chữ cuối (cùng đuôi
 * okurigana: 泊まる / 止まる), trừ theo độ lệch độ dài. Đề thi hỏi 表記 bằng chữ trông gần
 * giống (規則 / 規側), chứ không bằng một từ khác hẳn mà nhìn qua là loại được.
 */
function similarity(a: string, b: string): number {
  const left = [...a];
  let shared = 0;
  for (const ch of b) {
    const at = left.indexOf(ch);
    if (at >= 0) {
      shared++;
      left.splice(at, 1);
    }
  }
  return shared + (a.at(-1) === b.at(-1) ? 1 : 0) - Math.abs(a.length - b.length) * 0.5;
}

/**
 * Ba đáp án nhiễu khác chữ nhau: lấy trong cùng loại trước, thiếu mới lấy sang loại khác.
 * Hỏi cách đọc / cách viết thì bốc trong nhóm giống đáp án đúng nhất.
 */
function distractorsOf(item: N3Item, mode: ExerciseMode, spec: ModeSpec): string[] {
  const correct = spec.answer(item);
  const { near, far } = n3DistractorPool(item, mode);
  let candidates = [...shuffle(near), ...shuffle(far)];
  if (LOOKALIKE_MODES.has(mode)) {
    // sort ổn định: cùng điểm thì giữ thứ tự đã trộn, nên cùng loại vẫn đứng trước.
    const ranked = [...candidates].sort(
      (a, b) => similarity(correct, spec.answer(b)) - similarity(correct, spec.answer(a)),
    );
    candidates = shuffle(ranked.slice(0, LOOKALIKE_SHORTLIST)).concat(ranked.slice(LOOKALIKE_SHORTLIST));
  }
  const picked = new Set<string>();
  for (const other of candidates) {
    const value = spec.answer(other);
    if (value && value !== correct) picked.add(value);
    if (picked.size === CHOICE_COUNT - 1) break;
  }
  return [...picked];
}

function recapOf(item: N3Item): RecapItem[] {
  const lines: RecapItem[] = [
    recapJp(item.part === 'grammar' ? 'grammar.recap.pattern' : 'kanjiQuiz.col.word', item.word),
  ];
  if (item.reading && item.reading !== item.word) lines.push(recapJp('lesson.col.reading', item.reading));
  lines.push(recap('lesson.col.meaningShort', item.meaning));
  if (item.exampleJp) lines.push(recapJp('exercise.n4.example', item.exampleJp));
  if (item.exampleVi) lines.push(recap('n3exam.col.exampleVi', item.exampleVi));
  lines.push(recapJp('kanjiQuiz.col.source', n3Source(item)));
  return lines;
}

function questionOf(item: N3Item, mode: ExerciseMode, config: PracticeConfig): PracticeQuestion | null {
  const spec = SPEC[mode];
  if (!spec || !itemFitsMode(item, mode)) return null;

  const correctAnswer = spec.answer(item);
  const choices = shuffle([correctAnswer, ...distractorsOf(item, mode, spec)]);
  const blank = mode === 'n3g-blank' ? item.blank : null;

  return makeQuestion({
    subject: {
      id: item.id,
      title: item.word,
      titleIsJapanese: true,
      subtitle: item.reading !== item.word ? item.reading : '',
      detail: item.meaning,
      detailSuffixKey: null,
      recap: recapOf(item),
    },
    labelKey: spec.labelKey,
    prompt: spec.prompt(item),
    promptIsJapanese: spec.promptIsJapanese,
    hint: spec.hint?.(item) ?? null,
    correctAnswer,
    answerIsJapanese: spec.answerIsJapanese,
    answerPromptKey: 'kanjiQuiz.answerPrompt',
    choices,
    isSentence: blank !== null,
    maxWrongAttempts: limitAttempts(config.maxWrongAttempts, 'choice', choices.length),
    // Câu điền chỗ trống vẽ chỗ trống gạch chân như đề thi, và phần phản hồi hiện lại câu
    // đã điền với đoạn vừa khoét được gạch chân.
    exam: blank
      ? {
          prompt: `${blank.before}〈（　　）〉${blank.after}`,
          markupChoices: false,
          passage: null,
          complete: `${blank.before}〈${blank.target}〉${blank.after}`,
        }
      : null,
  });
}

// Phiên Ôn tập nạp file này bằng import() (cùng gói với dữ liệu), nên tra mục cũng đi qua đây.
export { N3_EXAM_ID, n3ItemById } from '../n3-exam/n3-exam';

/** Câu hỏi của các mục theo dạng bài; mục không hợp dạng bài (xem `itemFitsMode`) bị bỏ qua. */
export function buildN3ExamQuestions(
  items: readonly N3Item[],
  config: PracticeConfig,
): PracticeQuestion[] {
  return items.flatMap((item) => questionOf(item, config.exerciseMode, config) ?? []);
}
