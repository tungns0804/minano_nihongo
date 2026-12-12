import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LanguageStore } from '../core/i18n/language-store';
import type { MessageKey } from '../core/i18n/messages';
import { T } from '../core/i18n/t';
import type { ContinuePick } from '../core/screens/lesson-browser';

const EYEBROW_KEY: Record<ContinuePick['reason'], MessageKey> = {
  resume: 'home.continue.resume',
  next: 'home.continue.next',
  start: 'home.continue.start',
};

/**
 * Thẻ "Học tiếp" ở đầu tab Từ vựng và tab Ngữ pháp: một bài gợi ý, bấm một lần là vào.
 *
 * Bài nào và vì sao do `ProgressLessonBrowser.continuePick` chọn; thẻ chỉ vẽ. Thanh tiến độ
 * chỉ hiện khi `learned` có nghĩa — bài ngữ pháp đếm theo mẫu còn lịch ôn đếm theo câu,
 * nên bên đó truyền null và thẻ ghi số mẫu thay vào.
 */
@Component({
  selector: 'app-continue-card',
  imports: [RouterLink, T],
  template: `
    <a class="card continue-card" [routerLink]="path()">
      <span class="continue-num" aria-hidden="true">{{ pick().lesson.lessonNumber ?? '•' }}</span>
      <span class="continue-body">
        <span class="continue-eyebrow">{{ t(eyebrowKey()) }}</span>
        <strong class="continue-title">{{ pick().lesson.name }}</strong>
        @if (preview()) {
          <span class="continue-preview jp">{{ preview() }}</span>
        }
        <span class="continue-meta">
          @if (learned() !== null && learned()! > 0) {
            <span class="continue-bar" aria-hidden="true"><span [style.width.%]="percent()"></span></span>
            <span class="small muted continue-count">
              {{ t('progress.learned', { count: learned()!, total: pick().lesson.itemCount }) }}
            </span>
          } @else {
            <span class="badge"><app-t [key]="unitKey()" [params]="{ count: pick().lesson.itemCount }" /></span>
          }
        </span>
      </span>
      <span class="btn btn-primary continue-cta">
        {{ t(pick().reason === 'resume' ? 'home.continue.go' : 'home.continue.begin') }} →
      </span>
    </a>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    .continue-card {
      display: flex;
      align-items: center;
      gap: var(--sp-5);
      height: 100%;
      padding: var(--sp-5);
      color: var(--text);
      text-decoration: none;
      background:
        radial-gradient(120% 140% at 0% 0%, var(--accent-soft) 0%, transparent 60%),
        var(--bg-elevated);
      transition:
        border-color var(--dur) var(--ease),
        box-shadow var(--dur) var(--ease);
    }

    @media (hover: hover) {
      .continue-card:hover {
        border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
        box-shadow: var(--shadow);
        text-decoration: none;
      }
    }

    .continue-num {
      display: grid;
      place-items: center;
      flex-shrink: 0;
      width: 72px;
      height: 72px;
      border-radius: var(--radius-lg);
      background: var(--accent);
      color: var(--accent-text);
      font-family: var(--font-display);
      font-size: var(--fs-2xl);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .continue-body {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .continue-eyebrow {
      font-size: var(--fs-xs);
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--accent);
    }

    .continue-title {
      font-family: var(--font-jp);
      font-size: var(--fs-lg);
    }

    .continue-preview {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--text-muted);
      font-size: var(--fs-sm);
    }

    .continue-meta {
      display: flex;
      align-items: center;
      gap: var(--sp-3);
      margin-top: var(--sp-1);
    }

    .continue-bar {
      flex: 0 1 180px;
      height: 6px;
      border-radius: var(--radius-pill);
      background: var(--bg-subtle);
      overflow: hidden;
    }

    .continue-bar span {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--accent);
    }

    .continue-count {
      font-variant-numeric: tabular-nums;
    }

    .continue-cta {
      flex-shrink: 0;
    }

    @media (max-width: 600px) {
      .continue-card {
        flex-wrap: wrap;
        gap: var(--sp-4);
      }

      .continue-num {
        width: 56px;
        height: 56px;
        font-size: var(--fs-xl);
      }

      .continue-cta {
        width: 100%;
        justify-content: center;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContinueCard {
  private readonly lang = inject(LanguageStore);
  protected readonly t = this.lang.t.bind(this.lang);

  readonly pick = input.required<ContinuePick>();
  readonly path = input.required<string>();
  /** Một dòng gợi bài có gì: từ mẫu (từ vựng) hoặc danh sách mẫu (ngữ pháp). */
  readonly preview = input('');
  /** Số mục đã gặp; null khi không cùng đơn vị với `itemCount` — khi đó không vẽ thanh. */
  readonly learned = input<number | null>(null);
  readonly percent = input(0);
  /** Khoá "{count} từ" / "{count} mẫu ngữ pháp" cho bài chưa có tiến độ. */
  readonly unitKey = input.required<MessageKey>();

  protected readonly eyebrowKey = computed(() => EYEBROW_KEY[this.pick().reason]);
}
