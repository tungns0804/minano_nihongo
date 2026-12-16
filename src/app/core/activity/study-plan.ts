/**
 * Lộ trình N5 → N4 → N3 và kế hoạch hôm nay, tính từ TIẾN ĐỘ THẬT trong app — toán
 * thuần, không đụng tới Angular.
 *
 * Tab "Tiến độ N3" cũ đi từ một NGÀY THI cố định và 259 buổi lấy từ mục lục sách:
 * con số "phải học 2,7 buổi/ngày" đúng trên giấy nhưng không bám vào việc người học
 * thật sự làm trong app. Ở đây làm ngược lại: nhìn các bài đã luyện, đặt người học
 * vào đúng chặng, rồi chỉ ra MỘT bài kế tiếp và số tuần còn lại theo một nhịp vừa
 * sức (1 bài 皆の日本語 mỗi 2 ngày, 1 bài 耳から N3 mỗi 3 ngày).
 *
 * Mỗi chặng chỉ đếm các bài có số thứ tự trong giáo trình — phần bổ trợ (ngữ pháp N4
 * theo bậc, Kanji N3…) là đường dẫn đi kèm, không tính vào phần trăm, vì
 * chúng không có đơn vị "bài" để đếm cho công bằng.
 */

import type { DayNumber } from './day';
import type { LessonPractice } from './practice-history.model';

export type StudyLevel = 'N5' | 'N4' | 'N3';
export const STUDY_LEVELS: readonly StudyLevel[] = ['N5', 'N4', 'N3'];

/** Bài trong lộ trình — trích từ `LessonSummary`, kèm đường dẫn mở bài. */
export interface PathLesson {
  id: string;
  name: string;
  path: string;
  kind: 'vocabulary' | 'grammar';
  lessonNumber: number;
  level: StudyLevel;
  itemCount: number;
}

export type LessonState = 'done' | 'started' | 'todo';

export interface StagedLesson extends PathLesson {
  state: LessonState;
  /** Số mục đã vào lịch ôn (đã từng trả lời), không vượt `itemCount`. */
  learned: number;
  practice: LessonPractice | null;
}

export interface StudyStage {
  level: StudyLevel;
  lessons: StagedLesson[];
  done: number;
  total: number;
  /** Số ngày còn lại theo nhịp đề xuất, tính trên các bài chưa xong. */
  daysLeft: number;
}

/** Một bài 皆の日本語 (từ vựng + ngữ pháp) mỗi 2 ngày; một bài 耳から N3 (50 từ) mỗi 3 ngày. */
export const DAYS_PER_LESSON: Record<StudyLevel, Record<PathLesson['kind'], number>> = {
  N5: { vocabulary: 1, grammar: 1 },
  N4: { vocabulary: 1, grammar: 1 },
  N3: { vocabulary: 3, grammar: 3 },
};

/** Bài từ vựng được tính là "xong" khi đã luyện ít nhất một lượt VÀ đã gặp ngần này phần từ. */
export const LEARNED_RATIO = 0.8;

/** Loại bài xong sau một lượt luyện trọn, xem `lessonState`. */
const ONE_SESSION_KINDS: ReadonlySet<string> = new Set(['grammar', 'translation', 'conversation']);

export function lessonState(
  lesson: { kind: string; itemCount: number },
  learned: number,
  practice: LessonPractice | null,
): LessonState {
  if (!practice && learned === 0) return 'todo';
  if (!practice) return 'started';
  // Một lượt luyện trọn là xong với các bài mà lịch ôn không đếm cùng đơn vị: bài ngữ
  // pháp đếm theo mẫu còn lịch ôn theo câu ví dụ; câu luyện dịch không vào lịch ôn
  // (`reviewPrefix` trả null), nên chờ "80% số câu" là chờ mãi.
  if (ONE_SESSION_KINDS.has(lesson.kind)) return 'done';
  return learned >= Math.ceil(lesson.itemCount * LEARNED_RATIO) ? 'done' : 'started';
}

export function buildStages(
  lessons: readonly PathLesson[],
  learnedOf: (id: string) => number,
  practiceOf: (id: string) => LessonPractice | null,
): StudyStage[] {
  return STUDY_LEVELS.map((level) => {
    const staged = lessons
      .filter((lesson) => lesson.level === level)
      // Học theo số bài; trong một bài thì từ vựng trước, ngữ pháp sau.
      .sort((a, b) => a.lessonNumber - b.lessonNumber || (a.kind === 'vocabulary' ? -1 : 1))
      .map((lesson) => {
        const learned = Math.min(learnedOf(lesson.id), lesson.itemCount);
        const practice = practiceOf(lesson.id);
        return { ...lesson, learned, practice, state: lessonState(lesson, learned, practice) };
      });
    const remaining = staged.filter((lesson) => lesson.state !== 'done');
    return {
      level,
      lessons: staged,
      done: staged.length - remaining.length,
      total: staged.length,
      daysLeft: remaining.reduce((sum, lesson) => sum + DAYS_PER_LESSON[level][lesson.kind], 0),
    };
  });
}

/** Chặng đang học: chặng đầu tiên còn bài chưa xong; xong hết thì là chặng cuối. */
export function currentStageIndex(stages: readonly StudyStage[]): number {
  const index = stages.findIndex((stage) => stage.total > 0 && stage.done < stage.total);
  return index === -1 ? stages.length - 1 : index;
}

/**
 * Bài kế tiếp: bài đang mở dở (bài mở gần nhất, nếu nó thuộc lộ trình và chưa xong),
 * không thì bài đang học dở đầu tiên của chặng hiện tại, không thì bài chưa học ngay sau
 * bài xa nhất đã xong. Học nhảy cóc cũng được — lộ trình không bắt quay lại, nó chỉ gợi
 * ý: học tới Bài 3 thì gợi ý Bài 4, không kéo về Bài 1. Cùng thứ tự với thẻ "Học tiếp"
 * ở tab Từ vựng (`ProgressLessonBrowser.continuePick`).
 */
export function nextLesson(stages: readonly StudyStage[], recentPath: string | null): StagedLesson | null {
  const all = stages.flatMap((stage) => stage.lessons);
  const recent = recentPath ? all.find((lesson) => lesson.path === recentPath) : undefined;
  if (recent && recent.state !== 'done') return recent;
  const lessons = stages[currentStageIndex(stages)]?.lessons ?? [];
  const started = lessons.find((lesson) => lesson.state === 'started');
  if (started) return started;
  let furthest = -1;
  lessons.forEach((lesson, index) => {
    if (lesson.state === 'done') furthest = index;
  });
  return (
    lessons.slice(furthest + 1).find((lesson) => lesson.state === 'todo') ??
    lessons.find((lesson) => lesson.state !== 'done') ??
    null
  );
}

// --- Kế hoạch hôm nay ------------------------------------------------------

/** Ôn nhiều nhất ngần này mục một ngày — dồn 300 mục thì chia ra, không bắt làm một lần. */
export const REVIEW_DAILY_CAP = 60;
/** Giây cho một mục ôn / một câu luyện bài — để đổi ra phút. */
export const SECONDS_PER_REVIEW = 8;
export const SECONDS_PER_QUESTION = 18;
/** Một lượt luyện mặc định 10 câu (xem `practiceConfig`). */
export const QUESTIONS_PER_SESSION = 10;
/** Bài lâu ngần này ngày chưa luyện thì đưa vào mục "luyện lại". */
export const REFRESH_AFTER_DAYS = 7;

export const minutesFor = (count: number, secondsEach: number): number =>
  Math.max(1, Math.ceil((count * secondsEach) / 60));

export type DailyTask =
  | { kind: 'review'; count: number; rest: number; minutes: number; done: boolean }
  | { kind: 'lesson'; lesson: StagedLesson; minutes: number; done: boolean }
  | { kind: 'refresh'; lesson: StagedLesson; daysAgo: number; minutes: number; done: boolean };

export interface DailyPlanInput {
  today: DayNumber;
  due: number;
  next: StagedLesson | null;
  stages: readonly StudyStage[];
}

export function buildDailyPlan({ today, due, next, stages }: DailyPlanInput): DailyTask[] {
  const tasks: DailyTask[] = [];
  const sessionMinutes = minutesFor(QUESTIONS_PER_SESSION, SECONDS_PER_QUESTION);

  // 1. Ôn trước: mục đến hạn hôm nay mà bỏ qua thì mai thành gấp đôi.
  const count = Math.min(due, REVIEW_DAILY_CAP);
  tasks.push({
    kind: 'review',
    count,
    rest: due - count,
    minutes: count > 0 ? minutesFor(count, SECONDS_PER_REVIEW) : 0,
    done: due === 0,
  });

  // 2. Một bài trong lộ trình. Đã luyện hôm nay thì coi như xong việc của hôm nay —
  //    dù bài chưa đủ 80% từ, ngày mai nó vẫn là bài kế tiếp.
  if (next) {
    tasks.push({
      kind: 'lesson',
      lesson: next,
      minutes: sessionMinutes,
      done: next.practice?.lastDay === today,
    });
  }

  // 3. Luyện lại một bài cũ: đã có bài cũ được luyện lại hôm nay thì việc này xong;
  //    không thì gợi ý bài lâu chưa động tới nhất.
  const practiced = stages
    .flatMap((stage) => stage.lessons)
    .filter((lesson) => lesson.practice && lesson.id !== next?.id);
  const refreshedToday = practiced.find(
    (lesson) => lesson.practice!.lastDay === today && lesson.practice!.days > 1,
  );
  if (refreshedToday) {
    tasks.push({ kind: 'refresh', lesson: refreshedToday, daysAgo: 0, minutes: sessionMinutes, done: true });
  } else {
    const stalest = practiced
      .map((lesson) => ({ lesson, daysAgo: today - lesson.practice!.lastDay }))
      .filter((item) => item.daysAgo >= REFRESH_AFTER_DAYS)
      .sort((a, b) => b.daysAgo - a.daysAgo)[0];
    if (stalest) {
      tasks.push({ kind: 'refresh', ...stalest, minutes: sessionMinutes, done: false });
    }
  }

  return tasks;
}

/** Tổng phút của những việc CHƯA xong — "còn khoảng 12 phút". */
export function minutesLeft(tasks: readonly DailyTask[]): number {
  return tasks.filter((task) => !task.done).reduce((sum, task) => sum + task.minutes, 0);
}
