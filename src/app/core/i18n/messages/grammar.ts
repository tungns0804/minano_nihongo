/** Tab ngữ pháp minano. Quy ước chung: xem `../messages.ts`. */

import type { Entry } from './entry';

export const GRAMMAR_MESSAGES = {
  // Bài ngữ pháp có màn hình riêng chứ không dùng chung với bài từ vựng: nội dung
  // của nó là trang lý thuyết (công thức, bảng biến đổi, các cách dùng) chứ không
  // phải một bảng dữ liệu như ba loại bài kia.
  'grammar.title': { vi: 'Ngữ pháp 皆の日本語', ja: '皆の日本語の文法' },
  'grammar.subtitle': {
    vi: 'Chọn một bài để xem mẫu ngữ pháp kèm giải thích, rồi luyện viết câu theo đúng mẫu đó.',
    ja: 'レッスンを選ぶと文型と解説が表示され、その文型どおりに文を書く練習ができます。',
  },
  'grammar.roadmap': {
    vi: 'Phần ngữ pháp đã phủ trọn 50 bài của 皆の日本語 — bài 1–25 (N5) và bài 26–50 (N4).',
    ja: '文法は『皆の日本語』全50課を収録しています（第1〜25課はN5、第26〜50課はN4）。',
  },
  'grammar.empty': { vi: 'Chưa có bài ngữ pháp nào.', ja: '文法レッスンがまだありません。' },
  'grammar.empty.hint': {
    vi: 'Tạo thư mục data-source/<tên-bài>/ với file grammar.json rồi chạy npm run generate.',
    ja: 'data-source/<レッスン名>/ に grammar.json を置き、npm run generate を実行してください。',
  },
  'grammar.back': { vi: '← Danh sách bài ngữ pháp', ja: '← 文法レッスン一覧' },
  'grammar.contents': { vi: 'Mẫu ngữ pháp trong bài', ja: 'この課の文型' },
  'grammar.exampleCount': { vi: '{count} câu ví dụ', ja: '例文{count}文' },
  'grammar.structure': { vi: 'Công thức', ja: '接続' },
  'grammar.explanation': { vi: 'Giải thích', ja: '解説' },
  'grammar.notes': { vi: 'Lưu ý', ja: '注意' },
  'grammar.usages': { vi: 'Cách dùng', ja: '使い方' },
  'grammar.practice': { vi: 'Luyện viết câu theo mẫu', ja: '文型どおりに書く練習' },
  'grammar.points': { vi: 'Mẫu đem ra luyện (chọn nhiều được)', ja: '練習する文型（複数選択可）' },
  'grammar.points.hint': {
    vi: 'Bỏ chọn bớt để luyện riêng một mẫu.',
    ja: 'チェックを外すと1つの文型だけ練習できます。',
  },
  'grammar.scope.hint': {
    vi: 'Bấm ngôi sao ở các câu ví dụ phía trên để đánh dấu câu hay quên.',
    ja: '上の例文の星印を押して、覚えにくい文に印を付けます。',
  },
  'grammar.option.showHint': { vi: 'Hiện mẫu ngữ pháp kèm câu hỏi', ja: '問題に文型を表示' },
  'grammar.option.diacriticsDisabled': {
    vi: 'Chỉ có tác dụng ở chiều Nhật → Việt, vì đáp án khi đó mới là tiếng Việt',
    ja: '解答がベトナム語になる「日→越」でのみ有効です',
  },
  'grammar.option.showHintHint': {
    vi: 'Tắt đi để tự nhớ ra mẫu phải dùng.',
    ja: 'オフにすると、使う文型を自分で思い出す必要があります。',
  },
  'grammar.answerMode.hint': {
    vi: 'Gõ đáp án: viết lại cả câu theo mẫu — nhớ lâu nhất. Trắc nghiệm: chọn 1 trong 4 câu cùng bài — ôn nhanh khi đã quen mẫu.',
    ja: '入力：文型どおりに文全体を書く（一番定着する）。4択：同じレッスンの4文から選ぶ（文型に慣れたら素早く復習）。',
  },
  'grammar.star': { vi: 'Đánh dấu câu này là chưa nhớ', ja: 'この文を未習得にする' },
  'grammar.recap.pattern': { vi: 'Mẫu ngữ pháp', ja: '文型' },
  'grammar.recap.usage': { vi: 'Cách dùng', ja: '使い方' },
  'grammar.recap.note': { vi: 'Ghi chú', ja: 'メモ' },

  // ── Đọc nhanh: tóm tắt, màu công thức, sơ đồ, kiểm tra nhanh ───────────
  'grammar.quick.title': { vi: 'Tóm tắt 30 giây', ja: '30秒まとめ' },
  'grammar.quick.desc': {
    vi: 'Đọc bảng này trước: mỗi mẫu một công thức và một câu ví dụ. Chỗ nào chưa hiểu thì bấm vào mẫu để xem giải thích đầy đủ.',
    ja: 'まずこの表を読みましょう。文型ごとに接続と例文が一つずつあります。分からないところは文型を押すと詳しい解説へ移動します。',
  },
  'grammar.quick.open': { vi: 'Xem chi tiết ↓', ja: '詳しく ↓' },
  'grammar.quick.warn': { vi: 'Dễ sai', ja: '注意' },
  'grammar.legend.title': { vi: 'Cách đọc màu', ja: '色の見方' },
  'grammar.legend.noun': { vi: 'N danh từ', ja: 'N 名詞' },
  'grammar.legend.verb': { vi: 'V động từ', ja: 'V 動詞' },
  'grammar.legend.adj': { vi: 'A tính từ', ja: 'A 形容詞' },
  'grammar.legend.jp': {
    vi: 'Chữ xanh đậm: phần của mẫu cần nhớ — cũng là phần tô xanh trong câu ví dụ',
    ja: '緑の太字：覚えるべき文型の部分（例文でも同じ色で表示）',
  },
  'grammar.legend.toggle': { vi: 'Tô mẫu trong câu ví dụ', ja: '例文の文型を色付け' },
  'grammar.diagram': { vi: 'Sơ đồ', ja: '図解' },
  'grammar.diagram.subject': { vi: 'chủ ngữ', ja: '主語' },
  'grammar.diagram.self': { vi: 'tự xảy ra', ja: '自然に' },
  'grammar.diagram.now': { vi: 'câu đang học', ja: 'この文型' },
  'grammar.check.title': { vi: 'Kiểm tra nhanh', ja: 'ミニテスト' },
  'grammar.check.desc': {
    vi: 'Chọn phần còn thiếu cho đúng mẫu vừa học.',
    ja: '空欄に入る文型を選びましょう。',
  },
  'grammar.check.question': { vi: 'Câu {n}/{total}', ja: '{n}/{total}問' },
  'grammar.check.right': { vi: 'Đúng rồi!', ja: '正解！' },
  'grammar.check.wrong': { vi: 'Chưa đúng — đáp án là: {answer}', ja: '不正解 — 正解：{answer}' },
  'grammar.check.next': { vi: 'Câu tiếp →', ja: '次へ →' },
  'grammar.check.again': { vi: 'Làm lại', ja: 'もう一度' },
  'grammar.check.score': { vi: 'Đúng {right}/{total} câu', ja: '{total}問中 {right}問正解' },
} as const satisfies Record<string, Entry>;
