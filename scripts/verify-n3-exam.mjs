#!/usr/bin/env node
/**
 * Kiểm tra dữ liệu tab "Luyện thi N3" (src/app/core/n3-exam/).
 *
 * Dữ liệu chép từ ba tài liệu PDF, và đáp án nhiễu do máy chọn — sai thì giao diện vẫn chạy,
 * chỉ là dạy sai hoặc ra câu có hai đáp án đúng. Script soát:
 *
 *  - id mục không trùng, tra lại được theo id (id là khoá ★ và khoá lịch ôn);
 *  - mục nào cũng có chữ, nghĩa, câu ví dụ và lời dịch; cách đọc là kana;
 *  - câu ví dụ, từ và nghĩa không chứa ký hiệu của cú pháp furigana ({ } [ ] | 〈 〉) — câu
 *    điền chỗ trống và câu ví dụ trên đề vẽ qua `RubyText`, ký hiệu lạc vào là vỡ câu;
 *  - mỗi loại có ít nhất một nhóm, nhóm không vượt cỡ;
 *  - MỌI mục ở MỌI dạng bài hợp với nó đều gom đủ ba đáp án nhiễu khác chữ nhau, và không
 *    đáp án nhiễu nào "mâu thuẫn" với đáp án đúng (cùng cách đọc, cùng nghĩa, cùng mẫu);
 *  - chỗ trống của câu điền ngữ pháp nằm đúng trong câu ví dụ;
 *  - gợi ý nhớ (`n3-memory.ts`): âm Hán Việt cả từ chỉ ghép khi đủ âm từng chữ, danh sách
 *    "dễ nhầm" không chứa chính từ đang học, không lặp một từ ở hai danh sách;
 *  - bảng tiến độ (`n3-progress.ts`): khoá thẻ trùng khoá lịch ôn ghi thật, số ngày "tới
 *    lúc thuộc" khớp đúng lịch `schedule()`, nhịp học và ngày dự kiến tính đúng.
 *
 * Chạy: npm run verify:n3-exam
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { c, log, resolveTsImports } from './script-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

// n3-exam.ts import "./n3-exam.data" không kèm đuôi file.
resolveTsImports();

const {
  N3_PARTS,
  N3_ITEMS,
  N3_CATEGORIES,
  N3_GROUP_SIZE,
  N3_PART_MODES,
  itemFitsMode,
  n3Conflicts,
  n3DistractorPool,
  n3ItemById,
} = await import(pathToFileURL(join(ROOT, 'src', 'app', 'core', 'n3-exam', 'n3-exam.ts')));

const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

const KANA_ONLY = /^[぀-ゟ゠-ヿー]+$/;
// 〈〉 là dấu gạch chân của `RubyText`: câu ví dụ, từ và nghĩa đều có thể được vẽ qua nó.
const MARKUP = /[{}[\]|〈〉]/;

/** Giá trị đáp án của một mục theo dạng bài — cùng bảng với `n3-exam-questions.ts`. */
const ANSWER = {
  'n3k-reading': (item) => item.reading,
  'n3k-writing': (item) => item.word,
  'n3k-meaning': (item) => item.meaning,
  'n3v-meaning': (item) => item.meaning,
  'n3v-word': (item) => item.word,
  'n3v-reading': (item) => item.reading,
  'n3g-blank': (item) => item.word,
  'n3g-meaning': (item) => item.meaning,
  'n3g-pattern': (item) => item.word,
};

const ids = new Set();
const modeCounts = {};
let total = 0;

for (const part of N3_PARTS) {
  for (const item of N3_ITEMS[part]) {
    total++;
    const where = item.id;
    if (ids.has(item.id)) fail(where, 'trùng id');
    ids.add(item.id);
    if (n3ItemById(item.id) !== item) fail(where, 'không tra lại được theo id (phiên Ôn tập sẽ bỏ mất mục này)');

    for (const field of ['word', 'meaning', 'exampleJp', 'exampleVi']) {
      if (!item[field]?.trim()) fail(where, `thiếu ${field}`);
    }
    if ([item.exampleJp, item.word, item.meaning].some((text) => MARKUP.test(text))) {
      fail(where, `có ký hiệu cú pháp furigana — ${item.word} / ${item.meaning} / ${item.exampleJp}`);
    }
    // Mẫu nào cũng phải có lời giảng; từ thì không (lời giảng chỉ dựng cho Ngữ pháp).
    if (part === 'grammar' ? !item.explain?.trim() : item.explain) fail(where, 'lời giảng (explain) sai phần');
    if (part !== 'grammar') {
      if (!item.reading) fail(where, 'thiếu cách đọc');
      else if (!KANA_ONLY.test(item.reading)) fail(where, `cách đọc không phải kana — ${item.reading}`);
    }
    if (part === 'kanji' && !/[一-鿿々]/.test(item.word)) fail(where, `phần Kanji mà từ không có chữ Hán — ${item.word}`);

    if (item.blank) {
      const { before, target, after } = item.blank;
      if (before + target + after !== item.exampleJp) fail(where, 'chỗ trống không khớp câu ví dụ');
    }

    for (const mode of N3_PART_MODES[part]) {
      if (!itemFitsMode(item, mode)) continue;
      modeCounts[mode] = (modeCounts[mode] ?? 0) + 1;
      const answer = ANSWER[mode];
      const correct = answer(item);
      const { near, far } = n3DistractorPool(item, mode);
      const pool = [...near, ...far];
      for (const other of pool) {
        if (n3Conflicts(item, other)) fail(where, `${mode}: đáp án nhiễu ${other.id} mâu thuẫn với đáp án đúng`);
      }
      const values = new Set(pool.map(answer).filter((value) => value && value !== correct));
      if (values.size < 3) fail(where, `${mode}: chỉ gom được ${values.size} đáp án nhiễu`);
    }
  }

  for (const category of N3_CATEGORIES[part]) {
    if (category.groups.length === 0) fail(`${part}/${category.id}`, 'loại không có nhóm nào');
    for (const group of category.groups) {
      if (group.items.length === 0 || group.items.length > N3_GROUP_SIZE) {
        fail(`${part}/${category.id}`, `nhóm ${group.index} có ${group.items.length} mục`);
      }
    }
  }
}

// ── Tiến độ ──────────────────────────────────────────────────────────────

const { DAYS_TO_MASTER, daysToFinish, daysToMasterFrom, n3CardKey, paceOf, progressOf, recordStarted } =
  await import(pathToFileURL(join(ROOT, 'src', 'app', 'core', 'n3-exam', 'n3-progress.ts')));
const { MASTERED_STAGE, reviewRefOf, schedule } = await import(
  pathToFileURL(join(ROOT, 'src', 'app', 'core', 'review', 'review.model.ts'))
);

const expect = (where, actual, wanted) => {
  if (actual !== wanted) fail(`tien do/${where}`, `được ${actual}, cần ${wanted}`);
};

// Khoá bảng tiến độ đọc phải đúng khoá phiên luyện ghi, không thì bảng mãi 0.
for (const part of N3_PARTS) {
  const item = N3_ITEMS[part][0];
  const ref = reviewRefOf(
    { lessonKind: 'exercise', lessonId: 'luyen-thi-n3', answerMode: 'choice', exercise: 'luyen-thi-n3', exerciseMode: N3_PART_MODES[part][0] },
    item.id,
  );
  expect(`khoa ${part}`, n3CardKey(item), ref?.key);
}

// Học lần đầu ngày 0, ôn đúng hạn và đúng ngay: ngày thành "đã thuộc" phải là DAYS_TO_MASTER.
{
  let day = 0;
  let card = schedule(null, 'good', day, 'x');
  while (card.stage < MASTERED_STAGE) {
    // Còn lại tính từ hôm nay = chờ tới hạn + phần của các nấc sau — phải khớp lịch thật.
    expect(`con lai o nac ${card.stage}`, card.due - day + daysToMasterFrom(card.stage), DAYS_TO_MASTER - day);
    day = card.due;
    card = schedule(card, 'good', day, 'x');
  }
  expect('ngay thuoc', day, DAYS_TO_MASTER);
}

{
  const items = N3_ITEMS.kanji.slice(0, 4);
  const today = 100;
  const cards = {
    [n3CardKey(items[0])]: { stage: MASTERED_STAGE, due: 130, lapses: 0, streak: 4, last: 90, source: 'x' },
    [n3CardKey(items[1])]: { stage: 1, due: 102, lapses: 0, streak: 1, last: 99, source: 'x' },
    [n3CardKey(items[2])]: { stage: 0, due: 99, lapses: 1, streak: 0, last: 98, source: 'x' },
  };
  const progress = progressOf(items, (key) => cards[key] ?? null, today);
  expect('mastered', progress.mastered, 1);
  expect('learning', progress.learning, 2);
  expect('due', progress.due, 1);
  // Mục nấc 1 hẹn ngày 102: còn 2 ngày chờ + 3 + 7.
  expect('daysToMaster', progress.daysToMaster, 12);
  expect('chua co nhip', daysToFinish(progress, null), null);
  // Còn 1 mục mới, nhịp 1/ngày: 1 + 11 = 12, bằng mục đang học chậm nhất.
  expect('ngay xong', daysToFinish(progress, 1), 12);

  let log = recordStarted({}, 90, { kanji: 10, vocab: 0, grammar: 0 });
  expect('mot ngay chua do duoc', paceOf(log, 90, 'kanji'), null);
  log = recordStarted(log, 95, { kanji: 30, vocab: 5, grammar: 0 });
  log = recordStarted(log, 100, { kanji: 50, vocab: 5, grammar: 0 });
  expect('nhip kanji', paceOf(log, 100, 'kanji'), 4);
  expect('nhip tong', paceOf(log, 100, null), 4.5);
  // Bỏ tab ba tuần: không còn ngày nào trong cửa sổ 14 ngày, mốc là ngày gần nhất (100).
  log = recordStarted(log, 120, { kanji: 60, vocab: 5, grammar: 0 });
  expect('nhip sau khi nghi', paceOf(log, 120, 'kanji'), 0.5);
}

// ── Gợi ý nhớ ────────────────────────────────────────────────────────────

const { n3MemoryTip, kanjiTipText } = await import(
  pathToFileURL(join(ROOT, 'src', 'app', 'core', 'n3-exam', 'n3-memory.ts'))
);

let tipCount = 0;
for (const part of N3_PARTS) {
  for (const item of N3_ITEMS[part]) {
    const where = `goi y/${item.id}`;
    const tip = n3MemoryTip(item);
    // Âm cả từ chỉ có khi đủ âm từng chữ — thiếu một chữ mà vẫn ghép là dạy sai âm.
    if (tip.hanViet && tip.kanji.some((k) => !k.hanViet)) fail(where, `âm cả từ "${tip.hanViet}" mà có chữ thiếu âm`);
    if (tip.hanViet && tip.hanViet.split(' ').length !== tip.kanji.length) fail(where, 'âm cả từ lệch số chữ Hán');
    if (part === 'grammar' && (tip.hanViet || tip.sameReading.length || tip.sameKanji.length)) {
      fail(where, 'mẫu ngữ pháp có âm cả từ / cùng cách đọc / cùng chữ Hán');
    }
    const related = [...tip.sameReading, ...tip.similar, ...tip.sameKanji];
    if (related.some((other) => other.word === item.word)) fail(where, 'gợi ý "dễ nhầm" chứa chính từ đang học');
    if (new Set(related.map((other) => other.word)).size !== related.length) fail(where, 'một từ hiện ở hai danh sách');
    for (const other of tip.sameReading) if (other.reading !== item.reading) fail(where, `${other.id} không cùng cách đọc`);
    if (related.length > 0 || tip.kanji.length > 0) tipCount++;
  }
}

// Mẫu: dòng chiết tự của 規則 lấy đúng bảng chiết tự của khu Bộ thủ.
{
  const sample = N3_ITEMS.kanji.find((item) => item.word === '規則');
  const tip = sample && n3MemoryTip(sample);
  expect('goi y 規則', tip?.hanViet, 'QUY TẮC');
  expect('chiet tu 規', tip && kanjiTipText(tip.kanji[0]), '規 QUY = 夫 PHU + 見 KIẾN');
}

log(`${c.bold}Kiem tra Luyen thi N3${c.reset}`);
if (problems.length > 0) {
  for (const problem of problems.slice(0, 60)) log(`${c.red}[LOI] ${problem}${c.reset}`);
  log(`${c.red}${problems.length} loi.${c.reset}`);
  process.exitCode = 1;
} else {
  const counts = N3_PARTS.map((part) => `${part} ${N3_ITEMS[part].length}`).join(', ');
  const modes = Object.entries(modeCounts).map(([mode, count]) => `${mode} ${count}`).join(', ');
  log(`${c.green}OK: ${total} muc (${counts}).${c.reset}`);
  log(`${c.dim ?? ''}So cau moi dang bai: ${modes}${c.reset}`);
  log(`${c.dim ?? ''}Muc co goi y nho: ${tipCount}/${total}${c.reset}`);
}
