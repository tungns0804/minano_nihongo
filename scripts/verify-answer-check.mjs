#!/usr/bin/env node
/**
 * Kiểm tra bộ chấm câu dài (`ignorePunctuation`) đúng như dòng chữ app hứa với
 * người học ở màn luyện tập: "Dấu câu và khoảng trắng không tính khi chấm."
 *
 * Vì sao cần một script riêng: sách in dấu lửng ở cuối rất nhiều câu bỏ lửng
 * (「10分だけ……。」 / "chỉ có 10 phút thôi....") và người học sẽ không gõ lại chúng.
 * Dấu lửng còn nằm giữa câu ("Ừ...m") hay giữa con số ("15.000 yên") — mỗi chỗ hỏng
 * một kiểu khác nhau nên chỉ thử một câu là không đủ.
 *
 * Phần cuối quét TOÀN BỘ câu hội thoại và ví dụ ngữ pháp đã sinh ra, nên bài mới
 * thêm vào cũng được kiểm luôn mà không phải viết thêm ca thử.
 *
 * Chạy: npm run verify:answer
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveTsImports } from './script-utils.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

// answer-check.ts import "../lessons/vocabulary-parser" không kèm đuôi file — xem `resolveTsImports`.
resolveTsImports();

const { isAnswerCorrect, isPatternCorrect, acceptedMeaningsOf } = await import(
  pathToFileURL(join(ROOT, 'src', 'app', 'core', 'practice', 'answer-check.ts'))
);
const { parseMarkup, plainText, kanaText } = await import(
  pathToFileURL(join(ROOT, 'src', 'app', 'core', 'translation', 'markup.ts'))
);

// Hai bộ tuỳ chọn y hệt practice-session-store dựng cho câu hội thoại / ngữ pháp.
const JA = { ignoreDiacritics: false, ignoreAllWhitespace: true, ignorePunctuation: true };
const VI = { ignoreDiacritics: false, ignoreAllWhitespace: false, ignorePunctuation: true };

const problems = [];
let checks = 0;

function accepts(answer, typed, options, why) {
  checks++;
  if (!isAnswerCorrect(typed, [answer], options)) {
    problems.push(`${why}\n     đáp án: ${JSON.stringify(answer)}\n     người học gõ: ${JSON.stringify(typed)}`);
  }
}

function rejects(answer, typed, options, why) {
  checks++;
  if (isAnswerCorrect(typed, [answer], options)) {
    problems.push(`${why} — lẽ ra phải chấm SAI\n     đáp án: ${JSON.stringify(answer)}\n     người học gõ: ${JSON.stringify(typed)}`);
  }
}

// ── Dấu ba chấm ───────────────────────────────────────────────────────────
// Ca của bài 33: dấu lửng cuối câu, ở cả hai thứ tiếng.
const ja33 = 'えっ。15,000円ですか。雑誌は 300円だったんですけど……。';
accepts(ja33, 'えっ。15,000円ですか。雑誌は300円だったんですけど。', JA, 'Bỏ dấu lửng cuối câu tiếng Nhật');
accepts(ja33, 'えっ、15000円ですか。雑誌は300円だったんですけど', JA, 'Bỏ luôn cả dấu chấm cuối');
accepts(ja33, 'えっ。15,000円ですか。雑誌は 300円だったんですけど……。', JA, 'Gõ y hệt đáp án');

const vi33 = 'Sao? 15.000 yên ấy à? Quyển tạp chí chỉ có 300 yên thôi mà....';
accepts(vi33, 'Sao? 15.000 yên ấy à? Quyển tạp chí chỉ có 300 yên thôi mà', VI, 'Bỏ dấu lửng cuối câu tiếng Việt');
accepts(vi33, 'Sao? 15.000 yên ấy à? Quyển tạp chí chỉ có 300 yên thôi mà...', VI, 'Gõ 3 chấm thay vì 4');
accepts(vi33, 'Sao 15000 yên ấy à Quyển tạp chí chỉ có 300 yên thôi mà…', VI, 'Bỏ dấu chấm phân cách nghìn');

// Dấu lửng GIỮA câu và GIỮA từ — chỗ xoá dấu câu thành dấu cách sẽ hỏng.
accepts('ちゅうしゃいはん……、どういう 意味ですか。', 'ちゅうしゃいはん、どういう意味ですか。', JA, 'Dấu lửng giữa câu tiếng Nhật');
accepts('Ừ...m, nếu không nhầm thì có quyển sách và cái ô.', 'Ừm, nếu không nhầm thì có quyển sách và cái ô.', VI, 'Dấu lửng chen giữa một từ');
accepts('Ừ...m, nếu không nhầm thì có quyển sách và cái ô.', 'Ừ...m, nếu không nhầm thì có quyển sách và cái ô.', VI, 'Gõ y hệt đáp án có dấu lửng giữa từ');

// Gạch nối trong phiên âm: gõ liền, gõ rời hay gõ đúng gạch đều phải nhận.
const romaji = '"Tachiiri-Kinshi" nghĩa là cấm vào.';
accepts(romaji, 'Tachiiri-Kinshi nghĩa là cấm vào', VI, 'Bỏ ngoặc kép quanh phiên âm');
accepts(romaji, 'Tachiiri Kinshi nghĩa là cấm vào.', VI, 'Gạch nối gõ thành dấu cách');
accepts(romaji, 'TachiiriKinshi nghĩa là cấm vào.', VI, 'Gạch nối gõ liền');

// ── Không được nới tay quá ────────────────────────────────────────────────
// Bỏ dấu câu KHÔNG có nghĩa là bỏ qua chữ sai hay thiếu chữ.
rejects(vi33, 'Sao? 15.000 yên ấy à?', VI, 'Dịch thiếu nửa câu');
rejects(ja33, 'えっ。15,000円ですか。', JA, 'Dịch thiếu nửa câu tiếng Nhật');
rejects('Nhanh lên!', 'Chậm lại!', VI, 'Dịch sai hẳn nghĩa');
rejects('Cửa sổ đóng.', 'Cửa sổ đong.', VI, 'Sai dấu thanh (khi không bật bỏ dấu)');
// Dấu / KHÔNG bị bỏ qua: bài từ vựng dùng nó để ngăn các nghĩa tương đương.
rejects('anh/chị', 'anh chị', VI, 'Dấu / không nằm trong nhóm dấu câu được bỏ qua');

// ── Quét toàn bộ câu đã sinh ra ───────────────────────────────────────────
/**
 * Các kiểu gõ lại một câu mà người học hay dùng — tất cả đều phải được nhận.
 *
 * Bản tiếng Nhật có thêm kiểu "gõ liền": sách in câu có dấu cách để dễ đọc, còn bộ
 * gõ tiếng Nhật thì cho ra câu không dấu cách. Bản tiếng Việt KHÔNG thử kiểu đó —
 * nó không phải cách ai gõ thật, thử vào chỉ khoá cứng thêm hành vi không cần thiết.
 */
function typings(sentence, options) {
  const forms = [
    sentence,
    sentence.replace(/[…‥⋯]+/g, '').replace(/\.{2,}/g, ''), // bỏ hẳn dấu lửng
    sentence.replace(/[…‥⋯]+/g, '...').replace(/\.{3,}/g, '...'), // gõ 3 chấm thường
    sentence.replace(/\s+/g, ' ').trim(), // gộp khoảng trắng thừa
  ];
  if (options === JA) forms.push(sentence.replace(/\s+/g, ''));
  return forms;
}

const lessonsDir = join(ROOT, 'public', 'lessons');
let sentences = 0;

for (const file of readdirSync(lessonsDir).filter((name) => name.endsWith('.json'))) {
  if (file === 'index.json') continue;
  const lesson = JSON.parse(readFileSync(join(lessonsDir, file), 'utf8'));
  const pairs = [];

  for (const line of lesson.lines ?? []) {
    pairs.push([line.japanese, JA], [line.vietnamese, VI]);
  }
  // Khoá đúng là `grammarPoints`. Bản trước đọc `points` — tên trong grammar.json chứ
  // không phải trong file đã sinh — nên suốt một thời gian không câu ví dụ ngữ pháp
  // nào được quét mà vẫn báo OK.
  // Câu tiếng Nhật của ví dụ ngữ pháp viết kèm furigana ({飲|の}みます) nên được chấm
  // theo câu mẫu — thử ở phần "Câu ví dụ ngữ pháp 皆の日本語" phía dưới. Ở đây chỉ còn
  // bản dịch tiếng Việt.
  for (const point of lesson.grammarPoints ?? []) {
    for (const usage of point.usages ?? []) {
      for (const example of usage.examples ?? []) {
        pairs.push([example.vietnamese, VI]);
      }
    }
  }

  for (const [sentence, options] of pairs) {
    if (!sentence) continue;
    sentences++;
    for (const typed of typings(sentence, options)) {
      // Câu chỉ gồm dấu câu thì gõ kiểu nào cũng thành rỗng — không có gì để chấm.
      if (!typed.trim()) continue;
      accepts(sentence, typed, options, `[${file}] gõ lại câu theo kiểu tự nhiên bị chấm sai`);
    }
  }
}

// ── Câu luyện dịch: chấm theo câu mẫu ─────────────────────────────────────
/**
 * Các cách gõ một câu mẫu mà bộ chấm phải nhận: dạng chữ Hán, dạng toàn kana, dạng
 * trộn (chữ Hán xen kana — đúng kiểu bộ gõ cho ra), và mỗi lựa chọn của mỗi [...] ít
 * nhất một lần. Dạng trộn và từng lựa chọn được dựng từ chính câu mẫu, nên câu mới
 * thêm vào cũng được thử mà không phải viết ca thử nào.
 */
function patternForms(source) {
  const nodes = parseMarkup(source);
  const render = (list, pick) =>
    list
      .map((node, index) => {
        if (node.kind === 'text') return node.text;
        if (node.kind === 'ruby') return pick.ruby(node, index);
        return render(node.options[pick.choice(node, index)] ?? [], pick);
      })
      .join('');

  const forms = [plainText(source), kanaText(source)];
  // Chữ Hán và kana xen nhau: nhóm chẵn viết chữ Hán, nhóm lẻ viết kana.
  let rubyIndex = 0;
  forms.push(render(nodes, { ruby: (node) => (rubyIndex++ % 2 ? node.reading : node.base), choice: () => 0 }));
  // Từng lựa chọn của từng [...], các chỗ khác giữ lựa chọn đầu.
  nodes.forEach((node, target) => {
    if (node.kind !== 'choice') return;
    node.options.forEach((_, option) => {
      forms.push(render(nodes, { ruby: (n) => n.base, choice: (n, index) => (index === target ? option : 0) }));
    });
  });
  return [...new Set(forms)].filter((form) => form.trim());
}

/** Nửa đầu của câu — dịch thiếu nửa câu thì phải bị chấm sai. */
function firstHalf(text) {
  const chars = [...text.trim()];
  return chars.slice(0, Math.floor(chars.length / 2)).join('');
}

let translationLines = 0;
for (const file of readdirSync(lessonsDir).filter((name) => name.endsWith('.json'))) {
  if (file === 'index.json') continue;
  const lesson = JSON.parse(readFileSync(join(lessonsDir, file), 'utf8'));

  for (const set of lesson.translationSets ?? []) {
    for (const line of set.lines) {
      translationLines++;
      for (const [patterns, options] of [
        [[line.ja, ...(line.jaAlt ?? [])], JA],
        [[line.vi, ...(line.viAlt ?? [])], VI],
      ]) {
        for (const pattern of patterns) {
          for (const typed of patternForms(pattern)) {
            checks++;
            if (!isPatternCorrect(typed, patterns, options)) {
              problems.push(`[${file}] câu luyện dịch gõ đúng mà bị chấm sai\n     câu mẫu: ${pattern}\n     người học gõ: ${typed}`);
            }
          }
        }
        const half = firstHalf(plainText(patterns[0]));
        checks++;
        if (half && isPatternCorrect(half, patterns, options)) {
          problems.push(`[${file}] dịch thiếu nửa câu mà vẫn được chấm đúng\n     câu mẫu: ${patterns[0]}\n     người học gõ: ${half}`);
        }
      }
    }
  }
}

// ── Câu ví dụ ngữ pháp 皆の日本語: viết kèm furigana, chấm theo câu mẫu ─────────
// Gõ chữ Hán, gõ toàn kana (đúng như câu cũ), gõ lẫn đều phải đúng; thiếu nửa câu thì sai.
let minnaGrammarExamples = 0;
for (const file of readdirSync(lessonsDir).filter((name) => name.endsWith('.json'))) {
  if (file === 'index.json') continue;
  const lesson = JSON.parse(readFileSync(join(lessonsDir, file), 'utf8'));
  for (const point of lesson.grammarPoints ?? []) {
    for (const usage of point.usages ?? []) {
      for (const example of usage.examples ?? []) {
        minnaGrammarExamples++;
        const patterns = [example.japanese];
        for (const typed of [...patternForms(example.japanese), kanaText(example.japanese).replace(/\s+/g, '')]) {
          checks++;
          if (!isPatternCorrect(typed, patterns, JA)) {
            problems.push(`[${file}] câu ví dụ ngữ pháp gõ đúng mà bị chấm sai\n     câu mẫu: ${example.japanese}\n     người học gõ: ${typed}`);
          }
        }
        const half = firstHalf(plainText(example.japanese));
        checks++;
        if ([...half].length > 3 && isPatternCorrect(half, patterns, JA)) {
          problems.push(`[${file}] câu ví dụ ngữ pháp gõ thiếu nửa câu mà vẫn đúng\n     câu mẫu: ${example.japanese}\n     người học gõ: ${half}`);
        }
      }
    }
  }
}

// ── Câu ví dụ của mọi "sách ngữ pháp" (Tổng hợp N4, Tổng hợp N3) ────────────
// Cùng cú pháp câu mẫu với khu Luyện dịch, nên thử đúng các cách gõ như trên: chữ
// Hán, kana, gõ lẫn, từng lựa chọn của mỗi [...] — và gõ thiếu nửa câu phải bị chấm sai.
// Dữ liệu nằm trong mã nguồn chứ không ở public/lessons/, nên nạp thẳng file .ts.
const { loadGrammarBooks } = await import(
  pathToFileURL(join(ROOT, 'src', 'app', 'core', 'exercises', 'grammar-books.ts'))
);
const GRAMMAR_BOOKS = await loadGrammarBooks();
const { flattenN4Examples } = await import(
  pathToFileURL(join(ROOT, 'src', 'app', 'core', 'exercises', 'n4-grammar.model.ts'))
);

let n4Examples = 0;
for (const { example } of GRAMMAR_BOOKS.flatMap((book) => flattenN4Examples(book.sections))) {
  n4Examples++;
  for (const [patterns, options] of [
    [[example.japanese, ...example.japaneseAlt], JA],
    [[example.vietnamese, ...example.vietnameseAlt], VI],
  ]) {
    for (const pattern of patterns) {
      for (const typed of patternForms(pattern)) {
        checks++;
        if (!isPatternCorrect(typed, patterns, options)) {
          problems.push(`[ngữ pháp N4] câu ví dụ gõ đúng mà bị chấm sai\n     câu mẫu: ${pattern}\n     người học gõ: ${typed}`);
        }
      }
    }
    const half = firstHalf(plainText(patterns[0]));
    checks++;
    if (half && isPatternCorrect(half, patterns, options)) {
      problems.push(`[ngữ pháp N4] gõ thiếu nửa câu mà vẫn được chấm đúng\n     câu mẫu: ${patterns[0]}\n     người học gõ: ${half}`);
    }
  }
}

// ── Nghĩa của một từ (cột nghĩa bài từ vựng, nghĩa từ trong khu Kanji) ──────
// Chấm bằng `acceptedMeaningsOf` + `looseMeaning`, y như vocabulary-questions.ts.
const MEANING = { ignoreDiacritics: false, ignoreAllWhitespace: false, looseMeaning: true };
const MEANING_NO_MARKS = { ...MEANING, ignoreDiacritics: true };

function meaningAccepts(meaning, typed, why, options = MEANING) {
  checks++;
  if (!isAnswerCorrect(typed, acceptedMeaningsOf(meaning), options)) {
    problems.push(`[nghĩa từ] ${why}\n     nghĩa: ${JSON.stringify(meaning)}\n     người học gõ: ${JSON.stringify(typed)}`);
  }
}

function meaningRejects(meaning, typed, why) {
  checks++;
  if (isAnswerCorrect(typed, acceptedMeaningsOf(meaning), MEANING)) {
    problems.push(`[nghĩa từ] ${why} — lẽ ra phải chấm SAI\n     nghĩa: ${JSON.stringify(meaning)}\n     người học gõ: ${JSON.stringify(typed)}`);
  }
}

// Phần trong ngoặc: gõ kèm (không cần dấu ngoặc), bỏ đi, hay gõ cả ngoặc đều đúng.
meaningAccepts('Hoàn toàn (không)', 'hoàn toàn không', 'Gõ cả phần trong ngoặc, không gõ dấu ngoặc');
meaningAccepts('Hoàn toàn (không)', 'Hoàn toàn', 'Bỏ phần trong ngoặc');
meaningAccepts('Hoàn toàn (không)', 'Hoàn toàn (không)', 'Gõ y nguyên');
meaningAccepts('(Không) bao giờ/ tuyệt đối không', 'không bao giờ', 'Ngoặc ở đầu một nghĩa');
meaningAccepts('(Không) bao giờ/ tuyệt đối không', 'tuyệt đối không', 'Nghĩa sau dấu /');
meaningAccepts('Rất/ (không) thể nào', 'không thể nào', 'Ngoặc trong nghĩa thứ hai');
meaningAccepts('(Trời) sáng/ (năm) mới bắt đầu', 'năm mới bắt đầu', 'Hai nghĩa đều có ngoặc');
meaningAccepts('Gấp (bao nhiêu) lần', 'gấp bao nhiêu lần', 'Ngoặc ở giữa');
meaningAccepts('Số (số điện thoại, số phòng)', 'số', 'Dấu phẩy TRONG ngoặc không tách nghĩa');
meaningAccepts('Hoàn toàn (không)', 'hoan toan khong', 'Bỏ dấu tiếng Việt khi bật tuỳ chọn', MEANING_NO_MARKS);
meaningAccepts('Mỗi (người, cái)/ từng', 'mỗi người', 'Một mục của danh sách trong ngoặc');
meaningAccepts('Mỗi (người, cái)/ từng', 'mỗi cái', 'Mục còn lại của danh sách trong ngoặc');
meaningAccepts('Mỗi (người, cái)/ từng', 'mỗi', 'Bỏ cả danh sách trong ngoặc');
meaningAccepts('Đứt/ hết (hạn, pin)', 'hết pin', 'Danh sách trong ngoặc ở nghĩa sau dấu /');
meaningRejects('Mỗi (người, cái)/ từng', 'người', 'Chỉ gõ một mục trong ngoặc');
meaningRejects('Hoàn toàn (không)', 'không', 'Chỉ gõ phần chú thích trong ngoặc');
meaningRejects('xem/ nhìn (kính ngữ)', 'kính ngữ', 'Chỉ gõ phần chú thích trong ngoặc');
meaningRejects('Số (số điện thoại, số phòng)', 'số phòng', 'Một mảnh của chú thích');

// Dấu phẩy ngăn các nghĩa tương đương như dấu /.
meaningAccepts('Học sinh, sinh viên', 'sinh viên', 'Nghĩa sau dấu phẩy');
meaningAccepts('Học sinh, sinh viên', 'học sinh sinh viên', 'Gõ cả hai, không dấu phẩy');
meaningAccepts('Nhồi, nhét/ xếp sát', 'nhét', 'Dấu phẩy và dấu / cùng một ô');

// Dấu ~ chỉ là chỗ trống, dấu lửng và gạch nối chỉ là dấu cách.
meaningAccepts('hoàn toàn ~ không', 'hoàn toàn không', 'Dấu ~ giữa nghĩa');
meaningAccepts('～ người', 'người', 'Dấu ～ toàn chiều');
meaningAccepts('Nhân viên công ty ~', 'nhân viên công ty', 'Dấu ~ cuối nghĩa');
meaningAccepts('Cố gắng hết mức/ càng… càng tốt', 'càng càng tốt', 'Dấu lửng');
meaningAccepts('thứ hai - thứ tư - thứ sáu', 'thứ hai, thứ tư, thứ sáu', 'Gạch nối với dấu phẩy là như nhau');
meaningRejects('thứ hai - thứ tư - thứ sáu', 'thứ hai', 'Liệt kê không phải nghĩa tương đương');
meaningRejects('Hoàn toàn (không)', 'hoàn toàn có', 'Sai nghĩa');

// Quét mọi từ của mọi bài từ vựng: gõ y nguyên, gõ bỏ dấu ngoặc, và gõ riêng từng
// nghĩa (tách theo / và ,) đều phải đúng.
const LESSONS_DIR = join(ROOT, 'public', 'lessons');
let vocabWords = 0;
for (const file of readdirSync(LESSONS_DIR)) {
  if (!file.endsWith('.json') || file === 'index.json') continue;
  const lesson = JSON.parse(readFileSync(join(LESSONS_DIR, file), 'utf8'));
  if (lesson.kind !== 'vocabulary') continue;
  for (const word of lesson.words) {
    const meaning = word.vietnamese;
    if (!meaning) continue;
    vocabWords++;
    const why = `[${file}] ${word.japanese}`;
    meaningAccepts(meaning, meaning, `${why}: gõ y nguyên`);
    for (const part of meaning.split(/[/,]/).map((p) => p.trim()).filter(Boolean)) {
      if (/[()（）]/.test(part)) continue; // mảnh bị cắt giữa ngoặc
      meaningAccepts(meaning, part, `${why}: gõ riêng một nghĩa`);
    }
    for (const part of meaning.split('/').map((p) => p.trim()).filter(Boolean)) {
      meaningAccepts(meaning, part.replace(/[()（）]/g, ' ').replace(/\s+/g, ' '), `${why}: gõ kèm phần trong ngoặc`);
    }
    // Ngoặc chứa danh sách ("Mỗi (người, cái)"): thay cả ngoặc bằng từng mục một.
    for (const part of meaning.split('/').map((p) => p.trim()).filter(Boolean)) {
      const group = part.match(/[(（]([^)）]*)[)）]/);
      if (!group || !/[,，]/.test(group[1])) continue;
      for (const item of group[1].split(/[,，]/).map((p) => p.trim()).filter(Boolean)) {
        const typed = part.replace(group[0], ` ${item} `).replace(/[()（）]/g, ' ').replace(/\s+/g, ' ').trim();
        meaningAccepts(meaning, typed, `${why}: gõ một mục trong ngoặc`);
      }
    }
  }
}

if (problems.length > 0) {
  process.stdout.write(`Bo cham cau dai co ${problems.length} cho sai:\n`);
  for (const line of problems) process.stdout.write(`  - ${line}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(
    `OK: dau cau va khoang trang khong lam sai ket qua cham ` +
      `(${checks} luot thu tren ${sentences} cau hoi thoai + ngu phap, ${translationLines} cau luyen dich, ${minnaGrammarExamples} cau vi du ngu phap minano, ` +
      `${n4Examples} cau vi du cua cac sach ngu phap, ${vocabWords} nghia tu vung).\n`,
  );
}
