#!/usr/bin/env node
/**
 * Kiểm tra lộ trình N5 → N4 → N3 và kế hoạch hôm nay (src/app/core/activity/study-plan.ts).
 *
 * Kế hoạch sai một chút là người học mất tin ngay: gợi ý một bài đã học xong, bắt ôn
 * 300 mục trong một ngày, hay báo "còn 0 tuần" khi còn cả chặng. Mỗi quy tắc ở đầu
 * file model có một ca ở đây.
 *
 * Chạy: npm run verify:plan
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { c, log as print } from './script-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MODEL = join(HERE, '..', 'src', 'app', 'core', 'activity', 'study-plan.ts');
const plan = await import(pathToFileURL(MODEL));
const { buildStages, currentStageIndex, nextLesson, buildDailyPlan, minutesLeft, REVIEW_DAILY_CAP } = plan;

let checks = 0;
const problems = [];
function expect(name, actual, expected) {
  checks++;
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    problems.push(`${name}: mong đợi ${JSON.stringify(expected)}, nhận ${JSON.stringify(actual)}`);
  }
}

const TODAY = 20_000;
const lesson = (kind, n, level, itemCount = 20) => ({
  id: `${kind}-${n}`,
  name: `${kind} ${n}`,
  path: `/${kind}/${n}`,
  kind,
  lessonNumber: n,
  level,
  itemCount,
});
const lessons = [
  lesson('grammar', 1, 'N5'),
  lesson('vocabulary', 1, 'N5'),
  lesson('vocabulary', 2, 'N5'),
  lesson('grammar', 2, 'N5'),
  lesson('vocabulary', 26, 'N4'),
  lesson('vocabulary', 1, 'N3', 50),
];
const practice = (lastDay, days = 1) => ({ sessions: days, questions: 10, correct: 8, days, lastDay });

// Thứ tự: theo số bài, từ vựng trước ngữ pháp.
let stages = buildStages(lessons, () => 0, () => null);
expect('thứ tự trong chặng', stages[0].lessons.map((l) => l.id), ['vocabulary-1', 'grammar-1', 'vocabulary-2', 'grammar-2']);
expect('chưa học gì: chặng N5', currentStageIndex(stages), 0);
expect('số ngày còn lại N5 (4 bài × 1 ngày)', stages[0].daysLeft, 4);
expect('số ngày còn lại N3 (1 bài × 3 ngày)', stages[2].daysLeft, 3);
expect('bài kế tiếp là bài đầu', nextLesson(stages, null)?.id, 'vocabulary-1');

// Từ vựng: phải luyện VÀ gặp đủ 80% từ mới tính là xong.
const learned = { 'vocabulary-1': 16, 'vocabulary-2': 10 };
const history = { 'vocabulary-1': practice(TODAY - 9, 2), 'grammar-1': practice(TODAY - 3), 'vocabulary-2': practice(TODAY) };
stages = buildStages(lessons, (id) => learned[id] ?? 0, (id) => history[id] ?? null);
expect('trạng thái', stages[0].lessons.map((l) => l.state), ['done', 'done', 'started', 'todo']);
expect('đếm xong', [stages[0].done, stages[0].total], [2, 4]);
expect('bài kế tiếp: bài dở đầu tiên', nextLesson(stages, null)?.id, 'vocabulary-2');
expect('bài mở gần nhất chưa xong được ưu tiên', nextLesson(stages, '/grammar/2')?.id, 'grammar-2');
expect('bài mở gần nhất đã xong thì bỏ qua', nextLesson(stages, '/vocabulary/1')?.id, 'vocabulary-2');

// Học nhảy cóc. Thứ tự chặng N5: vocab-1, grammar-1, vocab-2, grammar-2.
// Chỉ grammar-1 đã xong (vocab-1 trước nó chưa học): đi tiếp vocab-2, không quay về vocab-1.
const jumped = buildStages(lessons, () => 0, (id) => (id === 'grammar-1' ? practice(TODAY) : null));
expect('nhảy cóc: đi tiếp sau bài xa nhất đã xong', nextLesson(jumped, null)?.id, 'vocabulary-2');
// Sau bài xa nhất không còn bài chưa học: quay lại bài chưa xong đầu tiên.
const tail = buildStages(lessons, () => 0, (id) => (id === 'grammar-2' ? practice(TODAY) : null));
expect('nhảy cóc tới bài cuối: quay về bài chưa xong đầu', nextLesson(tail, null)?.id, 'vocabulary-1');

// Câu luyện dịch không vào lịch ôn: một lượt trọn là xong, không chờ 80% số câu.
const translation = buildStages([lesson('translation', 3, 'N5')], () => 0, () => practice(TODAY));
expect('bài luyện dịch xong sau một lượt', translation[0].lessons[0]?.state, 'done');

// Kế hoạch hôm nay.
let tasks = buildDailyPlan({ today: TODAY, due: 300, next: nextLesson(stages, null), stages });
expect('ôn: chặn trần mỗi ngày', [tasks[0].count, tasks[0].rest], [REVIEW_DAILY_CAP, 300 - REVIEW_DAILY_CAP]);
expect('bài kế tiếp đã luyện hôm nay thì xong', tasks[1].done, true);
expect('luyện lại: bài lâu nhất ≥ 7 ngày', tasks[2]?.lesson.id, 'vocabulary-1');
expect('phút còn lại = ôn + luyện lại', minutesLeft(tasks), tasks[0].minutes + tasks[2].minutes);

tasks = buildDailyPlan({ today: TODAY, due: 0, next: null, stages: buildStages(lessons, () => 0, () => null) });
expect('không có gì đến hạn: ôn đã xong, không có luyện lại', tasks.map((t) => [t.kind, t.done]), [['review', true]]);

history['vocabulary-1'] = practice(TODAY, 3);
stages = buildStages(lessons, (id) => learned[id] ?? 0, (id) => history[id] ?? null);
tasks = buildDailyPlan({ today: TODAY, due: 5, next: nextLesson(stages, null), stages });
expect('đã luyện lại một bài cũ hôm nay', [tasks[2]?.kind, tasks[2]?.lesson.id, tasks[2]?.done], ['refresh', 'vocabulary-1', true]);

// Xong hết thì vẫn đứng ở chặng cuối, không có bài kế tiếp.
const all = buildStages(lessons, () => 50, () => practice(TODAY - 1));
expect('xong hết: chặng cuối', currentStageIndex(all), 2);
expect('xong hết: không còn bài', nextLesson(all, null), null);

if (problems.length > 0) {
  for (const problem of problems) print(`${c.red}[LOI] ${problem}${c.reset}`);
  process.exitCode = 1;
} else {
  print(`${c.green}OK: lo trinh va ke hoach hom nay dung ca ${checks} truong hop.${c.reset}`);
}
