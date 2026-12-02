#!/usr/bin/env node
/**
 * Kiểm tra quy tắc "câu sai quay lại ngay trong phiên" (src/app/core/practice/retry-queue.ts).
 * Mỗi quy tắc ở đầu file model có một ca ở đây.
 *
 * Chạy: npm run verify:retry
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { c, log as print } from './script-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MODEL = join(HERE, '..', 'src', 'app', 'core', 'practice', 'retry-queue.ts');
const { MAX_RETRIES, RETRY_GAP, insertAt, retryPosition, shouldRetry } = await import(pathToFileURL(MODEL));

let checks = 0;
const problems = [];
function expect(name, actual, expected) {
  checks++;
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    problems.push(`${name}: mong đợi ${JSON.stringify(expected)}, nhận ${JSON.stringify(actual)}`);
  }
}

// 1. Chỉ câu lộ đáp án mới quay lại.
expect('lộ đáp án', shouldRetry('revealed', 0), true);
expect('đúng (kể cả sau khi sai)', shouldRetry('correct', 0), false);
expect('chưa chấm', shouldRetry('pending', 0), false);

// 2. Cách RETRY_GAP câu; gần cuối thì xếp cuối.
expect('giữa phiên', retryPosition(2, 10), 2 + 1 + RETRY_GAP);
expect('gần cuối', retryPosition(8, 10), 10);
expect('câu cuối', retryPosition(9, 10), 10);

// 3. Quay lại nhiều nhất MAX_RETRIES lần.
expect('lần cuối được quay lại', shouldRetry('revealed', MAX_RETRIES - 1), true);
expect('hết lượt quay lại', shouldRetry('revealed', MAX_RETRIES), false);

// 4. Chèn không sửa mảng cũ.
const list = ['a', 'b', 'c'];
expect('chèn giữa', insertAt(list, 1, 'x'), ['a', 'x', 'b', 'c']);
expect('chèn cuối', insertAt(list, 3, 'x'), ['a', 'b', 'c', 'x']);
expect('mảng cũ giữ nguyên', list, ['a', 'b', 'c']);

if (problems.length > 0) {
  for (const problem of problems) print(`${c.red}[LOI] ${problem}${c.reset}`);
  process.exitCode = 1;
} else {
  print(`${c.green}OK: cau sai quay lai dung ca ${checks} truong hop.${c.reset}`);
}
