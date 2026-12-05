import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { formatDay } from '../../core/activity/day';

import {
  ExerciseMode,
  ExerciseModeInfo,
  N3_EXAM_MODES,
  exerciseModeInfo,
} from '../../core/exercises/exercise.model';
import type { MessageKey } from '../../core/i18n/messages';
import { T } from '../../core/i18n/t';
import {
  N3Category,
  N3Group,
  N3Item,
  N3Part,
  N3_CATEGORIES,
  N3_EXAM_ID,
  N3_GROUP_SIZE,
  N3_ITEMS,
  N3_PARTS,
  N3_PART_MODES,
  itemFitsMode,
  n3Source,
} from '../../core/n3-exam/n3-exam';
import {
  N3Progress,
  N3StartedLog,
  daysToFinish,
  paceOf,
  progressOf,
  recordStarted,
  remaining,
  sanitizeStartedLog,
  started,
  sumProgress,
} from '../../core/n3-exam/n3-progress';
import { N3MemoryTip, hasMemoryTip, n3MemoryTip, relatedText } from '../../core/n3-exam/n3-memory';
import { ReviewStore } from '../../core/review/review-store';
import { orderQuestions } from '../../core/practice/build-questions';
import { buildN3ExamQuestions } from '../../core/practice/n3-exam-questions';
import { CHOICE_COUNT, LIMIT_CHOICES, practiceConfig } from '../../core/practice/practice.model';
import type { AnswerMode } from '../../core/practice/practice.model';
import { PracticeScreen } from '../../core/screens/practice-screen';
import { readJson, writeJson } from '../../core/services/local-storage';
import { checkedOf } from '../../core/utils/dom-events';
import { PracticeSetup } from '../../shared/practice-setup';
import { StarButton } from '../../shared/star-button';

const STORAGE_KEY = 'jp-practice:n3-exam';
/** Nhật ký số mục đã bắt đầu theo ngày — để đo nhịp học, xem `core/n3-exam/n3-progress.ts`. */
const STARTED_LOG_KEY = 'jp-practice:n3-exam-started';

/** Nhịp tham khảo khi chưa đo được nhịp thật: mỗi ngày một nhóm. */
const REFERENCE_PACE = N3_GROUP_SIZE;

/** Một dòng của bảng tiến độ — một phần, một loại, hoặc dòng tổng. */
export interface ProgressRow {
  label: string;
  progress: N3Progress;
  masteredPercent: number;
  learningPercent: number;
  /** Mục mới mỗi ngày đo được; null khi chưa đủ dữ liệu. */
  pace: number | null;
  /** Còn bao nhiêu ngày thì xong theo `pace`; null khi chưa ước được. */
  days: number | null;
}

/** Lựa chọn trong MỘT phần — mỗi phần nhớ riêng, đổi qua lại không mất chỗ đang học. */
interface PartChoice {
  category: string;
  groups: number[];
  mode: ExerciseMode;
}

/** Trắc nghiệm như đề thi (mặc định) hoặc tự gõ đáp án. */
export type N3AnswerMode = Extract<AnswerMode, 'choice' | 'typing'>;

interface Saved {
  part: N3Part;
  choices: Record<N3Part, PartChoice>;
  hideMeaning: boolean;
  answerMode: N3AnswerMode;
  /** Bảng học hiện dòng "Gợi ý nhớ" dưới mỗi mục. */
  showTips: boolean;
  /** Gợi ý dưới câu hỏi (âm Hán Việt / nghĩa của mẫu…) — nhớ để khỏi bật lại mỗi lần mở tab. */
  showHint: boolean;
  /** Câu ví dụ tiếng Nhật kèm câu hỏi. Bật sẵn: đoán từ ngữ cảnh là cách học người dùng chọn. */
  showExample: boolean;
}

function defaultChoice(part: N3Part): PartChoice {
  return { category: N3_CATEGORIES[part][0].id, groups: [0], mode: N3_PART_MODES[part][0] };
}

/** Lựa chọn đã lưu, bỏ những gì không còn trong dữ liệu (loại đổi tên, nhóm ít đi). */
function validChoice(part: N3Part, raw: Partial<PartChoice> | undefined): PartChoice {
  const fallback = defaultChoice(part);
  const category = N3_CATEGORIES[part].find((item) => item.id === raw?.category);
  if (!category) return fallback;
  const groups = (Array.isArray(raw?.groups) ? raw.groups : []).filter(
    (index) => Number.isInteger(index) && index >= 0 && index < category.groups.length,
  );
  const mode = raw?.mode && N3_PART_MODES[part].includes(raw.mode) ? raw.mode : fallback.mode;
  return { category: category.id, groups: groups.length > 0 ? [...new Set(groups)].sort((a, b) => a - b) : [0], mode };
}

function restore(): Saved {
  const raw = readJson<Partial<Saved> | null>(STORAGE_KEY, null);
  const part = raw?.part && N3_PARTS.includes(raw.part) ? raw.part : 'kanji';
  const choices = Object.fromEntries(
    N3_PARTS.map((item) => [item, validChoice(item, raw?.choices?.[item])]),
  ) as Record<N3Part, PartChoice>;
  return {
    part,
    choices,
    hideMeaning: raw?.hideMeaning === true,
    answerMode: raw?.answerMode === 'typing' ? 'typing' : 'choice',
    showTips: raw?.showTips === true,
    showHint: raw?.showHint === true,
    showExample: raw?.showExample !== false,
  };
}

/** Tên loại theo id nhóm của dữ liệu (`RawN3Section.category`). */
const CATEGORY_KEY: Readonly<Record<string, MessageKey>> = {
  noun: 'n3exam.cat.noun',
  verb: 'n3exam.cat.verb',
  'i-adj': 'n3exam.cat.i-adj',
  'na-adj': 'n3exam.cat.na-adj',
  adverb: 'n3exam.cat.adverb',
  katakana: 'n3exam.cat.katakana',
  n3: 'n3exam.cat.n3',
  keigo: 'n3exam.cat.keigo',
  conjunction: 'n3exam.cat.conjunction',
  n4: 'n3exam.cat.n4',
};

const PART_NAME_KEY: Record<N3Part, MessageKey> = {
  kanji: 'n3exam.part.kanji',
  vocab: 'n3exam.part.vocab',
  grammar: 'n3exam.part.grammar',
};

const PART_DESC_KEY: Record<N3Part, MessageKey> = {
  kanji: 'n3exam.part.kanji.desc',
  vocab: 'n3exam.part.vocab.desc',
  grammar: 'n3exam.part.grammar.desc',
};

const PART_COUNT_KEY: Record<N3Part, MessageKey> = {
  kanji: 'n3exam.part.count.kanji',
  vocab: 'n3exam.part.count.vocab',
  grammar: 'n3exam.part.count.grammar',
};

/**
 * Tab "Luyện thi N3" của nhóm Luyện tập — xem `core/n3-exam/n3-exam.ts`.
 *
 * Ba tầng chọn đi từ to tới nhỏ: PHẦN (Kanji / Từ vựng / Ngữ pháp, ba thẻ lớn đầu trang) →
 * LOẠI (danh từ, động từ…) → NHÓM 20 mục. Một phiên chỉ hỏi trong các nhóm đang chọn, và
 * bảng "Danh sách học" bên dưới cũng chỉ liệt kê đúng các nhóm đó — học trước, luyện sau.
 */
@Component({
  selector: 'app-n3-exam',
  imports: [NgTemplateOutlet, PracticeSetup, RouterLink, StarButton, T],
  templateUrl: './n3-exam.html',
  styleUrl: './n3-exam.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class N3Exam extends PracticeScreen {
  readonly parts = N3_PARTS;
  readonly groupSize = N3_GROUP_SIZE;

  private readonly saved = restore();
  readonly part = signal<N3Part>(this.saved.part);
  private readonly choices = signal<Record<N3Part, PartChoice>>(this.saved.choices);
  readonly hideMeaning = signal(this.saved.hideMeaning);
  readonly answerMode = signal<N3AnswerMode>(this.saved.answerMode);
  readonly showTips = signal(this.saved.showTips);
  readonly showExample = signal(this.saved.showExample);

  private readonly review = inject(ReviewStore);

  protected favoriteSessionId(): string {
    return N3_EXAM_ID;
  }

  readonly choice = computed(() => this.choices()[this.part()]);
  readonly categories = computed(() => N3_CATEGORIES[this.part()]);
  readonly category = computed<N3Category>(
    () => this.categories().find((item) => item.id === this.choice().category) ?? this.categories()[0],
  );
  readonly mode = computed(() => this.choice().mode);
  readonly modes = computed<ExerciseModeInfo[]>(() =>
    N3_PART_MODES[this.part()].map((id) => N3_EXAM_MODES.find((info) => info.id === id)!),
  );
  readonly modeShort = computed(() => this.lang.t(exerciseModeInfo(this.mode()).shortKey));
  readonly isGrammar = computed(() => this.part() === 'grammar');

  /** Mục của các nhóm đang chọn, theo thứ tự tài liệu. */
  readonly items = computed<N3Item[]>(() => {
    const picked = new Set(this.choice().groups);
    return this.category().groups.filter((group) => picked.has(group.index)).flatMap((group) => group.items);
  });

  /** Mục hỏi được ở dạng bài đang chọn. */
  readonly questions = computed(() => this.items().filter((item) => itemFitsMode(item, this.mode())));
  readonly favoriteCount = computed(() => this.favoritesOf(this.questions()).length);
  /** Số ★ của cả tab, không chỉ của nhóm đang chọn — số trên tiêu đề trang. */
  readonly favoriteTotal = computed(() => this.favoriteStore.counts()[N3_EXAM_ID] ?? 0);

  readonly pool = computed(() =>
    this.scope() === 'favorite' ? this.favoritesOf(this.questions()) : this.questions(),
  );

  readonly plannedQuestionCount = computed(() => {
    const total = this.pool().length;
    const limit = this.questionLimit();
    return limit === null ? total : Math.min(limit, total);
  });

  readonly canStart = computed(() => this.plannedQuestionCount() > 0);
  readonly limitChoices = computed(() => LIMIT_CHOICES.filter((limit) => limit < this.pool().length));
  /** Câu bốn lựa chọn chỉ có ba lượt sai — dòng tóm tắt phải nói đúng con số đó. */
  readonly planMax = computed(() =>
    this.answerMode() === 'choice' ? Math.min(this.maxWrongAttempts, CHOICE_COUNT - 1) : this.maxWrongAttempts,
  );
  readonly planAnswer = computed(() =>
    this.t(this.answerMode() === 'choice' ? 'lesson.plan.choice' : 'lesson.plan.typing'),
  );
  /** Dạng bài đang chọn có đáp án là nghĩa tiếng Việt — chỉ khi đó mới cần "bỏ qua dấu". */
  readonly answersMeaning = computed(() => ['n3k-meaning', 'n3v-meaning', 'n3g-meaning'].includes(this.mode()));

  readonly allGroupsSelected = computed(
    () => this.choice().groups.length === this.category().groups.length,
  );

  // ── Tiến độ ─────────────────────────────────────────────────────────────

  readonly referencePace = REFERENCE_PACE;

  private readonly partProgress = computed(() => {
    const today = this.review.today();
    const cardOf = (key: string) => this.review.cardOf(key);
    return Object.fromEntries(
      N3_PARTS.map((part) => [part, progressOf(N3_ITEMS[part], cardOf, today)]),
    ) as Record<N3Part, N3Progress>;
  });

  /** Nhật ký kèm số của hôm nay — ghi xuống localStorage bằng effect trong constructor. */
  private readonly startedLog = computed<N3StartedLog>(() => {
    const progress = this.partProgress();
    // Đọc lại kho mỗi lần tính chứ không giữ bản lúc mở trang: tab để qua đêm thì số của
    // hôm qua (vừa ghi trong phiên này) phải còn đó làm mốc so.
    const saved = sanitizeStartedLog(readJson<unknown>(STARTED_LOG_KEY, {}));
    return recordStarted(saved, this.review.today(), {
      kanji: started(progress.kanji),
      vocab: started(progress.vocab),
      grammar: started(progress.grammar),
    });
  });

  readonly partRows = computed<ProgressRow[]>(() => {
    const today = this.review.today();
    const log = this.startedLog();
    return N3_PARTS.map((part) => this.row(this.partName(part), this.partProgress()[part], paceOf(log, today, part)));
  });

  readonly totalRow = computed<ProgressRow>(() =>
    this.row(
      this.t('n3exam.progress.total'),
      sumProgress(N3_PARTS.map((part) => this.partProgress()[part])),
      paceOf(this.startedLog(), this.review.today(), null),
    ),
  );

  /** Các loại của phần đang chọn — nhịp đo theo phần, nên dòng loại không có ngày dự kiến. */
  readonly categoryRows = computed<ProgressRow[]>(() => {
    const today = this.review.today();
    const cardOf = (key: string) => this.review.cardOf(key);
    return this.categories().map((category) =>
      this.row(this.categoryName(category), progressOf(category.items, cardOf, today), null),
    );
  });

  /** Ước tính ở dòng tổng khi chưa đo được nhịp: theo nhịp tham khảo một nhóm mỗi ngày. */
  readonly referenceDays = computed(() => daysToFinish(this.totalRow().progress, REFERENCE_PACE));

  private row(label: string, progress: N3Progress, pace: number | null): ProgressRow {
    const percent = (count: number) => (progress.total ? (count / progress.total) * 100 : 0);
    return {
      label,
      progress,
      masteredPercent: percent(progress.mastered),
      learningPercent: percent(progress.learning),
      pace,
      days: daysToFinish(progress, pace),
    };
  }

  remainingOf(row: ProgressRow): number {
    return remaining(row.progress);
  }

  paceText(row: ProgressRow): string {
    if (row.pace === null) return this.t('n3exam.progress.pace.none');
    // Một chữ số lẻ khi dưới 10: "0,4 mục/ngày" khác hẳn "0 mục/ngày".
    const value = row.pace < 10 ? Math.round(row.pace * 10) / 10 : Math.round(row.pace);
    return this.t('n3exam.progress.pace.value', { count: value.toLocaleString(this.locale()) });
  }

  finishText(days: number | null, progress: N3Progress): string {
    if (progress.total > 0 && progress.mastered === progress.total) return this.t('n3exam.progress.done');
    if (days === null) return this.t('n3exam.progress.finish.none');
    return this.t('n3exam.progress.finish.value', {
      date: formatDay(this.review.today() + days, this.locale()),
      days,
    });
  }

  private locale(): string {
    return this.lang.language() === 'ja' ? 'ja-JP' : 'vi-VN';
  }

  constructor() {
    super();
    this.showHint.set(this.saved.showHint);
    effect(() => writeJson(STARTED_LOG_KEY, this.startedLog()));
    this.rememberRecent({
      title: this.t('n3exam.name'),
      titleKey: 'n3exam.name',
      kindKey: 'kind.exercise',
    });
  }

  // ── Chữ hiển thị ────────────────────────────────────────────────────────

  partName(part: N3Part): string {
    return this.t(PART_NAME_KEY[part]);
  }

  partDesc(part: N3Part): string {
    return this.t(PART_DESC_KEY[part]);
  }

  partCount(part: N3Part): string {
    return this.t(PART_COUNT_KEY[part], { count: N3_ITEMS[part].length });
  }

  categoryName(category: N3Category): string {
    return CATEGORY_KEY[category.id] ? this.t(CATEGORY_KEY[category.id]) : category.id;
  }

  categoryLabel(category: N3Category): string {
    return this.t('n3exam.catOption', { name: this.categoryName(category), count: category.items.length });
  }

  /** Nhóm mà mọi mục đã thuộc — nút nhóm được đánh dấu ✓ để biết nên sang nhóm sau. */
  isGroupMastered(group: N3Group): boolean {
    const progress = progressOf(group.items, (key) => this.review.cardOf(key), this.review.today());
    return progress.total > 0 && progress.mastered === progress.total;
  }

  groupLabel(group: N3Group): string {
    return this.t('n3exam.group', { from: group.from, to: group.to });
  }

  /** Số câu một dạng bài hỏi được trong các nhóm đang chọn — dạng nào 0 câu thì khoá nút. */
  modeCount(mode: ExerciseMode): number {
    return this.items().filter((item) => itemFitsMode(item, mode)).length;
  }

  isGroupSelected(group: N3Group): boolean {
    return this.choice().groups.includes(group.index);
  }

  tipOf(item: N3Item): N3MemoryTip {
    return n3MemoryTip(item);
  }

  hasTip(item: N3Item): boolean {
    return hasMemoryTip(n3MemoryTip(item));
  }

  relatedList(items: readonly N3Item[]): string {
    return items.map(relatedText).join(' / ');
  }

  starName(item: N3Item): string {
    return `${item.word} — ${n3Source(item)}`;
  }

  // ── Sự kiện ─────────────────────────────────────────────────────────────

  setPart(part: N3Part): void {
    if (part === this.part()) return;
    this.part.set(part);
    this.afterSelectionChange();
  }

  setCategory(category: N3Category): void {
    if (category.id === this.choice().category) return;
    // Sang loại khác thì về nhóm đầu: số nhóm mỗi loại một khác, giữ "nhóm 5" là vô nghĩa.
    this.update({ category: category.id, groups: [0] });
  }

  toggleGroup(group: N3Group): void {
    const current = this.choice().groups;
    // Luôn còn ít nhất một nhóm: bỏ hết thì khung trống mà không rõ vì sao.
    if (current.includes(group.index) && current.length === 1) return;
    const next = current.includes(group.index)
      ? current.filter((index) => index !== group.index)
      : [...current, group.index].sort((a, b) => a - b);
    this.update({ groups: next });
  }

  toggleAllGroups(): void {
    this.update({
      groups: this.allGroupsSelected() ? [0] : this.category().groups.map((group) => group.index),
    });
  }

  setMode(mode: ExerciseMode): void {
    this.update({ mode });
  }

  toggleHideMeaning(event: Event): void {
    this.hideMeaning.set(checkedOf(event));
    this.save();
  }

  toggleShowTips(event: Event): void {
    this.showTips.set(checkedOf(event));
    this.save();
  }

  toggleHint(event: Event): void {
    this.toggleShowHint(event);
    this.save();
  }

  toggleShowExample(event: Event): void {
    this.showExample.set(checkedOf(event));
    this.save();
  }

  setAnswerMode(mode: N3AnswerMode): void {
    this.answerMode.set(mode);
    this.save();
  }

  private update(patch: Partial<PartChoice>): void {
    const part = this.part();
    this.choices.update((all) => ({ ...all, [part]: { ...all[part], ...patch } }));
    this.afterSelectionChange();
  }

  private afterSelectionChange(): void {
    this.resetQuestionLimit();
    this.fixScope();
    this.save();
  }

  private save(): void {
    writeJson(STORAGE_KEY, {
      part: this.part(),
      choices: this.choices(),
      hideMeaning: this.hideMeaning(),
      answerMode: this.answerMode(),
      showTips: this.showTips(),
      showHint: this.showHint(),
      showExample: this.showExample(),
    } satisfies Saved);
  }

  start(): void {
    if (!this.canStart()) return;

    const config = practiceConfig({
      lessonId: N3_EXAM_ID,
      lessonKind: 'exercise',
      scope: this.scope(),
      questionLimit: this.questionLimit(),
      shuffle: this.shuffleQuestions(),
      answerMode: this.answerMode(),
      ignoreDiacritics: this.ignoreDiacritics(),
      // Cờ "gợi ý dưới câu hỏi" của tab này — xem `extraHintOf` trong n3-exam-questions.ts.
      showHanViet: this.showHint(),
      showExample: this.showExample(),
      exercise: N3_EXAM_ID,
      exerciseMode: this.mode(),
    });

    this.launch(
      { id: N3_EXAM_ID, name: `${this.lang.t('n3exam.name')} · ${this.partName(this.part())}` },
      config,
      orderQuestions(buildN3ExamQuestions(this.pool(), config), config),
    );
  }
}
