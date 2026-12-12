import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { T } from '../../core/i18n/t';
import { LessonSummary } from '../../core/lessons/vocabulary.model';
import { meaningfulDescription } from '../../core/lessons/lesson-title';
import { ProgressLessonBrowser } from '../../core/screens/lesson-browser';
import { ContinueCard } from '../../shared/continue-card';
import { StatusFilter } from '../../shared/status-filter';
import { LessonCardHead } from '../../shared/lesson-card-head';
import { SearchBox } from '../../shared/search-box';
import { LessonProgress } from '../../shared/lesson-progress';

/**
 * Tab "Ngữ pháp" — danh sách các bài ngữ pháp.
 *
 * Vì sao tách khỏi trang chủ: mỗi bài ngữ pháp là một trang lý thuyết dài, và khu
 * này nay phủ trọn 50 bài của giáo trình. Gom 50 thẻ đó vào cùng lưới với từ vựng
 * và động từ thì trang chủ chỉ còn là một danh sách dài không đọc nổi.
 *
 * Ô tìm, bộ lọc cấp độ, nút tải lại, thẻ "Học tiếp" và bộ lọc tiến độ dùng chung với
 * tab Từ vựng qua `ProgressLessonBrowser`; ở đây chỉ còn "lấy bài nào" và "đếm cái gì".
 * Thẻ "Học tiếp" không vẽ thanh tiến độ: bài ngữ pháp đếm theo mẫu còn lịch ôn đếm theo
 * câu ví dụ, chia cho nhau ra một phần trăm vô nghĩa.
 */
@Component({
  selector: 'app-grammar-list',
  imports: [ContinueCard, LessonCardHead, LessonProgress, RouterLink, SearchBox, StatusFilter, T],
  templateUrl: './grammar-list.html',
  styleUrl: './grammar-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrammarList extends ProgressLessonBrowser {
  /** Dòng mẫu ngữ pháp của thẻ "Học tiếp" — chính là mô tả của bài. */
  protected readonly previewOf = meaningfulDescription;

  /** Mọi bài ngữ pháp, chưa lọc — dùng để đếm tổng và biết đã tải xong hay chưa. */
  readonly allLessons = computed<LessonSummary[]>(() =>
    this.lessonStore.summaries().filter((lesson) => lesson.kind === 'grammar'),
  );

  /** Đếm mẫu ngữ pháp theo đúng phần đang hiển thị, để số liệu khớp với thứ nhìn thấy. */
  readonly pointCount = computed(() =>
    this.lessons().reduce((sum, lesson) => sum + lesson.itemCount, 0),
  );
}
