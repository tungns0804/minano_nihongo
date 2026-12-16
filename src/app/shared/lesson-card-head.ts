import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { lessonTitle } from '../core/lessons/lesson-title';
import type { LessonSummary } from '../core/lessons/vocabulary.model';

/**
 * Đầu thẻ bài ở các trang danh sách (Từ vựng, Ngữ pháp, Luyện dịch, Bài tập): ô số bài
 * lớn bên trái, tên giáo trình nhỏ và "Bài 12" bên phải, rồi mô tả.
 *
 * Trước đây bốn trang chép cùng một khối `<h3>{{ lesson.name }}</h3>` + mô tả, nên mỗi
 * thẻ mở đầu bằng "皆の日本語 — Bài …" y hệt nhau — dò tìm Bài 23 là đọc từng thẻ. Ô số
 * đặt ở cùng một chỗ trên mọi thẻ, nên mắt lướt dọc theo cột số là tìm thấy. Cách tách
 * tên nằm ở `core/lessons/lesson-title.ts`.
 *
 * `display: contents`: phần tử con nằm thẳng trong flex của `.lesson-card`, nên khoảng
 * cách giữa đầu thẻ, mô tả và thanh tiến độ vẫn là `gap` của thẻ như trước.
 *
 * Nội dung chiếu vào (`<ng-content>`) đứng cuối hàng đầu — chỗ cho nhãn "Tự nạp".
 * Phần mang thuộc tính `titleAside` thì đứng ngay bên phải tên bài.
 */
@Component({
  selector: 'app-lesson-card-head',
  host: { style: 'display: contents' },
  template: `
    <div class="lesson-card-top">
      @if (title().number; as number) {
        <span class="lesson-num" aria-hidden="true">{{ number }}</span>
      }
      <div class="lesson-heading">
        <!-- Có từ mẫu thì từ mẫu thay cho dòng tên giáo trình: tiêu đề nhóm cấp độ đã nói
             giáo trình nào, còn "皆の日本語" lặp lại trên 50 thẻ không giúp phân biệt bài nào. -->
        @if (!preview() && title().series; as series) {
          <span class="lesson-series jp">{{ series }}</span>
        }
        <!-- Trình đọc màn hình vẫn đọc tên đầy đủ: ô số và dòng giáo trình chỉ là cách vẽ. -->
        <!-- Chỗ [titleAside] đứng cùng hàng với "Bài 12" — hàng này ngắn, còn trống bên phải,
             nên số từ và nhãn "cần ôn" đặt ở đây thì dòng từ mẫu bên dưới được trọn bề ngang. -->
        <div class="lesson-title-row">
          <h3 class="lesson-name" [attr.aria-label]="title().number ? lesson().name : null">
            {{ title().title }}
          </h3>
          <ng-content select="[titleAside]" />
        </div>
        @if (preview(); as words) {
          <span class="lesson-preview jp" [title]="words">{{ words }}</span>
        }
      </div>
      <ng-content />
    </div>
    @if (showDescription() && title().description; as description) {
      <p class="lesson-desc muted small clamp-2" [class.jp]="jpDescription()">{{ description }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonCardHead {
  readonly lesson = input.required<Pick<LessonSummary, 'name' | 'description' | 'lessonNumber' | 'preview'>>();
  /** Mô tả có chữ Nhật (tên mẫu ngữ pháp) — đổi font để kana không bị ghép sai dấu. */
  readonly jpDescription = input(false);
  /**
   * Tắt mô tả khi thẻ đã có dòng khác nói bài có gì. Thẻ từ vựng có từ mẫu, nên mô tả
   * "耳から覚える N3 · từ 851–880" chỉ làm thẻ N3 cao hơn và lệch hàng với thẻ Minano.
   */
  readonly showDescription = input(true);

  protected readonly title = computed(() => lessonTitle(this.lesson()));

  /** "私 · 私達 · あの人 …" — vài từ đầu bài, để thẻ nói được bài có gì. */
  protected readonly preview = computed(() => {
    const words = this.lesson().preview;
    return words?.length ? `${words.join(' · ')} …` : '';
  });
}
