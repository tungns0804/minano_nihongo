#!/usr/bin/env node
/**
 * Kiểm tra dữ liệu tab "Luyện thi N3" (src/app/core/n3-exam/).
 *
 * Dữ liệu chép từ ba tài liệu PDF, và đáp án nhiễu do máy chọn — sai thì giao diện vẫn chạy,
 * chỉ là dạy sai hoặc ra câu có hai đáp án đúng. Script soát:
 *
 *  - id mục không trùng, tra lại được theo id (id là khoá ★ và khoá lịch ôn);
 *  - mục nào cũng có chữ, nghĩa, câu ví dụ và lời dịch; cách đọc là kana;
 *  - câu ví dụ không chứa ký hiệu của cú pháp furigana ({ } [ ] |) — câu điền chỗ trống
 *    vẽ qua `RubyText`, ký hiệu lạc vào là vỡ câu;
 *  - mỗi loại có ít nhất một nhóm, nhóm không vượt cỡ;
 *  - MỌI mục ở MỌI dạng bài hợp với nó đều gom đủ ba đáp án nhiễu khác chữ nhau, và không
 *    đáp án nhiễu nào "mâu thuẫn" với đáp án đúng (cùng cách đọc, cùng nghĩa, cùng mẫu);
 *  - chỗ trống của câu điền ngữ pháp nằm đúng trong câu ví dụ.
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
const MARKUP = /[{}[\]|]/;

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
    if (MARKUP.test(item.exampleJp) || MARKUP.test(item.word)) fail(where, `có ký hiệu cú pháp furigana — ${item.exampleJp}`);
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
}
