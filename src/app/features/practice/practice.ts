import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';

import { LanguageStore } from '../../core/i18n/language-store';
import { T } from '../../core/i18n/t';
import type { MessageKey } from '../../core/i18n/messages';
import { QuestionStatus, examText, sessionShortKey, RecapItem } from '../../core/practice/practice.model';
import { PATH } from '../../core/paths';
import { FavoriteStore } from '../../core/services/favorite-store';
import { FeedbackSound } from '../../core/services/feedback-sound';
import { PracticeSessionStore } from '../../core/practice/practice-session-store';
import { DrawingVerdict, checkDrawing, drawingIssues } from '../../core/strokes/stroke-score';
import { StrokePoint } from '../../core/strokes/stroke.model';
import { StrokeStore } from '../../core/strokes/stroke-store';
import { StrokePathStore } from '../../core/strokes/stroke-path-store';
import { plainText } from '../../core/translation/markup';
import { valueOf } from '../../core/utils/dom-events';
import { shuffle } from '../../core/utils/random';
import { IdeaList } from '../../shared/idea-list';
import { ChunkOrder } from '../../shared/chunk-order';
import { RubyText } from '../../shared/ruby-text';
import { StarButton } from '../../shared/star-button';
import { StrokeCanvas } from '../../shared/stroke-canvas';
import { VocabPhoto } from '../../shared/vocab-photo';

/** Lựa chọn dài hơn ngần này ký tự thì xếp một cột (xem `wideChoices`). */
const WIDE_CHOICE_LENGTH = 14;

@Component({
  selector: 'app-practice',
  imports: [IdeaList, ChunkOrder, RubyText, StarButton, StrokeCanvas, T, VocabPhoto],
  templateUrl: './practice.html',
  styleUrl: './practice.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Practice {
  private readonly session = inject(PracticeSessionStore);
  private readonly favoriteStore = inject(FavoriteStore);
  private readonly sound = inject(FeedbackSound);
  private readonly strokeStore = inject(StrokeStore);
  private readonly strokePaths = inject(StrokePathStore);
  private readonly lang = inject(LanguageStore);
  private readonly router = inject(Router);

  readonly t = this.lang.t.bind(this.lang);

  /** Ô nhập đáp án — <input> với từ đơn, <textarea> với câu dài. */
  private readonly answerInput =
    viewChild<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('answerInput');
  private readonly answerArea = viewChild<ElementRef<HTMLElement>>('answerArea');
  private readonly feedbackPanel = viewChild<ElementRef<HTMLElement>>('feedbackPanel');

  readonly question = this.session.current;

  /** Dòng phần phản hồi của một khối (xem `RecapItem.section`); không truyền là hàng chính. */
  recapIn(items: readonly RecapItem[], section?: RecapItem['section']): RecapItem[] {
    return items.filter((item) => item.section === section);
  }

  /**
   * Lời giảng nhiều dòng, tách từng dòng; nhãn đầu dòng ("Cách nối:", "Phân biệt:") tách riêng
   * để in đậm — mắt tìm được ngay dòng cách nối và dòng so sánh với mẫu dễ nhầm.
   */
  explainLines(value: string): { label: string; text: string }[] {
    return value.split('\n').map((line) => {
      const match = /^(Cách nối|Phân biệt):\s*/.exec(line);
      return match ? { label: match[1], text: line.slice(match[0].length) } : { label: '', text: line };
    });
  }
  readonly state = this.session.currentState;
  readonly index = this.session.index;
  readonly total = this.session.total;
  readonly config = this.session.config;
  readonly lesson = this.session.lesson;
  readonly correctSoFar = this.session.correctCount;
  readonly isLastQuestion = this.session.isLastQuestion;
  readonly isRetry = this.session.isRetry;
  readonly willRetry = this.session.willRetry;

  /** Nội dung đang gõ ở chế độ gõ đáp án. */
  readonly typedAnswer = signal('');
  /** Câu trả lời sai gần nhất, để hiện lại cho người dùng thấy. */
  readonly lastWrongAnswer = signal<string | null>(null);

  readonly status = computed<QuestionStatus>(() => this.state()?.status ?? 'pending');
  readonly isResolved = computed(() => this.status() !== 'pending');
  readonly isCorrect = computed(() => this.status() === 'correct');
  readonly isRevealed = computed(() => this.status() === 'revealed');

  /** "Cụm 2/7" khi đang học theo cụm; rỗng với phiên thường. */
  readonly batchLabel = computed(() => {
    const config = this.config();
    if (!config || config.batchIndex === null) return '';
    return this.lang.t('practice.batch', {
      index: config.batchIndex + 1,
      total: this.session.batchTotal(),
    });
  });

  /**
   * Trắc nghiệm hay gõ xét theo TỪNG CÂU: phiên Ôn tập trộn câu từ vựng (có lựa
   * chọn) với câu kanji, ngữ pháp (chỉ gõ). Câu trắc nghiệm luôn có lựa chọn, câu gõ
   * thì không bao giờ có, nên nhìn vào `choices` là đủ.
   */
  readonly isChoiceMode = computed(() => (this.question()?.choices.length ?? 0) > 0);
  /** Câu sắp xếp mảnh — cũng xét theo từng câu: lộ trình N4 trộn nó với trắc nghiệm và câu gõ. */
  readonly isOrderMode = computed(() => (this.question()?.chunks.length ?? 0) > 0);
  readonly isDrawMode = computed(() => this.config()?.answerMode === 'draw');
  readonly modeLabel = computed(() => {
    const config = this.config();
    return config ? this.lang.t(sessionShortKey(config)) : '';
  });

  /** Nhãn câu hỏi, dịch lồng vì tham số cũng là khoá (ví dụ tên các thể). */
  readonly questionLabel = computed(() => {
    const question = this.question();
    return question ? this.lang.tNested(question.labelKey, question.labelParams) : '';
  });

  readonly answerPrompt = computed(() => {
    const question = this.question();
    return question ? this.lang.tNested(question.answerPromptKey, question.answerPromptParams) : '';
  });

  /** Đáp án đúng ở dạng chữ hiển thị (câu nhận diện nhóm lưu mã "1"/"2"/"3"). */
  readonly correctAnswerText = computed(() => {
    const question = this.question();
    if (!question) return '';
    return question.correctAnswerKey
      ? this.lang.t(question.correctAnswerKey)
      : question.correctAnswer;
  });

  /**
   * Lựa chọn dài (câu của đề thi) xếp một cột: chia hai cột thì mỗi câu gãy làm ba
   * bốn dòng, đọc so sánh bốn lựa chọn rất mệt.
   */
  readonly wideChoices = computed(() =>
    (this.question()?.choices ?? []).some((choice) => this.choiceLabel(choice).length > WIDE_CHOICE_LENGTH),
  );

  /**
   * Từ hỏi dài hơn 7 ký tự thì in nhỏ lại một cỡ (xem `.prompt.jp.is-long`): cỡ chữ to
   * dành cho từ đơn — một cụm chào hỏi dài mà in cỡ đó thì gãy thành ba dòng.
   */
  readonly isLongPrompt = computed(() => [...(this.question()?.prompt ?? '')].length > 7);

  /** Chữ hiển thị của một lựa chọn — có thể là mã cần dịch, hoặc câu đề thi có furigana. */
  choiceLabel(choice: string): string {
    if (this.question()?.exam?.markupChoices) return examText(choice);
    const keys = this.question()?.choiceLabelKeys;
    const key = keys?.[choice] as MessageKey | undefined;
    return key ? this.lang.t(key) : choice;
  }

  readonly questionNumber = computed(() => this.index() + 1);
  readonly progressPercent = computed(() =>
    this.total() === 0 ? 0 : Math.round((this.index() / this.total()) * 100),
  );

  readonly wrongAttempts = computed(() => this.state()?.wrongAttempts ?? 0);
  readonly remainingAttempts = computed(() => {
    const question = this.question();
    if (!question) return 0;
    return Math.max(0, question.maxWrongAttempts - this.wrongAttempts());
  });

  // --- Câu luyện dịch ---

  /**
   * Furigana trên câu hỏi tiếng Nhật, theo tuỳ chọn của khung thiết lập. Đáp án thì
   * luôn có furigana: lúc ấy nó là thứ để đọc lại cho đúng, không còn là đề bài.
   */
  readonly showFurigana = computed(() => this.config()?.showFurigana ?? true);

  /** Câu vừa bị chấm sai mà người học có thể tự xác nhận là đúng. */
  readonly canAcceptOwnAnswer = computed(
    () =>
      this.isRevealed() &&
      (this.question()?.selfGradable ?? false) &&
      (this.state()?.attempts.length ?? 0) > 0,
  );

  readonly selfGraded = computed(() => this.state()?.selfGraded ?? false);

  acceptOwnAnswer(): void {
    if (!this.session.acceptOwnAnswer()) return;
    this.sound.correct();
    this.focusFeedback();
  }

  constructor() {
    // Dữ liệu nét nằm ở một gói tải riêng, nên phiên viết tay phải gọi lấy ngay từ
    // đầu — chờ tới câu đầu tiên mới tải thì khung vẽ trống mất mấy trăm mili giây.
    if (this.config()?.answerMode === 'draw') void this.strokeStore.load();

    // Tải nhóm đường nét của chữ sắp viết. Mỗi nhóm một lần — câu sau cùng cấp thì
    // không tải gì thêm.
    effect(() => {
      const char = this.question()?.drawChar;
      if (char) void this.strokePaths.loadFor(char);
    });
  }

  readonly isCurrentFavorite = computed(() => {
    // Đọc signal counts để computed này chạy lại mỗi khi Favorite đổi.
    void this.favoriteStore.counts();
    const subjectId = this.question()?.subject.id;
    const lessonId = this.favoriteLessonId();
    return !!subjectId && !!lessonId && this.favoriteStore.isFavorite(lessonId, subjectId);
  });

  /**
   * Khoá ★ của câu đang hỏi: bài chứa mục đó.
   *
   * Lấy theo từng câu chứ không theo phiên — phiên Ôn tập gom câu từ nhiều bài, và ★
   * của một từ bài 44 phải nằm ở bài 44. Phiên thường thì nguồn của mọi câu chính là
   * bài đang luyện, nên kết quả như cũ.
   */
  private favoriteLessonId(): string | null {
    const question = this.question();
    return question?.favoriteKey ?? question?.review?.source ?? this.lesson()?.id ?? null;
  }

  // --- Trắc nghiệm ---

  /** Lựa chọn đã bấm và bị sai. */
  isRejected(choice: string): boolean {
    const question = this.question();
    if (!question || choice === question.correctAnswer) return false;
    return this.state()?.attempts.includes(choice) ?? false;
  }

  /** Ô đáp án đúng — chỉ tô xanh sau khi câu đã được chấm xong. */
  isRevealedCorrect(choice: string): boolean {
    return this.isResolved() && choice === this.question()?.correctAnswer;
  }

  selectChoice(choice: string): void {
    if (this.isResolved() || this.isRejected(choice)) return;
    this.handleResult(this.session.submitAnswer(choice), choice);
  }

  // --- Sắp xếp câu ---

  /**
   * Thứ tự các mảnh trong "kho" (chỉ số vào `chunks`), trộn lại mỗi khi sang câu khác.
   *
   * Trộn ở đây chứ không ở lúc dựng câu hỏi: luyện lại câu sai thì phải được xếp lại
   * từ một thứ tự mới. Không bao giờ để kho trùng đúng thứ tự đáp án — câu ba mảnh thì
   * cứ sáu lần trộn lại có một lần như vậy.
   */
  readonly chunkBank = computed<number[]>(() => {
    const count = this.question()?.chunks.length ?? 0;
    const inOrder = Array.from({ length: count }, (_, index) => index);
    if (count < 2) return inOrder;
    for (let attempt = 0; attempt < 8; attempt++) {
      const order = shuffle(inOrder);
      if (order.some((value, index) => value !== index)) return order;
    }
    return [...inOrder].reverse();
  });

  /** Các mảnh đã bấm, theo thứ tự bấm (chỉ số vào `chunks`). */
  readonly pickedChunks = signal<number[]>([]);
  readonly allChunksPicked = computed(
    () => this.isOrderMode() && this.pickedChunks().length === (this.question()?.chunks.length ?? 0),
  );

  pickChunk(index: number): void {
    if (this.isResolved() || this.pickedChunks().includes(index)) return;
    this.pickedChunks.update((picked) => [...picked, index]);
  }

  /** Bấm vào một mảnh đã xếp để trả nó về kho. */
  unpickChunk(position: number): void {
    if (this.isResolved()) return;
    this.pickedChunks.update((picked) => picked.filter((_, at) => at !== position));
  }

  clearChunks(): void {
    if (this.isResolved()) return;
    this.pickedChunks.set([]);
  }

  /** Câu ghép từ các mảnh đã bấm, dạng chữ thường — chấm như một câu gõ tay. */
  private orderedAnswer(): string {
    const chunks = this.question()?.chunks ?? [];
    return this.pickedChunks()
      .map((index) => plainText(chunks[index]))
      .join('');
  }

  submitOrder(): void {
    if (this.isResolved() || !this.allChunksPicked()) return;
    const answer = this.orderedAnswer();
    this.handleResult(this.session.submitAnswer(answer), answer);
  }

  // --- Gõ đáp án ---

  onTypedInput(event: Event): void {
    this.typedAnswer.set(valueOf(event));
  }

  submitTyped(): void {
    if (this.isResolved()) return;
    const answer = this.typedAnswer().trim();
    if (!answer) return;
    this.handleResult(this.session.submitAnswer(answer), answer);
  }

  /**
   * Enter trong ô nhập = chấm câu, và CHỈ chấm câu.
   *
   * Nếu để sự kiện nổi lên document thì chính phím Enter đó sẽ chạy tiếp handler
   * "sang câu tiếp theo" (lúc ấy câu đã chuyển sang trạng thái đã chấm), khiến
   * người dùng bị nhảy câu mà chưa kịp nhìn đáp án.
   *
   * preventDefault là để ô <textarea> của câu dài không chèn thêm một dòng mới
   * trước khi bị chấm. Muốn xuống dòng thật thì Shift+Enter — Angular chỉ khớp
   * (keydown.enter) khi không giữ phím bổ trợ nào, nên tổ hợp đó không vào đây.
   */
  onAnswerEnter(event: Event): void {
    event.stopPropagation();

    // Enter giữa lúc bộ gõ (IME) đang ghép chữ — chữ còn gạch chân, như bộ gõ tiếng
    // Việt hay tiếng Nhật trên macOS. Phím này trước hết là để bộ gõ chốt chữ:
    //  - Chrome/Firefox báo `isComposing` rồi mới tới `compositionend`, nên với đáp án
    //    tiếng Việt thì hẹn chấm sau khi chữ đã chốt (xem onCompositionEnd) để chỉ cần
    //    một lần Enter như bình thường.
    //  - Safari bắn `compositionend` TRƯỚC keydown (keyCode 229) — chữ đã chốt rồi.
    // Đáp án tiếng Nhật thì Enter là để chọn kanji/kana, không phải để nộp bài.
    const key = event as KeyboardEvent;
    if (key.isComposing || key.keyCode === 229) {
      if (this.question()?.answerIsJapanese) return;
      if (this.composing) {
        this.submitAfterComposition = true;
        return;
      }
    }

    event.preventDefault();
    this.submitTyped();
  }

  /** Bộ gõ đang ghép chữ (chữ còn gạch chân trong ô nhập). */
  private composing = false;
  /** Đã bấm Enter giữa lúc ghép chữ: chấm ngay khi bộ gõ chốt xong. */
  private submitAfterComposition = false;

  onCompositionStart(): void {
    this.composing = true;
  }

  onCompositionEnd(event: Event): void {
    this.composing = false;
    // Lấy giá trị cuối cùng ngay từ ô nhập: trình duyệt không chắc bắn thêm `input`
    // sau khi chốt chữ.
    this.typedAnswer.set(valueOf(event));
    if (!this.submitAfterComposition) return;
    this.submitAfterComposition = false;
    this.submitTyped();
  }

  // --- Viết tay ---

  /**
   * Nét mẫu của chữ đang hỏi; rỗng khi dữ liệu nét chưa tải xong.
   *
   * Đọc `ready()` trước để computed chạy lại ngay khi gói dữ liệu về tới — nếu
   * không thì câu đầu tiên mãi mãi không có nét mẫu.
   */
  readonly referenceStrokes = computed(() => {
    void this.strokeStore.ready();
    const char = this.question()?.drawChar;
    return char ? (this.strokeStore.strokesOf(char) ?? []) : [];
  });

  readonly strokesReady = computed(() => this.referenceStrokes().length > 0);

  /**
   * Đường gốc để vẽ nét mẫu mờ cho ngay ngắn (xem `stroke-path.ts`). Chấm thì vẫn
   * theo `referenceStrokes` như cũ; đây chỉ là hình để đồ theo. Nhóm chưa về thì
   * null và khung tạm vẽ nét mẫu từ điểm chấm.
   */
  readonly guidePaths = computed(() => {
    void this.strokePaths.version();
    const char = this.question()?.drawChar;
    return char ? this.strokePaths.pathsOf(char) : null;
  });

  /**
   * Có vẽ nét mẫu mờ để đồ theo không.
   *
   * Khi đang làm bài thì theo tuỳ chọn gợi ý của khung thiết lập — tắt đi là kiểm
   * tra trí nhớ thật. Chấm xong thì luôn hiện, vì lúc ấy nó là đáp án chứ không
   * còn là gợi ý.
   */
  readonly showGuide = computed(() => this.isResolved() || (this.config()?.showHanViet ?? false));

  private readonly verdict = signal<DrawingVerdict | null>(null);

  /**
   * Tăng lên mỗi lần người học bấm "viết lại" — khung vẽ xoá nét cũ khi khoá này đổi.
   *
   * Cần một khoá riêng chứ không dựa vào việc đổi câu hỏi: viết lại là vẫn chữ ấy,
   * nét mẫu không đổi, nên khung vẽ không có cách nào tự biết phải xoá.
   */
  private readonly retryCount = signal(0);

  /** Khoá nhận diện lượt vẽ hiện tại: đổi câu, hoặc bấm viết lại. */
  readonly drawKey = computed(
    () => `${this.index()}:${this.question()?.subject.id ?? ''}#${this.retryCount()}`,
  );

  /** Đang viết lại cho quen tay sau khi câu đã chấm xong — không tính điểm nữa. */
  readonly isRedrawing = computed(() => this.isResolved() && this.retryCount() > 0);

  readonly wrongStrokes = computed(() =>
    (this.verdict()?.problems ?? []).map((problem) => problem.stroke),
  );

  readonly drawIssues = computed(() => drawingIssues(this.verdict()));

  readonly drawScore = computed(() => {
    const verdict = this.verdict();
    return verdict
      ? this.lang.t('practice.draw.score', {
          matched: verdict.matched,
          expected: verdict.expected,
        })
      : '';
  });

  onDrawn(strokes: StrokePoint[][]): void {
    const verdict = checkDrawing(strokes, this.referenceStrokes());
    this.verdict.set(verdict);

    // Câu đã chấm xong mà vẫn vẽ tiếp: đó là lượt viết lại cho quen tay. Vẫn chấm
    // để người học thấy mình đã sửa được chưa, nhưng không đụng tới kết quả phiên —
    // luyện thêm không phải là làm lại bài.
    if (this.isResolved()) return;

    this.handleResult(this.session.submitDrawing(verdict.correct), '');
  }

  /** Xoá khung vẽ để viết lại chính chữ vừa chấm. */
  retryDrawing(): void {
    this.verdict.set(null);
    this.retryCount.update((count) => count + 1);
  }

  private handleResult(result: QuestionStatus, answer: string): void {
    if (result === 'correct') {
      this.sound.correct();
      this.lastWrongAnswer.set(null);
      this.focusFeedback();
      return;
    }

    // Hết lượt (`revealed`) cũng là trả lời sai — chỉ khác ở chỗ sau đó đáp án hiện
    // ra, nên vẫn là tiếng sai chứ không phải một tiếng thứ ba.
    this.sound.wrong();
    this.lastWrongAnswer.set(answer);
    this.shakeAnswerArea();

    if (result === 'revealed') {
      this.focusFeedback();
    } else if (!this.isOrderMode()) {
      // Còn lượt trả lời: xoá ô nhập để gõ lại, giữ nguyên focus tại đó. Câu sắp xếp thì
      // giữ nguyên cách xếp: thường chỉ sai một hai mảnh, bắt xếp lại từ đầu là phạt
      // nặng hơn cái sai.
      this.clearAnswerInput();
      this.focusAnswerInput();
    }
  }

  /**
   * Xoá ô nhập để gõ lại. Nếu bộ gõ vẫn đang giữ một đoạn ghép dở (bộ gõ tiếng Việt
   * trên macOS giữ chữ gạch chân tới khi gõ dấu cách), chỉ đặt value = '' là chưa đủ:
   * bộ gõ sẽ chèn lại đúng đoạn đó và lần Enter sau lại nộp đúng đáp án vừa sai, ăn
   * mất một lượt. Blur trước thì bộ gõ buộc phải bỏ đoạn ghép.
   */
  private clearAnswerInput(): void {
    const element = this.answerInput()?.nativeElement;
    if (element && this.composing) element.blur();
    this.composing = false;
    this.submitAfterComposition = false;
    if (element) element.value = '';
    this.typedAnswer.set('');
  }

  // --- Điều hướng trong phiên ---

  giveUp(): void {
    if (this.isResolved()) return;
    this.session.giveUp();
    this.lastWrongAnswer.set(null);
    this.focusFeedback();
  }

  goNext(): void {
    const outcome = this.session.next();
    if (outcome === 'blocked') return;

    if (outcome === 'finished') {
      void this.router.navigateByUrl(PATH.result);
      return;
    }

    this.typedAnswer.set('');
    this.lastWrongAnswer.set(null);
    this.pickedChunks.set([]);
    this.verdict.set(null);
    this.retryCount.set(0);
    this.focusAnswerInput();
  }

  toggleFavorite(): void {
    const subjectId = this.question()?.subject.id;
    const lessonId = this.favoriteLessonId();
    if (!subjectId || !lessonId) return;
    this.favoriteStore.toggle(lessonId, subjectId);
  }

  quit(): void {
    if (!confirm(this.lang.t('practice.confirmQuit'))) return;
    this.session.abandon();
    void this.router.navigateByUrl(PATH.today);
  }

  // --- Bàn phím ---

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    // Phím gõ vào ô nhập đáp án thuộc về ô đó, không phải phím tắt điều hướng.
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

    // Câu đã chấm xong: Space (hoặc Enter) để sang câu tiếp theo.
    // preventDefault để Space không cuộn trang và không kích hoạt nút đang focus.
    if (this.isResolved()) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        this.goNext();
      }
      return;
    }

    // Câu sắp xếp: phím số bấm mảnh thứ n trong kho, Backspace bỏ mảnh vừa xếp, Enter
    // chấm. preventDefault để Enter không "bấm" luôn cái nút đang focus — đó thường là
    // mảnh vừa bấm, nó sẽ bị xếp thêm lần nữa.
    if (this.isOrderMode()) {
      const bank = this.chunkBank();
      const position = Number(event.key);
      if (Number.isInteger(position) && position >= 1 && position <= bank.length) {
        event.preventDefault();
        this.pickChunk(bank[position - 1]);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        this.unpickChunk(this.pickedChunks().length - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        this.submitOrder();
      }
      return;
    }

    // Câu chưa chấm, chế độ trắc nghiệm: phím 1..4 chọn đáp án tương ứng.
    // Chế độ gõ không bắt phím số vì người dùng cần gõ chúng vào ô nhập.
    if (this.isChoiceMode()) {
      const choices = this.question()?.choices ?? [];
      const position = Number(event.key);
      if (Number.isInteger(position) && position >= 1 && position <= choices.length) {
        event.preventDefault();
        this.selectChoice(choices[position - 1]);
      }
    }
  }

  private focusAnswerInput(): void {
    if (this.isChoiceMode() || this.isOrderMode()) return;
    setTimeout(() => this.answerInput()?.nativeElement.focus(), 0);
  }

  private focusFeedback(): void {
    setTimeout(() => this.feedbackPanel()?.nativeElement.focus(), 0);
  }

  /**
   * Rung nhẹ vùng trả lời khi sai. Dùng Web Animations API thay vì CSS class vì
   * animation cần chạy lại từ đầu ở mỗi lần sai liên tiếp.
   */
  private shakeAnswerArea(): void {
    const element = this.answerArea()?.nativeElement;
    if (!element?.animate) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    element.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 280, easing: 'ease-in-out' },
    );
  }
}
