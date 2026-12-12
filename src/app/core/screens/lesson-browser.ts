import { Signal, computed, inject, signal } from '@angular/core';

import { LanguageStore } from '../i18n/language-store';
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
