/** Trang Hôm nay — trang mở đầu của ứng dụng. Quy ước chung: xem `../messages.ts`. */

import type { Entry } from './entry';

export const TODAY_MESSAGES = {
  'today.title': { vi: 'Hôm nay học gì?', ja: '今日は何を学ぶ？' },
  'today.subtitle': {
    vi: 'Giữ chuỗi ngày học, ôn những mục đến hạn, rồi học tiếp bài đang dở.',
    ja: '連続記録をキープし、期限の項目を復習してから続きを学びましょう。',
  },
  'today.continue.title': { vi: 'Học tiếp', ja: '続きから' },
  // Nút ở khối đầu trang khi đã xong cả kế hoạch hôm nay.
  'today.hero.more': { vi: 'Học thêm một bài', ja: 'もう1課学ぶ' },
  'today.skills.title': { vi: 'Học theo kỹ năng', ja: 'スキル別に学ぶ' },
  'today.skill.vocab.desc': {
    vi: '50 bài minano, các bài 耳から N3 và {topics} chủ đề hay ra thi',
    ja: '皆の日本語50課、耳から覚えるN3、試験頻出の{topics}テーマ',
  },
  // Các mô tả dưới phải khớp các tab con trong core/navigation.ts: sách tổng hợp N4 / N3
  // nằm ở nhóm Luyện tập, nhóm Ngữ pháp chỉ còn ngữ pháp từng bài minano.
  'today.skill.grammar.desc': {
    vi: 'Mẫu ngữ pháp kèm giải thích của 50 bài minano',
    ja: '皆の日本語50課の文型と解説',
  },
  'today.skill.kanji.desc': {
    vi: 'Chữ Hán N5–N1, 214 bộ thủ, trắc nghiệm theo bài và âm On/Kun',
    ja: 'N5〜N1の漢字、214部首、課ごとのテスト、音訓',
  },
  'today.skill.practice.desc': {
    vi: 'Luyện dịch, bài tập động từ, ngữ pháp N4 và N3 theo 5 bậc',
    ja: '翻訳、動詞の練習、5段階のN4・N3文法',
  },
  // ── Chuỗi ngày học (core/activity) ─────────────────────────────────────
  'streak.title': { vi: 'Chuỗi ngày học', ja: '連続学習' },
  'streak.unit': { vi: 'ngày liên tiếp', ja: '日連続' },
  'streak.state.done': { vi: 'Hôm nay đã giữ chuỗi — tuyệt vời! 🎉', ja: '今日の目標達成！🎉' },
  'streak.state.atRisk': {
    vi: 'Còn {count} câu nữa để giữ chuỗi hôm nay',
    ja: '今日あと{count}問で連続記録キープ',
  },
  'streak.state.none': {
    vi: 'Trả lời {count} câu hôm nay để bắt đầu chuỗi',
    ja: '今日{count}問解いて連続記録をスタート',
  },
  'streak.today': { vi: 'Hôm nay', ja: '今日' },
  'streak.todayCount': { vi: '{answered}/{goal} câu', ja: '{answered}/{goal}問' },
  'streak.best': { vi: 'Kỷ lục: {count} ngày', ja: '最長記録: {count}日' },
  'streak.weekAria': { vi: 'Bảy ngày gần nhất', ja: '直近7日間' },
  'streak.dayMet': { vi: 'đạt mục tiêu', ja: '目標達成' },
  'streak.dayMissed': { vi: 'chưa đạt', ja: '未達成' },
  'streak.dow.0': { vi: 'CN', ja: '日' },
  'streak.dow.1': { vi: 'T2', ja: '月' },
  'streak.dow.2': { vi: 'T3', ja: '火' },
  'streak.dow.3': { vi: 'T4', ja: '水' },
  'streak.dow.4': { vi: 'T5', ja: '木' },
  'streak.dow.5': { vi: 'T6', ja: '金' },
  'streak.dow.6': { vi: 'T7', ja: '土' },
  'streak.goal': { vi: 'Mục tiêu mỗi ngày (câu)', ja: '1日の目標（問）' },
  'streak.how.title': { vi: 'Chuỗi ngày tính thế nào?', ja: '連続記録のしくみ' },
  'streak.how.body': {
    vi: 'Mỗi câu bạn trả lời xong — đúng hay sai, ở bất kỳ bài nào: từ vựng, ngữ pháp, kanji, ôn tập — đều được đếm. Đủ {goal} câu trong ngày là giữ được chuỗi. Hôm nay chưa học thì chuỗi vẫn còn tới hết ngày; bỏ trọn một ngày thì chuỗi về 0, nhưng kỷ lục vẫn được giữ. Đổi mục tiêu chỉ áp dụng từ hôm nay.',
    ja: '答え終えた問題は、正解・不正解を問わず、どのレッスン（単語・文法・漢字・復習）でも数えられます。1日{goal}問に達すると連続記録が続きます。今日まだ学習していなくても、その日のうちなら記録は途切れません。丸一日休むと0に戻りますが、最長記録は残ります。目標の変更は今日から適用されます。',
  },
  'streak.chip': { vi: 'Chuỗi {count} ngày · hôm nay {answered}/{goal} câu', ja: '{count}日連続・今日 {answered}/{goal}問' },
  // ── Kế hoạch hôm nay ───────────────────────────────────────────────────
  'plan.title': { vi: 'Kế hoạch hôm nay', ja: '今日のプラン' },
  'plan.review': { vi: 'Ôn {count} mục đến hạn', ja: '期限の{count}項目を復習' },
  'plan.review.done': { vi: 'Đã ôn hết mục đến hạn', ja: '期限の項目はすべて復習済み' },
  'plan.allDone': { vi: 'Xong kế hoạch hôm nay — hẹn gặp lại ngày mai! 🎉', ja: '今日のプラン完了！また明日 🎉' },
  'plan.go.learn': { vi: 'Học tiếp', ja: '続きを学ぶ' },
  'plan.go.review': { vi: 'Ôn ngay', ja: '今すぐ復習' },
  'plan.go.start': { vi: 'Bắt đầu', ja: '始める' },
  'plan.go.refresh': { vi: 'Luyện lại', ja: '復習する' },
  'plan.minutesLeft': { vi: 'còn ≈ {minutes} phút', ja: '残り約{minutes}分' },
  'plan.minutes': { vi: '≈ {minutes} phút', ja: '約{minutes}分' },
  'plan.review.detailRest': {
    vi: '≈ {minutes} phút · còn {rest} mục để mai, đừng dồn một lần',
    ja: '約{minutes}分 · 残り{rest}項目は明日へ',
  },
  'plan.lesson.new': { vi: 'Học bài mới: {name}', ja: '新しい課：{name}' },
  'plan.lesson.continue': { vi: 'Học tiếp: {name}', ja: '続き：{name}' },
  'plan.lesson.done': { vi: 'Đã luyện {name} hôm nay', ja: '今日 {name} を練習済み' },
  'plan.lesson.detailWords': {
    vi: 'Đã gặp {learned}/{total} từ · 1 lượt 10 câu ≈ {minutes} phút',
    ja: '{learned}/{total}語 学習済み · 10問で約{minutes}分',
  },
  'plan.lesson.detail': { vi: '1 lượt 10 câu ≈ {minutes} phút', ja: '10問で約{minutes}分' },
  'plan.refresh': { vi: 'Luyện lại: {name}', ja: '復習：{name}' },
  'plan.refresh.done': { vi: 'Đã luyện lại {name}', ja: '{name} を復習済み' },
  'plan.refresh.detail': {
    vi: 'Lần cuối {days} ngày trước · ≈ {minutes} phút',
    ja: '最終練習は{days}日前 · 約{minutes}分',
  },
  // Lộ trình N5 → N4 → N3 trên trang Hôm nay (core/activity/study-plan.ts).
  'path.title': { vi: 'Lộ trình N5 → N4 → N3', ja: 'N5 → N4 → N3 ロードマップ' },
  'path.subtitle': {
    vi: 'Tính từ bài bạn đã luyện thật. Một bài từ vựng xong khi đã luyện và gặp ≥ 80% số từ.',
    ja: '実際に練習した課から計算。語彙の課は練習済みかつ80%以上の語に触れたら完了。',
  },
  'path.lessons': { vi: 'bài', ja: '課' },
  'path.state.done': { vi: 'Đã xong', ja: '完了' },
  'path.state.current': { vi: 'Đang học', ja: '学習中' },
  'path.state.open': { vi: 'Còn bài sót', ja: '未完了あり' },
  'path.state.later': { vi: 'Chặng sau', ja: 'この後' },
  'path.pace.N5': { vi: 'Nhịp 1 bài 皆の日本語 / 2 ngày', ja: '2日で皆の日本語1課' },
  'path.pace.N4': { vi: 'Nhịp 1 bài 皆の日本語 / 2 ngày', ja: '2日で皆の日本語1課' },
  'path.pace.N3': { vi: 'Nhịp 1 bài 耳から (50 từ) / 3 ngày', ja: '3日で耳から1課（50語）' },
  'path.weeksLeft': { vi: 'còn ≈ {count} tuần', ja: '残り約{count}週' },
  'path.daysLeft': { vi: 'còn ≈ {count} ngày', ja: '残り約{count}日' },
  'path.next': { vi: 'Bài kế tiếp', ja: '次の課' },
  'path.extras': { vi: 'Bổ trợ:', ja: '補助：' },
  'path.extra.kanji': { vi: 'Kanji N5', ja: 'N5漢字' },
  'path.note': {
    vi: 'App luyện từ vựng, ngữ pháp và Kanji. Đề thi còn phần Đọc hiểu và Nghe — mỗi khối có điểm liệt riêng — nên mỗi ngày cần thêm 15–20 phút nghe và đọc ngoài app.',
    ja: 'このアプリは語彙・文法・漢字の練習用です。試験には読解と聴解もあり、各区分に基準点があるため、毎日15〜20分はアプリ外で聴解・読解を。',
  },
} as const satisfies Record<string, Entry>;
