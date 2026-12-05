/** Tab "Luyện thi N3" của nhóm Luyện tập (`core/n3-exam/`). Quy ước chung: xem `../messages.ts`. */

import type { Entry } from './entry';

export const N3EXAM_MESSAGES = {
  'n3exam.name': { vi: 'Luyện thi JLPT N3', ja: 'JLPT N3 対策' },
  'n3exam.desc': {
    vi: 'Kanji, từ vựng và ngữ pháp đã xuất hiện trong đề JLPT N3 (2010 – 2026). Chọn một phần, rồi học từng nhóm {size} mục — xong nhóm này mới sang nhóm sau. Trả lời bằng bốn lựa chọn như đề thi, hoặc tự gõ đáp án.',
    ja: 'JLPT N3（2010〜2026）に出た漢字・語彙・文法。分野を一つ選び、{size}項目ずつのグループで学びます。本試験と同じ四択か、自分で入力して解答します。',
  },

  // ── Ba phần ────────────────────────────────────────────────────────────
  'n3exam.partTitle': { vi: 'Chọn phần học', ja: '分野を選ぶ' },
  'n3exam.part.kanji': { vi: 'Kanji', ja: '漢字' },
  'n3exam.part.vocab': { vi: 'Từ vựng', ja: '語彙' },
  'n3exam.part.grammar': { vi: 'Ngữ pháp', ja: '文法' },
  'n3exam.part.kanji.desc': {
    vi: 'Đọc chữ Hán, chọn cách viết đúng — 問題1 và 問題2 của đề.',
    ja: '漢字の読み・表記（問題1・問題2）。',
  },
  'n3exam.part.vocab.desc': {
    vi: 'Nghĩa của từ, từ nào hợp nghĩa — phần 文脈規定 và 言い換え.',
    ja: '語の意味と使い方（文脈規定・言い換え類義）。',
  },
  'n3exam.part.grammar.desc': {
    vi: 'Điền mẫu vào chỗ trống, nhận ra ý nghĩa của mẫu — phần 文法形式の判断.',
    ja: '文の文法（文法形式の判断）。',
  },
  'n3exam.part.count.kanji': { vi: '{count} chữ', ja: '{count}語' },
  'n3exam.part.count.vocab': { vi: '{count} từ', ja: '{count}語' },
  'n3exam.part.count.grammar': { vi: '{count} mẫu', ja: '{count}文型' },

  // ── Tiến độ ────────────────────────────────────────────────────────────
  'n3exam.progress.title': { vi: 'Tiến độ học', ja: '学習の進み具合' },
  'n3exam.progress.mastered': { vi: 'Đã thuộc', ja: '定着' },
  'n3exam.progress.learning': { vi: 'Đang học', ja: '学習中' },
  'n3exam.progress.new': { vi: 'Chưa học', ja: '未学習' },
  'n3exam.progress.total': { vi: 'Tổng', ja: '合計' },
  'n3exam.progress.col.part': { vi: 'Phần', ja: '分野' },
  'n3exam.progress.col.bar': { vi: 'Tiến độ', ja: '進み具合' },
  'n3exam.progress.col.due': { vi: 'Đến hạn ôn', ja: '復習期限' },
  'n3exam.progress.col.pace': { vi: 'Nhịp học', ja: 'ペース' },
  'n3exam.progress.col.finish': { vi: 'Dự kiến xong', ja: '完了予定' },
  'n3exam.progress.barLabel': {
    vi: 'Đã thuộc {mastered}, đang học {learning}, tổng {total}',
    ja: '定着 {mastered}・学習中 {learning}・全 {total}',
  },
  'n3exam.progress.pace.value': { vi: '{count} mục mới/ngày', ja: '1日 {count} 項目' },
  'n3exam.progress.pace.none': { vi: 'Chưa đo được', ja: '計測中' },
  'n3exam.progress.finish.value': { vi: '{date} (còn {days} ngày)', ja: '{date}（あと {days} 日）' },
  'n3exam.progress.finish.none': { vi: '—', ja: '—' },
  'n3exam.progress.done': { vi: 'Đã xong 🎉', ja: '完了 🎉' },
  'n3exam.progress.reference': {
    vi: 'Chưa đủ dữ liệu để đo nhịp học (cần ít nhất hai ngày mở tab này). Nếu mỗi ngày học {pace} mục mới — một nhóm — thì dự kiến xong: {finish}.',
    ja: 'ペースを測るにはデータが足りません（2日以上このタブを開く必要があります）。1日 {pace} 項目（1グループ）なら完了予定：{finish}。',
  },
  'n3exam.progress.byCategory': { vi: 'Chi tiết theo loại · {part}', ja: '種類別の内訳・{part}' },
  'n3exam.progress.note': {
    vi: '“Đã thuộc” = mục đã nhớ qua khoảng ôn 14 ngày trong lịch Ôn tập. Mục mới cần ít nhất 11 ngày ôn đúng hạn và trả lời đúng mới thành “đã thuộc”, nên ngày dự kiến đã tính cả phần đó. Nhịp học đo theo số mục mới bắt đầu trong 14 ngày gần nhất; trả lời sai hoặc ôn trễ hạn thì ngày xong lùi lại.',
    ja: '「定着」＝復習で14日間隔まで覚えられた項目。新しい項目が定着するまで最短11日（期限どおりに復習し正解した場合）かかり、完了予定はそれも含みます。ペースは直近14日間に始めた新項目の数で計測します。間違えたり復習が遅れたりすると完了は後ろにずれます。',
  },

  // ── Loại và nhóm ───────────────────────────────────────────────────────
  'n3exam.category': { vi: 'Loại', ja: '品詞・種類' },
  'n3exam.cat.noun': { vi: 'Danh từ', ja: '名詞' },
  'n3exam.cat.verb': { vi: 'Động từ', ja: '動詞' },
  'n3exam.cat.i-adj': { vi: 'Tính từ đuôi い', ja: 'い形容詞' },
  'n3exam.cat.na-adj': { vi: 'Tính từ đuôi な', ja: 'な形容詞' },
  'n3exam.cat.adverb': { vi: 'Phó từ', ja: '副詞' },
  'n3exam.cat.katakana': { vi: 'Katakana', ja: 'カタカナ語' },
  'n3exam.cat.n3': { vi: 'Ngữ pháp N3', ja: 'N3文法' },
  'n3exam.cat.keigo': { vi: 'Kính ngữ', ja: '敬語' },
  'n3exam.cat.conjunction': { vi: 'Liên từ', ja: '接続詞' },
  'n3exam.cat.n4': { vi: 'Ngữ pháp N4 trong đề N3', ja: 'N3に出たN4文法' },
  'n3exam.catOption': { vi: '{name} ({count})', ja: '{name}（{count}）' },
  'n3exam.groups': { vi: 'Nhóm (chọn nhiều được)', ja: 'グループ（複数選択可）' },
  'n3exam.group': { vi: '{from}–{to}', ja: '{from}〜{to}' },
  'n3exam.groups.all': { vi: 'Chọn cả loại', ja: 'すべて選ぶ' },
  'n3exam.groups.hint': {
    vi: 'Mỗi nhóm {size} mục theo thứ tự của tài liệu. Học chắc một nhóm rồi hãy thêm nhóm sau.',
    ja: '資料の順に{size}項目ずつ。一つのグループに慣れてから次を加えましょう。',
  },

  // ── Dạng bài ───────────────────────────────────────────────────────────
  'n3exam.modeTitle': { vi: 'Dạng bài', ja: '問題の種類' },
  'n3exam.mode.k.reading': { vi: 'Đọc chữ Hán', ja: '漢字の読み' },
  'n3exam.mode.k.reading.short': { vi: 'Đọc chữ Hán', ja: '漢字の読み' },
  'n3exam.mode.k.reading.example': { vi: '規則 → きそく', ja: '規則 → きそく' },
  'n3exam.mode.k.writing': { vi: 'Chọn cách viết', ja: '表記' },
  'n3exam.mode.k.writing.short': { vi: 'Chọn cách viết', ja: '表記' },
  'n3exam.mode.k.writing.example': { vi: 'きそく → 規則', ja: 'きそく → 規則' },
  'n3exam.mode.k.meaning': { vi: 'Chữ → nghĩa', ja: '漢字 → 意味' },
  'n3exam.mode.k.meaning.short': { vi: 'Chữ → nghĩa', ja: '漢字 → 意味' },
  'n3exam.mode.k.meaning.example': { vi: '規則 → Quy tắc', ja: '規則 → Quy tắc' },
  'n3exam.mode.v.meaning': { vi: 'Từ → nghĩa', ja: '語 → 意味' },
  'n3exam.mode.v.meaning.short': { vi: 'Từ → nghĩa', ja: '語 → 意味' },
  'n3exam.mode.v.meaning.example': { vi: '栄養 → Dinh dưỡng', ja: '栄養 → Dinh dưỡng' },
  'n3exam.mode.v.word': { vi: 'Nghĩa → từ', ja: '意味 → 語' },
  'n3exam.mode.v.word.short': { vi: 'Nghĩa → từ', ja: '意味 → 語' },
  'n3exam.mode.v.word.example': { vi: 'Dinh dưỡng → 栄養', ja: 'Dinh dưỡng → 栄養' },
  'n3exam.mode.v.reading': { vi: 'Cách đọc', ja: '読み方' },
  'n3exam.mode.v.reading.short': { vi: 'Cách đọc', ja: '読み方' },
  'n3exam.mode.v.reading.example': { vi: '栄養 → えいよう', ja: '栄養 → えいよう' },
  'n3exam.mode.g.blank': { vi: 'Điền vào chỗ trống', ja: '空所補充' },
  'n3exam.mode.g.blank.short': { vi: 'Điền chỗ trống', ja: '空所補充' },
  'n3exam.mode.g.blank.example': { vi: '受ける（　）注意される → たびに', ja: '受ける（　）注意される → たびに' },
  'n3exam.mode.g.meaning': { vi: 'Mẫu → ý nghĩa', ja: '文型 → 意味' },
  'n3exam.mode.g.meaning.short': { vi: 'Mẫu → ý nghĩa', ja: '文型 → 意味' },
  'n3exam.mode.g.meaning.example': { vi: '～たびに → Cứ mỗi khi…', ja: '～たびに → Cứ mỗi khi…' },
  'n3exam.mode.g.pattern': { vi: 'Ý nghĩa → mẫu', ja: '意味 → 文型' },
  'n3exam.mode.g.pattern.short': { vi: 'Ý nghĩa → mẫu', ja: '意味 → 文型' },
  'n3exam.mode.g.pattern.example': { vi: 'Cứ mỗi khi… → ～たびに', ja: 'Cứ mỗi khi… → ～たびに' },
  'n3exam.mode.count': { vi: '{count} câu', ja: '{count}問' },
  'n3exam.mode.empty': {
    vi: 'Nhóm đang chọn không có mục nào hợp dạng bài này (ví dụ từ không có chữ Hán thì không hỏi cách đọc).',
    ja: '選んだグループにはこの形式で出せる項目がありません。',
  },
  'n3exam.blankNote': {
    vi: 'Chỉ những mẫu có mặt nguyên văn trong câu ví dụ mới khoét được thành chỗ trống — các mẫu còn lại luyện ở hai dạng kia.',
    ja: '例文に文型がそのまま出てくるものだけ空所にできます。',
  },

  // ── Câu hỏi ────────────────────────────────────────────────────────────
  'n3exam.label.reading': { vi: 'Từ này đọc thế nào?', ja: 'このことばの読み方は？' },
  'n3exam.label.writing': { vi: 'Viết bằng chữ Hán thế nào?', ja: '漢字でどう書く？' },
  'n3exam.label.meaning': { vi: 'Từ này nghĩa là gì?', ja: 'このことばの意味は？' },
  'n3exam.label.word': { vi: 'Từ nào có nghĩa này?', ja: 'この意味のことばは？' },
  'n3exam.label.blank': { vi: 'Chọn mẫu điền vào chỗ trống', ja: '（　）に入るものは？' },
  'n3exam.col.exampleVi': { vi: 'Dịch câu ví dụ', ja: '例文の訳' },
  'n3exam.answerNote.choice': {
    vi: 'Bốn lựa chọn như đề thi. Đáp án nhiễu lấy trong cùng loại, và không bao giờ là một từ cùng cách đọc hay cùng nghĩa với đáp án đúng.',
    ja: '本試験と同じ四択。誤答は同じ品詞から選び、読みや意味が同じ語は入れません。',
  },
  'n3exam.answerNote.typing': {
    vi: 'Tự gõ đáp án — khó hơn, nhớ lâu hơn. Cách đọc gõ hiragana hay katakana đều được; hỏi nghĩa thì gõ một nghĩa là đủ; mẫu ngữ pháp không cần gõ ～, câu điền chỗ trống gõ đúng đoạn trong câu cũng được.',
    ja: '自分で入力（難しいが記憶に残る）。読みはひらがな・カタカナどちらでも可。意味は一つ書けば正解。文型の「～」は不要で、空所問題は文中の形のままでも正解です。',
  },
  'n3exam.answerPrompt.word': { vi: 'Nhập từ bằng chữ Hán', ja: '漢字で入力' },
  'n3exam.answerPrompt.pattern': { vi: 'Nhập mẫu ngữ pháp (không cần ～)', ja: '文型を入力（～は不要）' },
  'n3exam.option.hintTitle': { vi: 'Gợi ý', ja: 'ヒント' },
  'n3exam.option.example': { vi: 'Hiện câu ví dụ tiếng Nhật kèm câu hỏi', ja: '問題と一緒に例文を表示' },
  'n3exam.option.exampleDesc': {
    vi: 'Đoán từ ngữ cảnh: từ hay mẫu đang hỏi được gạch chân trong câu; dạng hỏi ra chữ / từ / mẫu thì chỗ đó để trống. Lời dịch chỉ hiện sau khi trả lời.',
    ja: '文脈から推測：問われている語・文型に下線。語・文型を答える問題ではその部分を空欄に。訳は解答後に表示。',
  },
  'n3exam.passage': { vi: 'Câu ví dụ', ja: '例文' },
  'n3exam.option.hint': { vi: 'Hiện gợi ý dưới câu hỏi', ja: '問題の下にヒントを表示' },
  'n3exam.option.hintDesc.word': {
    vi: 'Âm Hán Việt của cả từ hiện ngay dưới đề (駐車 → TRÚ XA). Chiết tự và từ dễ nhầm hiện sau khi trả lời. Tắt đi để tăng độ khó.',
    ja: '問題の下に語全体の漢越音を表示。成り立ちや紛らわしい語は解答後に表示。オフにすると難しくなります。',
  },
  'n3exam.option.hintDesc.grammar': {
    vi: 'Hiện thứ đề chưa cho: nghĩa của mẫu (câu điền), câu ví dụ (mẫu → nghĩa) hoặc lời dịch (nghĩa → mẫu). Tắt đi để tăng độ khó.',
    ja: '問題にない情報（意味・例文・訳）を表示。オフにすると難しくなります。',
  },

  // ── Gợi ý nhớ ──────────────────────────────────────────────────────────
  'n3exam.tip.title': { vi: 'Gợi ý nhớ', ja: '覚え方のヒント' },
  'n3exam.tip.show': { vi: 'Hiện gợi ý nhớ', ja: '覚え方を表示' },
  'n3exam.tip.desc': {
    vi: 'Gợi ý nhớ dựng từ âm Hán Việt và chiết tự của từng chữ, kèm những mục dễ nhầm — cùng cách đọc, gần nghĩa, cùng chữ Hán. Cũng hiện lại sau mỗi câu trả lời.',
    ja: '漢越音と漢字の成り立ち、間違えやすい項目（同じ読み・近い意味・同じ漢字）。解答後にも表示されます。',
  },
  'n3exam.tip.hanViet': { vi: 'Âm Hán Việt', ja: '漢越音' },
  'n3exam.tip.kanji': { vi: 'Chiết tự', ja: '漢字の成り立ち' },
  'n3exam.tip.sameReading': { vi: 'Cùng cách đọc', ja: '同じ読み' },
  'n3exam.tip.similar': { vi: 'Gần nghĩa, dễ nhầm', ja: '意味が近い語' },
  'n3exam.tip.similarPattern': { vi: 'Mẫu dễ nhầm', ja: '紛らわしい文型' },
  'n3exam.tip.sameKanji': { vi: 'Cùng chữ Hán', ja: '同じ漢字の語' },
  'n3exam.tip.none': { vi: 'Không có gợi ý cho mục này.', ja: 'この項目のヒントはありません。' },

  // ── Bảng học ───────────────────────────────────────────────────────────
  'n3exam.study': { vi: 'Danh sách học', ja: '学習リスト' },
  'n3exam.study.desc': {
    vi: 'Các mục của nhóm đang chọn. Đọc qua một lượt, ẩn nghĩa để tự kiểm tra, rồi bấm Bắt đầu.',
    ja: '選んだグループの項目。一度目を通し、意味を隠して確かめてから始めましょう。',
  },
  'n3exam.study.hideMeaning': { vi: 'Ẩn nghĩa', ja: '意味を隠す' },
  'n3exam.col.no': { vi: 'STT', ja: '番号' },
  'n3exam.col.pattern': { vi: 'Mẫu', ja: '文型' },
} as const satisfies Record<string, Entry>;
