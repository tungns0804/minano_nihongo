import { ChangeDetectionStrategy, Component, Injectable, computed, inject, input, signal } from '@angular/core';

import { PracticeHistoryStore } from '../core/activity/practice-history-store';
import {
  FAMILIARITY_STEPS,
  accuracyPercent,
  daysSince,
  familiarity,
} from '../core/activity/practice-history.model';
import { LanguageStore } from '../core/i18n/language-store';
import type { MessageKey } from '../core/i18n/messages';
import { readJson, writeJson } from '../core/services/local-storage';
import { Icon } from './icon';

const STORAGE_KEY = 'jp-practice:setup-more-open';

/** Quá ngần này ngày chưa luyện lại thì "gần nhất" chuyển màu nhắc ôn. */
export const STALE_AFTER_DAYS = 7;

/** "hôm nay" / "hôm qua" / "5 ngày trước" — dùng chung cho khung thiết lập và thẻ bài. */
export function lastPracticedText(t: LanguageStore['t'], ago: number): string {
  if (ago === 0) return t('lesson.setup.when.today');
  if (ago === 1) return t('lesson.setup.when.yesterday');
  return t('lesson.setup.when.daysAgo', { count: ago });
}

/**
 * Phần "Tuỳ chỉnh thêm" đang mở hay đóng — MỘT lựa chọn cho mọi khung thiết lập.
 * Người hay chỉnh số câu, cách trả lời thì mở một lần là mọi bài đều mở sẵn; người
 * chỉ bấm Bắt đầu thì không bao giờ phải thấy chúng.
 */
@Injectable({ providedIn: 'root' })
export class SetupMorePreference {
  private readonly openRef = signal(readJson<unknown>(STORAGE_KEY, false) === true);
  readonly open = this.openRef.asReadonly();

  set(open: boolean): void {
    if (open === this.openRef()) return;
    this.openRef.set(open);
    writeJson(STORAGE_KEY, open);
  }
}

/**
 * Khung "Thiết lập luyện tập" hai tầng, dùng chung cho mọi màn hình có nút Bắt đầu.
 *
 * Trước đây mỗi màn hình tự dựng một khung với năm sáu nhóm lựa chọn xếp dọc: muốn
 * luyện nhanh vẫn phải lướt qua phạm vi, chiều hỏi, cách trả lời, số câu, cụm câu và
 * ba công tắc. Giờ khung chia làm ba vùng chiếu nội dung:
 *
 *  - nội dung mặc định: tiêu đề và các lựa chọn QUYẾT ĐỊNH học cái gì (phạm vi, chiều
 *    hỏi, dạng bài…) — luôn hiện;
 *  - `[setupAdvanced]`: các lựa chọn chỉnh CÁCH học (cách trả lời, số câu, tuỳ chọn) —
 *    gập trong "Tuỳ chỉnh thêm", mặc định đóng, nhớ chung cho mọi khung;
 *  - `[setupActions]`: dòng tóm tắt + nút Bắt đầu và các cảnh báo — luôn hiện, nên
 *    lựa chọn đang gập vẫn đọc được trong dòng tóm tắt.
 *
 * Giữ nguyên lớp `.setup` / `.field` / `.start-bar` của style dùng chung: nội dung
 * chiếu vào là con TRỰC TIẾP của `.setup` (ng-content và ng-container không sinh thẻ),
 * nên mọi luật `.setup > .field` vẫn khớp như trước.
 *
 * Màn hình nào cần cuộn tới khung thì đặt class lên chính thẻ này
 * (`<app-practice-setup class="practice-card">`).
 *
 * Truyền `historyId` (id bài, như `PracticeConfig.lessonId`) thì dưới nút Bắt đầu có
 * thêm ô "Đã luyện N lượt · gần nhất: hôm qua" kèm thang độ quen năm chấm (theo số ngày
 * đã luyện) và tỉ lệ đúng cộng dồn — người học hỏi đúng câu đó mỗi lần mở bài. Trang Ôn tập không truyền: nó không phải một bài.
 */
@Component({
  selector: 'app-practice-setup',
  imports: [Icon],
  template: `
    <section class="card">
      <div class="card-body stack setup">
        <ng-content />

        <details class="setup-more" [open]="more.open()" (toggle)="onToggle($event)">
          <summary class="setup-more-toggle">
            <span class="setup-more-title">{{ t('lesson.setup.more') }}</span>
            <span class="setup-more-hint">{{ t(moreHintKey()) }}</span>
          </summary>
          <div class="stack setup setup-more-body">
            <ng-content select="[setupAdvanced]" />
          </div>
        </details>

        <ng-content select="[setupActions]" />

        @if (historyId()) {
          @if (record(); as r) {
            <div class="setup-history">
              <span class="sh-count" aria-hidden="true">
                <app-icon name="repeat" />
                <strong>{{ r.sessions }}</strong>
              </span>
              <div class="sh-body">
                <p class="sh-title">
                  <strong>{{ t('lesson.setup.history.title', { count: r.sessions }) }}</strong>
                  <span class="sh-when" [attr.data-tone]="whenTone()">
                    {{ t('lesson.setup.history.last', { when: whenText() }) }}
                  </span>
                </p>
                <p class="sh-meta">
                  <span class="sh-level" role="img" [attr.aria-label]="levelAria()">
                    <span class="sh-dots" aria-hidden="true">
                      @for (step of steps; track step) {
                        <span class="sh-dot" [class.is-on]="step <= level()"></span>
                      }
                    </span>
                    <span aria-hidden="true">{{ levelLabel() }}</span>
                  </span>
                  <span class="sh-numbers">
                    {{
                      t('lesson.setup.history.meta', {
                        days: r.days,
                        questions: r.questions,
                        accuracy: accuracy(),
                      })
                    }}
                  </span>
                </p>
              </div>
            </div>
          } @else {
            <p class="setup-history is-empty">
              <app-icon name="repeat" />
              <span>{{ t('lesson.setup.historyNone') }}</span>
            </p>
          }
        }
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    /* Số lượt đã luyện: một ô số lớn bên trái, hai dòng chữ bên phải.
       Trước đây là một câu dài màu mờ — số lượt chìm giữa số câu, số ngày và ngày gần
       nhất, người học phải đọc hết câu mới thấy con số mình cần. */
    .setup-history {
      display: flex;
      align-items: center;
      gap: var(--sp-3);
      margin: 0;
      padding: var(--sp-2) var(--sp-3);
      border-radius: var(--radius);
      background: var(--accent-soft);
      font-variant-numeric: tabular-nums;
    }

    .sh-count {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-width: 52px;
      justify-content: center;
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      background: var(--bg-elevated);
      color: var(--accent);
      font-size: var(--fs-xl);
      line-height: 1;
    }

    .sh-count app-icon {
      font-size: var(--fs-sm);
    }

    .sh-body {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sh-title,
    .sh-meta {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px var(--sp-2);
    }

    .sh-title {
      color: var(--text);
      font-size: var(--fs-sm);
    }

    .sh-when {
      color: var(--text-muted);
    }

    .sh-when[data-tone='today'] {
      color: var(--accent);
      font-weight: 600;
    }

    .sh-when[data-tone='stale'] {
      color: var(--warning);
      font-weight: 600;
    }

    .sh-meta {
      color: var(--text-muted);
      font-size: var(--fs-xs);
    }

    .sh-level {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--text);
      font-weight: 600;
    }

    .sh-dots {
      display: inline-flex;
      gap: 3px;
    }

    .sh-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--bg-inset);
    }

    .sh-dot.is-on {
      background: var(--accent);
    }

    .setup-history.is-empty {
      gap: var(--sp-2);
      padding: var(--sp-2) var(--sp-3);
      border: 1px dashed var(--bg-inset);
      background: transparent;
      color: var(--text-faint);
      font-size: var(--fs-sm);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeSetup {
  protected readonly more = inject(SetupMorePreference);
  private readonly lang = inject(LanguageStore);
  protected readonly t = this.lang.t.bind(this.lang);

  /** Dòng nhỏ cạnh "Tuỳ chỉnh thêm", kể những gì đang gập bên trong. */
  readonly moreHintKey = input<MessageKey>('lesson.setup.moreHint');
  /** Id bài để đếm lượt đã luyện; null thì không hiện dòng đó. */
  readonly historyId = input<string | null>(null);

  private readonly history = inject(PracticeHistoryStore);
  protected readonly record = computed(() => this.history.of(this.historyId()));

  protected readonly steps = Array.from({ length: FAMILIARITY_STEPS }, (_, i) => i + 1);

  private readonly ago = computed(() => {
    const record = this.record();
    return record ? daysSince(record, this.history.today()) : 0;
  });
  protected readonly whenText = computed(() => lastPracticedText(this.t, this.ago()));
  /** Hôm nay thì xanh (đã ôn), lâu rồi thì vàng (nên ôn lại). */
  protected readonly whenTone = computed(() =>
    this.ago() === 0 ? 'today' : this.ago() >= STALE_AFTER_DAYS ? 'stale' : null,
  );

  protected readonly level = computed(() => {
    const record = this.record();
    return record ? familiarity(record) : 0;
  });
  protected readonly levelLabel = computed(() =>
    this.t(`lesson.setup.level.${this.level() || 1}` as MessageKey),
  );
  protected readonly levelAria = computed(() =>
    this.t('lesson.setup.levelAria', {
      level: this.level(),
      total: FAMILIARITY_STEPS,
      label: this.levelLabel(),
    }),
  );
  protected readonly accuracy = computed(() => {
    const record = this.record();
    return record ? accuracyPercent(record) : 0;
  });

  constructor() {
    this.history.refreshDay();
  }

  protected onToggle(event: Event): void {
    this.more.set((event.target as HTMLDetailsElement).open);
  }
}
