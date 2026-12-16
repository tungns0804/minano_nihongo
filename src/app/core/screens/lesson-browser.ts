import { Signal, computed, inject, signal } from '@angular/core';

import { PracticeHistoryStore } from '../activity/practice-history-store';
import { LessonState, lessonState } from '../activity/study-plan';
import { LanguageStore } from '../i18n/language-store';
import type { MessageKey } from '../i18n/messages';
import { ReviewStore } from '../review/review-store';
import { RecentStore } from '../services/recent-store';
import type { LevelFilter, LevelOption } from '../lessons/level-filter';
import { countByLevel, levelFilterOptions } from '../lessons/level-filter';
import { LessonSummary, levelOf } from '../lessons/vocabulary.model';
import { FavoriteStore } from '../services/favorite-store';
import { LessonStore } from '../lessons/lesson-store';
import { LevelPreference } from '../services/level-preference';
import { valueOf } from '../utils/dom-events';
import { lessonMatches, normalizeSearch } from '../lessons/lesson-search';
import { PATH, lessonPath } from '../paths';

/** Một nhóm thẻ trên trang danh sách, xem `LeveledLessonBrowser.sections`. */
export interface LessonSection {
  key: LevelFilter;
  /** Nút lọc của cấp này — tiêu đề nhóm dùng lại đúng nhãn của nút. Null: không vẽ tiêu đề. */
  option: LevelOption | null;
  lessons: LessonSummary[];
}

/**
 * Phần chung của bốn trang danh sách: trang chủ, tab Ngữ pháp, tab Bài tập bổ
 * trợ và tab Chủ đề.
 *
 * Cả bốn đều là "một thanh công cụ có ô tìm, rồi một lưới thẻ", nên đều cần đúng
 * một ô tìm KHÔNG nhớ sang lần mở sau, đúng một cách đếm ★ trên thẻ, và (với ba
 * trang lấy dữ liệu qua mạng) đúng một nút tải lại.
 */
export abstract class LessonBrowser {
  protected readonly favoriteStore = inject(FavoriteStore);
  protected readonly lang = inject(LanguageStore);

  readonly t = this.lang.t.bind(this.lang);
  /** Đường dẫn cho template — thẻ bài dùng `lessonPath(kind, id)`, không ghép tay. */
  protected readonly PATH = PATH;
  protected readonly lessonPath = lessonPath;

  /**
   * Từ khoá tìm. KHÔNG nhớ sang lần mở sau, khác với bộ lọc cấp độ: mở app lên mà
   * danh sách đã bị cắt sẵn theo thứ gõ hôm trước thì trông y như mất bài học.
   */
  readonly search = signal('');

  /** Dạng đã chuẩn hoá của từ khoá, tính một lần cho cả danh sách. */
  protected readonly needle = computed(() => normalizeSearch(this.search()));

  onSearch(event: Event): void {
    this.search.set(valueOf(event));
  }

  clearSearch(): void {
    this.search.set('');
  }

  /** Số mục đã đánh dấu ★ của một bài / chủ đề — con số trên thẻ. */
  favoriteCount(id: string): number {
    return this.favoriteStore.counts()[id] ?? 0;
  }
}

/**
 * Trang danh sách có thêm bộ lọc cấp độ: trang chủ và tab Ngữ pháp.
 *
 * Các trang này chỉ khác nhau ở chỗ lấy bài nào (`allLessons`) — mọi thứ còn lại,
 * kể cả cách tự quay về "Tất cả" khi cấp đang chọn hết bài, là một. Cấp đang chọn
 * dùng chung cho cả ứng dụng (`LevelPreference`).
 */
export abstract class LeveledLessonBrowser extends LessonBrowser {
  protected readonly lessonStore = inject(LessonStore);

  readonly status = this.lessonStore.status;
  readonly errorKey = this.lessonStore.errorKey;

  /** Số thẻ xám vẽ trong lúc chờ tải. Đủ kín một màn hình, không cần đúng số thật. */
  readonly skeletonCards = [0, 1, 2, 3, 4, 5];

  /** Mọi bài thuộc tab này, chưa lọc gì. */
  abstract readonly allLessons: Signal<LessonSummary[]>;

  private readonly levelPreference = inject(LevelPreference);

  /**
   * Đếm số bài theo từng cấp.
   *
   * Cố tình KHÔNG trừ đi từ khoá đang gõ: con số phải đứng yên khi gõ tìm, nếu
   * không người dùng sẽ tưởng bài học vừa biến mất.
   */
  protected readonly levelCounts = computed(() => countByLevel(this.allLessons()));

  /**
   * Cấp đang có hiệu lực. Cấp đã chọn mà không còn bài nào thì tự quay về "Tất cả":
   * thà hiện lại tất cả còn hơn một trang trống không rõ lý do.
   */
  readonly level = computed<LevelFilter>(() => {
    const current = this.levelPreference.value();
    if (current === 'all') return 'all';
    // Cấp chọn ở tab khác có thể không có mặt ở tab này (N2 chỉ có ở bài tập).
    return (this.levelCounts()[current as LevelFilter] ?? 0) > 0 ? (current as LevelFilter) : 'all';
  });

  /** Các nút chọn cấp độ; cấp không có bài nào thì không hiện nút. */
  readonly levelOptions = computed(() => levelFilterOptions(this.levelCounts()));

  /** Các bài thực sự được hiển thị, sau cả lọc cấp độ lẫn tìm theo từ khoá. */
  readonly lessons = computed<LessonSummary[]>(() => {
    const level = this.level();
    const needle = this.needle();

    const byLevel =
      level === 'all'
        ? this.allLessons()
        : this.allLessons().filter((lesson) => (levelOf(lesson) ?? 'none') === level);

    const byNeedle = needle ? byLevel.filter((lesson) => lessonMatches(lesson, needle)) : byLevel;
    return byNeedle.filter((lesson) => this.matchesExtraFilter(lesson));
  });

  /**
   * Bộ lọc riêng của trang con, chạy sau cấp độ và từ khoá. Mặc định không lọc gì.
   * Signal đọc trong đây được `lessons` ghi nhận như phụ thuộc, nên đổi bộ lọc là lưới đổi theo.
   */
  protected matchesExtraFilter(_lesson: LessonSummary): boolean {
    return true;
  }

  /**
   * Các bài đang hiện, chia nhóm theo cấp — mỗi nhóm một tiêu đề "N5 · bài 1–25".
   *
   * Chỉ chia khi đang xem "Tất cả" và có từ hai cấp trở lên: một lưới 69 thẻ liền nhau
   * không cho biết N4 bắt đầu ở đâu, phải đọc từng thẻ. Đã lọc một cấp thì tiêu đề chỉ
   * nói lại cái nút vừa bấm, nên khi đó `option` là null và template không vẽ tiêu đề.
   */
  readonly sections = computed<LessonSection[]>(() => {
    const lessons = this.lessons();
    if (this.level() !== 'all') return [{ key: this.level(), option: null, lessons }];

    const byLevel = new Map<LevelFilter, LessonSummary[]>();
    for (const lesson of lessons) {
      const key: LevelFilter = levelOf(lesson) ?? 'none';
      byLevel.set(key, [...(byLevel.get(key) ?? []), lesson]);
    }
    if (byLevel.size < 2) return [{ key: 'all', option: null, lessons }];

    // Theo thứ tự nút lọc (N5 → N4 → N3), không theo thứ tự gặp trong danh sách.
    const options = this.levelOptions();
    const sections: LessonSection[] = [];
    for (const option of options) {
      const group = byLevel.get(option.value);
      if (group) sections.push({ key: option.value, option, lessons: group });
    }
    const loose = byLevel.get('none');
    if (loose && !options.some((option) => option.value === 'none')) {
      sections.push({ key: 'none', option: null, lessons: loose });
    }
    return sections;
  });

  /** Đang lọc mà không ra bài nào — hiện khung rỗng thay vì một lưới trống trơn. */
  readonly noMatch = computed(() => this.allLessons().length > 0 && this.lessons().length === 0);

  constructor() {
    super();
    void this.lessonStore.loadIndex();
  }

  setLevel(value: LevelFilter): void {
    this.levelPreference.set(value);
  }

  /** Xoá cả từ khoá lẫn bộ lọc cấp độ — nút thoát hiểm của khung "không tìm thấy". */
  resetFilters(): void {
    this.search.set('');
    this.setLevel('all');
  }

  reload(): void {
    void this.lessonStore.loadIndex(true);
  }
}

/** Lọc theo tiến độ: một trạng thái của `lessonState`, hoặc tất cả. */
export type StatusFilter = LessonState | 'all';

export interface StatusOption {
  value: StatusFilter;
  count: number;
  labelKey: MessageKey;
}

/**
 * Bài gợi ý ở thẻ "Học tiếp" đầu trang, kèm lý do gợi ý — lý do đổi cả nhãn lẫn nút.
 *  - resume: bài mở gần nhất, hoặc bài đầu tiên đang học dở;
 *  - next: đã học vài bài, đây là bài chưa học kế tiếp;
 *  - start: chưa học bài nào, gợi ý bài đầu tiên.
 */
export interface ContinuePick {
  lesson: LessonSummary;
  reason: 'resume' | 'next' | 'start';
}

const STATUS_FILTERS: readonly StatusFilter[] = ['all', 'started', 'todo', 'done'];

/**
 * Trang danh sách có thêm tiến độ học: tab Từ vựng, Ngữ pháp và Luyện dịch.
 *
 * "Bài xong" tính bằng đúng `lessonState()` của lộ trình ở trang Hôm nay — hai nơi cùng
 * nói về một bài mà một bên báo xong, bên kia báo đang học thì người học không biết tin ai.
 * Trên đó dựng ba thứ: màu ô số theo trạng thái (`statusOf`), thẻ "Học tiếp"
 * (`continuePick`) và bộ lọc tiến độ (`statusFilter`).
 */
export abstract class ProgressLessonBrowser extends LeveledLessonBrowser {
  private readonly progress = inject(ReviewStore).progressBySource;
  private readonly history = inject(PracticeHistoryStore);
  private readonly recent = inject(RecentStore);

  /** Số mục của bài đã vào lịch ôn, không vượt tổng (một từ có thể nằm ở hai bài). */
  learnedOf(lesson: LessonSummary): number {
    return Math.min(this.progress().get(lesson.id)?.tracked ?? 0, lesson.itemCount);
  }

  /** Số mục của bài đang đến hạn ôn. */
  dueOf(lesson: LessonSummary): number {
    return this.progress().get(lesson.id)?.due ?? 0;
  }

  /** Bài mở gần nhất — thẻ của nó được viền nhấn để tìm lại chỗ đang học. */
  isCurrent(lesson: LessonSummary): boolean {
    return this.recent.entries()[0]?.path === this.lessonPath(lesson.kind, lesson.id);
  }

  percentOf(lesson: LessonSummary): number {
    return lesson.itemCount ? Math.round((this.learnedOf(lesson) / lesson.itemCount) * 100) : 0;
  }

  statusOf(lesson: LessonSummary): LessonState {
    return lessonState(lesson, this.learnedOf(lesson), this.history.of(lesson.id));
  }

  /**
   * Bài nên mở tiếp — vào app là bấm một lần, không phải nhớ mình đang ở bài nào rồi dò
   * trong lưới 50 thẻ. Bài vừa mở nếu chưa xong (xong rồi thì bài liền sau nó), rồi bài
   * đang học dở, rồi bài chưa học ngay sau bài xa nhất đã xong.
   */
  readonly continuePick = computed<ContinuePick | null>(() => {
    const lessons = this.allLessons();
    for (const entry of this.recent.entries()) {
      const index = lessons.findIndex((lesson) => this.lessonPath(lesson.kind, lesson.id) === entry.path);
      if (index < 0) continue;
      if (this.statusOf(lessons[index]) !== 'done') return { lesson: lessons[index], reason: 'resume' };
      // Bài vừa học đã xong thì bài liền sau nó mới là việc tiếp theo — không kéo người
      // học nhảy cóc tới Bài 3 quay về Bài 1 chỉ vì Bài 1 chưa ai đụng tới.
      const after = lessons.slice(index + 1).find((lesson) => this.statusOf(lesson) !== 'done');
      if (after) return { lesson: after, reason: 'next' };
      break;
    }

    const started = lessons.find((lesson) => this.statusOf(lesson) === 'started');
    if (started) return { lesson: started, reason: 'resume' };

    // "Bài vừa mở" chỉ nhớ ba trang, mở thêm vài trang khác là mất dấu. Khi đó đi tiếp từ
    // bài xa nhất đã xong: học tới Bài 3 thì gợi ý Bài 4, không quay về Bài 1.
    let furthest = -1;
    lessons.forEach((lesson, index) => {
      if (this.statusOf(lesson) === 'done') furthest = index;
    });
    const ahead = lessons.slice(furthest + 1).find((lesson) => this.statusOf(lesson) === 'todo');
    const todo = ahead ?? lessons.find((lesson) => this.statusOf(lesson) === 'todo');
    if (!todo) return null;
    return { lesson: todo, reason: this.hasProgress() ? 'next' : 'start' };
  });

  /**
   * Lọc theo tiến độ. Không nhớ sang lần mở sau, cùng lý do với ô tìm: mở app thấy lưới
   * thiếu bài vì một bộ lọc chọn từ hôm trước thì trông như mất bài.
   */
  readonly statusFilter = signal<StatusFilter>('all');

  /** Đếm theo cấp đang chọn, chưa trừ từ khoá — con số đứng yên khi gõ tìm. */
  readonly statusOptions = computed<StatusOption[]>(() => {
    const level = this.level();
    const counts: Record<StatusFilter, number> = { all: 0, todo: 0, started: 0, done: 0 };
    for (const lesson of this.allLessons()) {
      if (level !== 'all' && (levelOf(lesson) ?? 'none') !== level) continue;
      counts.all++;
      counts[this.statusOf(lesson)]++;
    }
    return STATUS_FILTERS.map((value) => ({
      value,
      count: counts[value],
      labelKey: `home.status.${value}` as MessageKey,
    }));
  });

  /** Chưa luyện bài nào thì mọi bài đều "chưa học" — bộ lọc khi đó không lọc được gì. */
  readonly hasProgress = computed(() => this.allLessons().some((lesson) => this.statusOf(lesson) !== 'todo'));

  protected override matchesExtraFilter(lesson: LessonSummary): boolean {
    const filter = this.statusFilter();
    return filter === 'all' || this.statusOf(lesson) === filter;
  }

  override resetFilters(): void {
    super.resetFilters();
    this.statusFilter.set('all');
  }
}
