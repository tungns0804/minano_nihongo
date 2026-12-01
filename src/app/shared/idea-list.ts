import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { emphasize, splitAllIdeas } from '../core/utils/split-ideas';
import { RubyText } from './ruby-text';

/**
 * Đoạn giải thích hiện thành gạch đầu dòng, MỖI Ý MỘT DÒNG.
 *
 * Trước đây phần "Giải thích", "Lưu ý" của ngữ pháp là các đoạn văn xếp chồng: hai
 * ý không liên quan nằm chung một dòng ("Ý 1. Ý 2."), người học phải tự tách ra mới
 * đọc được. Component này đưa mọi đoạn qua `splitIdeas` rồi vẽ một danh sách có chấm
 * đầu dòng, khoảng cách đều giữa các ý.
 *
 *  - `items`: một chuỗi hoặc danh sách đoạn văn, y như dữ liệu đang có;
 *  - `single="plain"`: khi tách ra chỉ còn MỘT ý thì vẽ đoạn văn thường, không chấm
 *    (dùng cho dòng tóm tắt, mô tả ngắn — một gạch đầu dòng đứng một mình trông lạc).
 *
 * Trong mỗi ý, `emphasize` tô đậm câu dẫn ("Mẹo nhớ:"), chữ Nhật, từ viết HOA và
 * tô đỏ/xanh câu sai (×) / câu đúng (○); phần lời còn lại giữ màu của chỗ đặt.
 *
 * Câu Nhật trích trong 「」 có thể viết kèm furigana `{車|くるま}` (cú pháp của khu Luyện
 * dịch) — mẩu đó vẽ bằng `app-ruby`, bật/tắt theo `furigana`.
 *
 * Màu và cỡ chữ lấy theo chỗ đặt, nên `class="muted small"` trên thẻ vẫn có tác dụng.
 * Chỗ đặt chỉnh được `--ideas-text`, `--ideas-strong`, `--ideas-bullet`.
 */
@Component({
  selector: 'app-ideas',
  imports: [RubyText],
  template: `
    @if (ideas().length === 1 && single() === 'plain') {
      <p class="ideas-plain">
        @for (part of ideas()[0]; track $index) {<span [class]="'ip-' + part.kind">@if (part.ruby) {<app-ruby [text]="part.text" [furigana]="furigana()" />} @else {{{ part.text }}}</span>}
      </p>
    } @else if (ideas().length > 0) {
      <ul class="ideas">
        @for (idea of ideas(); track $index) {
          <li>
            @for (part of idea; track $index) {<span [class]="'ip-' + part.kind">@if (part.ruby) {<app-ruby [text]="part.text" [furigana]="furigana()" />} @else {{{ part.text }}}</span>}
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
      max-width: 78ch;
    }

    .ideas-plain {
      margin: 0;
      line-height: 1.65;
    }

    .ideas {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.45em;
      line-height: 1.65;
    }

    .ideas li {
      position: relative;
      padding-left: 1.15em;
    }

    /* Chấm tròn màu nhấn, canh giữa dòng đầu tiên của ý — dấu chấm mặc định của
       trình duyệt nhỏ và cùng màu chữ, mắt không bắt được đâu là đầu một ý mới. */
    .ideas li::before {
      content: '';
      position: absolute;
      left: 0.2em;
      top: calc(0.825em - 3px);
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--ideas-bullet, var(--accent));
    }

    /* Chỗ đậm chỗ nhạt: lời giải thích nhạt một bậc, còn câu dẫn, chữ Nhật và từ
       người viết cố ý viết HOA thì đậm — mắt lướt qua là bắt được ý chính. */
    .ip-text {
      color: var(--ideas-text, inherit);
    }

    .ip-lead,
    .ip-strong {
      font-weight: 700;
      color: var(--ideas-strong, var(--text));
    }

    .ip-jp {
      font-family: var(--font-jp, inherit);
      font-weight: 600;
      color: var(--ideas-strong, var(--text));
    }

    .ip-wrong,
    .ip-right {
      font-family: var(--font-jp, inherit);
      font-weight: 600;
      padding: 0 3px;
      border-radius: 4px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
    }

    .ip-wrong {
      color: var(--danger);
      background: var(--danger-soft);
      text-decoration: line-through;
      text-decoration-thickness: 1px;
    }

    .ip-right {
      color: var(--success);
      background: var(--success-soft);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdeaList {
  readonly items = input.required<string | readonly string[] | null | undefined>();
  readonly single = input<'list' | 'plain'>('list');
  /** Câu tiếng Nhật trích trong lời giải thích có thể viết kèm furigana ({車|くるま}). */
  readonly furigana = input(true);

  protected readonly ideas = computed(() => {
    const items = this.items();
    if (!items) return [];
    return splitAllIdeas(typeof items === 'string' ? [items] : items).map((idea) =>
      emphasize(idea).map((part) => ({ ...part, ruby: part.text.includes('{') })),
    );
  });
}
