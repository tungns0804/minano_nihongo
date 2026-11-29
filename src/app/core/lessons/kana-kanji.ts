/**
 * CHỮ HÁN HIỂN THỊ cho những từ mà kho từ ghi bằng kana — áp cho TOÀN APP.
 *
 * Người học luyện thi JLPT và yêu cầu (2026-11-28, mở rộng ra cả app 2026-11-29): từ
 * nào có chữ Hán thì hiện chữ Hán để học luôn mặt chữ, phòng khi đề in chữ Hán. Từ
 * vốn không có chữ Hán thì thôi.
 *
 * ── Vì sao không sửa thẳng `data-source/` ────────────────────────────────
 * Các bài N3 ghi đúng như sách Mimikara (sách in むく, けっこう…). Bảng này được áp
 * SAU khi parser đã băm id từ dòng nguồn, nên id — khoá lưu ★, lịch ôn, lịch sử luyện
 * — không đổi. Cách đọc lấy lại chính chuỗi kana gốc, nên phát âm vẫn dùng file mp3 cũ
 * và bài gõ tiếng Nhật vẫn chấp nhận kana.
 *
 * Hai script áp bảng này: `generate-lessons.mjs` (bài học) và `generate-topics.mjs`
 * (chủ đề). Khoá không khớp từ nào trong kho là LỖI — gõ sai thì biết ngay.
 *
 * ── Chọn từ nào ───────────────────────────────────────────────────────────
 * Chỉ ghi chữ Hán mà sách báo còn dùng. Từ chỉ có chữ Hán hiếm, cổ hoặc mượn âm —
 * không đề nào in — giữ kana: とても 迚も, しっかり 確り, きっと 屹度, ちょっと 一寸,
 * ぶつかる 打つかる, おかしい 可笑しい, つまり 詰まり… Từ láy (にこにこ) và từ có
 * hai nghĩa ứng với hai chữ khác nhau (うまい 上手い/旨い) cũng giữ kana.
 *
 * Khoá là từ ĐÚNG NHƯ trong kho (kana); giá trị là [chữ Hán, âm Hán Việt].
 */
export const KANA_KANJI: Readonly<Record<string, readonly [japanese: string, hanViet: string]>> = {
  // ── Động từ ──
  'ゆでる': ['茹でる', 'NHƯ'],
  'むく': ['剥く', 'BÁC'],
  'むける': ['剥ける', 'BÁC'],
  'つながる': ['繋がる', 'HỆ'],
  'つなぐ': ['繋ぐ', 'HỆ'],
  'つなげる': ['繋げる', 'HỆ'],
  'そろう': ['揃う', 'TIỄN'],
  'そろえる': ['揃える', 'TIỄN'],
  'たまる': ['溜まる', 'LỰU'],
  'ためる': ['溜める', 'LỰU'],
  'こぼれる': ['零れる', 'LINH'],
  'こぼす': ['零す', 'LINH'],
  'まとまる': ['纏まる', 'TRIỀN'],
  'まとめる': ['纏める', 'TRIỀN'],
  'いじめる': ['虐める', 'NGƯỢC'],
  'おごる': ['奢る', 'XA'],
  'かく': ['掻く', 'TAO'],
  'ける': ['蹴る', 'XÚC'],
  'だます': ['騙す', 'BIỀN'],
  'つかむ': ['掴む', 'QUẮC'],
  'はやる': ['流行る', 'LƯU HÀNH'],
  'ふく': ['拭く', 'THỨC'],
  'めくる': ['捲る', 'QUYỂN'],
  // ── Danh từ, tính từ ──
  'いじわる': ['意地悪', 'Ý ĐỊA ÁC'],
  'いたずら': ['悪戯', 'ÁC HÍ'],
  'うわさ': ['噂', 'TỖN'],
  'おしゃべり': ['お喋り', 'ĐIỆP'],
  'おしゃれな': ['お洒落な', 'SÁI LẠC'],
  'おじぎ': ['お辞儀', 'TỪ NGHI'],
  'けが': ['怪我', 'QUÁI NGÃ'],
  'ごちそう': ['ご馳走', 'TRÌ TẨU'],
  'むだな': ['無駄な', 'VÔ ĐÀ'],
  'うらやましい': ['羨ましい', 'TIỆN'],
  'おとなしい': ['大人しい', 'ĐẠI NHÂN'],
  'かっこいい': ['格好いい', 'CÁCH HẢO'],
  'かゆい': ['痒い', 'DƯƠNG'],
  'すごい': ['凄い', 'THÊ'],
  'ひどい': ['酷い', 'KHỐC'],
  'まぶしい': ['眩しい', 'HUYỄN'],
  'もったいない': ['勿体ない', 'VẬT THỂ'],
  'そば': ['側', 'TRẮC'],
  // ── Phó từ, từ nối ──
  'けっこう': ['結構', 'KẾT CẤU'],
  'ずいぶん': ['随分', 'TÙY PHÂN'],
  'ぜひ': ['是非', 'THỊ PHI'],
  'もちろん': ['勿論', 'VẬT LUẬN'],
  'しばらく': ['暫く', 'TẠM'],
  'ますます': ['益々', 'ÍCH ÍCH'],
  'たいてい': ['大抵', 'ĐẠI ĐỂ'],
  'ついに': ['遂に', 'TOẠI'],
  'いっぱい': ['一杯', 'NHẤT BÔI'],
  'あまり': ['余り', 'DƯ'],
  'たくさん': ['沢山', 'TRẠCH SƠN'],
  'すごく': ['凄く', 'THÊ'],
  'ほとんど': ['殆ど', 'ĐÃI'],
  'なかなか': ['中々', 'TRUNG TRUNG'],
  'まず': ['先ず', 'TIÊN'],
  'また': ['又', 'HỰU'],
  'または': ['又は', 'HỰU'],
  'そのうえ': ['その上', 'THƯỢNG'],
  'よく': ['良く', 'LƯƠNG'],
  'まだ': ['未だ', 'VỊ'],
  'いつも': ['何時も', 'HÀ THỜI'],
  'たまに': ['偶に', 'NGẪU'],
  'すぐに': ['直ぐに', 'TRỰC'],
  'もうすぐ': ['もう直ぐ', 'TRỰC'],
  'まっすぐ': ['真っ直ぐ', 'CHÂN TRỰC'],
  'いらいら': ['苛々', 'HÀ HÀ'],
  'やはり': ['矢張り', 'THỈ TRƯƠNG'],
  'やっぱり': ['矢っ張り', 'THỈ TRƯƠNG'],
  'ただ': ['只', 'CHỈ'],
};
