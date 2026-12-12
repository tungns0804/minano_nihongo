import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { LanguageStore } from '../core/i18n/language-store';
import type { StatusFilter as StatusValue, StatusOption } from '../core/screens/lesson-browser';

/**
 * Hàng chip "Tiến độ: Tất cả · Đang học · Chưa học · Đã xong" của tab Từ vựng và Ngữ pháp.
 *
 * Chip nhỏ chứ không phải nút to như hàng cấp độ: đây là bộ lọc phụ, đứng ngay dưới hàng
 * cấp độ mà nặng mắt ngang nó thì hai hàng tranh nhau. Chấm màu trùng màu ô số trên thẻ
 * (`.lesson-card[data-status]` ở `styles/lists.css`) — chọn "Đang học" là biết tìm thẻ nào.
 */
@Component({
  selector: 'app-status-filter',
  host: { role: 'group', '[attr.aria-label]': "t('home.status')" },
  template: `
    <span class="label">{{ t('home.status') }}</span>
    @for (option of options(); track option.value) {
      <button
        type="button"
        class="status-chip"
        [attr.data-status]="option.value"
        [class.is-active]="value() === option.value"
        [attr.aria-pressed]="value() === option.value"
        [disabled]="option.count === 0 && value() !== option.value"
        (click)="changed.emit(option.value)"
      >
        <span class="status-dot" aria-hidden="true"></span>
        {{ t(option.labelKey) }}
        <span class="filter-count">{{ option.count }}</span>
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--sp-2);
      margin-top: calc(-1 * var(--sp-3));
    }

    .label {
      margin-right: var(--sp-1);
    }

    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border: 1px solid var(--border);
      border-radius: var(--radius-pill);
      background: var(--bg-elevated);
      color: var(--text-muted);
      font: inherit;
      font-size: var(--fs-sm);
      font-weight: 600;
      cursor: pointer;
      transition:
        border-color var(--dur) var(--ease),
        background var(--dur) var(--ease),
        color var(--dur) var(--ease);
    }

    .status-chip:hover:not(:disabled) {
      border-color: var(--border-strong);
      color: var(--text);
    }

    .status-chip.is-active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
    }

    .status-chip:disabled {
      opacity: 0.45;
      cursor: default;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .status-chip[data-status='all'] .status-dot {
      display: none;
    }

    .status-chip[data-status='started'] .status-dot {
      box-shadow: inset 0 0 0 2px var(--accent);
    }

    .status-chip[data-status='todo'] .status-dot {
      background: var(--accent-soft);
      box-shadow: inset 0 0 0 1px var(--border-strong);
    }

    .status-chip[data-status='done'] .status-dot {
      background: var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusFilter {
  private readonly lang = inject(LanguageStore);
  protected readonly t = this.lang.t.bind(this.lang);

  readonly options = input.required<StatusOption[]>();
  readonly value = input.required<StatusValue>();
  readonly changed = output<StatusValue>();
}
