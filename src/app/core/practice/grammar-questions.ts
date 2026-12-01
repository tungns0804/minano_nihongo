import type { MessageKey } from '../i18n/messages';
import {
  PracticeConfig,
  PracticeQuestion,
  RecapItem,
  makeQuestion,
  recap,
  recapJp,
} from './practice.model';
import { GrammarExampleRef } from '../lessons/vocabulary.model';
import { acceptedAnswersOf } from './answer-check';
import { limitAttempts } from './vocabulary-questions';
import { shuffle } from '../utils/random';
import { plainText } from '../translation/markup';

/**
 * Dựng câu hỏi cho bài NGỮ PHÁP: hiện một câu ở thứ tiếng này, người học viết lại
 * câu đó ở thứ tiếng kia — nhưng phải viết đúng mẫu ngữ pháp đang học chứ không
 * phải dịch tự do.
 *
 * Kế thừa hai quyết định của bài hội thoại, vì cùng là dịch cả câu:
 *
 * 1. Mặc định là GÕ đáp án — viết lại cả câu theo mẫu mới thật sự luyện ngữ pháp.
 *    Trắc nghiệm là lựa chọn thêm để ôn nhanh: đáp án nhiễu lấy từ câu ví dụ của
 *    CÙNG mẫu trước (khác nhau ở nội dung, nên phải đọc hiểu cả câu chứ không chỉ
 *    nhận ra mẫu), rồi mới tới các mẫu khác trong bài (xem `grammarChoices`).
 * 2. So khớp BỎ QUA dấu câu. Thiếu một dấu 。 không có nghĩa là dùng sai ngữ pháp.
 *
 * Khác bài hội thoại một điểm: chiều Nhật → Việt CÓ tách các cách dịch tương đương
 * ở dấu `/`. Bài hội thoại cố tình không tách vì `/` có thể nằm trong chính lời
 * thoại, còn ví dụ ngữ pháp là câu ngắn do mình soạn, và một câu như
 * どうしたんですか。 dịch được thành "Bạn bị sao vậy?" lẫn "Có chuyện gì vậy?" —
 * bắt gõ trọn cả hai mới tính đúng thì là bắt bẻ chứ không phải kiểm tra ngữ pháp.
 * Đổi lại, bản dịch tiếng Việt trong `grammar.json` không được chứa dấu `/` với
 * nghĩa khác (xem data-source/README.md).
 */
export function buildGrammarQuestions(
  pool: readonly GrammarExampleRef[],
  config: PracticeConfig,
  /** Mọi câu ví dụ của bài — nguồn đáp án nhiễu cho trắc nghiệm. Mặc định là `pool`. */
  allExamples: readonly GrammarExampleRef[] = pool,
): PracticeQuestion[] {
  const toJapanese = config.direction === 'vi-jp';
  // Câu tiếng Nhật viết kèm furigana ({飲|の}みます); lựa chọn và đáp án hiển thị dùng
  // chữ thường có chữ Hán, còn bộ chấm khớp theo chính câu mẫu (gõ kanji hay kana đều đúng).
  const answerOf = (ref: GrammarExampleRef) =>
    toJapanese ? plainText(ref.example.japanese) : ref.example.vietnamese;

  return pool.map((ref) => {
    const { example, point, usage } = ref;
    const japanese = plainText(example.japanese);
    const prompt = toJapanese ? example.vietnamese : japanese;
    const correctAnswer = answerOf(ref);
    const choices =
      config.answerMode === 'choice' ? grammarChoices(ref, allExamples, answerOf) : [];

    const lines: RecapItem[] = [
      recapJp('grammar.recap.pattern', point.title),
      recap('grammar.recap.usage', usage.title),
      recapJp('lesson.col.japanese', japanese),
      recap('lesson.col.meaningShort', example.vietnamese),
    ];

    // Ghi chú của câu (ví dụ "Trả lời cho どうしたんですか。") chỉ hiện khi có, để
    // phần phản hồi của những câu không có ghi chú không thừa ra một dòng trống.
    if (example.note) lines.push(recap('grammar.recap.note', example.note));

    return makeQuestion({
      subject: {
        id: example.id,
        title: japanese,
        titleIsJapanese: true,
        subtitle: point.title,
        detail: example.vietnamese,
        detailSuffixKey: null,
        recap: lines,
      },
      labelKey: (toJapanese ? 'direction.vi-jp' : 'direction.jp-vi') as MessageKey,
      prompt,
      promptIsJapanese: !toJapanese,
      // Gợi ý là chính mẫu ngữ pháp phải dùng. Tắt đi thì người học phải tự nhớ ra
      // mẫu nào hợp với câu — khó hơn hẳn, nên để thành tuỳ chọn.
      hint: config.showGrammarHint ? grammarHint(point.title, point.structures) : null,
      hintIsJapanese: true,
      correctAnswer,
      acceptedAnswers: toJapanese ? [] : acceptedAnswersOf(correctAnswer),
      acceptedPatterns: toJapanese ? [example.japanese] : [],
      answerIsJapanese: toJapanese,
      answerPromptKey: (toJapanese
        ? 'practice.answerPrompt.sentenceJapanese'
        : 'practice.answerPrompt.sentenceVietnamese') as MessageKey,
      ignorePunctuation: true,
      isSentence: true,
      choices,
      // Câu có furigana: màn luyện tập vẽ câu hỏi (Nhật → Việt) và đáp án (Việt → Nhật)
      // bằng chữ Hán, furigana bật/tắt theo `config.showFurigana` — tắt là luyện đọc kanji.
      sentence: {
        japanese: example.japanese,
        speaker: '',
        context: null,
        grammar: [],
        alternatives: [],
        complete: null,
      },
      maxWrongAttempts: limitAttempts(config.maxWrongAttempts, config.answerMode, choices.length),
    });
  });
}

const CHOICE_COUNT = 4;

/**
 * Bốn đáp án: câu đúng + ba câu nhiễu. Ưu tiên câu của CÙNG mẫu ngữ pháp (cùng hình
 * dạng, khác nội dung — phải hiểu câu mới chọn đúng), thiếu thì lấy mẫu khác trong
 * bài. Bỏ câu trùng chữ với đáp án để không có hai lựa chọn giống hệt nhau.
 * Bài quá ít câu (dưới hai lựa chọn) thì trả mảng rỗng — câu đó tự về chế độ gõ.
 */
function grammarChoices(
  ref: GrammarExampleRef,
  allExamples: readonly GrammarExampleRef[],
  answerOf: (ref: GrammarExampleRef) => string,
): string[] {
  const key = (text: string) => text.replace(/[\s。、.,!?！？]/g, '').toLowerCase();
  const correct = answerOf(ref);
  const used = new Set([key(correct)]);
  const others = allExamples.filter((other) => other.example.id !== ref.example.id);
  const samePoint = shuffle(others.filter((other) => other.point.id === ref.point.id));
  const otherPoints = shuffle(others.filter((other) => other.point.id !== ref.point.id));

  const distractors: string[] = [];
  for (const other of [...samePoint, ...otherPoints]) {
    if (distractors.length >= CHOICE_COUNT - 1) break;
    const text = answerOf(other);
    if (!text || used.has(key(text))) continue;
    used.add(key(text));
    distractors.push(text);
  }
  return distractors.length === 0 ? [] : shuffle([correct, ...distractors]);
}

/** Gợi ý gọn một dòng: tên mẫu, kèm công thức đầu tiên nếu có. */
function grammarHint(title: string, structures: readonly string[]): string {
  return structures.length > 0 ? `${title} — ${structures[0]}` : title;
}
