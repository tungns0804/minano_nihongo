import { Injectable, computed, inject, signal } from '@angular/core';

import {
  PracticeConfig,
  PracticeQuestion,
  QuestionResult,
  QuestionState,
  QuestionStatus,
  SessionSummary,
} from './practice.model';
import { batchCount, sliceBatch } from './batch';
import type { PracticePlan } from './build-questions';
import { gradeOf, reviewRefOf } from '../review/review.model';
import { isAnswerCorrect, isPatternCorrect } from './answer-check';
import { insertAt, retryPosition, shouldRetry } from './retry-queue';
import { shuffle } from '../utils/random';
import { ReviewStore } from '../review/review-store';
import { ActivityStore } from '../activity/activity-store';
import { PracticeHistoryStore } from '../activity/practice-history-store';

export type NextOutcome = 'moved' | 'finished' | 'blocked';

/** Bài học đang luyện, chỉ cần đủ để hiện tên ở màn hình kết quả. */
export interface SessionLesson {
  id: string;
  name: string;
}

/**
 * Giữ phiên luyện tập đang chạy và kết quả của phiên vừa xong.
 *
 * Chỉ lo chạy phiên và chấm điểm — việc dựng câu hỏi nằm ở `core/practice/`,
 * nhờ vậy bài từ vựng và bài động từ dùng chung được toàn bộ màn hình luyện tập
 * và màn hình kết quả.
 *
 * Phiên đang chạy nằm trong bộ nhớ: tải lại trang là mất phiên. Nhưng kết quả từng
 * câu thì không mất theo — câu nào chấm xong được ghi ngay sang `ReviewStore` để lên
 * lịch ôn. Trước đây app cố ý không lưu gì ("mỗi lần luyện tập là một lần mới");
 * quyết định đó đổi khi có trang Ôn tập.
 */
@Injectable({ providedIn: 'root' })
export class PracticeSessionStore {
  private readonly reviews = inject(ReviewStore);
  private readonly activity = inject(ActivityStore);
  private readonly history = inject(PracticeHistoryStore);

  private readonly lessonRef = signal<SessionLesson | null>(null);
  private readonly configRef = signal<PracticeConfig | null>(null);
  private readonly questionList = signal<PracticeQuestion[]>([]);
  private readonly planList = signal<readonly PracticeQuestion[]>([]);
  private readonly stateList = signal<QuestionState[]>([]);
  private readonly indexRef = signal(0);
  private readonly finishedRef = signal(false);
  private readonly summaryRef = signal<SessionSummary | null>(null);
  private startedAt = 0;

  readonly lesson = this.lessonRef.asReadonly();
  readonly config = this.configRef.asReadonly();
  readonly questions = this.questionList.asReadonly();
  readonly index = this.indexRef.asReadonly();
  readonly summary = this.summaryRef.asReadonly();
  /** Toàn bộ câu hỏi của bài đang luyện, nguyên thứ tự — nguồn cắt các cụm. */
  readonly plan = this.planList.asReadonly();

  readonly total = computed(() => this.questionList().length);
  readonly current = computed<PracticeQuestion | null>(
    () => this.questionList()[this.indexRef()] ?? null,
  );
  readonly currentState = computed<QuestionState | null>(
    () => this.stateList()[this.indexRef()] ?? null,
  );

  /** Phiên đang chạy (đã bắt đầu và chưa kết thúc) — dùng cho route guard. */
  readonly isRunning = computed(() => this.total() > 0 && !this.finishedRef());

  // Hai số đếm dưới đây chỉ tính lượt đầu của mỗi câu: làm lại một câu sai cho tới
  // đúng không biến nó thành câu đúng trong điểm của phiên.
  readonly answeredCount = computed(
    () => this.stateList().filter((state) => state.round === 0 && state.status !== 'pending').length,
  );
  readonly correctCount = computed(
    () => this.stateList().filter((state) => state.round === 0 && state.status === 'correct').length,
  );

  /** Câu đang hỏi là lượt làm lại của một câu đã sai trước đó. */
  readonly isRetry = computed(() => (this.currentState()?.round ?? 0) > 0);

  /** Câu hiện tại vừa lộ đáp án và sẽ quay lại sau vài câu nữa. */
  readonly willRetry = computed(() => {
    const state = this.currentState();
    return !!state && shouldRetry(state.status, state.round);
  });

  /** Câu cuối thật sự: hết danh sách và không còn câu sai nào sắp quay lại. */
  readonly isLastQuestion = computed(
    () => this.indexRef() >= this.total() - 1 && !this.willRetry(),
  );

  /** Bài đang luyện có bao nhiêu cụm; 0 khi phiên này không học theo cụm. */
  readonly batchTotal = computed(() => {
    const config = this.configRef();
    if (!config || config.batchIndex === null) return 0;
    return batchCount(this.planList().length, config.questionLimit);
  });

  /**
   * Cụm kế tiếp còn học được (đếm từ 0), null khi đã hết bài hoặc phiên này
   * không học theo cụm. Màn hình kết quả đọc đúng cái này để quyết định có mời
   * học tiếp hay không.
   */
  readonly nextBatchIndex = computed<number | null>(() => {
    const config = this.configRef();
    if (!config || config.batchIndex === null) return null;
    const next = config.batchIndex + 1;
    return next < this.batchTotal() ? next : null;
  });

  /**
   * Bắt đầu một phiên mới.
   * @returns false nếu không dựng được câu hỏi nào.
   */
  start(lesson: SessionLesson, config: PracticeConfig, plan: PracticePlan): boolean {
    if (plan.questions.length === 0) return false;

    // Gắn khoá lịch ôn cho từng câu ngay tại cửa vào, để lúc chấm không phải đoán lại
    // câu thuộc bài nào. Câu của phiên Ôn tập đã tự mang khoá (chúng gom từ nhiều bài
    // nên thiết lập của phiên không nói được) — chỉ gắn cho câu nào chưa có.
    const tag = (question: PracticeQuestion): PracticeQuestion =>
      question.review ? question : { ...question, review: reviewRefOf(config, question.subject.id) };
    const questions = plan.questions.map(tag);

    this.lessonRef.set(lesson);
    this.configRef.set(config);
    this.questionList.set(questions);
    this.planList.set(plan.all.map(tag));
    this.stateList.set(
      questions.map((_, origin) => ({
        status: 'pending',
        wrongAttempts: 0,
        attempts: [],
        selfGraded: false,
        round: 0,
        origin,
      })),
    );
    this.indexRef.set(0);
    this.finishedRef.set(false);
    this.summaryRef.set(null);
    this.startedAt = Date.now();
    return true;
  }

  /**
   * Chấm một câu trả lời (gõ tay hoặc lựa chọn trắc nghiệm).
   *  - 'correct'  đúng
   *  - 'pending'  sai nhưng còn lượt trả lời
   *  - 'revealed' sai quá số lần cho phép, đã hiện đáp án và tính là sai
   */
  submitAnswer(rawAnswer: string): QuestionStatus {
    const question = this.current();
    const state = this.currentState();
    const config = this.configRef();
    if (!question || !state || !config || state.status !== 'pending') {
      return state?.status ?? 'pending';
    }

    const answer = rawAnswer.trim();
    if (!answer) return 'pending';

    // Trắc nghiệm hay gõ xét theo TỪNG CÂU chứ không theo cả phiên: phiên Ôn tập trộn
    // câu từ vựng (có lựa chọn) với câu kanji, ngữ pháp (chỉ gõ).
    const options = {
      ignoreDiacritics: config.ignoreDiacritics,
      // Tiếng Nhật không có dấu cách giữa các từ nên bỏ hết khoảng trắng khi so khớp.
      ignoreAllWhitespace: question.answerIsJapanese,
      ignorePunctuation: question.ignorePunctuation,
      // `=== true`: câu hỏi của phiên lưu từ bản cũ chưa có trường này.
      looseMeaning: question.looseMeaning === true,
    };
    const correct =
      question.choices.length > 0
        ? answer === question.correctAnswer
        : isAnswerCorrect(answer, question.acceptedAnswers, options) ||
          isPatternCorrect(answer, question.acceptedPatterns, options);

    return this.record(correct, question, state, [...state.attempts, answer]);
  }

  /**
   * Chèn lại câu vừa lộ đáp án vào sau vài câu nữa (xem `retry-queue.ts`).
   *
   * Gọi lúc SANG CÂU chứ không lúc chấm: giữa hai lúc đó người học còn có thể tự xác
   * nhận câu dịch của mình là đúng (`acceptOwnAnswer`), và khi ấy câu không phải quay lại.
   *
   * Bản làm lại là một object mới — màn hình luyện dựa vào đổi object để trộn lại
   * mảnh câu, xoá khung vẽ — và trắc nghiệm thì đảo thứ tự lựa chọn, để không nhớ
   * vị trí thay cho nhớ đáp án. Lựa chọn của đề thi giữ nguyên: đề đánh số 1–4.
   */
  private queueRetry(): void {
    const index = this.indexRef();
    const question = this.current();
    const state = this.currentState();
    if (!question || !state || !shouldRetry(state.status, state.round)) return;

    const copy: PracticeQuestion = {
      ...question,
      choices: question.exam ? question.choices : shuffle(question.choices),
    };
    const at = retryPosition(index, this.total());
    this.questionList.update((list) => insertAt(list, at, copy));
    this.stateList.update((list) =>
      insertAt(list, at, {
        status: 'pending',
        wrongAttempts: 0,
        attempts: [],
        selfGraded: false,
        round: state.round + 1,
        origin: state.origin,
      }),
    );
  }

  /**
   * Người học tự xác nhận câu trả lời vừa bị chấm sai thật ra cũng đúng.
   *
   * Chỉ áp cho câu cho phép tự chấm (câu luyện dịch), chỉ sau khi đã lộ câu mẫu — phải
   * thấy câu mẫu rồi mới đánh giá được câu mình — và chỉ khi người học đã thật sự gõ
   * một câu trả lời: bấm "Chịu, xem đáp án" thì không có gì để xác nhận.
   *
   * Không đụng lịch ôn: câu tự chấm được không vào lịch ôn ngay từ đầu (xem
   * `reviewRefOf`), vì lịch ôn chỉ tin vào kết quả chấm máy.
   *
   * @returns false khi câu hiện tại không đủ điều kiện.
   */
  acceptOwnAnswer(): boolean {
    const question = this.current();
    const state = this.currentState();
    if (!question?.selfGradable || !state || state.status !== 'revealed') return false;
    if (state.attempts.length === 0) return false;

    // Câu trả lời được xác nhận là chính câu gõ ở lần đầu, nên nó tính là đúng ngay lần
    // đầu chứ không phải "đúng sau khi thử lại" — người học có thử lại lần nào đâu.
    this.patchCurrentState({ status: 'correct', wrongAttempts: 0, selfGraded: true });
    return true;
  }

  /**
   * Chấm một chữ viết tay.
   *
   * Đúng hay sai do màn hình luyện tập tự tính bằng `checkDrawing`: đáp án ở đây
   * là hình các nét chứ không phải chuỗi ký tự, mà kho phiên thì không biết gì về
   * hình. Nó chỉ ghi nhận kết quả và đếm số lần sai như mọi câu khác.
   *
   * Không ghi thêm gì vào `attempts` vì không có chữ nào để ghi — màn hình kết quả
   * nhờ vậy bỏ qua dòng "đã trả lời" thay vì hiện một dòng trống.
   */
  submitDrawing(correct: boolean): QuestionStatus {
    const question = this.current();
    const state = this.currentState();
    if (!question || !state || state.status !== 'pending') return state?.status ?? 'pending';

    return this.record(correct, question, state, state.attempts);
  }

  private record(
    correct: boolean,
    question: PracticeQuestion,
    state: QuestionState,
    attempts: string[],
  ): QuestionStatus {
    if (correct) {
      this.patchCurrentState({ status: 'correct', attempts });
      this.remember(question, state, 'correct', state.wrongAttempts);
      return 'correct';
    }

    const wrongAttempts = state.wrongAttempts + 1;
    const status: QuestionStatus =
      wrongAttempts >= question.maxWrongAttempts ? 'revealed' : 'pending';
    this.patchCurrentState({ status, attempts, wrongAttempts });
    this.remember(question, state, status, wrongAttempts);
    return status;
  }

  /** Chủ động xem đáp án khi bí. Câu đó bị tính là sai. */
  giveUp(): QuestionStatus {
    const question = this.current();
    const state = this.currentState();
    if (!question || !state || state.status !== 'pending') return state?.status ?? 'pending';

    const wrongAttempts = Math.max(1, state.wrongAttempts);
    this.patchCurrentState({ status: 'revealed', wrongAttempts });
    this.remember(question, state, 'revealed', wrongAttempts);
    return 'revealed';
  }

  /**
   * Ghi kết quả một câu vào lịch ôn và vào số câu đã làm hôm nay (chuỗi ngày học).
   * Câu còn đang mở (còn lượt trả lời) thì chưa ghi gì.
   *
   * Lượt làm lại vẫn đếm vào số câu hôm nay — đó là công sức thật — nhưng không vào
   * lịch ôn: lịch ôn đã nhận kết quả lần đầu, và đúng ngay sau khi vừa thấy đáp án
   * không có nghĩa là đã nhớ.
   */
  private remember(
    question: PracticeQuestion,
    state: QuestionState,
    status: QuestionStatus,
    wrongAttempts: number,
  ): void {
    if (status === 'pending') return;
    const grade = gradeOf(status, wrongAttempts);
    if (grade && question.review && state.round === 0) this.reviews.record(question.review, grade);
    this.activity.recordAnswer(status === 'correct');
  }

  /** Sang câu tiếp theo. Chỉ có tác dụng khi câu hiện tại đã được chấm xong. */
  next(): NextOutcome {
    const state = this.currentState();
    if (!state || state.status === 'pending') return 'blocked';

    this.queueRetry();

    if (this.indexRef() < this.total() - 1) {
      this.indexRef.update((i) => i + 1);
      return 'moved';
    }

    this.finish();
    return 'finished';
  }

  /**
   * Luyện lại một tập câu của chính phiên vừa xong (các câu sai, hoặc toàn bộ).
   *
   * Giữ nguyên bài, thiết lập và kế hoạch cụm: luyện lại mấy câu sai xong thì
   * lời mời "học tiếp cụm sau" vẫn phải còn đó, chứ không phải làm lại một lượt
   * là mất luôn mạch học.
   */
  restart(questions: readonly PracticeQuestion[]): boolean {
    const lesson = this.lessonRef();
    const config = this.configRef();
    if (!lesson || !config) return false;

    return this.start(lesson, config, { questions: [...questions], all: this.planList() });
  }

  /**
   * Bắt đầu cụm kế tiếp: cắt tiếp từ kế hoạch đang giữ, không dựng lại câu hỏi.
   *
   * @returns false khi đã học hết bài hoặc phiên này không học theo cụm.
   */
  startNextBatch(): boolean {
    const lesson = this.lessonRef();
    const config = this.configRef();
    const next = this.nextBatchIndex();
    if (!lesson || !config || next === null || config.questionLimit === null) return false;

    const all = this.planList();
    const batch = sliceBatch(all, config.questionLimit, next);
    return this.start(
      lesson,
      { ...config, batchIndex: next },
      { questions: config.shuffle ? shuffle(batch) : batch, all },
    );
  }

  /** Bỏ dở giữa chừng: xoá sạch phiên, không tính kết quả. */
  abandon(): void {
    this.reset();
  }

  /** Xoá kết quả đang xem (gọi khi rời màn hình kết quả). */
  clearSummary(): void {
    this.summaryRef.set(null);
  }

  private finish(): void {
    const lesson = this.lessonRef();
    const config = this.configRef();
    if (!lesson || !config) return;

    // Kết quả phiên là kết quả LẦN ĐẦU của mỗi câu, theo thứ tự ban đầu: lượt làm lại
    // để sửa sai chứ không để gỡ điểm. Nút "Luyện lại câu sai" vì vậy vẫn mời đúng các
    // câu đã sai lần đầu.
    const states = this.stateList();
    const questions = this.questionList();
    const firstRounds = states
      .map((state, i) => ({ state, question: questions[i] }))
      .filter(({ state }) => state.round === 0);
    const results: QuestionResult[] = firstRounds.map(({ state, question }) => {
      return {
        question,
        isCorrect: state.status === 'correct',
        isPerfect: state.status === 'correct' && state.wrongAttempts === 0,
        wrongAttempts: state.wrongAttempts,
        attempts: state.attempts,
        selfGraded: state.selfGraded,
      };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;

    // Ghi TRƯỚC khi đặt kết quả: màn kết quả đọc ngay số lượt để nói "lượt thứ N".
    // Phiên Ôn tập gom câu từ nhiều bài nên không phải lượt của bài nào.
    if (!config.review) this.history.record(config.lessonId, results.length, correctCount);

    this.summaryRef.set({
      lessonId: lesson.id,
      lessonName: lesson.name,
      config,
      total: results.length,
      correctCount,
      wrongCount: results.length - correctCount,
      perfectCount: results.filter((r) => r.isPerfect).length,
      durationMs: Date.now() - this.startedAt,
      results,
    });
    this.finishedRef.set(true);
  }

  private patchCurrentState(patch: Partial<QuestionState>): void {
    const index = this.indexRef();
    this.stateList.update((states) =>
      states.map((state, i) => (i === index ? { ...state, ...patch } : state)),
    );
  }

  private reset(): void {
    this.lessonRef.set(null);
    this.configRef.set(null);
    this.questionList.set([]);
    this.planList.set([]);
    this.stateList.set([]);
    this.indexRef.set(0);
    this.finishedRef.set(false);
    this.summaryRef.set(null);
    this.startedAt = 0;
  }
}
