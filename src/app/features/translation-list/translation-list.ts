import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { T } from '../../core/i18n/t';
import { LessonSummary } from '../../core/lessons/vocabulary.model';
import { meaningfulDescription } from '../../core/lessons/lesson-title';
import { tabOfLesson } from '../../core/paths';
import { ProgressLessonBrowser } from '../../core/screens/lesson-browser';
import { ContinueCard } from '../../shared/continue-card';
import { StatusFilter } from '../../shared/status-filter';
import { LessonCardHead } from '../../shared/lesson-card-head';
import { SearchBox } from '../../shared/search-box';
import { LessonProgress } from '../../shared/lesson-progress';

/**
 * Tab "Luyện dịch" — danh sách 50 bài luyện dịch theo giáo trình.
 *
 * Cùng khung với tab Ngữ pháp (ô tìm, lọc cấp độ, tải lại, thẻ "Học tiếp", lọc tiến độ —
 * xem `ProgressLessonBrowser`): hai tab đi song song theo đúng 50 bài, bài luyện dịch N
 * chỉ dùng ngữ pháp từ bài 1 tới bài N. Câu luyện dịch không vào lịch ôn, nên thẻ "Học
 * tiếp" không vẽ thanh tiến độ và một bài xong sau một lượt luyện trọn (`lessonState`).
 */
@Component({
  selector: 'app-translation-list',
  imports: [ContinueCard, LessonCardHead, LessonProgress, RouterLink, SearchBox, StatusFilter, T],
  templateUrl: './translation-list.html',
  styleUrl: './translation-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TranslationList extends ProgressLessonBrowser {
  /** Dòng tình huống của thẻ "Học tiếp" — chính là mô tả của bài. */
  protected readonly previewOf = meaningfulDescription;

  /** Theo tab của TỪNG bài: có bài hội thoại cũng xếp ở đây (`LESSON_TAB_OVERRIDE`). */
  readonly allLessons = computed<LessonSummary[]>(() =>
    this.lessonStore.summaries().filter((lesson) => tabOfLesson(lesson.kind, lesson.id) === 'translate'),
  );

  /** Đếm câu theo đúng phần đang hiển thị, để số liệu khớp với thứ nhìn thấy. */
  readonly sentenceCount = computed(() =>
    this.lessons().reduce((sum, lesson) => sum + lesson.itemCount, 0),
  );
}
