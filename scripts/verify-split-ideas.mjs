#!/usr/bin/env node
/**
 * Kiểm tra cách tách đoạn giải thích thành từng ý (src/app/core/utils/split-ideas.ts).
 *
 * Tách sai là hỏng câu ví dụ: cắt giữa 「…。」 hay sau "v.v." thì người học thấy nửa
 * câu tiếng Nhật treo lơ lửng ở một gạch đầu dòng. Mỗi quy tắc ở đầu file có một ca ở đây.
 *
 * Chạy: npm run verify:ideas
 */

import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { c, log as print } from './script-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MODULE = join(HERE, '..', 'src', 'app', 'core', 'utils', 'split-ideas.ts');
const { emphasize, splitIdeas, splitAllIdeas } = await import(pathToFileURL(MODULE));

let checks = 0;
const problems = [];
function expect(name, actual, expected) {
  checks++;
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    problems.push(`${name}: mong đợi ${JSON.stringify(expected)}, nhận ${JSON.stringify(actual)}`);
  }
}

expect('một câu giữ nguyên', splitIdeas('Hai vế phải CÙNG một chủ ngữ.'), ['Hai vế phải CÙNG một chủ ngữ.']);
expect(
  'hai câu thành hai ý',
  splitIdeas('Hai vế phải CÙNG một chủ ngữ. Hai người làm hai việc thì không dùng mẫu này.'),
  ['Hai vế phải CÙNG một chủ ngữ.', 'Hai người làm hai việc thì không dùng mẫu này.'],
);
expect(
  'dấu ; tách ý và viết hoa ý sau',
  splitIdeas('なります là biến đổi tự nhiên; します là có người làm.'),
  ['なります là biến đổi tự nhiên', 'します là có người làm.'],
);
expect(
  'ý sau dấu ; bắt đầu bằng chữ thường được viết hoa',
  splitIdeas('Câu A đúng; còn câu B thì sai.'),
  ['Câu A đúng', 'Còn câu B thì sai.'],
);
expect(
  'không cắt trong 「」',
  splitIdeas('Nói 「はい。 そうです。」 khi đồng ý.'),
  ['Nói 「はい。 そうです。」 khi đồng ý.'],
);
expect('không cắt trong ngoặc', splitIdeas('Dùng で (ví dụ; nơi làm) để chỉ nơi.'), ['Dùng で (ví dụ; nơi làm) để chỉ nơi.']);
expect('không cắt sau v.v.', splitIdeas('Các từ まいにち, よく v.v. Đi với ています.'), ['Các từ まいにち, よく v.v. Đi với ています.']);
expect('câu sau chữ thường không cắt', splitIdeas('Chia như Aな. rồi thêm です.'), ['Chia như Aな. rồi thêm です.']);
expect(
  'câu mở bằng × được tách',
  splitIdeas('Không dùng cho sự thật hiển nhiên. ×わたしは ナムなんです。'),
  ['Không dùng cho sự thật hiển nhiên.', '×わたしは ナムなんです。'],
);
expect('dấu hai chấm liệt kê giữ nguyên', splitIdeas('Ba dạng: A, B, C.'), ['Ba dạng: A, B, C.']);
expect('chuỗi rỗng', splitIdeas('   '), []);
expect('nhiều đoạn', splitAllIdeas(['A một. B hai.', 'C ba.']), ['A một.', 'B hai.', 'C ba.']);

// --- Nhấn đậm ---
const joined = (text) => emphasize(text).map((p) => p.text).join('');
const kinds = (text) => emphasize(text).map((p) => `${p.kind}:${p.text}`);
for (const text of [
  'Mẹo nhớ: vế có đuôi ～します luôn là tha động từ.',
  'Không dùng: ×わたしは ナムなんです。→ ○わたしは ナムです。',
  'Trợ từ に đánh dấu nơi TỒN TẠI.',
  '×わたしは ナムなんです。',
]) {
  expect(`ghép lại đủ chữ: ${text}`, joined(text), text);
}
expect('câu dẫn và chữ Nhật', kinds('Mẹo nhớ: đuôi ～します là tha.'), [
  'lead:Mẹo nhớ:',
  'text: đuôi ',
  'jp:～します',
  'text: là tha.',
]);
expect('chữ hoa được nhấn', kinds('Trợ từ に chỉ nơi TỒN TẠI.'), [
  'text:Trợ từ ',
  'jp:に',
  'text: chỉ nơi ',
  'strong:TỒN TẠI',
  'text:.',
]);
expect('câu sai / câu đúng', kinds('Sai: ×わたしは ナムなんです。→ ○わたしは ナムです。'), [
  'lead:Sai:',
  'text: ',
  'wrong:×わたしは ナムなんです。',
  'text:→ ',
  'right:○わたしは ナムです。',
]);
expect('cả ý là câu sai', kinds('×わたしは ナムなんです。'), ['wrong:×わたしは ナムなんです。']);
expect('cụm 「」 là một mẩu', kinds('Nói 「はい、そうです」 nhé.'), ['text:Nói ', 'jp:「はい、そうです」', 'text: nhé.']);

if (problems.length > 0) {
  for (const problem of problems) print(`${c.red}[LOI] ${problem}${c.reset}`);
  process.exitCode = 1;
} else {
  print(`${c.green}OK: tach y dung ca ${checks} truong hop.${c.reset}`);
}
