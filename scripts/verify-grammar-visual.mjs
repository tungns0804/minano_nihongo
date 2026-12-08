#!/usr/bin/env node
/**
 * Kiểm tra phần "đọc nhanh" của trang bài ngữ pháp trên đủ 50 bài 皆の日本語:
 *
 *  - công thức tô màu (`core/japanese/grammar-structure.ts`): ghép các mảnh lại phải ra
 *    đúng công thức gốc — mất chữ là mất nội dung bài;
 *  - phần mẫu tô trong câu ví dụ (`core/japanese/grammar-marks.ts`): đủ nhiều câu được tô,
 *    và không tô nhầm vào đuôi một động từ khác (きます trong 行きます);
 *  - "Kiểm tra nhanh" (`core/lessons/grammar-check.ts`): đáp án có trong lựa chọn, lựa chọn
 *    không trùng nhau, không có cặp dùng thay nhau được (に / へ);
 *  - sơ đồ (`core/lessons/grammar-diagrams.ts`): mỗi sơ đồ gắn vào một mẫu CÓ THẬT — đổi
 *    tiêu đề mẫu trong grammar.json mà quên sửa sơ đồ thì sơ đồ lặng lẽ biến mất.
 *
 * Chạy: npm run verify:grammar-visual
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { c, log, resolveTsImports } from './script-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const CORE = join(ROOT, 'src', 'app', 'core');

resolveTsImports();

const load = (...path) => import(pathToFileURL(join(CORE, ...path)).href);
const { structureTokens } = await load('japanese', 'grammar-structure.ts');
const { grammarMarks, blankOut } = await load('japanese', 'grammar-marks.ts');
const { grammarCheck } = await load('lessons', 'grammar-check.ts');
const { GRAMMAR_DIAGRAMS } = await load('lessons', 'grammar-diagrams.ts');
const { plainText } = await load('translation', 'markup.ts');

const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

/** Tỉ lệ câu ví dụ tối thiểu phải tô được mẫu. Hiện ~87%; câu còn lại phần lớn là câu đáp trong hội thoại. */
const MIN_MARKED = 0.85;

const lessons = new Map();
for (let n = 1; n <= 50; n++) {
  const id = `ngu-phap-minano-${n}`;
  const file = join(ROOT, 'data-source', id, 'grammar.json');
  if (!existsSync(file)) continue;
  const points = JSON.parse(readFileSync(file, 'utf8')).points.map((point, index) => ({
    id: `p${index}`,
    title: point.title,
    summary: point.summary ?? '',
    structures: point.structures ?? [],
    explanation: point.explanation ?? [],
    notes: point.notes ?? [],
    tables: point.tables ?? [],
    usages: (point.usages ?? []).map((usage, u) => ({
      id: `u${u}`,
      title: usage.title,
      detail: usage.detail ?? '',
      examples: usage.examples.map((example, e) => ({ id: `${index}-${u}-${e}`, reading: '', note: '', ...example })),
    })),
  }));
  lessons.set(id, points);
}

let examples = 0;
let marked = 0;
let checks = 0;
let checkPoints = 0;
const order = (items) => [...items];

for (const [lessonId, points] of lessons) {
  for (const point of points) {
    const where = `${lessonId} · ${point.title}`;

    for (const structure of point.structures) {
      const joined = structureTokens(structure).map((token) => token.text).join('');
      if (joined !== structure) fail(where, `tô màu công thức làm mất chữ: "${structure}" → "${joined}"`);
    }

    for (const usage of point.usages) {
      for (const example of usage.examples) {
        examples++;
        const text = plainText(example.japanese);
        const ranges = grammarMarks(example.japanese, point.structures);
        if (ranges.length > 0) marked++;
        for (const { start, end } of ranges) {
          if (start < 0 || end > text.length || start >= end) fail(where, `khúc tô ngoài câu: ${start}-${end} trong "${text}"`);
          // Động từ kana của công thức không được tô dính sau chữ Hán (きます trong 行きます).
          const piece = text.slice(start, end);
          if (/^[ぁ-ゟ]+(ます|ません|ました)$/.test(piece) && /[一-鿿々]/.test(text[start - 1] ?? '')) {
            fail(where, `tô nhầm đuôi động từ "${piece}" trong "${text}"`);
          }
        }
        const blank = blankOut(example.japanese, point.structures);
        if (blank && plainText(blank.complete.replace(/[〈〉]/g, '')) !== text) {
          fail(where, `câu đã điền khác câu gốc: "${blank.complete}"`);
        }
      }
    }

    const questions = grammarCheck(point, points, order);
    if (questions.length > 0) checkPoints++;
    for (const question of questions) {
      checks++;
      if (!question.choices.includes(question.answer)) fail(where, `đáp án "${question.answer}" không có trong lựa chọn`);
      if (new Set(question.choices).size !== question.choices.length) fail(where, `lựa chọn trùng: ${question.choices.join(' / ')}`);
      if (question.choices.includes('に') && question.choices.includes('へ')) fail(where, 'に và へ cùng một câu hỏi');
    }
  }
}

let diagrams = 0;
for (const [lessonId, byTitle] of Object.entries(GRAMMAR_DIAGRAMS)) {
  const points = lessons.get(lessonId);
  if (!points) {
    fail(lessonId, 'sơ đồ gắn vào bài không có');
    continue;
  }
  for (const [title, diagram] of Object.entries(byTitle)) {
    diagrams++;
    if (!points.some((point) => point.title === title)) fail(lessonId, `sơ đồ gắn vào mẫu không có: "${title}"`);
    const rows = diagram.rows ?? diagram.steps ?? diagram.zones ?? [];
    if (rows.length === 0) fail(lessonId, `sơ đồ "${title}" trống`);
    if (diagram.active !== undefined && !(diagram.active >= 0 && diagram.active < rows.length)) {
      fail(lessonId, `sơ đồ "${title}" tô dòng ${diagram.active} không có`);
    }
  }
}

const ratio = examples ? marked / examples : 0;
if (ratio < MIN_MARKED) {
  fail('tô mẫu', `chỉ ${marked}/${examples} câu ví dụ tô được mẫu (${(ratio * 100).toFixed(1)}%, cần ≥ ${MIN_MARKED * 100}%)`);
}

log(`${c.bold}Kiem tra phan doc nhanh cua bai ngu phap${c.reset}`);
if (problems.length > 0) {
  for (const problem of problems.slice(0, 60)) log(`${c.red}[LOI] ${problem}${c.reset}`);
  log(`${c.red}${problems.length} loi.${c.reset}`);
  process.exitCode = 1;
} else {
  const points = [...lessons.values()].reduce((sum, list) => sum + list.length, 0);
  log(`${c.green}OK: ${lessons.size} bai, ${points} mau.${c.reset}`);
  log(`Cau vi du to duoc mau: ${marked}/${examples} (${(ratio * 100).toFixed(1)}%)`);
  log(`Mau co "Kiem tra nhanh": ${checkPoints}/${points} (${checks} cau)`);
  log(`So do: ${diagrams}`);
}
