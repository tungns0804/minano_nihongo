import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IMPORT_LESSON_ENABLED } from '../../core/feature-flags';
import { T } from '../../core/i18n/t';
import type { MessageKey } from '../../core/i18n/messages';
import {
  LESSON_KIND_UNIT_KEY,
  LessonKind,
  LessonSummary,
  lessonKindsOfTab,
  levelOf,
} from '../../core/lessons/vocabulary.model';
import { tabOfLesson } from '../../core/paths';
import { LeveledLessonBrowser } from '../../core/screens/lesson-browser';
import { ReviewStore } from '../../core/review/review-store';
import { RecentStore } from '../../core/services/recent-store';
import { SearchBox } from '../../shared/search-box';
import { LessonCardHead } from '../../shared/lesson-card-head';
import { LessonProgress } from '../../shared/lesson-progress';

/**
 * Trang chủ — tab "Từ vựng".
 *
 * Chỉ còn bài TỪ VỰNG. Bài chia động từ và bài dịch hội thoại đã chuyển sang tab
 * "Bài tập bổ trợ": cả hai là cách luyện chứ không phải kho từ để nhớ nghĩa. Vì
 * chỉ còn một loại nên bộ lọc "Loại bài học" cũng biến mất theo — một bộ lọc chỉ
 * có đúng một lựa chọn thì không lọc được gì.
 *
 * Danh sách loại bài thuộc trang này lấy từ `lessonKindsOfTab('home')` chứ không
 * viết cứng ở đây, để việc phân chia tab chỉ nằm ở một chỗ duy nhất.
 *
 * Ô tìm, bộ lọc cấp độ và nút tải lại đến từ `LeveledLessonBrowser` — tab Ngữ
 * pháp dùng đúng những thứ đó.
 */
/** Bài đã đụng tới chưa, theo số mục của bài đã vào lịch ôn. */
export type LessonStatus = 'new' | 'learning' | 'done';
type StatusFilter = LessonStatus | 'all';

/**
 * Bài gợi ý ở thẻ "Học tiếp" đầu trang, kèm lý do gợi ý — lý do đổi cả nhãn lẫn nút.
 *  - resume: bài mở gần nhất, hoặc bài đầu tiên đang học dở;
 *  - next: bài mở gần nhất đã học hết, nên gợi ý bài liền sau nó;
 *  - start: chưa học bài nào, gợi ý bài đầu tiên.
 */
interface ContinuePick {
  lesson: LessonSummary;
  reason: 'resume' | 'next' | 'start';
}

const STATUS_FILTERS: readonly StatusFilter[] = ['all', 'learning', 'new', 'done'];

@Component({
  selector: 'app-lesson-list',
  imports: [LessonCardHead, LessonProgress, RouterLink, SearchBox, T],
  templateUrl: './lesson-list.html',
  styleUrl: './lesson-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonList extends LeveledLessonBrowser {
  /** Khối "chưa có bài học nào" có mời người dùng sang màn hình nạp bài không. */
  readonly importEnabled = IMPORT_LESSON_ENABLED;

  readonly favoriteCounts = this.favoriteStore.counts;

  /**
   * Số mục đến hạn ôn hôm nay.
   *
   * Lời nhắc nằm ở trang chủ chứ không chỉ ở tab Ôn tập: đây là trang mở ra mỗi lần
   * vào app, còn tab Ôn tập thì phải tự nhớ ra mà bấm vào.
   */
  readonly reviewDue = inject(ReviewStore).dueTotal;

  private readonly progress = inject(ReviewStore).progressBySource;
  private readonly recent = inject(RecentStore);

  private readonly homeKinds = lessonKindsOfTab('home');

  /**
   * Mọi bài thuộc trang này, chưa lọc.
   *
   * Dùng để đếm cho bộ lọc cấp độ và để biết trang đang "chưa có bài nào" hay chỉ
   * là "không khớp từ khoá" — hai tình huống cần hai khung rỗng khác nhau.
   */
  readonly allLessons = computed<LessonSummary[]>(() =>
    this.lessonStore
      .summaries()
      // Theo tab của TỪNG bài: bài từ vựng là bộ luyện (60 phó từ) nằm ở Bài tập bổ trợ.
      .filter((lesson) => this.homeKinds.includes(lesson.kind) && tabOfLesson(lesson.kind, lesson.id) === 'home'),
  );

  /** Số liệu ở đầu trang đếm theo đúng phần đang hiển thị. */
  readonly visibleLessonCount = computed(() => this.lessons().length);

  readonly visibleItemCount = computed(() =>
    this.lessons().reduce((sum, lesson) => sum + lesson.itemCount, 0),
  );

  /** Số mục của bài đã vào lịch ôn, không vượt tổng (một từ có thể nằm ở hai bài). */
  learnedOf(lesson: LessonSummary): number {
    return Math.min(this.progress().get(lesson.id)?.tracked ?? 0, lesson.itemCount);
  }

  dueOf(lesson: LessonSummary): number {
    return this.progress().get(lesson.id)?.due ?? 0;
  }

  statusOf(lesson: LessonSummary): LessonStatus {
    const learned = this.learnedOf(lesson);
    if (learned === 0) return 'new';
    return learned >= lesson.itemCount ? 'done' : 'learning';
  }

  percentOf(lesson: LessonSummary): number {
    return lesson.itemCount ? Math.round((this.learnedOf(lesson) / lesson.itemCount) * 100) : 0;
  }

  /**
   * Bài nên mở tiếp — để người học vào app là bấm một lần, không phải nhớ mình đang ở bài
   * nào rồi dò trong lưới 50 thẻ. Ưu tiên bài vừa mở (đúng ý định gần nhất), rồi tới bài
   * đang học dở, cuối cùng là bài đầu tiên chưa học.
   */
  readonly continuePick = computed<ContinuePick | null>(() => {
    const lessons = this.allLessons();
    if (lessons.length === 0) return null;

    for (const entry of this.recent.entries()) {
      const index = lessons.findIndex((lesson) => this.lessonPath(lesson.kind, lesson.id) === entry.path);
      if (index < 0) continue;
      if (this.statusOf(lessons[index]) !== 'done') return { lesson: lessons[index], reason: 'resume' };
      // Bài vừa mở đã học hết thì bài kế tiếp mới là việc của hôm nay.
      const next = lessons.slice(index + 1).find((lesson) => this.statusOf(lesson) !== 'done');
      if (next) return { lesson: next, reason: 'next' };
      break;
    }

    const learning = lessons.find((lesson) => this.statusOf(lesson) === 'learning');
    if (learning) return { lesson: learning, reason: 'resume' };
    const fresh = lessons.find((lesson) => this.statusOf(lesson) === 'new');
    if (!fresh) return null;
    return { lesson: fresh, reason: lessons.some((l) => this.statusOf(l) !== 'new') ? 'next' : 'start' };
  });

  /** Nhãn nhỏ trên thẻ "Học tiếp" theo lý do gợi ý. */
  readonly continueKey: Record<ContinuePick['reason'], MessageKey> = {
    resume: 'home.continue.resume',
    next: 'home.continue.next',
    start: 'home.continue.start',
  };

  /**
   * Lọc theo tiến độ. Không nhớ sang lần mở sau, cùng lý do với ô tìm: mở app thấy lưới
   * thiếu bài vì một bộ lọc chọn từ hôm trước thì trông như mất bài.
   */
  readonly statusFilter = signal<StatusFilter>('all');

  /** Đếm theo cấp đang chọn, chưa trừ từ khoá — con số đứng yên khi gõ tìm. */
  readonly statusOptions = computed(() => {
    const level = this.level();
    const counts: Record<StatusFilter, number> = { all: 0, new: 0, learning: 0, done: 0 };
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
  readonly hasProgress = computed(() => this.allLessons().some((lesson) => this.statusOf(lesson) !== 'new'));

  setStatusFilter(value: StatusFilter): void {
    this.statusFilter.set(value);
  }

  protected override matchesExtraFilter(lesson: LessonSummary): boolean {
    const filter = this.statusFilter();
    return filter === 'all' || this.statusOf(lesson) === filter;
  }

  override resetFilters(): void {
    super.resetFilters();
    this.statusFilter.set('all');
  }

  /** Khoá đếm số mục của một bài ("38 từ"), tra theo loại bài. */
  unitKeyOf(kind: LessonKind): MessageKey {
    return LESSON_KIND_UNIT_KEY[kind];
  }
}
