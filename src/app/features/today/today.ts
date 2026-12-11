import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ActivityStore } from '../../core/activity/activity-store';
import { GOAL_CHOICES } from '../../core/activity/activity.model';
import { PracticeHistoryStore } from '../../core/activity/practice-history-store';
import {
  DailyTask,
  PathLesson,
  StudyLevel,
  STUDY_LEVELS,
  buildDailyPlan,
  buildStages,
  currentStageIndex,
  minutesLeft,
  nextLesson,
} from '../../core/activity/study-plan';
import { LessonStore } from '../../core/lessons/lesson-store';
import { levelOf } from '../../core/lessons/vocabulary.model';
import { LanguageStore } from '../../core/i18n/language-store';
import { T } from '../../core/i18n/t';
import { MESSAGES, type MessageKey } from '../../core/i18n/messages';
import { NAV_GROUPS, NavGroupId } from '../../core/navigation';
import { PATH, lessonPath } from '../../core/paths';
import { ReviewStore } from '../../core/review/review-store';
import { RecentStore } from '../../core/services/recent-store';
import { TOPIC_CATALOG } from '../../core/topics/topic-catalog.generated';
import { Icon, type IconName } from '../../shared/icon';

/** Một việc trong "Kế hoạch hôm nay". */
interface PlanItem {
  id: string;
  icon: IconName;
  title: string;
  detail: string;
  percent: number;
  done: boolean;
  path: string;
  actionKey: MessageKey;
}

/** Phần bổ trợ của từng chặng — đường dẫn đi kèm, không tính vào phần trăm. */
const STAGE_EXTRAS: Record<StudyLevel, readonly { path: string; labelKey: MessageKey }[]> = {
  N5: [{ path: PATH.kanji, labelKey: 'path.extra.kanji' }],
  N4: [{ path: PATH.n4grammar, labelKey: 'app.sub.n4grammar' }],
  N3: [
    { path: PATH.n3grammar, labelKey: 'app.sub.n3grammar' },
    { path: PATH.n3exam, labelKey: 'app.sub.n3exam' },
    { path: PATH.kanjiOnKun, labelKey: 'app.sub.kanjiOnKun' },
  ],
};

/** Bốn kỹ năng ở cuối trang — mọi nhóm của menu trừ chính trang Hôm nay. */
const SKILL_DESC: Record<Exclude<NavGroupId, 'today'>, MessageKey> = {
  vocab: 'today.skill.vocab.desc',
  grammar: 'today.skill.grammar.desc',
  kanji: 'today.skill.kanji.desc',
  practice: 'today.skill.practice.desc',
};

/**
 * Trang Hôm nay — trang mở đầu của ứng dụng.
 *
 * Trên cùng là CHUỖI NGÀY HỌC và KẾ HOẠCH HÔM NAY: tối đa ba việc CỤ THỂ — ôn mục đến
 * hạn (có trần mỗi ngày), một bài kế tiếp trong lộ trình, luyện lại một bài cũ — mỗi
 * việc có tên bài, số phút ước tính và một nút đi làm ngay. Dưới đó là LỘ TRÌNH
 * N5 → N4 → N3 tính từ tiến độ thật (xem `core/activity/study-plan.ts`). Chuỗi là động lực quay lại mỗi ngày; kế hoạch trả lời "hôm nay làm gì".
 *
 * Trước đây mở app là thấy ngay danh sách 59 bài từ vựng, còn việc nên làm mỗi ngày
 * (ôn các mục đến hạn, học tiếp bài đang dở) nằm rải ở nhiều
 * tab. Trang này gom đúng ba câu trả lời đó lên một màn hình, mỗi khối một nút hành
 * động; danh sách bài vẫn nguyên ở tab Từ vựng.
 *
 * Chỉ ĐỌC dữ liệu của các kho sẵn có (lịch ôn, bài mở gần đây) — không
 * tính lại gì theo cách riêng, nên con số ở đây luôn khớp với trang chi tiết.
 */
@Component({
  selector: 'app-today',
  imports: [RouterLink, Icon, T],
  templateUrl: './today.html',
  styleUrl: './today.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Today {
  protected readonly PATH = PATH;
  private readonly lang = inject(LanguageStore);
  private readonly review = inject(ReviewStore);
  private readonly recentStore = inject(RecentStore);
  private readonly lessonStore = inject(LessonStore);
  private readonly history = inject(PracticeHistoryStore);
  protected readonly activity = inject(ActivityStore);
  protected readonly goalChoices = GOAL_CHOICES;

  protected readonly t = this.lang.t.bind(this.lang);

  protected readonly dueTotal = this.review.dueTotal;

  /** Tên hiện của một bài gần đây: theo ngôn ngữ đang chọn nếu là bài có khoá tên. */
  protected readonly recent = computed(() =>
    this.recentStore.entries().map((entry) => ({
      ...entry,
      label: entry.titleKey && entry.titleKey in MESSAGES ? this.t(entry.titleKey) : entry.title,
    })),
  );

  protected readonly skills = NAV_GROUPS.filter((group) => group.id !== 'today').map((group) => ({
    ...group,
    descKey: SKILL_DESC[group.id as Exclude<NavGroupId, 'today'>],
    // Số chủ đề đọc từ dữ liệu, không viết cứng vào câu: thêm chủ đề là câu tự đúng.
    descParams: { topics: TOPIC_CATALOG.length },
  }));

  // ── Chuỗi ngày & kế hoạch ───────────────────────────────────────────────

  protected readonly streak = this.activity.streak;
  protected readonly goal = this.activity.goal;
  protected readonly answered = computed(() => this.activity.today().answered);
  protected readonly goalPercent = computed(() =>
    Math.min(100, Math.round((this.answered() / this.goal()) * 100)),
  );

  /** Bảy ngày gần nhất kèm tên thứ — vẽ thành dải chấm tròn. */
  protected readonly week = computed(() =>
    this.activity.week().map((day) => ({
      ...day,
      // DayNumber là số ngày từ 1970-01-01 (thứ Năm): +4 ra thứ trong tuần, 0 = Chủ nhật.
      label: `streak.dow.${(day.day + 4) % 7}` as MessageKey,
    })),
  );

  // ── Lộ trình N5 → N4 → N3 ───────────────────────────────────────────────

  /** Bài 皆の日本語 / 耳から N3 có số thứ tự — các bài mà lộ trình đếm. */
  private readonly pathLessons = computed<PathLesson[]>(() =>
    this.lessonStore.summaries().flatMap((summary) => {
      const level = levelOf(summary);
      if (
        (summary.kind !== 'vocabulary' && summary.kind !== 'grammar') ||
        typeof summary.lessonNumber !== 'number' ||
        !level ||
        !STUDY_LEVELS.includes(level as StudyLevel)
      ) {
        return [];
      }
      return [
        {
          id: summary.id,
          name: summary.name,
          path: lessonPath(summary.kind, summary.id),
          kind: summary.kind,
          lessonNumber: summary.lessonNumber,
          level: level as StudyLevel,
          itemCount: summary.itemCount,
        },
      ];
    }),
  );

  protected readonly stages = computed(() => {
    const progress = this.review.progressBySource();
    void this.history.history();
    return buildStages(
      this.pathLessons(),
      (id) => progress.get(id)?.tracked ?? 0,
      (id) => this.history.of(id),
    );
  });
  protected readonly stageIndex = computed(() => currentStageIndex(this.stages()));
  protected readonly next = computed(() =>
    nextLesson(this.stages(), this.recentStore.entries()[0]?.path ?? null),
  );
  protected readonly stageExtras = STAGE_EXTRAS;

  protected paceKey(level: StudyLevel): MessageKey {
    return `path.pace.${level}`;
  }

  /** "≈ 3 tuần" / "≈ 5 ngày" theo nhịp đề xuất. */
  protected timeLeftText(days: number): string {
    return days >= 7
      ? this.t('path.weeksLeft', { count: Math.ceil(days / 7) })
      : this.t('path.daysLeft', { count: days });
  }

  // ── Kế hoạch hôm nay ────────────────────────────────────────────────────

  private readonly tasks = computed<DailyTask[]>(() =>
    buildDailyPlan({
      today: this.history.today(),
      due: this.dueTotal(),
      next: this.next(),
      stages: this.stages(),
    }),
  );
  /** Phút còn lại của những việc chưa xong. */
  protected readonly minutesLeft = computed(() => minutesLeft(this.tasks()));

  protected readonly plan = computed<PlanItem[]>(() =>
    this.tasks().map((task): PlanItem => {
      switch (task.kind) {
        case 'review':
          return {
            id: 'review',
            icon: 'repeat',
            title: task.done
              ? this.t('plan.review.done')
              : this.t('plan.review', { count: task.count }),
            detail: task.done
              ? ''
              : task.rest > 0
                ? this.t('plan.review.detailRest', { minutes: task.minutes, rest: task.rest })
                : this.t('plan.minutes', { minutes: task.minutes }),
            percent: task.done ? 100 : 0,
            done: task.done,
            path: PATH.review,
            actionKey: 'plan.go.review',
          };
        case 'lesson': {
          const { lesson } = task;
          const counted = lesson.kind === 'vocabulary';
          return {
            id: 'lesson',
            icon: 'book',
            title: this.t(
              task.done ? 'plan.lesson.done' : lesson.state === 'started' ? 'plan.lesson.continue' : 'plan.lesson.new',
              { name: lesson.name },
            ),
            detail: counted
              ? this.t('plan.lesson.detailWords', {
                  learned: lesson.learned,
                  total: lesson.itemCount,
                  minutes: task.minutes,
                })
              : this.t('plan.lesson.detail', { minutes: task.minutes }),
            percent: task.done
              ? 100
              : counted && lesson.itemCount > 0
                ? Math.round((lesson.learned / lesson.itemCount) * 100)
                : 0,
            done: task.done,
            path: lesson.path,
            actionKey: lesson.state === 'started' ? 'plan.go.learn' : 'plan.go.start',
          };
        }
        case 'refresh':
          return {
            id: 'refresh',
            icon: 'layers',
            title: this.t(task.done ? 'plan.refresh.done' : 'plan.refresh', { name: task.lesson.name }),
            detail: task.done
              ? ''
              : this.t('plan.refresh.detail', { days: task.daysAgo, minutes: task.minutes }),
            percent: task.done ? 100 : 0,
            done: task.done,
            path: task.lesson.path,
            actionKey: 'plan.go.refresh',
          };
      }
    }),
  );

  protected readonly planDone = computed(() => this.plan().every((item) => item.done));

  /** Việc chưa xong đầu tiên — việc lớn ở đầu trang. Null khi đã xong cả kế hoạch. */
  protected readonly focus = computed(() => this.plan().find((item) => !item.done) ?? null);

  /** Chu vi vòng mục tiêu (r = 52 trong viewBox 120) — độ dài nét vẽ của cả vòng. */
  protected readonly ringLength = 2 * Math.PI * 52;
  /** Phần vòng CHƯA tô: vượt mục tiêu thì vẫn chỉ tô kín một vòng. */
  protected readonly ringOffset = computed(() => this.ringLength * (1 - this.goalPercent() / 100));

  /** Dòng nhắc dưới con số chuỗi, theo trạng thái hôm nay. */
  protected readonly streakHint = computed(() => {
    const remaining = this.activity.remaining();
    switch (this.streak().state) {
      case 'done':
        return this.t('streak.state.done');
      case 'at-risk':
        return this.t('streak.state.atRisk', { count: remaining });
      default:
        return this.t('streak.state.none', { count: remaining });
    }
  });

  setGoal(goal: number): void {
    this.activity.setGoal(goal);
  }

  constructor() {
    this.review.refreshDay();
    this.activity.refreshDay();
    this.history.refreshDay();
    void this.lessonStore.loadIndex();
  }
}
