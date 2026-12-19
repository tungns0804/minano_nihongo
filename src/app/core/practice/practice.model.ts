import type { ExerciseId, ExerciseMode } from '../exercises/exercise.model';
import { exerciseModeInfo, modeNeedsForms } from '../exercises/exercise.model';
import type { KanjiMode } from '../kanji/kanji.model';
import { kanjiModeInfo } from '../kanji/kanji.model';
import type { OnKunMode } from '../kanji/onkun.model';
import { onKunModeInfo } from '../kanji/onkun.model';
import type { RadicalMode } from '../radical/radical.model';
import { radicalModeInfo } from '../radical/radical.model';
import type { ReviewRef } from '../review/review.model';
import { VERB_FORM_LABEL_KEY, VerbForm } from '../japanese/conjugation';
import type { MessageKey } from '../i18n/messages';
import {
  LessonKind,
  OPTIONAL_WORD_FIELDS,
  VocabularyWord,
  WordField,
  fieldValue,
} from '../lessons/vocabulary.model';
import { plainText } from '../translation/markup';
import type { VocabImage } from '../images/vocab-images';
import { exampleParts, type ExampleParts } from '../japanese/example-highlight';

/**
 * Các chiều luyện tập của bài TỪ VỰNG.
 *
 * Chiều nào đụng tới một trường có thể rỗng (`*-kana` cần cách đọc, `*-han` cần
 * âm Hán Việt) thì chỉ dùng được với bài có khai báo trường đó — màn hình chi tiết
 * bài tự ẩn chúng đi khi bài không có, xem `directionIsUsable`.
 */
export type PracticeDirection = 'jp-vi' | 'vi-jp' | 'jp-han' | 'han-jp' | 'jp-kana' | 'kana-jp';

/** Bốn dạng câu hỏi của bài ĐỘNG TỪ. */
export type VerbPracticeMode = 'masu-to-form' | 'form-to-masu' | 'identify-group' | 'meaning-to-form';

/**
 * Cách người dùng trả lời.
 *
 * `draw` là viết chữ bằng chuột: đáp án không phải chuỗi ký tự mà là hình các nét,
 * nên nó chấm bằng `checkDrawing` (xem `core/strokes/`) chứ không đi qua
 * `isAnswerCorrect` như hai cách kia.
 *
 * `order` là bấm các mảnh câu theo đúng thứ tự (bài ngữ pháp N4, bậc 4); câu ghép xong
 * chấm như câu gõ tay. `mixed` là phiên trộn nhiều cách trả lời — lộ trình dễ → khó của
 * bài ngữ pháp N4 đi từ trắc nghiệm, qua sắp xếp, tới gõ cả câu. Hai giá trị này chỉ
 * để gọi tên phiên: cách trả lời của TỪNG câu luôn xét theo chính câu đó (`choices`,
 * `chunks`), như phiên Ôn tập vẫn làm.
 */
export type AnswerMode = 'choice' | 'typing' | 'draw' | 'order' | 'mixed';

/**
 * Phạm vi luyện tập.
 *  - all      : toàn bộ bài
 *  - favorite : chỉ các mục đã đánh dấu ★
 *  - special  : chỉ động từ đặc biệt (nhóm 1 dễ nhầm thành nhóm 2), chỉ có ở bài động từ
 *  - single   : đúng một mục do người học bấm chọn, không đi qua khung thiết lập
 *
 * `single` không có nút riêng ở khung thiết lập — nó tới từ nút luyện đặt ngay
 * trên từng dòng hội thoại. Vẫn phải là một giá trị của phạm vi để màn hình kết
 * quả gọi tên đúng phiên vừa làm thay vì hiện "Toàn bộ bài" cho một câu.
 */
export type PracticeScope = 'all' | 'favorite' | 'special' | 'single';

export const ANSWER_MODE_LABEL_KEY: Record<AnswerMode, MessageKey> = {
  choice: 'lesson.answerMode.choice',
  typing: 'lesson.answerMode.typing',
  draw: 'lesson.answerMode.draw',
  order: 'lesson.answerMode.order',
  mixed: 'lesson.answerMode.mixed',
};

export const SCOPE_LABEL_KEY: Record<PracticeScope, MessageKey> = {
  all: 'scope.all',
  favorite: 'scope.favorite',
  special: 'scope.special',
  single: 'scope.single',
};

export interface DirectionInfo {
  id: PracticeDirection;
  prompt: WordField;
  answer: WordField;
  labelKey: MessageKey;
  shortKey: MessageKey;
  /** Chiều này có cho bật/tắt gợi ý âm Hán Việt không. */
  supportsHanVietHint: boolean;
}

/**
 * Chỉ những chiều mà âm Hán Việt KHÔNG phải câu hỏi cũng không phải đáp án mới
 * cho phép bật gợi ý âm Hán Việt (bật ở hai chiều còn lại sẽ lộ đáp án).
 */
export const DIRECTIONS: readonly DirectionInfo[] = [
  {
    id: 'jp-vi',
    prompt: 'japanese',
    answer: 'vietnamese',
    labelKey: 'direction.jp-vi',
    shortKey: 'direction.jp-vi.short',
    supportsHanVietHint: true,
  },
  {
    id: 'vi-jp',
    prompt: 'vietnamese',
    answer: 'japanese',
    labelKey: 'direction.vi-jp',
    shortKey: 'direction.vi-jp.short',
    supportsHanVietHint: true,
  },
  {
    id: 'jp-han',
    prompt: 'japanese',
    answer: 'hanViet',
    labelKey: 'direction.jp-han',
    shortKey: 'direction.jp-han.short',
    supportsHanVietHint: false,
  },
  {
    id: 'han-jp',
    prompt: 'hanViet',
    answer: 'japanese',
    labelKey: 'direction.han-jp',
    shortKey: 'direction.han-jp.short',
    supportsHanVietHint: false,
  },
  {
    id: 'jp-kana',
    prompt: 'japanese',
    answer: 'reading',
    labelKey: 'direction.jp-kana',
    shortKey: 'direction.jp-kana.short',
    supportsHanVietHint: true,
  },
  {
    id: 'kana-jp',
    prompt: 'reading',
    answer: 'japanese',
    labelKey: 'direction.kana-jp',
    shortKey: 'direction.kana-jp.short',
    supportsHanVietHint: true,
  },
];

export function directionInfo(id: PracticeDirection): DirectionInfo {
  return DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0];
}

/** Chiều này có đụng tới một trường cụ thể không — làm câu hỏi hoặc làm đáp án. */
export function directionUsesField(id: PracticeDirection, field: WordField): boolean {
  const info = directionInfo(id);
  return info.prompt === field || info.answer === field;
}

/**
 * Chiều hỏi thật sự của MỘT từ khi phiên đang luyện chiều `id`.
 *
 * Từ viết toàn kana (うっかり, アイデア…) không có cách đọc riêng — chữ đã là cách đọc —
 * và cũng không có âm Hán Việt. Ở các chiều cách đọc (`jp-kana`, `kana-jp`) và Hán Việt
 * (`jp-han`, `han-jp`) mà loại những từ đó ra thì người học chọn các chiều này sẽ không
 * bao giờ gặp chúng; còn hỏi "うっかり đọc là gì" thì vô nghĩa. Nên chúng được hỏi NGHĨA
 * (Nhật → Việt) ngay trong phiên đó. Nhãn câu hỏi đi theo chiều trả về, nên người học
 * thấy câu này đổi sang hỏi nghĩa.
 *
 * Xét mọi `OPTIONAL_WORD_FIELDS` chứ không chỉ hai trường kể trên: thiếu một trường
 * mà chiều cần thì câu hỏi hoặc đáp án là chuỗi rỗng — gõ gì cũng sai, mà chẳng có lỗi
 * nào được báo. Chiều Nhật → Việt chỉ cần hai trường bắt buộc, nên mọi từ đều hỏi được
 * và không từ nào phải bị loại khỏi phiên.
 */
export function directionForWord(id: PracticeDirection, word: VocabularyWord): DirectionInfo {
  const lacksField = OPTIONAL_WORD_FIELDS.some(
    (field) => directionUsesField(id, field) && fieldValue(word, field).length === 0,
  );
  return lacksField ? directionInfo('jp-vi') : directionInfo(id);
}

/**
 * Chiều này có luyện được với bài đang mở không.
 *
 * Bài thiếu một trường có thể rỗng mà vẫn cho chọn chiều đụng tới trường đó thì mọi
 * câu hỏi sẽ có đáp án là chuỗi rỗng — hỏng lặng lẽ giữa buổi luyện chứ không báo
 * lỗi ở đâu cả. `hasField` do người gọi truyền vào vì chỉ nơi đó mới biết bài hiện
 * tại có những gì (xem `hasWordField`).
 */
export function directionIsUsable(
  id: PracticeDirection,
  hasField: (field: WordField) => boolean,
): boolean {
  return OPTIONAL_WORD_FIELDS.every(
    (field) => !directionUsesField(id, field) || hasField(field),
  );
}

export interface VerbModeInfo {
  id: VerbPracticeMode;
  labelKey: MessageKey;
  shortKey: MessageKey;
  exampleKey: MessageKey;
  /** Dạng này có cần chọn thể để hỏi không. */
  needsForms: boolean;
}

export const VERB_MODES: readonly VerbModeInfo[] = [
  {
    id: 'masu-to-form',
    labelKey: 'verbMode.masu-to-form',
    shortKey: 'verbMode.masu-to-form.short',
    exampleKey: 'verbMode.masu-to-form.example',
    needsForms: true,
  },
  {
    id: 'form-to-masu',
    labelKey: 'verbMode.form-to-masu',
    shortKey: 'verbMode.form-to-masu.short',
    exampleKey: 'verbMode.form-to-masu.example',
    needsForms: true,
  },
  {
    id: 'identify-group',
    labelKey: 'verbMode.identify-group',
    shortKey: 'verbMode.identify-group.short',
    exampleKey: 'verbMode.identify-group.example',
    needsForms: false,
  },
  {
    id: 'meaning-to-form',
    labelKey: 'verbMode.meaning-to-form',
    shortKey: 'verbMode.meaning-to-form.short',
    exampleKey: 'verbMode.meaning-to-form.example',
    needsForms: true,
  },
];

export function verbModeInfo(id: VerbPracticeMode): VerbModeInfo {
  return VERB_MODES.find((m) => m.id === id) ?? VERB_MODES[0];
}

/** Số lần trả lời sai tối đa trước khi hiện đáp án và tính sai câu đó. */
export const DEFAULT_MAX_WRONG_ATTEMPTS = 4;

/** Số lựa chọn của một câu trắc nghiệm (1 đúng + 3 nhiễu). */
export const CHOICE_COUNT = 4;

/**
 * Các mốc số câu cho phép chọn nhanh ở khung thiết lập.
 *
 * Hai biến thể là cố ý: màn hình MỘT bài (một chữ, một bộ, một bài học) hiếm khi
 * có tới 100 mục nên mốc 100 chỉ là một nút chết, còn màn hình DANH SÁCH thì hỏi
 * trên cả cấp độ nên mốc đó dùng được thật.
 */
export const LIMIT_CHOICES = [10, 20, 30, 50] as const;
export const LIMIT_CHOICES_LONG = [10, 20, 30, 50, 100] as const;

/**
 * Số câu mỗi khung thiết lập chọn sẵn khi mở ra — người học yêu cầu ngày 2026-11-28
 * cho mọi loại bài: phiên ngắn 10 câu thì làm được nhiều lượt trong ngày. Phạm vi
 * không quá 10 mục thì không có nút "10 câu" và tự thành "Tất cả" (xem
 * `PracticeScreen.questionLimit`).
 */
export const DEFAULT_QUESTION_LIMIT = 10;

export interface PracticeConfig {
  lessonId: string;
  lessonKind: LessonKind;
  scope: PracticeScope;
  answerMode: AnswerMode;
  /** null = luyện toàn bộ mục trong phạm vi đã chọn. */
  questionLimit: number | null;
  /**
   * Cụm đang học (đếm từ 0), chỉ có nghĩa khi `questionLimit` khác null.
   *
   *  - null : cách cũ — trộn cả phạm vi rồi lấy `questionLimit` câu đầu.
   *  - 0,1… : học theo cụm — lấy đúng cụm thứ N theo THỨ TỰ TRONG BÀI, nhờ vậy
   *           xong cụm này là sang từ mới chứ không gặp lại từ vừa học.
   */
  batchIndex: number | null;
  shuffle: boolean;
  maxWrongAttempts: number;
  /** Bỏ qua dấu tiếng Việt khi so khớp (chỉ áp dụng cho chế độ gõ đáp án). */
  ignoreDiacritics: boolean;

  // --- Riêng bài từ vựng ---
  direction: PracticeDirection;
  showHanViet: boolean;
  /**
   * Hiện ảnh minh họa trên thẻ câu hỏi (xem `ImagePreference`). Tắt đi thì ảnh chỉ hiện
   * ở phần phản hồi sau khi chấm.
   */
  showImages: boolean;

  // --- Riêng bài ngữ pháp (và bài luyện dịch) ---
  /** Hiện tên mẫu ngữ pháp (kèm công thức với bài ngữ pháp) làm gợi ý dưới câu hỏi. */
  showGrammarHint: boolean;

  // --- Riêng bài luyện dịch ---
  /** Hiện furigana trên chữ Hán của câu hỏi tiếng Nhật. */
  showFurigana: boolean;

  // --- Riêng tab Luyện thi N3 ---
  /** Hiện câu ví dụ tiếng Nhật kèm câu hỏi, để đoán từ ngữ cảnh. */
  showExample: boolean;

  // --- Riêng bài động từ ---
  verbMode: VerbPracticeMode;
  /** Các thể được đem ra hỏi; nhiều thể thì trộn lẫn trong một phiên. */
  verbForms: VerbForm[];

  // --- Riêng khu Bài tập (/luyen-tap/bai-tap) ---
  /** Bài tập đang luyện, null với mọi bài học thường. */
  exercise: ExerciseId | null;
  /**
   * Chiều hỏi của bài tập. Bài chuyển thể còn dùng thêm `verbForms` ở trên để
   * biết hỏi những thể nào.
   */
  exerciseMode: ExerciseMode;

  // --- Riêng khu Kanji (/kanji) ---
  /**
   * Chiều hỏi của khu Kanji. `kanji-hanviet` hỏi trên CHỮ (mở từ màn hình danh
   * sách), ba chiều còn lại hỏi trên TỪ (mở từ màn hình một chữ).
   */
  kanjiMode: KanjiMode;

  // --- Riêng khu Bộ thủ (/kanji/bo-thu) ---
  /**
   * Chiều hỏi của khu Bộ thủ. `radical-hanviet` hỏi trên BỘ (mở từ màn hình danh
   * sách), ba chiều còn lại hỏi trên CHỮ ghép (mở từ màn hình một bộ).
   */
  radicalMode: RadicalMode;

  // --- Riêng khối âm On / Kun (bài từ vựng N3, tab Kanji › Âm On/Kun) ---
  /**
   * Dạng luyện âm On / Kun (xem `core/kanji/onkun.model.ts`); null với mọi phiên khác.
   * Phiên này mang loại bài và id của nơi mở nó (bài từ vựng, hay trang bài tập
   * `am-on-kun`) để kết quả, ★ và "cụm sau" quay về đúng chỗ — cờ này mới cho biết nó
   * hỏi trên CHỮ.
   */
  onKunMode: OnKunMode | null;

  // --- Riêng trang Ôn tập (/on-tap) ---
  /**
   * Phiên ôn tập: câu hỏi gom từ nhiều khu nên `lessonKind` không nói được phiên
   * thuộc về đâu. Màn hình kết quả và nhãn phiên phải xét cờ này trước.
   */
  review: boolean;
}

/**
 * Dựng một `PracticeConfig` đầy đủ từ vài trường thật sự của màn hình gọi.
 *
 * `PracticeConfig` là một khối thiết lập ĐẦY ĐỦ chứ không phải union theo loại
 * bài: trường nào cũng phải có giá trị, kể cả những trường không liên quan tới
 * loại bài đang luyện (`kanjiMode` của một phiên ngữ pháp chẳng hạn). Trước đây
 * mỗi màn hình tự viết ra cả hai mươi trường, nên thêm một tuỳ chọn mới là phải
 * đi sửa bảy chỗ — quên một chỗ thì TypeScript báo lỗi, nhưng đặt SAI giá trị mặc
 * định ở một chỗ thì không có gì báo cả.
 *
 * Giá trị mặc định ở đây là "trung tính": chúng chỉ được đọc khi `lessonKind`
 * khớp với phần dùng chúng (xem `describeConfigKeys` và các builder trong
 * `core/practice/`), nên với mọi loại bài khác thì đặt gì cũng không đổi hành vi.
 */
export function practiceConfig(
  overrides: Partial<PracticeConfig> & Pick<PracticeConfig, 'lessonId' | 'lessonKind'>,
): PracticeConfig {
  return {
    scope: 'all',
    // Gõ đáp án là mặc định vì phần lớn khu chỉ có nó; nơi nào cho trắc nghiệm
    // (bài từ vựng / động từ) thì tự truyền `answerMode` vào.
    answerMode: 'typing',
    questionLimit: null,
    batchIndex: null,
    shuffle: true,
    maxWrongAttempts: DEFAULT_MAX_WRONG_ATTEMPTS,
    ignoreDiacritics: false,
    direction: 'jp-vi',
    showHanViet: false,
    showImages: true,
    showGrammarHint: false,
    showFurigana: false,
    showExample: false,
    verbMode: 'masu-to-form',
    verbForms: [],
    exercise: null,
    exerciseMode: 'masu-to-form',
    kanjiMode: 'word-meaning',
    radicalMode: 'radical-hanviet',
    onKunMode: null,
    review: false,
    ...overrides,
  };
}

/** Một dòng thông tin hiện lại ở phần phản hồi sau khi chấm xong. */
export interface RecapItem {
  labelKey: MessageKey;
  /** Giá trị hiển thị thẳng (từ dữ liệu bài học). Để rỗng khi dùng `valueKey`. */
  value: string;
  /** Khi có, giá trị lấy từ khoá này — dùng cho giá trị cần dịch như tên nhóm động từ. */
  valueKey: MessageKey | null;
  japanese: boolean;
  /**
   * Câu ví dụ cắt sẵn quanh từ đang học — có thì từ đó được tô trong câu, như ở bảng
   * từ. Tuỳ chọn (không bắt `recap()` khai thêm) và phiên lưu từ bản cũ không có.
   */
  highlight?: ExampleParts | null;
  /** Dòng phụ dưới giá trị, nhạt hơn: bản dịch của câu ví dụ. */
  note?: string;
  /**
   * Khối riêng ở phần phản hồi; không có thì nằm ở hàng thông tin chính.
   *  - example : khung câu ví dụ (từ tô màu, lời dịch ngay dưới);
   *  - explain : khung "Giải thích" — lời giảng nhiều dòng, mỗi ý một dòng;
   *  - tip     : khung "Gợi ý nhớ" — mỗi dòng một hàng nhãn / nội dung.
   * Tách khối cho dễ nhìn: hơn chục ô xếp chung một hàng thì mắt không biết đọc gì trước.
   */
  section?: 'example' | 'explain' | 'tip';
}

/**
 * Một dòng phản hồi viết bằng chữ Latin — nghĩa tiếng Việt, âm Hán Việt, cấp độ.
 *
 * Ba hàm dưới đây tồn tại vì `RecapItem` có bốn trường mà ba trong số đó gần như
 * luôn nhận cùng một bộ giá trị. Viết tay cả bốn trường ở hơn năm mươi chỗ thì
 * `valueKey: null, japanese: false` chỉ còn là nhiễu che mất phần thật sự khác
 * nhau giữa các dòng.
 */
export function recap(labelKey: MessageKey, value: string): RecapItem {
  return { labelKey, value, valueKey: null, japanese: false };
}

/** Như `recap` nhưng giá trị là chữ Nhật — quyết định font khi hiển thị. */
export function recapJp(labelKey: MessageKey, value: string): RecapItem {
  return { labelKey, value, valueKey: null, japanese: true };
}

/** Dòng phản hồi mà giá trị phải dịch, ví dụ tên nhóm động từ. */
export function recapKey(labelKey: MessageKey, valueKey: MessageKey): RecapItem {
  return { labelKey, value: '', valueKey, japanese: false };
}

/**
 * Câu ví dụ của một từ, tô sẵn chính từ đó (kể cả dạng đã chia) và kèm bản dịch nếu
 * có. Vừa trả lời xong mà thấy từ nằm trong câu thì nhớ được cả cách dùng, không chỉ
 * nghĩa — đúng như ở bảng từ của bài.
 */
export function recapExample(
  labelKey: MessageKey,
  sentence: string,
  word: string,
  reading: string,
  translation = '',
): RecapItem {
  return {
    ...recapJp(labelKey, sentence),
    highlight: exampleParts(sentence, word, reading),
    note: translation,
  };
}

/** Một mẫu ngữ pháp có mặt trong câu luyện dịch, kèm lời giải thích cho riêng câu đó. */
export interface SentenceGrammar {
  /** Bài dạy mẫu này; 0 khi mẫu không thuộc giáo trình (câu hội thoại) — không vẽ nhãn bài. */
  lesson: number;
  title: string;
  /** Công thức đầu tiên của mẫu; rỗng nếu không có. */
  structure: string;
  note: string;
  /** Mẫu của chính bài đang luyện — tô khác với mẫu ôn lại của bài trước. */
  current: boolean;
}

/** Một câu khác của cùng đoạn hội thoại, hiện làm ngữ cảnh. */
export interface SentenceContext {
  speaker: string;
  /** Câu tiếng Nhật viết theo cú pháp furigana của `core/translation/markup.ts`. */
  japanese: string;
  vietnamese: string;
}

/**
 * Phần riêng của câu luyện dịch: furigana, ngữ cảnh và ngữ pháp để giải thích.
 *
 * Gom vào một trường thay vì rải ra `PracticeQuestion`: mọi loại câu hỏi khác đều để
 * null, và màn hình luyện tập chỉ cần xét đúng một chỗ để biết có vẽ thêm gì không.
 */
export interface SentenceExtras {
  /** Câu tiếng Nhật có furigana — dùng để vẽ câu hỏi hoặc đáp án tiếng Nhật. */
  japanese: string;
  speaker: string;
  context: SentenceContext | null;
  grammar: SentenceGrammar[];
  /** Các cách nói khác cũng được chấm đúng, ở thứ tiếng của đáp án (đã ở dạng thường). */
  alternatives: string[];
  /**
   * Câu đầy đủ, hiện ở phần phản hồi khi câu hỏi là câu ĐỤC LỖ (`japanese` có chỗ
   * trống): đáp án lúc ấy là tên mẫu ngữ pháp, nhưng người học cần thấy cả câu đã điền
   * xong mới đọc lại được. null với mọi câu khác.
   */
  complete: string | null;
}

/**
 * Phần riêng của câu đề thi (tab "Trắc nghiệm" khu Kanji, luyện âm On/Kun): đề và lựa chọn có
 * furigana, chữ gạch chân và chỗ trống — vẽ bằng chữ thường thì mất cả ba.
 *
 * Viết theo cú pháp furigana của khu Luyện dịch (`core/translation/markup.ts`), thêm
 * 〈…〉 là phần gạch chân như trong sách (xem `RubyText.underline`).
 */
export interface ExamExtras {
  /** Đề bài, vẽ thay cho `prompt` (vẫn giữ `prompt` là chữ thường để đặt tên câu). */
  prompt: string;
  /**
   * Lựa chọn và đáp án cũng viết theo cú pháp ấy. false khi lựa chọn là chữ thường —
   * nghĩa tiếng Việt của câu "Nhật → Việt" có thể chứa dấu / mà cú pháp coi là ký hiệu.
   */
  markupChoices: boolean;
  /** Cả đoạn văn của câu điền đoạn văn, chỗ đang hỏi gạch chân; null với câu khác. */
  passage: string | null;
  /**
   * Nhãn của khung `passage`; không có thì là "Đoạn văn". Tab Luyện thi N3 dùng khung này
   * cho câu ví dụ của từ đang hỏi ("Câu ví dụ").
   */
  passageLabelKey?: MessageKey;
  /** Câu đã điền đáp án, hiện ở phần phản hồi; null với câu không có chỗ trống. */
  complete: string | null;
}

/** Chữ thường của một câu đề thi: bỏ furigana, bỏ dấu gạch chân, nối các dòng hội thoại. */
export function examText(source: string): string {
  return plainText(source).replace(/[〈〉]/g, '').replace(/\n/g, ' ');
}

/** Ảnh minh họa của mục đang hỏi, kèm tác giả và giấy phép (xem `core/images/vocab-images.ts`). */
export interface QuestionImage extends VocabImage {
  /**
   * Hiện ngay trên thẻ câu hỏi. false khi câu hỏi hỏi NGHĨA của từ: ảnh chính là
   * nghĩa, hiện trước thì lộ đáp án — lúc đó ảnh chỉ hiện ở phần phản hồi.
   */
  inPrompt: boolean;
}

/**
 * Mục đang được hỏi, đã tách khỏi kiểu dữ liệu gốc (từ vựng hay động từ) để màn
 * hình luyện tập và màn hình kết quả dùng chung được cho cả hai loại bài.
 */
export interface QuestionSubject {
  /** Id của từ vựng / động từ — dùng làm khoá Favorite. */
  id: string;
  title: string;
  titleIsJapanese: boolean;
  subtitle: string;
  detail: string;
  /** Khoá phụ ghép vào cuối `detail`, ví dụ nhóm của động từ. */
  detailSuffixKey: MessageKey | null;
  recap: RecapItem[];
}

export interface PracticeQuestion {
  subject: QuestionSubject;
  /** Nhãn nhỏ phía trên câu hỏi. Tham số cũng là khoá nên dịch được lồng nhau. */
  labelKey: MessageKey;
  labelParams: Record<string, MessageKey>;
  prompt: string;
  promptIsJapanese: boolean;
  /** Gợi ý hiện dưới câu hỏi, null nếu không bật. */
  hint: string | null;
  /**
   * Gợi ý viết bằng chữ Nhật — quyết định font khi hiển thị.
   *
   * Bài từ vựng và bài động từ gợi ý bằng âm Hán Việt / nghĩa tiếng Việt (chữ
   * Latin), còn bài ngữ pháp gợi ý bằng chính mẫu ngữ pháp (～んです…). Không có
   * cờ này thì mẫu ngữ pháp bị vẽ bằng font giao diện.
   */
  hintIsJapanese: boolean;
  /**
   * Đáp án đúng ở dạng giá trị ổn định, không phụ thuộc ngôn ngữ.
   * Với câu nhận diện nhóm thì đây là "1"/"2"/"3", chữ hiển thị lấy từ `correctAnswerKey`.
   */
  correctAnswer: string;
  /** Khoá dịch của đáp án đúng; null nghĩa là hiển thị thẳng `correctAnswer`. */
  correctAnswerKey: MessageKey | null;
  /** Các cách viết được chấp nhận khi gõ tay (đã gồm cả hai ngôn ngữ nếu cần). */
  acceptedAnswers: string[];
  /**
   * Câu mẫu viết theo cú pháp furigana / lựa chọn của khu Luyện dịch (xem
   * `core/translation/markup.ts`). Khớp một câu mẫu là đúng, như khớp `acceptedAnswers`.
   */
  acceptedPatterns: string[];
  /**
   * Cho người học tự xác nhận câu trả lời của mình là đúng sau khi máy chấm sai.
   *
   * Chỉ bật cho câu luyện dịch: dịch tự do thì một câu đúng nghĩa vẫn có thể lệch câu
   * mẫu ở cách chọn từ, và chỉ người học — đã thấy câu mẫu — mới đánh giá được.
   */
  selfGradable: boolean;
  /** Phần riêng của câu luyện dịch; null với mọi câu hỏi khác. */
  sentence: SentenceExtras | null;
  answerIsJapanese: boolean;
  /** Nhãn ô nhập ở chế độ gõ đáp án. */
  answerPromptKey: MessageKey;
  answerPromptParams: Record<string, MessageKey>;
  /** Danh sách lựa chọn cho chế độ trắc nghiệm; rỗng ở chế độ gõ. */
  choices: string[];
  /** Khi có, `choices` là mã ổn định và nhãn hiển thị lấy từ đây. */
  choiceLabelKeys: Record<string, MessageKey> | null;
  /**
   * Các mảnh câu của bài "Sắp xếp câu", theo ĐÚNG thứ tự (cú pháp câu mẫu, có furigana);
   * rỗng với mọi câu khác.
   *
   * Giữ thứ tự đúng chứ không trộn sẵn: màn hình luyện tập tự trộn mỗi lần hiện câu và
   * tránh đúng thứ tự này — trộn sẵn một lần thì "luyện lại câu sai" gặp lại y nguyên
   * cách xếp cũ, mà câu ba mảnh thì cứ sáu lần lại có một lần trộn ra đúng đáp án.
   */
  chunks: string[];
  /**
   * Bỏ qua dấu câu khi chấm. Chỉ bật cho bài hội thoại: câu dài mà bắt gõ đúng cả
   * 、。…… thì sai vì lý do không liên quan tới việc dịch. Bài từ vựng và động từ
   * để `false` nên cách chấm của chúng không đổi.
   */
  ignorePunctuation: boolean;
  /**
   * Chấm NGHĨA của một từ: dấu câu (ngoặc, dấu phẩy, dấu ~, dấu lửng…) tính như một
   * dấu cách thay vì phải gõ đúng y nguyên. Nhờ vậy nghĩa "Hoàn toàn (không)" nhận
   * cách gõ tự nhiên "hoàn toàn không". Khác `ignorePunctuation` ở chỗ khoảng trắng
   * vẫn giữ làm ranh giới từ. Đi cùng `acceptedMeaningsOf` (xem answer-check.ts).
   */
  looseMeaning: boolean;
  /**
   * Câu hỏi là một CÂU chứ không phải một từ — màn hình luyện tập dùng cỡ chữ nhỏ
   * hơn và ô nhập nhiều dòng.
   */
  isSentence: boolean;
  /** Số lần sai tối đa của riêng câu này. */
  maxWrongAttempts: number;
  /**
   * Chữ phải viết ra ở câu vẽ tay; null với mọi câu hỏi khác.
   *
   * Chỉ giữ CHỮ chứ không giữ luôn các nét mẫu: nét nằm ở một gói tải riêng
   * (`core/strokes/stroke-store.ts`), nhét vào đây thì cả phiên hai mươi câu phải
   * mang theo dữ liệu nét dù màn hình kết quả không bao giờ vẽ lại chúng.
   */
  drawChar: string | null;
  /**
   * Khoá lịch ôn của câu này (xem `core/review/review.model.ts`); null với câu không
   * vào lịch (hội thoại, bộ thủ, viết chữ).
   *
   * Đi theo từng câu chứ không suy từ thiết lập của phiên: phiên Ôn tập gom câu từ
   * nhiều bài, và nguồn trong khoá cũng chính là khoá ★ của mục đó.
   */
  review: ReviewRef | null;
  /**
   * Khoá ★ của câu khi nó KHÁC bài của phiên (và khác nguồn lịch ôn); null với gần như
   * mọi câu. Phần âm On / Kun của bài N3 dùng nó: ★ "chữ chưa nhớ âm" nằm ở khoá riêng
   * (`onKunFavoriteKey`) để không lẫn vào ★ từ vựng của chính bài đó.
   */
  favoriteKey: string | null;
  /** Phần riêng của câu đề thi; null với mọi câu khác. */
  exam: ExamExtras | null;
  /** Hình minh họa; null với mục chưa có hình. */
  image: QuestionImage | null;
}

/**
 * Những trường mà mọi câu hỏi đều phải tự nói ra — không có giá trị mặc định nào
 * đúng cho chúng.
 *
 * `maxWrongAttempts` nằm trong nhóm này chứ không lấy mặc định: số lần sai tối đa
 * của câu trắc nghiệm phụ thuộc số lựa chọn (xem `limitAttempts`), đặt nhầm thì
 * hỏng lặng lẽ chứ không báo lỗi ở đâu.
 */
type QuestionCore = Pick<
  PracticeQuestion,
  'subject' | 'labelKey' | 'prompt' | 'correctAnswer' | 'answerPromptKey' | 'maxWrongAttempts'
>;

/**
 * Dựng một `PracticeQuestion` đầy đủ từ những trường thật sự khác nhau giữa các
 * câu hỏi.
 *
 * `PracticeQuestion` có mười tám trường, nhưng phần lớn câu hỏi chỉ khác nhau ở
 * năm sáu trường; số còn lại luôn là `null` / `[]` / `false`. Bảy builder trong
 * `core/practice/` trước đây chép nguyên cả mười tám trường, nên thêm một trường
 * mới là phải sửa bảy chỗ và chỗ nào cũng phải tự nghĩ ra giá trị trung tính.
 *
 * Mặc định ở đây là dạng câu hỏi phổ biến nhất của ứng dụng: hỏi bằng chữ Nhật,
 * gõ đáp án bằng chữ Latin, không gợi ý, chấm đúng nguyên văn.
 */
export function makeQuestion(draft: QuestionCore & Partial<PracticeQuestion>): PracticeQuestion {
  return {
    labelParams: {},
    promptIsJapanese: true,
    hint: null,
    hintIsJapanese: false,
    correctAnswerKey: null,
    // Mặc định chấm đúng nguyên văn. Nơi nào chấp nhận nhiều cách viết thì tự
    // truyền `acceptedAnswers` (thường là `acceptedAnswersOf(...)`).
    acceptedAnswers: [draft.correctAnswer],
    acceptedPatterns: [],
    selfGradable: false,
    sentence: null,
    answerIsJapanese: false,
    answerPromptParams: {},
    // Rỗng nghĩa là chế độ gõ. Khu nào có trắc nghiệm thì tự dựng `choices`.
    choices: [],
    choiceLabelKeys: null,
    chunks: [],
    ignorePunctuation: false,
    looseMeaning: false,
    isSentence: false,
    drawChar: null,
    // Khoá lịch ôn do `PracticeSessionStore.start` gắn theo thiết lập của phiên; chỉ
    // phiên Ôn tập mới tự điền sẵn (xem `review-questions.ts`).
    review: null,
    favoriteKey: null,
    exam: null,
    image: null,
    ...draft,
  };
}

export type QuestionStatus = 'pending' | 'correct' | 'revealed';

export interface QuestionState {
  status: QuestionStatus;
  wrongAttempts: number;
  attempts: string[];
  /** Đúng là do người học tự xác nhận chứ không phải máy chấm (xem `selfGradable`). */
  selfGraded: boolean;
  /**
   * Lượt hỏi: 0 là lần đầu, 1, 2… là lần câu sai quay lại (xem `retry-queue.ts`).
   * Kết quả phiên và lịch ôn chỉ tính lượt 0.
   */
  round: number;
  /** Vị trí ban đầu của câu trong phiên — nối lượt làm lại về đúng câu gốc. */
  origin: number;
}

export interface QuestionResult {
  question: PracticeQuestion;
  isCorrect: boolean;
  /** Đúng ngay lần thử đầu tiên. */
  isPerfect: boolean;
  wrongAttempts: number;
  attempts: string[];
  selfGraded: boolean;
}

export interface SessionSummary {
  lessonId: string;
  lessonName: string;
  config: PracticeConfig;
  total: number;
  correctCount: number;
  wrongCount: number;
  perfectCount: number;
  durationMs: number;
  results: QuestionResult[];
}

/** Khoá nhãn ngắn của kiểu luyện tập, hiện trên thanh tiến độ khi đang làm bài. */
export function sessionShortKey(config: PracticeConfig): MessageKey {
  // Xét trước `lessonKind`: phiên ôn gom nhiều khu nên loại bài của nó không nói gì.
  if (config.review) return 'review.short';
  // Phiên âm On / Kun mang loại bài của nơi mở nó (bài từ vựng, trang bài tập), nên phải
  // xét trước khi rơi xuống nhánh chiều luyện của loại bài đó.
  if (config.onKunMode) return onKunModeInfo(config.onKunMode).shortKey;
  if (config.lessonKind === 'radical') return radicalModeInfo(config.radicalMode).shortKey;
  if (config.lessonKind === 'kanji') return kanjiModeInfo(config.kanjiMode).shortKey;
  if (config.lessonKind === 'exercise') return exerciseModeInfo(config.exerciseMode).shortKey;
  return config.lessonKind === 'verb'
    ? verbModeInfo(config.verbMode).shortKey
    : directionInfo(config.direction).shortKey;
}

/** Các khoá mô tả thiết lập của một phiên, dùng cho badge ở màn hình kết quả. */
export function describeConfigKeys(config: PracticeConfig): MessageKey[] {
  // Phiên ôn không có phạm vi hay chiều hỏi riêng của khu nào — chỉ còn cách trả lời
  // và chiều hỏi chung mà người học đã chọn ở trang Ôn tập.
  if (config.review) {
    return [
      'review.short',
      ANSWER_MODE_LABEL_KEY[config.answerMode],
      directionInfo(config.direction).shortKey,
    ];
  }

  const keys: MessageKey[] = [
    ANSWER_MODE_LABEL_KEY[config.answerMode],
    SCOPE_LABEL_KEY[config.scope],
  ];

  // Phiên âm On / Kun mang loại bài của nơi mở nó (bài từ vựng hay trang bài tập) — xét
  // cờ của nó trước, không thì nhãn lại là chiều luyện của bảng từ hay của bài chuyển thể.
  if (config.onKunMode) {
    keys.push(onKunModeInfo(config.onKunMode).shortKey);
    if (config.showHanViet && config.onKunMode !== 'onkun-hanviet') keys.push('lesson.option.showHanViet');
  } else if (config.lessonKind === 'radical') {
    keys.push(radicalModeInfo(config.radicalMode).shortKey);
  } else if (config.lessonKind === 'kanji') {
    keys.push(kanjiModeInfo(config.kanjiMode).shortKey);
  } else if (config.lessonKind === 'exercise') {
    keys.push(exerciseModeInfo(config.exerciseMode).shortKey);
    if (modeNeedsForms(config.exerciseMode)) {
      keys.push(...config.verbForms.map((form) => VERB_FORM_LABEL_KEY[form]));
    }
    // Chỉ bài ngữ pháp N4 bật cờ này (khi dịch câu ví dụ).
    if (config.showGrammarHint) keys.push('grammar.option.showHint');
  } else if (config.lessonKind === 'verb') {
    const mode = verbModeInfo(config.verbMode);
    keys.push(mode.shortKey);
    if (mode.needsForms) {
      keys.push(...config.verbForms.map((form) => VERB_FORM_LABEL_KEY[form]));
    }
  } else if (config.lessonKind === 'grammar') {
    keys.push(directionInfo(config.direction).shortKey);
    if (config.showGrammarHint) keys.push('grammar.option.showHint');
  } else if (config.lessonKind === 'translation') {
    keys.push(directionInfo(config.direction).shortKey);
    if (config.showFurigana) keys.push('translate.option.furigana');
    if (config.showGrammarHint) keys.push('translate.option.grammarHint');
  } else if (config.lessonKind === 'conversation') {
    keys.push(directionInfo(config.direction).shortKey);
    if (config.showGrammarHint) keys.push('translate.option.grammarHint');
  } else {
    keys.push(directionInfo(config.direction).shortKey);
    if (config.showHanViet && directionInfo(config.direction).supportsHanVietHint) {
      keys.push('lesson.option.showHanViet');
    }
  }

  return keys;
}
