import type { MessageKey } from '../i18n/messages';
import {
  PracticeConfig,
  PracticeQuestion,
  SentenceGrammar,
  makeQuestion,
  recap,
  recapJp,
} from './practice.model';
import { ConversationLine } from '../lessons/vocabulary.model';

/**
 * Dựng câu hỏi cho bài HỘI THOẠI: hiện câu ở một thứ tiếng, người học gõ lại câu
 * đó ở thứ tiếng kia.
 *
 * Khác hai loại bài kia ở hai điểm, đều là chủ ý:
 *
 * 1. KHÔNG có chế độ trắc nghiệm. Bốn câu dài để chọn thì đọc lướt là ra đáp án
 *    mà chẳng phải dịch gì — bài này chỉ có ý nghĩa khi tự viết ra câu.
 * 2. So khớp BỎ QUA dấu câu (xem `ignorePunctuation`). Câu dài mà bắt gõ đúng cả
 *    dấu 、。 hay dấu ba chấm thì sai vì chuyện không liên quan tới việc dịch.
 */
export function buildConversationQuestions(
  pool: readonly ConversationLine[],
  config: PracticeConfig,
): PracticeQuestion[] {
  const toJapanese = config.direction === 'vi-jp';

  return pool.map((line) => {
    const prompt = toJapanese ? line.vietnamese : line.japanese;
    const correctAnswer = toJapanese ? line.japanese : line.vietnamese;
    const grammar: SentenceGrammar[] = (line.grammar ?? []).map((item) => ({
      lesson: item.lesson ?? 0,
      title: item.point,
      structure: '',
      note: item.note,
      current: false,
    }));

    return makeQuestion({
      subject: {
        id: line.id,
        title: line.japanese,
        titleIsJapanese: true,
        // Người nói hiện làm phụ đề; câu nào không thuộc lời thoại thì để tiêu đề nhóm.
        subtitle: line.speaker || line.section,
        detail: line.vietnamese,
        detailSuffixKey: null,
        recap: [
          recapJp('lesson.col.japanese', line.japanese),
          recap('lesson.col.meaningShort', line.vietnamese),
        ],
      },
      labelKey: (toJapanese ? 'direction.vi-jp' : 'direction.jp-vi') as MessageKey,
      prompt,
      promptIsJapanese: !toJapanese,
      // Không có gợi ý âm Hán Việt (câu hội thoại không có trường đó). Câu có ghi ngữ
      // pháp thì gợi ý là tên các mẫu cần dùng, như bài luyện dịch.
      hint: config.showGrammarHint && grammar.length > 0 ? grammar.map((item) => item.title).join(' ・ ') : null,
      hintIsJapanese: true,
      correctAnswer,
      // Cả câu là một đáp án duy nhất — không tách theo dấu / như bài từ vựng, vì
      // dấu / hoàn toàn có thể là một phần của câu. Đây cũng là mặc định.
      answerIsJapanese: toJapanese,
      answerPromptKey: (toJapanese
        ? 'practice.answerPrompt.sentenceJapanese'
        : 'practice.answerPrompt.sentenceVietnamese') as MessageKey,
      ignorePunctuation: true,
      isSentence: true,
      maxWrongAttempts: Math.max(1, config.maxWrongAttempts),
      // Khung "Ngữ pháp trong câu" ở phần phản hồi. Chỉ câu có ghi ngữ pháp mới mang
      // `sentence`: trường này còn đổi cách vẽ câu (cú pháp furigana), nên câu hội thoại
      // cũ không có ngữ pháp giữ nguyên cách vẽ chữ thường như trước.
      sentence:
        grammar.length > 0
          ? { japanese: line.japanese, speaker: '', context: null, grammar, alternatives: [], complete: null }
          : null,
    });
  });
}
