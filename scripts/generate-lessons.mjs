#!/usr/bin/env node
/**
 * Sinh file JSON bài học từ thư mục `data-source/`.
 *
 *   data-source/<ten-bai>/*.txt|*.csv  ->  public/lessons/<id>.json
 *                                     ->  public/lessons/index.json
 *
 * Cách dùng:
 *   npm run generate            Sinh lại toàn bộ file JSON
 *   npm run generate -- --clean Sinh lại, đồng thời xoá các file .json thừa
 *   npm run generate -- --check Chỉ kiểm tra, không ghi file (dùng cho CI)
 *
 * Mỗi thư mục con của data-source/ là MỘT bài học. Trong thư mục có thể đặt thêm
 * `meta.json` để chỉ định id/tên hiển thị:
 *   { "id": "minano-nihongo-33", "name": "Minna no Nihongo - Bài 33" }
 * Không có meta.json thì id = tên thư mục (đã slug hoá), tên = tên thư mục viết hoa đầu từ.
 * `"listed": false` giữ bài làm nguồn cho chủ đề nhưng không đưa vào index.json.
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { fillMissingHanViet, loadCharHanViet } from './han-viet-compose.mjs';
import { c, log, toFileUrl } from './script-utils.mjs';
import { parseTranslation } from './translation-core.mjs';
import {
  parseConversation,
  parseGrammar,
  parseVerbList,
  parseVocabulary,
  slugify,
  titleFromFolder,
} from './vocab-core.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SOURCE_DIR = join(ROOT, 'data-source');
const OUTPUT_DIR = join(ROOT, 'public', 'lessons');
const INDEX_FILE = join(OUTPUT_DIR, 'index.json');
const VOCAB_EXTENSIONS = new Set(['.txt', '.csv', '.tsv']);

/**
 * Bảng âm Hán Việt của TỪNG CHỮ, nạp một lần cho cả lượt chạy.
 *
 * Dùng để điền cột âm Hán Việt cho những từ có chữ Hán mà nguồn để trống — toàn
 * bộ phần 総まとめ N3, vì sách đó không chú âm. Xem `han-viet-compose.mjs`.
 */
const charHanViet = await loadCharHanViet(ROOT);

/**
 * Chữ Hán hiển thị cho từ mà kho ghi bằng kana (むく → 剥く) — xem `kana-kanji.ts`.
 * `usedKanaKanji` gom các khoá đã khớp để cuối lượt chạy bắt khoá gõ sai.
 */
const { KANA_KANJI } = await import(toFileUrl(join(ROOT, 'src/app/core/lessons/kana-kanji.ts')));
const usedKanaKanji = new Set();

/**
 * Đổi chữ hiển thị SAU khi parser đã băm id, nên id (khoá ★, lịch ôn) không đổi. Cách
 * đọc là chuỗi kana gốc: phát âm dùng lại file cũ, bài gõ vẫn nhận kana.
 */
function applyKanaKanji(words) {
  for (const word of words) {
    const kanji = KANA_KANJI[word.japanese];
    if (!kanji) continue;
    usedKanaKanji.add(word.japanese);
    word.reading = word.reading || word.japanese;
    word.japanese = kanji[0];
    word.hanViet = word.hanViet || kanji[1];
  }
}

const args = new Set(process.argv.slice(2));
const CLEAN = args.has('--clean');
const CHECK_ONLY = args.has('--check');

let failureCount = 0;

function fail(msg) {
  log(`${c.red}[LOI] ${msg}${c.reset}`);
  failureCount++;
  process.exitCode = 1;
}

/** Dòng tổng kết cuối cùng, luôn nói rõ có lỗi hay không. */
function summarize(headline) {
  log();
  if (failureCount === 0) {
    log(`${c.green}OK: ${headline}${c.reset}`);
  } else {
    log(`${c.red}CO ${failureCount} LOI o tren — ${headline}${c.reset}`);
    log(`${c.red}     Cac thu muc bi loi da bi bo qua, hay sua roi chay lai.${c.reset}`);
  }
}

/** Đọc meta.json của một thư mục bài học, trả về {} nếu không có / hỏng. */
function readMeta(folderPath, folderName) {
  const metaPath = join(folderPath, 'meta.json');
  if (!existsSync(metaPath)) return {};
  try {
    const parsed = JSON.parse(readFileSync(metaPath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    fail(`[${folderName}] meta.json không phải JSON hợp lệ: ${error.message}`);
    return {};
  }
}

/**
 * Loại bài học được quyết định DUY NHẤT bởi tên file dữ liệu.
 *
 * Trước đây script đoán loại (mặc định là từ vựng nếu không khớp `verbs.*`), và đó
 * là một cái bẫy im lặng: file `dongtu.txt` chứa 4 cột sẽ bị đọc bằng parser từ
 * vựng, cột nhóm dính luôn vào nghĩa ("về/ trở về,1*") mà không có một cảnh báo
 * nào — vì parser từ vựng chỉ tách ở 2 dấu phẩy đầu nên dòng nào cũng "hợp lệ".
 * Nay tên file không khớp danh sách dưới đây là báo lỗi và dừng, không đoán nữa.
 */
/**
 * Bài NGỮ PHÁP nằm trong file JSON chứ không phải .txt, vì một mẫu ngữ pháp là cả
 * một cụm lồng nhau (công thức, bảng biến đổi, các cách dùng, ví dụ của từng cách
 * dùng) chứ không phải một dòng phẳng. Xem `parseGrammar` trong vocab-core.mjs.
 *
 * Pattern phải KHÔNG khớp `meta.json` — file đó cũng là .json và nằm cùng thư mục.
 */
const GRAMMAR_PATTERN = /^(?:grammar|ngu-?phap)(?:[-_].+)?\.json$/i;
const GRAMMAR_ACCEPTED = 'grammar.json, ngu-phap.json, nguphap.json';

/**
 * Bài LUYỆN DỊCH cũng là JSON, cùng lý do với bài ngữ pháp: mỗi câu mang theo danh
 * sách mẫu ngữ pháp kèm giải thích, không phải một dòng phẳng. Xem `translation-core.mjs`.
 */
const TRANSLATION_PATTERN = /^(?:translation|luyen-?dich)(?:[-_].+)?\.json$/i;
const TRANSLATION_ACCEPTED = 'translation.json, luyen-dich.json';

/** Hai loại bài viết bằng JSON — mỗi thư mục chỉ được một file, không nối nhiều file như .txt. */
const JSON_KINDS = [
  { kind: 'grammar', pattern: GRAMMAR_PATTERN, unit: 'mẫu', field: '"points"' },
  { kind: 'translation', pattern: TRANSLATION_PATTERN, unit: 'bài nhỏ', field: '"sets"' },
];

const FILE_KINDS = [
  {
    kind: 'vocabulary',
    pattern: /^(?:vocabulary|vocab|tu-?vung)(?:[-_].+)?$/i,
    accepted: 'vocabulary.txt, vocab.txt, tu-vung.txt, tuvung.txt',
  },
  {
    kind: 'verb',
    pattern: /^(?:verbs?|dong-?tu)(?:[-_].+)?$/i,
    accepted: 'verbs.txt, verb.txt, dong-tu.txt, dongtu.txt',
  },
  {
    kind: 'conversation',
    pattern: /^(?:conversation|dialog(?:ue)?|hoi-?thoai)(?:[-_].+)?$/i,
    accepted: 'conversation.txt, dialog.txt, hoi-thoai.txt, hoithoai.txt',
  },
];

const ACCEPTED_NAMES = [
  ...FILE_KINDS.map((entry) => entry.accepted),
  GRAMMAR_ACCEPTED,
  TRANSLATION_ACCEPTED,
].join('\n              ');

/**
 * Bảng tra parser theo loại bài. Mỗi hàm trả về { items, issues } đã chuẩn hoá,
 * để phần còn lại của script không cần biết loại bài nào dùng trường gì.
 * Thêm loại bài mới thì khai báo ở đây thay vì rải `kind === '...' ? ... : ...`.
 */
const PARSE_BY_KIND = {
  vocabulary: (text) => {
    const parsed = parseVocabulary(text);
    return { items: parsed.words, issues: parsed.issues };
  },
  verb: (text) => {
    const parsed = parseVerbList(text);
    return { items: parsed.verbs, issues: parsed.issues };
  },
  conversation: (text) => {
    const parsed = parseConversation(text);
    return { items: parsed.lines, issues: parsed.issues };
  },
  grammar: (text) => {
    const parsed = parseGrammar(text);
    return { items: parsed.points, issues: parsed.issues };
  },
};

/** Trả về loại dữ liệu của một file, hoặc null nếu tên file không nhận dạng được. */
function classifyFile(fileName) {
  const stem = fileName.slice(0, fileName.length - extname(fileName).length);
  return FILE_KINDS.find((entry) => entry.pattern.test(stem))?.kind ?? null;
}

/**
 * Đọc các file dữ liệu của một thư mục bài học và xác định loại bài.
 * Một thư mục chỉ được chứa dữ liệu của MỘT loại.
 */
function readSourceFiles(folderPath, folderName) {
  const allFiles = readdirSync(folderPath)
    .filter((name) => statSync(join(folderPath, name)).isFile())
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  const files = allFiles.filter((name) => VOCAB_EXTENSIONS.has(extname(name).toLowerCase()));
  const jsonFiles = JSON_KINDS.flatMap((entry) =>
    allFiles.filter((name) => entry.pattern.test(name)).map((name) => ({ name, entry })),
  );

  if (jsonFiles.length > 0) {
    const kinds = [...new Set(jsonFiles.map((file) => file.entry.kind))];
    if (files.length > 0 || kinds.length > 1) {
      fail(
        `[${folderName}] trộn lẫn hai loại dữ liệu trong cùng một thư mục:\n` +
          `              json: ${jsonFiles.map((file) => file.name).join(', ')}\n` +
          (files.length > 0 ? `              text: ${files.join(', ')}\n` : '') +
          `              Mỗi thư mục là một bài học và chỉ chứa một loại. Hãy tách ra hai thư mục.`,
      );
      return null;
    }
    // Nội dung là JSON nên không nối nhiều file lại được như .txt.
    const { entry } = jsonFiles[0];
    if (jsonFiles.length > 1) {
      fail(
        `[${folderName}] có ${jsonFiles.length} file ${entry.kind} (${jsonFiles.map((file) => file.name).join(', ')}).\n` +
          `              Loại bài này chỉ được có MỘT file JSON — gộp các ${entry.unit} vào cùng mảng ${entry.field}.`,
      );
      return null;
    }
    return {
      files: [jsonFiles[0].name],
      kind: entry.kind,
      content: readFileSync(join(folderPath, jsonFiles[0].name), 'utf8'),
    };
  }

  if (files.length === 0) {
    fail(`[${folderName}] không có file .txt/.csv/.tsv nào, bỏ qua thư mục này`);
    return null;
  }

  const unknown = files.filter((name) => classifyFile(name) === null);
  if (unknown.length > 0) {
    fail(
      `[${folderName}] không biết ${unknown.join(', ')} chứa dữ liệu gì.\n` +
        `              Đặt tên file theo một trong các dạng sau:\n` +
        `              ${ACCEPTED_NAMES}`,
    );
    return null;
  }

  const kinds = [...new Set(files.map((name) => classifyFile(name)))];
  if (kinds.length > 1) {
    const byKind = kinds
      .map((kind) => `${kind}: ${files.filter((n) => classifyFile(n) === kind).join(', ')}`)
      .join('\n              ');
    fail(
      `[${folderName}] trộn lẫn hai loại dữ liệu trong cùng một thư mục:\n` +
        `              ${byKind}\n` +
        `              Mỗi thư mục là một bài học và chỉ chứa một loại. Hãy tách ra hai thư mục.`,
    );
    return null;
  }

  return {
    files,
    kind: kinds[0],
    content: files.map((name) => readFileSync(join(folderPath, name), 'utf8')).join('\n'),
  };
}

/**
 * `meta.kind` không còn quyết định loại bài nữa — chỉ dùng để đối chiếu.
 * Khai báo lệch với tên file là dấu hiệu dữ liệu sai, phải dừng lại.
 */
function checkMetaKind(meta, kind, folderName) {
  if (meta.kind === undefined) return true;
  if (meta.kind === kind) return true;

  fail(
    `[${folderName}] meta.json ghi "kind": "${meta.kind}" nhưng tên file cho thấy đây là ` +
      `bài "${kind}".\n              Loại bài do tên file quyết định — hãy xoá "kind" khỏi ` +
      `meta.json hoặc đổi tên file cho đúng.`,
  );
  return false;
}

/**
 * Chỗ xảy ra lỗi, viết theo đúng loại dữ liệu: bài .txt thì là số dòng, bài ngữ pháp
 * (JSON) thì là đường dẫn trong cây như `points[0].usages[1].examples[2]`.
 */
function issueLocation(issue) {
  return issue.line > 0 ? `dòng ${issue.line}` : issue.path || 'dữ liệu';
}

/**
 * Các cấp độ hợp lệ và khoảng bài của chúng — phải khớp với `JLPT_LEVELS` /
 * `JLPT_RANGE` trong src/app/core/lessons/vocabulary.model.ts.
 *
 * N3 không có khoảng bài: nó học theo 日本語総まとめ (6 tuần × 7 ngày, đánh số lại
 * từ đầu) chứ không theo số bài 皆の日本語.
 */
const JLPT_LEVELS = ['N5', 'N4', 'N3'];
const JLPT_RANGE = { N5: { from: 1, to: 25 }, N4: { from: 26, to: 50 } };

/**
 * Cấp độ khai thẳng trong meta.json.
 *
 * Bài 総まとめ BẮT BUỘC khai `"level": "N3"`. Không khai thì số bài của nó (ngày thứ
 * mấy trong quyển, 1–42) sẽ bị khoảng bài 1–25 của N5 nuốt mất và cả loạt bài N3
 * hiện nhầm sang cấp N5 — sai lặng lẽ, không có gì báo.
 *
 * Bài 皆の日本語 thì không cần khai, cấp vẫn suy ra từ số bài như cũ. Nhưng nếu có
 * khai thì phải khớp với khoảng bài, lệch là lỗi: đó là dấu hiệu đặt sai tên thư mục
 * hoặc chép nhầm meta.json từ bài khác.
 *
 * @returns {{ ok: true, level: string|null } | { ok: false }}
 */
function readMetaLevel(meta, folderName, lessonNumber) {
  if (meta.level === undefined || meta.level === null) return { ok: true, level: null };

  const level = String(meta.level).trim().toUpperCase();
  if (!JLPT_LEVELS.includes(level)) {
    fail(
      `[${folderName}] meta.json ghi "level": "${meta.level}" — chỉ nhận ` +
        `${JLPT_LEVELS.join(', ')}.`,
    );
    return { ok: false };
  }

  const range = JLPT_RANGE[level];
  if (range && lessonNumber !== null && (lessonNumber < range.from || lessonNumber > range.to)) {
    fail(
      `[${folderName}] meta.json ghi "level": "${level}" nhưng đây là bài ${lessonNumber}, ` +
        `mà ${level} gồm bài ${range.from}–${range.to}.
` +
        `              Sửa "level", hoặc khai "lesson" cho đúng số bài.`,
    );
    return { ok: false };
  }

  return { ok: true, level };
}

/**
 * Bài này là bài số mấy trong giáo trình, hoặc null nếu không xác định được.
 *
 * Ưu tiên "lesson" khai báo thẳng trong meta.json; không có thì lấy CỤM SỐ CUỐI CÙNG
 * trong tên thư mục, vì mọi thư mục đều đặt theo kiểu "<chủ đề>-<số bài>":
 * minano-nihongo-33, ngu-phap-minano-26, hoi-thoai-minano-26.
 *
 * Vì sao tính ở bước sinh dữ liệu chứ không để giao diện tự tách chuỗi id: quy ước
 * đặt tên thư mục là chuyện của bước này, và ở đây mới biết chắc thư mục nào là bài
 * có sẵn. Bài người dùng tự nạp không đi qua bước này nên không bao giờ bị gán nhầm
 * số bài — một bài tên "bai-5-cua-toi" mà bị đọc thành bài 5 sẽ hiện sai cấp độ.
 *
 * Thư mục không có số nào (dong-tu-dac-biet) trả về null: nó gom động từ của nhiều
 * bài khác nhau nên không thuộc riêng bài nào.
 */
function lessonNumberOf(folderName, meta) {
  if (typeof meta.lesson === 'number' && Number.isFinite(meta.lesson)) return meta.lesson;
  const matches = String(folderName).match(/[0-9]+/g);
  return matches ? Number(matches[matches.length - 1]) : null;
}

/**
 * Mẫu ngữ pháp của từng bài, để bài luyện dịch tra tên mẫu mà nó khai.
 *
 * Đọc riêng một lượt TRƯỚC khi dựng bài: thư mục xếp theo tên nên `luyen-dich-*` đứng
 * trước `ngu-phap-*`, chờ tới lượt bài ngữ pháp thì bài luyện dịch đã dựng xong rồi.
 * Lỗi của chính bài ngữ pháp không báo ở đây — lượt dựng bài sẽ báo, một lần.
 *
 * @returns {Map<number, {lessonId: string, points: Map<string, {id: string, title: string, structure: string}>}>}
 */
function indexGrammar(folders) {
  const index = new Map();
  for (const folderName of folders) {
    const folderPath = join(SOURCE_DIR, folderName);
    const file = readdirSync(folderPath).find((name) => GRAMMAR_PATTERN.test(name));
    if (!file) continue;

    const meta = readMeta(folderPath, folderName);
    const lessonNumber = lessonNumberOf(folderName, meta);
    if (lessonNumber === null) continue;
    if (index.has(lessonNumber)) {
      fail(`[${folderName}] trùng số bài ${lessonNumber} với một bài ngữ pháp khác — bài luyện dịch không biết tra mẫu ở đâu`);
      continue;
    }

    const { points } = parseGrammar(readFileSync(join(folderPath, file), 'utf8'));
    index.set(lessonNumber, {
      lessonId: slugify(meta.id || folderName),
      points: new Map(
        points.map((point) => [
          point.title,
          { id: point.id, title: point.title, structure: point.structures[0] ?? '' },
        ]),
      ),
    });
  }
  return index;
}

function buildLesson(folderName, grammarIndex) {
  const folderPath = join(SOURCE_DIR, folderName);
  const meta = readMeta(folderPath, folderName);

  const id = slugify(meta.id || folderName);
  if (!id) {
    fail(`[${folderName}] không tạo được id hợp lệ từ tên thư mục`);
    return null;
  }

  const source = readSourceFiles(folderPath, folderName);
  if (!source) return null;

  const kind = source.kind;
  if (!checkMetaKind(meta, kind, folderName)) return null;

  const lessonNumber = lessonNumberOf(folderName, meta);

  // Bài luyện dịch là loại duy nhất cần biết số bài và mẫu ngữ pháp của các bài khác.
  const translation =
    kind === 'translation'
      ? parseTranslation(source.content, { lessonNumber, grammarIndex })
      : null;
  const parsed = translation
    ? { items: translation.sets, issues: translation.issues }
    : PARSE_BY_KIND[kind](source.content);
  const items = parsed.items;
  const issues = parsed.issues;
  // Bài luyện dịch đếm theo CÂU, không theo bài nhỏ: "30 câu" mới là thứ người học nhìn.
  const itemCount = translation
    ? items.reduce((sum, set) => sum + set.lines.length, 0)
    : items.length;

  const errors = issues.filter((i) => i.level === 'error');
  const warnings = issues.filter((i) => i.level === 'warning');

  // Điền âm Hán Việt cho từ CÓ chữ Hán mà nguồn để trống — xem `han-viet-compose.mjs`.
  //
  // Phải làm ở đây, TRƯỚC mọi thứ khác: `items` chính là mảng đem đi ghi JSON ở cuối
  // hàm, và hàm này sửa tại chỗ. Đặt chung vào khối in báo cáo bên dưới thì có ngày
  // ai đó dọn phần log và mang luôn việc điền dữ liệu đi mất.
  const hanViet =
    kind === 'vocabulary'
      ? fillMissingHanViet(items, charHanViet)
      : { filled: 0, missing: [] };
  if (kind === 'vocabulary') applyKanaKanji(items);

  log(`${c.bold}${folderName}${c.reset} ${c.dim}(${source.files.join(', ')})${c.reset}`);
  log(
    `  id: ${c.cyan}${id}${c.reset}   loai: ${c.cyan}${kind}${c.reset}   ` +
      `so muc: ${c.green}${itemCount}${c.reset}`,
  );

  // Con số đáng xem nhất của bài luyện dịch: bao nhiêu câu kéo ngữ pháp bài cũ vào.
  if (translation) {
    const older = [...translation.stats.olderLessons].sort((a, b) => a - b);
    log(
      `  ${c.dim}${items.length} bai nho; ${translation.stats.mixed}/${translation.stats.lines} cau ` +
        `ket hop ngu phap bai truoc${older.length > 0 ? ` (bai ${older.join(', ')})` : ''}${c.reset}`,
    );
  }

  // Cột âm Hán Việt được phép rỗng (xem vocab-core.mjs), nên thiếu nó không còn là
  // lỗi từng dòng nữa. Nhưng "trống" có ba nghĩa rất khác nhau, nên in ra ba dòng
  // khác nhau thay vì gộp thành một con số vô nghĩa:
  //
  //  - đã ghép được    : từ có chữ Hán, nguồn để trống, bảng âm lo được.
  //  - thuần kana      : キッチン, ほうき — không bao giờ có âm. Không phải thiếu sót.
  //  - chưa ghép được  : có chữ Hán mà bảng âm còn thiếu chữ. ĐÂY mới là chỗ đáng đọc.
  if (kind === 'vocabulary') {
    const kana = items.filter((word) => !word.hanViet).length - hanViet.missing.length;

    if (hanViet.filled > 0) log(`  ${c.dim}ghep am Han Viet cho ${hanViet.filled} tu${c.reset}`);
    if (kana > 0) log(`  ${c.dim}${kana}/${items.length} tu thuan kana, khong co am Han Viet${c.reset}`);
    if (hanViet.missing.length > 0) {
      log(
        `  ${c.yellow}${hanViet.missing.length} tu co chu Han nhung chua ghep duoc am: ` +
          `${hanViet.missing.join(' ')}${c.reset}`,
      );
    }
  }

  for (const issue of warnings) {
    log(`  ${c.yellow}[CANH BAO] ${issueLocation(issue)}: ${issue.message}${c.reset}`);
    if (issue.text) log(`    ${c.dim}${issue.text}${c.reset}`);
  }
  for (const issue of errors) {
    fail(`  ${issueLocation(issue)}: ${issue.message}`);
    if (issue.text) log(`    ${c.dim}${issue.text}${c.reset}`);
  }

  if (itemCount === 0) {
    fail(`[${folderName}] không có mục hợp lệ nào`);
    return null;
  }

  if (!meta.name) {
    log(
      `  ${c.dim}(không có meta.json/name — tên hiển thị tự suy ra: ` +
        `"${titleFromFolder(folderName)}")${c.reset}`,
    );
  }

  const levelResult = readMetaLevel(meta, folderName, lessonNumber);
  if (!levelResult.ok) return null;

  return {
    folderName,
    // Thứ tự hiển thị: meta.order nếu có, còn lại xếp sau và sắp theo tên thư mục.
    order: typeof meta.order === 'number' ? meta.order : Number.MAX_SAFE_INTEGER,
    // "listed": false — bài chỉ làm nguồn từ cho chủ đề (xem generate-topics.mjs), không
    // đứng thành một thẻ trong danh sách Từ vựng: một kho phó từ rời rạc không phải
    // "bài" của cấp nào, đặt vào lưới N4 chỉ làm lạc lộ trình.
    listed: meta.listed !== false,
    lesson: {
      id,
      lessonNumber,
      // Bỏ hẳn khoá khi không khai, để file bài học không đầy "level": null.
      ...(levelResult.level ? { level: levelResult.level } : {}),
      name: String(meta.name || titleFromFolder(folderName)).trim(),
      description: meta.description ? String(meta.description).trim() : '',
      kind,
      itemCount,
      // Chỉ trường ứng với loại bài mới có dữ liệu, các trường kia là mảng rỗng.
      words: kind === 'vocabulary' ? items : [],
      verbs: kind === 'verb' ? items : [],
      lines: kind === 'conversation' ? items : [],
      grammarPoints: kind === 'grammar' ? items : [],
      // Bài luyện dịch mang theo tên và công thức của các mẫu nó dùng, chép sẵn từ bài
      // ngữ pháp: mở một bài luyện dịch không phải tải thêm năm bài ngữ pháp chỉ để
      // hiện tên mẫu. Chỉ khai ở bài luyện dịch, bài khác không cần hai khoá này.
      ...(translation ? { translationSets: items, grammarRefs: translation.grammarRefs } : {}),
    },
    fileName: `${id}.json`,
  };
}

/** Số từ mẫu trên thẻ bài từ vựng, xem `preview` trong index.json. */
const PREVIEW_WORDS = 3;

function main() {
  if (!existsSync(SOURCE_DIR)) {
    fail(`Không tìm thấy thư mục nguồn: ${SOURCE_DIR}`);
    log(`${c.dim}Tạo thư mục data-source/<ten-bai>/ rồi đặt file .txt từ vựng vào đó.${c.reset}`);
    return;
  }

  const folders = readdirSync(SOURCE_DIR)
    .filter((name) => statSync(join(SOURCE_DIR, name)).isDirectory())
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  if (folders.length === 0) {
    fail('data-source/ chưa có thư mục bài học nào');
    return;
  }

  log(`${c.bold}Sinh du lieu bai hoc${c.reset} ${c.dim}(${folders.length} thu muc)${c.reset}`);
  log();

  const built = [];
  const usedIds = new Map();
  const grammarIndex = indexGrammar(folders);

  for (const folderName of folders) {
    const result = buildLesson(folderName, grammarIndex);
    log();
    if (!result) continue;

    const previous = usedIds.get(result.lesson.id);
    if (previous) {
      fail(
        `Trùng id "${result.lesson.id}" giữa thư mục "${previous}" và "${folderName}". ` +
          `Dùng meta.json để đặt id khác.`,
      );
      continue;
    }
    usedIds.set(result.lesson.id, folderName);
    built.push(result);
  }

  if (built.length === 0) {
    fail('Không sinh được bài học nào.');
    return;
  }

  // Hai bài trùng tên hiển thị thì ở màn hình kết quả không phân biệt nổi bài nào.
  const byName = new Map();
  for (const item of built) {
    const key = item.lesson.name.toLowerCase();
    byName.set(key, [...(byName.get(key) ?? []), item.folderName]);
  }
  for (const [, folders] of byName) {
    if (folders.length > 1) {
      log(
        `${c.yellow}[CANH BAO] cac thu muc ${folders.join(', ')} dung chung mot ten hien thi. ` +
          `Dat "name" khac nhau trong meta.json de phan biet.${c.reset}`,
      );
    }
  }

  // Bài có meta.order lên trước theo thứ tự đó; còn lại xếp theo tên thư mục.
  built.sort(
    (a, b) =>
      a.order - b.order || a.folderName.localeCompare(b.folderName, 'en', { numeric: true }),
  );

  const index = {
    generatedAt: new Date().toISOString(),
    lessons: built.filter(({ listed }) => listed).map(({ lesson, fileName }) => ({
      id: lesson.id,
      name: lesson.name,
      description: lesson.description,
      kind: lesson.kind,
      itemCount: lesson.itemCount,
      // Bỏ hẳn khoá khi không xác định được, để index.json không đầy "lessonNumber": null.
      ...(lesson.lessonNumber === null ? {} : { lessonNumber: lesson.lessonNumber }),
      ...(lesson.level ? { level: lesson.level } : {}),
      // Vài từ đầu của bài từ vựng, để thẻ ở trang danh sách nói được bài có gì và ô tìm
      // khớp được theo từ: "Bài 29" không cho biết gì, "ドアが開きます · …" thì có. Chỉ
      // lấy ba từ để index.json không phình theo cả kho từ.
      ...(lesson.kind === 'vocabulary' && lesson.words.length > 0
        ? { preview: lesson.words.slice(0, PREVIEW_WORDS).map((word) => word.japanese) }
        : {}),
      file: fileName,
    })),
  };

  const total = index.lessons.reduce((sum, l) => sum + l.itemCount, 0);

  const unusedKanji = Object.keys(KANA_KANJI).filter((key) => !usedKanaKanji.has(key));
  if (unusedKanji.length > 0) {
    fail(
      `KANA_KANJI co ${unusedKanji.length} khoa khong khop tu nao trong kho: ${unusedKanji.join(' ')}\n` +
        '      Khoa phai viet DUNG NHU trong data-source/ (kana).',
    );
  }

  if (CHECK_ONLY) {
    log(`${c.dim}--check: chi kiem tra, khong ghi file.${c.reset}`);
    summarize(`${built.length} bai hoc hop le, tong ${total} muc.`);
    return;
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });

  for (const { lesson, fileName } of built) {
    writeFileSync(join(OUTPUT_DIR, fileName), `${JSON.stringify(lesson, null, 2)}\n`, 'utf8');
  }
  writeFileSync(INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`, 'utf8');

  const expected = new Set([...built.map((b) => b.fileName), 'index.json']);
  const orphans = readdirSync(OUTPUT_DIR).filter(
    (name) => extname(name).toLowerCase() === '.json' && !expected.has(name),
  );

  for (const orphan of orphans) {
    if (CLEAN) {
      rmSync(join(OUTPUT_DIR, orphan));
      log(`${c.yellow}- da xoa file thua: lessons/${orphan}${c.reset}`);
    } else {
      log(
        `${c.yellow}[CANH BAO] lessons/${orphan} khong con thu muc nguon tuong ung ` +
          `(chay "npm run generate -- --clean" de xoa)${c.reset}`,
      );
    }
  }

  summarize(
    `da ghi ${built.length} file bai hoc + index.json vao public/lessons/ (tong ${total} muc).`,
  );
}

main();
