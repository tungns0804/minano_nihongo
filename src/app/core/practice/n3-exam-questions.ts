import type { ExerciseMode } from '../exercises/exercise.model';
import type { MessageKey } from '../i18n/messages';
import { N3Item, itemFitsMode, n3DistractorPool, n3Source } from '../n3-exam/n3-exam';
import { kanjiTipText, n3MemoryTip, relatedText } from '../n3-exam/n3-memory';
import { exampleParts } from '../japanese/example-highlight';
import { toHiragana } from '../utils/kana';
import { shuffle } from '../utils/random';
import { acceptedAnswersOf, acceptedMeaningsOf } from './answer-check';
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
 * Mặc định bốn lựa chọn như đề thi thật: người học dùng tab này để quen với cách đề đánh
 * lừa — chọn giữa bốn từ trông gần giống nhau. Chế độ gõ đáp án (`answerMode: 'typing'`)
 * là để nhớ chủ động: không có bốn lựa chọn làm điểm tựa thì phải tự nhớ ra từ.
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
  /** Đáp án là gì — quyết định cách chấm và nhãn ô nhập ở chế độ gõ. */
  answerKind: AnswerKind;
}

/**
 * - reading : cách đọc kana
 * - word    : từ viết bằng chữ Hán (gõ qua bộ gõ tiếng Nhật)
 * - meaning : nghĩa tiếng Việt
 * - pattern : mẫu ngữ pháp
 */
type AnswerKind = 'reading' | 'word' | 'meaning' | 'pattern';

const ANSWER_PROMPT_KEY: Record<AnswerKind, MessageKey> = {
  reading: 'practice.answerPrompt.reading',
  word: 'n3exam.answerPrompt.word',
  meaning: 'practice.answerPrompt.vietnamese',
  pattern: 'n3exam.answerPrompt.pattern',
};

const SPEC: Partial<Record<ExerciseMode, ModeSpec>> = {
  'n3k-reading': {
    labelKey: 'n3exam.label.reading',
    prompt: (item) => item.word,
    answer: (item) => item.reading,
    promptIsJapanese: true,
    answerIsJapanese: true,
    answerKind: 'reading',
  },
  'n3k-writing': {
    labelKey: 'n3exam.label.writing',
    prompt: (item) => item.reading,
    answer: (item) => item.word,
    promptIsJapanese: true,
    answerIsJapanese: true,
    hint: (item) => item.meaning,
    answerKind: 'word',
  },
  'n3k-meaning': {
    labelKey: 'n3exam.label.meaning',
    prompt: (item) => item.word,
    answer: (item) => item.meaning,
    promptIsJapanese: true,
    answerIsJapanese: false,
    answerKind: 'meaning',
  },
  'n3v-meaning': {
    labelKey: 'n3exam.label.meaning',
    prompt: (item) => item.word,
    answer: (item) => item.meaning,
    promptIsJapanese: true,
    answerIsJapanese: false,
    answerKind: 'meaning',
  },
  'n3v-word': {
    labelKey: 'n3exam.label.word',
    prompt: (item) => item.meaning,
    answer: (item) => item.word,
    promptIsJapanese: false,
    answerIsJapanese: true,
    answerKind: 'word',
  },
  'n3v-reading': {
    labelKey: 'n3exam.label.reading',
    prompt: (item) => item.word,
    answer: (item) => item.reading,
    promptIsJapanese: true,
    answerIsJapanese: true,
    answerKind: 'reading',
  },
  'n3g-blank': {
    labelKey: 'n3exam.label.blank',
    prompt: (item) => `${item.blank?.before}（　　）${item.blank?.after}`,
    answer: (item) => item.word,
    promptIsJapanese: true,
    answerIsJapanese: true,
    answerKind: 'pattern',
  },
  'n3g-meaning': {
    labelKey: 'exercise.label.patternToMeaning',
    prompt: (item) => item.word,
    answer: (item) => item.meaning,
    promptIsJapanese: true,
    answerIsJapanese: false,
    answerKind: 'meaning',
  },
  'n3g-pattern': {
    labelKey: 'exercise.label.meaningToPattern',
    prompt: (item) => item.meaning,
    answer: (item) => item.word,
    promptIsJapanese: false,
    answerIsJapanese: true,
    answerKind: 'pattern',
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

/**
 * Phần phản hồi chia ba khối: hàng thông tin (từ, cách đọc, nghĩa, nguồn), khung câu ví dụ
 * (từ tô màu, lời dịch ngay dưới) và khung gợi ý nhớ — xem `RecapItem.section`.
 */
function recapOf(item: N3Item): RecapItem[] {
  const lines: RecapItem[] = [
    recapJp(item.part === 'grammar' ? 'grammar.recap.pattern' : 'kanjiQuiz.col.word', item.word),
  ];
  if (item.reading && item.reading !== item.word) lines.push(recapJp('lesson.col.reading', item.reading));
  lines.push(recap('lesson.col.meaningShort', item.meaning));
  // Nghĩa ngắn chỉ là chữ dịch; lời giảng nói mẫu nối với gì, dùng khi nào, khác mẫu na ná ra sao.
  if (item.explain) lines.push({ ...recap('n3exam.explain', item.explain), section: 'explain' });
  lines.push(recapJp('kanjiQuiz.col.source', n3Source(item)));
  if (item.exampleJp) {
    // Mẫu ngữ pháp tô đúng đoạn đã khoét; từ thì để `exampleParts` tìm cả dạng đã chia.
    const highlight = item.blank
      ? ([item.blank.before, item.blank.target, item.blank.after] as const)
      : exampleParts(item.exampleJp, item.word, item.reading);
    lines.push({
      ...recapJp('exercise.n4.example', item.exampleJp),
      highlight,
      note: item.exampleVi,
      section: 'example',
    });
  }
  return lines;
}

/**
 * Gợi ý nhớ ở phần phản hồi: âm Hán Việt, chiết tự từng chữ, rồi các mục dễ nhầm — xem
 * `core/n3-exam/n3-memory.ts`. Dòng nào rỗng thì bỏ.
 */
function memoryRecap(item: N3Item): RecapItem[] {
  const tip = n3MemoryTip(item);
  const lines: RecapItem[] = [];
  // Mỗi chữ, mỗi từ một dòng (khung gợi ý giữ xuống dòng): nối bằng · thì thành một dải khó đọc.
  const tipLine = (key: MessageKey, value: string): RecapItem => ({ ...recap(key, value), section: 'tip' });
  if (tip.hanViet) lines.push(tipLine('n3exam.tip.hanViet', tip.hanViet));
  if (tip.kanji.length > 0) lines.push(tipLine('n3exam.tip.kanji', tip.kanji.map(kanjiTipText).join('\n')));
  if (tip.sameReading.length > 0) {
    lines.push(tipLine('n3exam.tip.sameReading', tip.sameReading.map(relatedText).join('\n')));
  }
  if (tip.similar.length > 0) {
    lines.push(
      tipLine(
        item.part === 'grammar' ? 'n3exam.tip.similarPattern' : 'n3exam.tip.similar',
        tip.similar.map(relatedText).join('\n'),
      ),
    );
  }
  if (tip.sameKanji.length > 0) lines.push(tipLine('n3exam.tip.sameKanji', tip.sameKanji.map(relatedText).join('\n')));
  return lines;
}

/**
 * Gợi ý hiện dưới đề khi bật "Hiện gợi ý" — thứ giúp nhớ ra mà không đọc thẳng đáp án.
 * Từ có chữ Hán: âm Hán Việt. Ngữ pháp: thứ còn thiếu ở đề — nghĩa của mẫu khi đề là câu
 * khoét, câu ví dụ khi đề là mẫu, lời dịch câu ví dụ khi đề là nghĩa.
 */
function extraHintOf(
  item: N3Item,
  mode: ExerciseMode,
  exampleShown: boolean,
): { text: string; japanese: boolean } | null {
  if (mode === 'n3g-blank') return { text: item.meaning, japanese: false };
  // Câu ví dụ đã đứng trên đề thì nhắc lại ở dòng gợi ý là thừa.
  if (mode === 'n3g-meaning') return item.exampleJp && !exampleShown ? { text: item.exampleJp, japanese: true } : null;
  if (mode === 'n3g-pattern') return item.exampleVi ? { text: item.exampleVi, japanese: false } : null;
  const hanViet = n3MemoryTip(item).hanViet;
  return hanViet ? { text: hanViet, japanese: false } : null;
}

/**
 * Dạng bài mà đáp án là chính chữ / mẫu nằm trong câu ví dụ: hiện câu thì phải khoét chỗ đó
 * đi, không thì câu ví dụ đọc thẳng ra đáp án.
 */
const MASKED_MODES: ReadonlySet<ExerciseMode> = new Set(['n3k-writing', 'n3v-word', 'n3g-pattern']);

/**
 * Đoạn của câu ví dụ là chính từ đang hỏi. Động từ, tính từ trong câu thường đã chia
 * (包む → 包んだ), nên lùi dần từ cả từ về phần đầu — đoạn đầu ngắn nhất được nhận phải có
 * chữ Hán hoặc dài từ hai chữ, kẻo một chữ kana như "の" khớp bừa. Mẫu ngữ pháp thì lấy
 * đúng đoạn đã khoét (`blank.target`).
 */
function wordInSentence(item: N3Item): { at: number; length: number } | null {
  const sentence = item.exampleJp;
  if (item.part === 'grammar') {
    return item.blank ? { at: item.blank.before.length, length: item.blank.target.length } : null;
  }
  for (let length = item.word.length; length >= 1; length--) {
    const head = item.word.slice(0, length);
    if (length < 2 && !/[一-鿿]/.test(head)) break;
    const at = sentence.indexOf(head);
    if (at >= 0) return { at, length };
  }
  return null;
}

/**
 * Câu ví dụ hiện trên đề (cú pháp của `RubyText`): từ đang hỏi gạch chân 〈…〉 để đoán nghĩa
 * từ ngữ cảnh; dạng hỏi ra chính từ đó thì mọi chỗ có từ ấy thành（　　）. null khi không tìm được từ
 * trong câu mà lại phải khoét — thà không hiện còn hơn lộ đáp án.
 */
function examplePassage(item: N3Item, mode: ExerciseMode): string | null {
  const sentence = item.exampleJp;
  if (!sentence || mode === 'n3g-blank') return null;
  const found = wordInSentence(item);
  if (!found) return MASKED_MODES.has(mode) ? null : sentence;
  const word = sentence.slice(found.at, found.at + found.length);
  // Khoét MỌI chỗ từ xuất hiện: 歯が痛いので歯医者へ… chỉ khoét chỗ đầu thì chữ thứ hai lộ đáp án.
  if (MASKED_MODES.has(mode)) return sentence.split(word).join('〈（　　）〉');
  return `${sentence.slice(0, found.at)}〈${word}〉${sentence.slice(found.at + found.length)}`;
}

/** Ký hiệu chỗ đặt từ trong mẫu — người gõ không gõ chúng. Cùng bảng với `n3-exam.ts`. */
const PLACEHOLDER = /Vます|Vる|Vて|V|N/g;

/**
 * Các cách gõ một mẫu ngữ pháp được tính đúng: nguyên mẫu, bỏ dấu ～, bỏ ký hiệu V/N, và
 * từng vế khi mẫu ghi nhiều cách bằng ・ hay /.
 * "～によって・により" → [..., "によって", "により"]; "Vる + といい" → [..., "といい"].
 *
 * Vế ngắn hơn hai chữ thì không nhận riêng: "～に・と比べて" tách ra có vế "に", gõ mỗi
 * "に" mà được tính đúng thì câu hỏi hết nghĩa. Cả mẫu ngắn ("（疑問詞）か") vẫn nhận.
 */
function patternAnswers(pattern: string): string[] {
  const base = pattern.replace(/[（(][^）)]*[）)]/g, '').replace(/\s*\+\s*/g, '').trim();
  const bareOf = (side: string) => side.replace(/[～〜~]/g, '');
  const variants = (side: string) => [side, bareOf(side), bareOf(side).replace(PLACEHOLDER, '')];
  const whole = variants(base);
  const sides = base
    .split(/[・/]/)
    .flatMap((side) => variants(side.trim()))
    .filter((side) => bareOf(side).length >= 2);
  return [pattern, ...whole, ...sides];
}

/** Mọi cách trả lời được tính đúng ở chế độ gõ. */
function acceptedOf(item: N3Item, mode: ExerciseMode, kind: AnswerKind): string[] {
  let accepted: string[];
  if (kind === 'meaning') {
    accepted = acceptedMeaningsOf(item.meaning);
  } else if (kind === 'reading') {
    accepted = acceptedAnswersOf(item.reading).flatMap((reading) => [reading, toHiragana(reading)]);
  } else if (kind === 'pattern') {
    // Câu khoét: đoạn chữ đúng như trong câu (đã chia thể) là cách gõ tự nhiên nhất.
    accepted = [...(mode === 'n3g-blank' && item.blank ? [item.blank.target] : []), ...patternAnswers(item.word)];
  } else {
    accepted = acceptedAnswersOf(item.word);
    // Hỏi "từ nào có nghĩa này" thì gõ cách đọc cũng là nhớ ra từ — chữ Hán hiếm không phải
    // bộ gõ nào cũng ra (như khu từ vựng). Câu hỏi CÁCH VIẾT thì không: đề đã cho cách đọc.
    if (mode === 'n3v-word' && item.reading) accepted.push(item.reading);
  }
  return [...new Set(accepted.filter((answer) => answer.length > 0))];
}

function questionOf(item: N3Item, mode: ExerciseMode, config: PracticeConfig): PracticeQuestion | null {
  const spec = SPEC[mode];
  if (!spec || !itemFitsMode(item, mode)) return null;

  const correctAnswer = spec.answer(item);
  const typing = config.answerMode === 'typing';
  const choices = typing ? [] : shuffle([correctAnswer, ...distractorsOf(item, mode, spec)]);
  const blank = mode === 'n3g-blank' ? item.blank : null;
  const baseHint = spec.hint?.(item) ?? null;
  const passage = config.showExample ? examplePassage(item, mode) : null;
  const extra = config.showHanViet ? extraHintOf(item, mode, passage !== null) : null;
  const hint = [baseHint, extra?.text].filter(Boolean).join(' · ') || null;

  return makeQuestion({
    subject: {
      id: item.id,
      title: item.word,
      titleIsJapanese: true,
      subtitle: item.reading !== item.word ? item.reading : '',
      detail: item.meaning,
      detailSuffixKey: null,
      recap: [...recapOf(item), ...memoryRecap(item)],
    },
    labelKey: spec.labelKey,
    prompt: spec.prompt(item),
    promptIsJapanese: spec.promptIsJapanese,
    hint,
    // Chỉ gợi ý câu ví dụ tiếng Nhật mới cần font Nhật; ghép với nghĩa thì không xảy ra
    // (dạng có `spec.hint` không có gợi ý chữ Nhật).
    hintIsJapanese: !baseHint && extra?.japanese === true,
    correctAnswer,
    acceptedAnswers: acceptedOf(item, mode, spec.answerKind),
    looseMeaning: spec.answerKind === 'meaning',
    answerIsJapanese: spec.answerIsJapanese,
    answerPromptKey: typing ? ANSWER_PROMPT_KEY[spec.answerKind] : 'kanjiQuiz.answerPrompt',
    choices,
    isSentence: blank !== null,
    maxWrongAttempts: limitAttempts(config.maxWrongAttempts, config.answerMode, choices.length),
    // Câu điền chỗ trống vẽ chỗ trống gạch chân như đề thi, và phần phản hồi hiện lại câu
    // đã điền với đoạn vừa khoét được gạch chân.
    //
    // Câu khác: khi bật "câu ví dụ", câu ví dụ đứng trên đề trong khung đoạn văn của câu đề thi.
    // Đề lúc ấy vẽ qua `RubyText` — chữ thường của dữ liệu không có ký hiệu của cú pháp đó
    // (`npm run verify:n3-exam` soát).
    exam: blank
      ? {
          prompt: `${blank.before}〈（　　）〉${blank.after}`,
          markupChoices: false,
          passage: null,
          complete: `${blank.before}〈${blank.target}〉${blank.after}`,
        }
      : passage
        ? {
            prompt: spec.prompt(item),
            markupChoices: false,
            passage,
            passageLabelKey: 'n3exam.passage',
            complete: null,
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
