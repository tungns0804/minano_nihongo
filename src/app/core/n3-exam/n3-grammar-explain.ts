/**
 * "Giải thích" cho từng mẫu của phần Ngữ pháp tab Luyện thi N3, khoá theo STT (`grammar-N`).
 *
 * Cột "nghĩa" của tài liệu chỉ là mấy chữ dịch ("Đối với…", "Nhờ có…"): đủ làm đáp án để chọn
 * hay gõ, nhưng không nói mẫu nối với gì, dùng lúc nào, khác mẫu na ná ra sao. Phần này nói
 * những điều đó, MỖI Ý MỘT DÒNG (nơi hiện giữ xuống dòng): "Cách nối", rồi cách dùng (nhiều nghĩa
 * thì đánh số), rồi "Phân biệt" với mẫu dễ nhầm. Để riêng một file vì đây là lời giảng của ứng
 * dụng, không phải nội dung chép từ tài liệu, và nghĩa ngắn vẫn là thứ dùng để chấm.
 *
 * Quy ước: "Thể thường" là thể ngắn (行く, 行かない, 行った); "Aい / Aな" là tính từ đuôi い / な;
 * "N" là danh từ; "Vます" là thân động từ bỏ ます (書き); "(mẫu 32)" là STT của mẫu khác.
 */

/** Ghép các ý thành từng dòng. */
const lines = (...parts: string[]): string => parts.join('\n');

export const N3_GRAMMAR_EXPLAIN: Readonly<Record<number, string>> = {
  // ── Ngữ pháp N3 trong đề ─────────────────────────────────────────────
  1: lines(
    'Cách nối: N + にとって',
    'Dùng để nhận xét, đánh giá theo góc nhìn của N (một người hay một tổ chức).',
    'Vế sau thường là 大切だ, 難しい, 便利だ…',
    'Phân biệt: に対して (mẫu 33) nói hành động, thái độ hướng tới N.',
  ),
  2: lines(
    'Cách nối: (người)に + Vて + ほしい',
    'Dùng khi mong NGƯỜI KHÁC làm gì đó.',
    'Mong ai đừng làm: Vないでほしい.',
    'Phân biệt: bản thân mình muốn làm thì dùng Vたい.',
  ),
  3: lines(
    'Cách nối: N + において',
    'Là cách nói trang trọng của で: nơi chốn, thời gian, lĩnh vực diễn ra sự việc.',
    'Hay gặp trong thông báo, văn viết.',
    'Đứng trước danh từ thì dùng における.',
  ),
  4: lines(
    'Cách nối: Vる / Nの + たびに',
    'Lần nào A xảy ra thì B cũng xảy ra (lặp đi lặp lại, thành lệ).',
  ),
  5: lines(
    'Cách nối: Vて + くる',
    'Hướng của hành động là "về phía mình":',
    '1. Di chuyển lại gần người nói: りんごが落ちてきた.',
    '2. Thay đổi dần từ trước tới bây giờ: だんだん暖かくなってきた.',
    '3. Bắt đầu xuất hiện: 雨が降ってきた.',
    'Phân biệt: ていく (mẫu 19) có hướng ngược lại.',
  ),
  6: lines(
    'Cách nối: Thể thường + んじゃないか / のではないだろうか (N, Aな thêm な)',
    'Hình thức là phủ định nhưng ý là khẳng định nhẹ nhàng: "tôi nghĩ là…, chắc là…".',
    'のではないでしょうか là dạng lịch sự, hay dùng khi nêu ý kiến.',
  ),
  7: lines(
    'Cách nối: Vる / Vている / Vない / Aい / Aな / Nの + うちに',
    '1. Tranh thủ làm khi tình trạng còn đó, kẻo sau không làm được nữa: 若いうちに, 熱いうちに.',
    '2. Đang làm A thì B xảy ra lúc nào không hay: 話しているうちに眠くなった.',
  ),
  8: lines(
    'Văn nói.',
    '1. Ở cuối câu, thay cho と言っていた / そうだ: "nó bảo là…, nghe nói…" (明日休みだって).',
    '2. Sau danh từ, thay cho という / とは: "cái gọi là…" (TikTokってアプリ).',
  ),
  9: lines(
    'Cách nối: N + について',
    'Nêu chủ đề của việc nói, nghe, nghĩ, học, viết: "về N".',
    'Đứng trước danh từ: についての + N.',
  ),
  10: lines(
    'Cách nối: gốc tính từ (欲し, 寂し, 怖, 痛) + がる',
    'Tả cảm xúc, mong muốn của NGƯỜI KHÁC qua vẻ bên ngoài.',
    'Đang thể hiện ra: がっている.',
    'Phân biệt: nói về bản thân thì dùng thẳng 欲しい, 怖い.',
  ),
  11: lines(
    'Cách nối: Thể thường + に違いない (N, Aな bỏ だ)',
    'Người nói tin chắc, có căn cứ.',
    'Mạnh hơn だろう, trang trọng hơn きっと～だ.',
  ),
  12: lines(
    'Cách nối: N + によって (văn viết: により)',
    '1. Nguyên nhân, nhất là sự cố: 事故によって.',
    '2. Cách thức, phương tiện: 話し合いによって.',
    '3. Tùy theo, mỗi N mỗi khác: 人によって違う.',
    '4. Người làm, trong câu bị động: ピカソによって描かれた.',
  ),
  13: lines(
    'Cách nối: Vた / Nの + まま',
    'Giữ nguyên trạng thái A mà làm B.',
    'Thường là trạng thái lẽ ra phải thay đổi: 靴をはいたまま, 電気をつけたまま.',
  ),
  14: lines(
    'Cách nối: thể ý chí (行こう, 食べよう) + と思う',
    'Nói dự định của bản thân.',
    'と思っている: dự định đã có từ trước và vẫn giữ, dùng được cả cho người khác.',
  ),
  15: lines(
    'Cách nối: thể ý chí + とする',
    '1. Vừa định làm thì…: 出かけようとしたら、雨が降ってきた.',
    '2. Cố gắng làm.',
    'Phân biệt: ようとしない (mẫu 77) là không chịu làm.',
  ),
  16: lines(
    'Cách nối: Vます + そうにない / そうもない',
    'Nhìn tình hình thì đoán việc đó khó xảy ra: "chắc là không… nổi".',
    'Ví dụ: 終わりそうにない, 降りそうもない.',
  ),
  17: lines(
    'Cách nối: Thể thường / Nの + おかげで',
    'Nguyên nhân dẫn tới kết quả TỐT, có ý biết ơn.',
    'Phân biệt: kết quả xấu thì dùng せいで (mẫu 32).',
  ),
  18: lines(
    'Cách nối: N + に比べて',
    'Lấy N làm mốc để so sánh.',
    'Vế sau là nhận xét hơn hay kém: 暑い, 安い, ～のほうが….',
  ),
  19: lines(
    'Cách nối: Vて + いく',
    'Hướng của hành động là "rời khỏi mình, về sau này":',
    '1. Đi xa dần: 鳥が飛んでいった.',
    '2. Thay đổi, tiếp diễn từ bây giờ trở đi: これから寒くなっていく.',
    'Phân biệt: てくる (mẫu 5) có hướng ngược lại.',
  ),
  20: lines(
    'Cách nối: N + に比べて / と比べて',
    'Hai cách nói như nhau: lấy N làm mốc để so sánh (mẫu 18).',
  ),
  21: lines(
    'Cách nối: Vます + 直す',
    'Làm lại một lần nữa cho đúng, cho tốt hơn: 書き直す, やり直す, 考え直す.',
  ),
  22: lines(
    'Cách nối: Vた + ほうがいい',
    'Lời khuyên: nên làm.',
    'Khuyên đừng làm: Vないほうがいい (không nói Vなかったほうがいい).',
  ),
  23: lines(
    'Cách nối: Vている / Vる / Nの + 間に',
    'Trong khoảng thời gian A, việc B xảy ra một lần.',
    'Phân biệt: 間 (mẫu 69) thì B kéo dài suốt cả khoảng đó.',
  ),
  24: lines(
    'Cách nối: N + だって',
    'Văn nói của でも / も: "đến cả N cũng…", nhấn mạnh trường hợp không ngờ tới.',
    'Đứng đầu câu, だって còn có nghĩa "tại vì…" để biện minh.',
  ),
  25: lines(
    'Cách nối: Vて + はいけない',
    'Cấm đoán: không được làm.',
    'Văn nói: ちゃいけない, ちゃだめ.',
  ),
  26: lines(
    'Cách nối: Thể thường + 一方で (Aな thêm な, N thêm である)',
    'Nêu hai mặt của cùng một sự việc: A, nhưng mặt khác lại B.',
    'Phân biệt: 一方だ là "ngày càng…".',
  ),
  27: lines(
    'Cách nối: Thể thường + みたいだ (N, Aな bỏ だ)',
    'Là văn nói của ようだ.',
    '1. Đoán từ điều mình thấy: "hình như…".',
    '2. Ví von: "giống như…" (夢みたい).',
    '3. Nêu ví dụ: N + みたいな + N, "như là…".',
  ),
  28: lines(
    'Cách nối: Vて + しまう',
    '1. Làm xong hết: 全部読んでしまった.',
    '2. Lỡ làm, thấy tiếc: 財布をなくしてしまった.',
    'Văn nói: ちゃう / じゃう (mẫu 56).',
  ),
  29: lines(
    'Cách nối: N + として',
    'Nói vai trò, tư cách, công dụng: "với tư cách là N, làm N" (先生として, 避難場所として).',
    'Không mang nghĩa "giống như" để so sánh.',
  ),
  30: lines(
    'Cách nối: Thể thường / N + だけでなく、～も',
    'Không chỉ A mà cả B cũng…',
    'Văn viết: ばかりでなく, のみならず.',
  ),
  31: lines(
    'Cách nối: N / Vる + より(も)',
    'Đứng sau vế BỊ KÉM: "hơn N".',
    'Hay đi thành cặp AよりBのほうが～: B hơn A.',
  ),
  32: lines(
    'Cách nối: Thể thường / Nの + せいで',
    'Nguyên nhân dẫn tới kết quả XẤU, có ý đổ lỗi, phàn nàn.',
    'Phân biệt: kết quả tốt thì dùng おかげで (mẫu 17).',
  ),
  33: lines(
    'Cách nối: N + に対して (trước danh từ: に対する)',
    'Hành động, thái độ, cảm xúc hướng tới N: "đối với N, với N" (客に対して失礼だ).',
    'Phân biệt: にとって (mẫu 1) là đánh giá theo góc nhìn của N.',
  ),
  34: lines(
    'Cách nối: Vない bỏ ない + ずに (する thành せずに)',
    'Làm B mà không làm A.',
    'Là cách nói văn viết của ないで.',
  ),
  35: lines(
    'Cách nối: N + ばかり / Vて + ばかりいる',
    'Chỉ toàn một thứ, làm đi làm lại một việc.',
    'Thường có ý chê: 遊んでばかりいる.',
  ),
  36: lines(
    'Cách nối: Vます + 続ける',
    'Tiếp tục làm, làm liên tục không dừng: 話し続ける, 降り続ける.',
  ),
  37: lines(
    'Cách nối: Thể thường + のだから (N, Aな thêm な; văn nói: んだから)',
    'Nêu một lý do ai cũng thấy rõ.',
    'Vế sau là đánh giá, lời khuyên hay yêu cầu: "đã là… thì…".',
  ),
  38: lines(
    'Cách nối: N + ほど + ～ない',
    'Không ～ bằng N, tức là N hơn.',
    'Ví dụ: 今日は昨日ほど寒くない, hôm qua lạnh hơn hôm nay.',
  ),
  39: lines(
    'Cách nối: N + を中心に(して) (trước danh từ: を中心とした)',
    'Lấy N làm trọng tâm, làm phần chính.',
  ),
  40: lines(
    'Cách nối: Vる / N + にしたがって',
    '1. A thay đổi thì B thay đổi theo: 年を取るにしたがって (giống につれて).',
    '2. Làm theo chỉ dẫn, quy định: 指示にしたがって.',
  ),
  41: lines(
    'Cách nối: Thể thường + はずがない (Nの, Aな thêm な)',
    'Theo lẽ thường thì chắc chắn KHÔNG THỂ có chuyện đó.',
    'Mạnh hơn ないだろう.',
  ),
  42: lines(
    'Cách nối: Thể thường + のに対して (N, Aな thêm な)',
    'Đặt hai sự việc ngược nhau cạnh nhau: A thế này, còn B thì ngược lại.',
    'Phân biệt: のに (mẫu 225) có ý trách, bất mãn; のに対して chỉ so sánh.',
  ),
  43: lines(
    'Cách nối: Vる + ことで',
    'Nêu cách làm hay nguyên nhân dẫn tới kết quả: "nhờ làm A mà B".',
  ),
  44: lines(
    'Giống くらい.',
    '1. Số lượng + ぐらい: khoảng (1時間ぐらい).',
    '2. Vる / Aい + ぐらい: đến mức (死ぬぐらい疲れた).',
    '3. N + ぐらい: chỉ cỡ N thôi, ít nhất là N (自分の部屋ぐらい自分で掃除しなさい).',
  ),
  45: lines(
    '1. Vる / Vない + ように言う / 頼む: thuật lại lời dặn, lời nhờ (早く来るように言われた).',
    '2. Vます + ますように: cầu mong (合格できますように).',
    '3. N + のように: giống như, theo như.',
  ),
  46: lines(
    'Cách nối: Vない bỏ い + きゃ',
    'Văn nói của なければならない: "phải…". Cũng nói なくちゃ.',
    'Thường bỏ lửng, không nói hết vế sau.',
  ),
  47: lines(
    'Cách nối: Vる / Vない + ことになっている',
    'Nói nội quy, quy định, phong tục đã đặt sẵn: "theo quy định thì…".',
    'Không phải điều người nói tự quyết.',
  ),
  48: lines(
    'Cách nối: Thể thường + ことになっている',
    'Việc đã được sắp xếp, quyết định từ trước (lịch hẹn, kế hoạch, quy định) và vẫn còn hiệu lực.',
    'Phân biệt: ことにする (mẫu 195) là tự mình quyết định.',
  ),
  49: lines(
    'Cách nối: Thể thường + としても',
    'Cứ cho là A đi nữa thì B vẫn vậy.',
    'Giả định mạnh hơn ても.',
  ),
  50: lines(
    'Cách nối: Vば + Vる + ほど (cùng một động từ) / Aければ + Aい + ほど',
    'A càng tăng thì B càng tăng.',
  ),
  51: lines(
    'Cách nối: Vます + 始める',
    'Bắt đầu một hành động, một quá trình.',
    'Phân biệt: Vます + 出す (mẫu 228) có ý đột ngột, bất ngờ.',
  ),
  52: lines(
    '1. Thể thường + らしい: nghe nói, có vẻ (dựa vào thông tin nghe được).',
    '2. N + らしい: đúng chất, ra dáng N (男らしい, 子供らしい).',
  ),
  53: lines(
    'Cách nối: N + のほか(に)',
    '"Ngoài N ra, còn…". Vế sau thường có も.',
  ),
  54: lines(
    'Cách nối: Vる / Vない + ことがある',
    'Thỉnh thoảng, có lúc.',
    'Phân biệt: Vた + ことがある là đã từng làm.',
  ),
  55: lines(
    'Cách nối: Vる + ことではない',
    'Việc đó không đến mức phải làm, hoặc không phải việc của mình: "đâu cần phải…".',
  ),
  56: lines(
    'Cách nối: Vて + しまう thành ちゃう (でしまう thành じゃう)',
    'Văn nói của てしまう (mẫu 28): làm xong, hoặc lỡ làm.',
    'Quá khứ: ちゃった.',
  ),
  57: lines(
    '1. N + なんて / なんか / など: coi nhẹ, chê "mấy cái như N" (勉強なんて嫌い).',
    '2. Thể thường + なんて: ngạc nhiên, không tin nổi (彼が辞めるなんて).',
  ),
  58: lines(
    'Cách nối: Thể thường + ことから (N thêm である / の, Aな thêm な)',
    'Từ một sự thật nhìn thấy được mà suy ra kết luận, tên gọi hay đánh giá.',
    'Dùng trong văn viết.',
  ),
  59: lines(
    'Cách nối: Vたら + いい',
    '1. Hỏi hay khuyên cách làm: どうしたらいいですか.',
    '2. ～たらいいな / のに: ước "giá mà…".',
  ),
  60: lines(
    'Cách nối: Vない bỏ い + くてもいい',
    'Không bắt buộc, không làm cũng được.',
    'Ngược với なければならない.',
  ),
  61: lines(
    'Cách nối: Thể thường + としたら (hay đi với もし)',
    'Đặt một giả định, thường là chuyện chưa xảy ra hoặc khó xảy ra, rồi nói hệ quả.',
  ),
  62: lines(
    'Cách nối: N / Vる + とか、～とか',
    'Liệt kê vài ví dụ, không đầy đủ.',
    'Là văn nói của や / たり.',
  ),
  63: lines(
    'Cách nối: どんなに / どれだけ / 何度 + Thể thường + ことか',
    'Cảm thán mạnh: "biết bao nhiêu…!".',
  ),
  64: lines(
    'Cách nối: Thể thường + だけに',
    'Chính vì A (một đặc điểm ai cũng biết) nên B lại càng như vậy, hơn hẳn bình thường.',
  ),
  65: lines(
    'Cách nối: Vて + いただけませんか',
    'Nhờ người trên, rất lịch sự.',
    'Nghĩa đen: "tôi có thể được anh/chị làm cho không".',
  ),
  66: lines(
    'Cách nối: N / Vる + まで',
    'Mốc kết thúc của thời gian, nơi chốn: hành động kéo dài đến đó.',
    'Phân biệt: までに (mẫu 214) là hạn chót.',
  ),
  67: lines(
    '1. Thể thường + かと思った: tưởng là vậy, nhưng thực tế không phải.',
    '2. ～かと思う: nêu ý kiến dè dặt, "tôi nghĩ có lẽ…".',
    '3. Vた + かと思ったら: vừa A xong thì đã B.',
  ),
  68: lines(
    'Cách nối: せっかく + Nの / Vた + のだから',
    'Đây là dịp hiếm có, hoặc mình đã bỏ công, nên phải tận dụng cho đáng.',
    'Phân biệt: せっかく～のに (mẫu 73) là tiếc vì công cốc.',
  ),
  69: lines(
    'Cách nối: Vている / Nの + 間(、ずっと)',
    'Trong SUỐT khoảng thời gian A, B kéo dài liên tục.',
    'Phân biệt: 間に (mẫu 23) thì B chỉ xảy ra một lần trong khoảng đó.',
  ),
  70: lines(
    'Cách nối: Nの + ような + N / ように + V',
    'So sánh, ví von: "giống như…".',
    'Văn nói: みたい (mẫu 27).',
  ),
  71: lines(
    'Cách nối: Vる + ことはない',
    'Khuyên, trấn an: không cần phải làm thế đâu.',
  ),
  72: lines(
    'Cách nối: Thể thường + ということだ / とのことだ',
    '1. Thuật lại điều nghe được: "nghe nói…". とのことだ trang trọng hơn, hay dùng khi chuyển lời nhắn.',
    '2. Rút ra kết luận: "tức là…".',
  ),
  73: lines(
    'Cách nối: せっかく + Vた + のに',
    'Đã bỏ công, có dịp quý mà kết quả không như mong đợi.',
    'Mang ý tiếc nuối, thất vọng.',
  ),
  74: lines(
    'Cách nối: Vて + おく thành とく (でおく thành どく)',
    'Văn nói của ておく (mẫu 201): làm sẵn trước.',
  ),
  75: lines(
    'Cách nối: Vます + 終わる',
    'Làm xong hết một việc có quá trình: 読み終わる, 食べ終わる.',
  ),
  76: lines(
    '1. Số lượng + ほど: khoảng (2時間ほど), trang trọng hơn ぐらい.',
    '2. Vる / Aい + ほど: đến mức.',
    '3. N + ほど～ない: không bằng N (mẫu 38).',
  ),
  77: lines(
    'Cách nối: thể ý chí + としない',
    'NGƯỜI KHÁC không chịu làm, dù lẽ ra nên làm.',
    'Không dùng cho bản thân.',
  ),
  78: lines(
    'Cách nối: N に N に…',
    'Liệt kê, chồng chất nhiều thứ: "nào là…, nào là…".',
  ),
  79: lines(
    'Cách nối: 別の + N',
    '"N khác", không phải cái đang nói tới.',
    'Phân biệt: 別に + phủ định (mẫu 186) là "không có gì đặc biệt".',
  ),
  80: lines(
    'Cách nối: N + にしか + Vない',
    'しか gắn sau trợ từ に: chỉ ở, vào, cho N, ngoài ra thì không.',
    'Luôn đi với phủ định.',
  ),
  81: lines(
    'Cách nối: Vて + みたい',
    'Ghép てみる (thử làm) với たい (muốn): muốn thử làm.',
  ),
  82: lines(
    'Đứng đầu câu.',
    'Không hẳn, nhưng nếu phải chọn thì nghiêng về bên này hơn.',
  ),
  83: lines(
    'Cách nối: Vる + といい(ですね / なあ)',
    'Mong điều tốt xảy ra, thường là việc ngoài tầm tay mình.',
    'Cũng dùng để khuyên: ～するといいですよ.',
  ),
  84: lines(
    'Cách nối: N + でなら',
    'Ghép で (nơi chốn, cách thức) với なら: "nếu là ở, bằng N thì (mới) được".',
    'Ý là chỉ trong điều kiện đó.',
  ),
  85: lines(
    '1. Bị động của する: bị, được làm.',
    '2. Kính ngữ dạng V + (ら)れる: kể hành động của người trên một cách tôn trọng (社長は帰宅された).',
    'Phân biệt hai nghĩa nhờ chủ ngữ và ngữ cảnh.',
  ),
  86: lines(
    'Đứng đầu câu, khi mở đầu phát biểu hay trình bày: "trước tiên…".',
    'Sau đó thường là 次に…, 最後に….',
  ),
  87: lines(
    '1. N (tuổi, thời gian, số lần) + にして: phải đến tận N mới… (ý là muộn, hiếm).',
    '2. N (người giỏi) + にして: ngay cả N mà còn… (プロにして難しい).',
  ),
  88: lines(
    'Cách nối: Vる / Nの + 途中で',
    'Giữa đường đi (会社へ行く途中で), hoặc giữa chừng một việc (話の途中で).',
  ),
  89: lines(
    'Cách nối: N + による + N',
    'Là dạng đứng trước danh từ của によって (mẫu 12).',
    'Nghĩa: do (nguyên nhân), bằng (cách thức), tùy theo.',
  ),
  90: lines(
    'Cách nối: N + のこと',
    'Không chỉ N mà mọi chuyện quanh N: 将来のこと, 彼のこと.',
    'Hay đi với 考える, 心配する, 好きだ.',
  ),

  // ── Kính ngữ ────────────────────────────────────────────────────────
  // Tôn kính: nâng hành động của NGƯỜI TRÊN (chủ ngữ là họ). Khiêm nhường: hạ hành động của MÌNH.
  91: lines(
    'Khiêm nhường (mình làm).',
    'Thay cho もらう: nhận từ người trên.',
    'Thay cho 食べる / 飲む: いただきます.',
  ),
  92: lines(
    'Khiêm nhường của 言う (mình nói), trang trọng hơn 申す.',
    'Hay gặp: お礼を申し上げます, お詫び申し上げます.',
  ),
  93: lines(
    'Dạng lịch sự của ある: vật có ở đâu đó.',
    'Nhân viên dùng khi nói với khách: こちらにございます.',
  ),
  94: lines(
    'Khiêm nhường của する: 私がいたします.',
    'Ghép với danh từ Hán: ご案内いたします.',
  ),
  95: lines(
    'Tôn kính của 行く / 来る / いる. Chủ ngữ là người trên.',
    'Thể ます: いらっしゃいます.',
  ),
  96: lines(
    'Khiêm nhường của いる.',
    'Nói về mình hoặc người phía mình: 東京におります.',
  ),
  97: lines(
    'Cách nối: お + Vます + になる',
    'Công thức tôn kính dùng được cho hầu hết động từ: お帰りになる, お読みになる.',
    'Chủ ngữ là người trên.',
  ),
  98: lines(
    'Dạng lịch sự của です.',
    'Nhân viên dùng với khách: こちらは新商品でございます.',
  ),
  99: lines('Khiêm nhường của 行く / 来る: 私が参ります.'),
  100: lines(
    'Khiêm nhường (mình làm).',
    'Thay cho 聞く: hỏi, nghe.',
    'Thay cho 行く / 訪ねる: đến thăm nhà, công ty người trên.',
  ),
  101: lines(
    'Tôn kính của 見る.',
    'Mời người khác xem: ご覧ください.',
  ),
  102: lines(
    'Cách nối: お + Vます + ください',
    'Mời, yêu cầu lịch sự hơn てください: お待ちください, お書きください.',
  ),
  103: lines(
    'Tôn kính của 言う: người trên nói.',
    'Thể ます: おっしゃいます.',
  ),
  104: lines(
    'Tôn kính của する.',
    'Hay gặp: 何になさいますか (anh/chị dùng gì ạ?).',
  ),
  105: lines('Khiêm nhường của 見る: mình xem thứ của người trên (書類を拝見します).'),
  106: lines(
    'Cách nối: お + Vます + する (danh từ Hán: ご + N + する)',
    'Mình làm gì đó CHO người trên: お持ちします, ご案内します.',
  ),
  107: lines(
    'Tôn kính của 食べる / 飲む.',
    'Mời ăn: どうぞ召し上がってください.',
  ),
  108: lines(
    'Khiêm nhường của あげる: mình tặng người trên.',
    'Nói thẳng "～てさしあげます" với người trên nghe như kể ơn, nên tránh.',
  ),
  109: lines('Khiêm nhường của 会う: mình gặp người trên.'),
  110: lines(
    'Tôn kính của 知っている: ご存じですか.',
    'Mình biết thì nói khiêm nhường: 存じております.',
  ),
  111: lines(
    'Khiêm nhường của 言う.',
    'Dùng nhiều nhất khi tự giới thiệu: ～と申します.',
  ),
  112: lines(
    'Tôn kính của くれる: người trên cho mình.',
    '～てくださる: người trên làm gì đó cho mình.',
  ),

  // ── Liên từ ─────────────────────────────────────────────────────────
  113: lines(
    'Thêm một điểm cùng chiều vào điều vừa nói (tốt thêm tốt, xấu thêm xấu).',
    'Giống その上, それに (văn nói), また.',
  ),
  114: lines(
    'Kết quả trái với dự đoán, bất ngờ.',
    'Vế sau là chuyện đã xảy ra, không dùng mệnh lệnh hay ý chí.',
    'Phân biệt: でも / しかし chỉ là đối lập thông thường.',
  ),
  115: lines(
    'Cách nối: 今にも + Vます + そうだ',
    'Sắp xảy ra ngay trước mắt: trời sắp mưa, sắp khóc.',
    'Hầu như luôn đi với そうだ.',
  ),
  116: lines(
    'Làm A xong thì ngay sau đó B xảy ra. B là điều mình phát hiện, không phải ý muốn.',
    'Còn có nghĩa "vậy thì…" khi suy ra từ lời người khác.',
  ),
  117: lines(
    'Nêu lý do ở câu sau.',
    'Cuối câu thường có からだ / のだ.',
  ),
  118: lines('Bổ sung một thông tin phụ, có liên quan nhưng không quan trọng lắm.'),
  119: lines(
    'Vì A nên B. Văn nói, dùng rộng rãi.',
    'Vế sau được dùng ý chí, mệnh lệnh.',
    'Lịch sự: ですから.',
  ),
  120: lines(
    'Vì tình huống A nên người ta làm B để giải quyết.',
    'Vế sau là hành động có chủ ý.',
  ),
  121: lines(
    'Nối hai ý trái nhau. けど là dạng văn nói.',
    'Cũng dùng để mở lời nhẹ nhàng: すみませんけど….',
  ),
  122: lines('Giống そのうえ (mẫu 113): thêm một điểm cùng chiều.'),
  123: lines(
    '1. Phó từ: chỉ, chỉ là (ただ一つ).',
    '2. Liên từ đầu câu: "có điều là…", thêm điều kiện hay hạn chế cho câu trước.',
  ),
  124: lines('Nói lại, tóm gọn điều vừa nói bằng cách khác: "tức là, nói cách khác".'),
  125: lines(
    'Đầu câu, văn nói: "nhưng".',
    'Trang trọng hơn: しかし.',
  ),
  126: lines('Câu hỏi chọn một trong hai: Aですか。それとも Bですか.'),
  127: lines(
    'Chuyển sang chủ đề khác hẳn.',
    'Phân biệt: ちなみに (mẫu 118) vẫn nói tiếp chủ đề cũ.',
  ),
  128: lines('Dù có tình huống A thì vẫn B: kết quả hoặc quyết tâm không đổi.'),
  129: lines('Văn nói: thêm một lý do, một điểm cùng chiều.'),
  130: lines('Việc đầu tiên trong một chuỗi: まず…、次に…、最後に….'),
  131: lines(
    'Đã A rồi mà kết quả lại B, trái mong đợi.',
    'Có ý bất mãn, thất vọng.',
  ),
  132: lines('Văn viết, trang trọng: "vì thế", kết luận theo lý lẽ.'),
  133: lines('Đón lấy điều người kia vừa nói rồi đưa ra đề nghị, quyết định: "nếu thế thì…".'),
  134: lines(
    '1. Gạt chuyện đang nói, chuyển sang chuyện quan trọng hơn.',
    '2. So sánh: hơn thế.',
  ),
  135: lines(
    'Chọn một trong hai. Dùng trong văn viết, hướng dẫn, thông báo.',
    'Phân biệt: trong câu hỏi thì dùng それとも (mẫu 126).',
  ),
  136: lines(
    '1. Đúng như mình đoán, như mọi khi.',
    '2. "Rốt cuộc vẫn…" khi đổi ý rồi quay lại lựa chọn cũ.',
    'Văn nói: やっぱり.',
  ),
  137: lines('Đưa ra ví dụ cụ thể cho điều vừa nói.'),
  138: lines(
    '1. Lại, nữa (lặp lại).',
    '2. Đầu câu: ngoài ra, thêm vào đó (văn viết).',
  ),

  // ── Phó từ ──────────────────────────────────────────────────────────
  139: lines('Giống 例えば (mẫu 137), viết bằng kana: đưa ra ví dụ cụ thể.'),
  140: lines(
    'Cách nối: そういう + N',
    'N như thế: điều người nghe vừa nói, hoặc cả hai đã biết.',
    'こういう: như thế này (phía mình). ああいう: như thế kia.',
  ),
  141: lines('Thay đổi đã xảy ra lúc nào mình không để ý.'),
  142: lines(
    'Chắc chắn làm, luôn luôn xảy ra (quyết tâm, quy luật).',
    'Phân biệt: きっと (mẫu 161) là phỏng đoán.',
  ),
  143: lines(
    'Cuối cùng, sau một thời gian dài, như một bước ngoặt.',
    'Kết quả tốt hay xấu đều được.',
  ),
  144: lines(
    '1. Đi với "muốn": bằng mọi giá (どうしても行きたい).',
    '2. Đi với phủ định: cố cách nào cũng không được (どうしても分からない).',
  ),
  145: lines(
    'Thừa nhận điều đó đúng: "đúng là…".',
    'Thường có しかし / けど theo sau để nói ý của mình.',
  ),
  146: lines(
    'Thay đổi từ từ theo thời gian.',
    'Hay đi với ～てくる, ～ていく, ～になる.',
  ),
  147: lines(
    'Cách nối: Vる / Vない + つもりだ',
    'Dự định đã có từ trước.',
    'Vた + つもり: tưởng là mình đã làm.',
  ),
  148: lines(
    'Không cố ý mà lỡ làm, dù biết là không nên.',
    'Thường đi với てしまう.',
  ),
  149: lines('Rất, cực kỳ. Trang trọng hơn とても.'),
  150: lines(
    'Cách nối: 決して + phủ định',
    'Tuyệt đối không, không bao giờ (quyết tâm mạnh, lời cấm).',
  ),
  151: lines(
    '1. せっかく～のに: mất công mà… tiếc (mẫu 73).',
    '2. せっかく～から: có dịp quý thì tận dụng (mẫu 68).',
  ),
  152: lines(
    'Mức độ như thế này, cái mình đang thấy trước mắt.',
    'Hay dùng để bày tỏ ngạc nhiên.',
  ),
  153: lines('Mức độ như thế kia: điều cả hai cùng biết, ở xa hoặc trong quá khứ.'),
  154: lines('Dần dần. Là cách nói văn viết của だんだん.'),
  155: lines(
    'Cuối cùng, sau chờ đợi, vất vả, đạt được điều mong muốn.',
    'Trang trọng hơn やっと.',
  ),
  156: lines(
    'Cách nối: ちっとも + phủ định',
    'Chẳng… chút nào (văn nói). Giống 少しも.',
  ),
  157: lines('Sắp đến lúc nên làm gì: そろそろ帰ります.'),
  158: lines(
    'Cuối cùng, sau chờ đợi, cố gắng, đạt được điều MONG MUỐN, có cảm giác nhẹ nhõm.',
    'Phân biệt: kết quả xấu thì dùng とうとう / 結局.',
  ),
  159: lines(
    '1. Đi với phủ định: hoàn toàn không.',
    '2. Câu khẳng định: thật là, hoàn toàn (全くその通り).',
  ),
  160: lines(
    'Cách nối: 必ずしも + ～とは限らない / ～わけではない',
    'Không phải lúc nào cũng…, chưa chắc.',
  ),
  161: lines(
    'Phỏng đoán chắc chắn của người nói. Hay đi với だろう / と思う.',
    'Phân biệt: 必ず (mẫu 142) là sự chắc chắn, quy luật.',
  ),
  162: lines(
    'Kết quả cuối cùng sau nhiều diễn biến.',
    'Thường không như dự định.',
  ),
  163: lines('Đi với ください / お願いします: khẩn cầu tha thiết.'),
  164: lines('Giống 今にも (mẫu 115): いまにも + Vます + そうだ, sắp xảy ra ngay.'),
  165: lines('こういう + N: N như thế này, thứ ở phía mình đang nói tới. Giống こんな.'),
  166: lines('Đương nhiên, tất nhiên.'),
  167: lines('Thán từ "ôi, à", bộc lộ cảm xúc: ああ、疲れた.'),
  168: lines(
    'Cách nối: 少しも + phủ định',
    'Không… một chút nào. Giống ちっとも.',
  ),
  169: lines(
    '"Như thế": chỉ điều người kia vừa nói.',
    'Trả lời đồng ý: そうです.',
  ),
  170: lines(
    'Quá mức, thường là điều không tốt, đáng ngạc nhiên.',
    'Nhấn mạnh hơn あまりに.',
  ),
  171: lines(
    'Cuối cùng, sau một quá trình dài.',
    'Hay dùng khi kết quả xấu, không mong: とうとう来なかった.',
  ),
  172: lines(
    '1. どんなに～ても: dù… thế nào cũng.',
    '2. どんなに～ことか: biết bao (mẫu 63).',
  ),
  173: lines(
    'Cả hai (trong hai thứ) đều…',
    'Đi với phủ định: cả hai đều không.',
  ),
  174: lines('Tuyệt đối, nhất định. Dùng được cả khẳng định lẫn phủ định.'),
  175: lines('Như thế này: cách làm mình đang chỉ ra.'),
  176: lines('Giống 絶対に (mẫu 174), văn nói.'),
  177: lines('あまりに～て / ので: vì quá mức nên dẫn tới hệ quả.'),
  178: lines(
    '1. Vẫn còn (đang tiếp diễn).',
    '2. まだ～ていない: vẫn chưa.',
  ),
  179: lines('Giống 決して (mẫu 150), viết bằng kana. Đi với phủ định.'),
  180: lines('Có khả năng là… Thường đi với かもしれない.'),
  181: lines('Hơn nữa: muốn mức độ cao hơn hiện tại.'),
  182: lines(
    '1. Suốt, liên tục: 昨日からずっと.',
    '2. So sánh: hơn hẳn (ずっと大きい).',
  ),
  183: lines('Hoàn toàn, thay đổi trọn vẹn: すっかり忘れた, すっかり元気になった.'),
  184: lines('Ngoài những thứ đã nói ra (còn gì nữa không).'),
  185: lines(
    'Cách nối: それほど + phủ định',
    'Không đến mức đó, thấp hơn mình tưởng.',
  ),
  186: lines(
    'Cách nối: 別に + phủ định',
    'Không có gì đặc biệt, không hẳn.',
    'Trả lời cụt 「別に」: "không có gì".',
  ),
  187: lines('Nếu được thì…: nhờ vả nhẹ nhàng, không ép.'),
  188: lines(
    '1. ほとんどの + N: hầu hết.',
    '2. Đi với phủ định: hầu như không.',
  ),

  // ── Ngữ pháp N4 ─────────────────────────────────────────────────────
  189: lines(
    'Cách nối: N / Thể thường + だけ',
    'Chỉ, giới hạn. Đi với câu khẳng định.',
    'Phân biệt: しか (mẫu 191) đi với phủ định.',
  ),
  190: lines(
    'Cách nối: Vて + しまう',
    '1. Làm xong hết.',
    '2. Lỡ làm, thấy tiếc.',
    'Giống mẫu 28.',
  ),
  191: lines(
    'Cách nối: N + しか + phủ định',
    'Chỉ có… Nghĩa như だけ nhưng nhấn mạnh "ít quá".',
    'Luôn đi với phủ định.',
  ),
  192: lines(
    'Cách nối: Thể thường / N + なら',
    'Nói tiếp chủ đề người kia vừa đưa ra: "nếu là chuyện đó thì…".',
    'Vế sau là lời khuyên, ý kiến.',
  ),
  193: lines(
    'Cách nối: Vます / Aい bỏ い / Aな + そう',
    'Trông có vẻ: nhìn mà đoán.',
    'Phân biệt: Thể thường + そうだ là "nghe nói".',
  ),
  194: lines(
    'Cách nối: từ để hỏi + Thể thường + か + 分からない / 知っている…',
    'Câu hỏi lồng vào trong câu.',
  ),
  195: lines(
    'Cách nối: Vる / Vない + ことにする',
    'Bản thân tự quyết định.',
    'ことにしている: thói quen do mình đặt ra.',
    'Phân biệt: do người khác quyết thì là ことになる.',
  ),
  196: lines(
    'Cách nối: Thể thường + だろう (N, Aな bỏ だ)',
    'Phỏng đoán. Dạng lịch sự: でしょう.',
  ),
  197: lines(
    'Cách nối: Vます / Aい bỏ い / Aな + すぎる',
    'Quá mức, thường là không tốt.',
  ),
  198: lines(
    'Cách nối: Vた + ら',
    '1. Nếu (giả định).',
    '2. Sau khi A thì B, khi A chắc chắn xảy ra: 駅に着いたら電話して.',
  ),
  199: lines(
    'Cách nối: Vる / Vない + つもりだ',
    'Dự định đã có từ trước (mẫu 147).',
  ),
  200: lines(
    'Cách nối: Vた + ばかり',
    'Vừa mới, theo cảm nhận của người nói. Thực tế có thể đã khá lâu.',
    'Phân biệt: たところ (mẫu 216) là ngay vừa xong.',
  ),
  201: lines(
    'Cách nối: Vて + おく',
    'Làm trước để chuẩn bị, hoặc cứ để nguyên như thế.',
    'Văn nói: とく (mẫu 74).',
  ),
  202: lines(
    '1. Vる / Nの + ために: để (mục đích, động từ có chủ ý).',
    '2. Thể thường + ため: vì (nguyên nhân, văn viết).',
  ),
  203: lines(
    'Cách nối: Thể thường + かどうか (N, Aな bỏ だ)',
    'Câu hỏi có hay không, lồng vào trong câu.',
  ),
  204: lines(
    'Cách nối: Vて + みる',
    'Thử làm để xem kết quả thế nào.',
  ),
  205: lines(
    'Cách nối: Vて + くれる',
    'Người khác làm giúp mình (hoặc người phía mình), có ý biết ơn.',
  ),
  206: lines(
    'Cách nối: Thể thường + はずだ (Nの, Aな thêm な)',
    'Dựa vào căn cứ, lẽ thường mà tin là vậy.',
    'Vた + はずだ: lẽ ra đã…',
  ),
  207: lines(
    'Cách nối: Vる (thể khả năng) / Vない + ように',
    'Để…, dùng với động từ không do ý chí: 見える, 忘れない.',
    'Phân biệt: động từ có chủ ý thì dùng ために (mẫu 202).',
  ),
  208: lines(
    'Cách nối: Thể thường + かもしれない',
    'Có thể, khả năng khoảng một nửa.',
    'Thấp hơn だろう.',
  ),
  209: lines(
    'Cách nối: Vる / Vない + ようにする',
    'Cố gắng, để ý tạo thói quen.',
    'ようにしている: đang duy trì.',
  ),
  210: lines(
    'Cách nối: Vて + いるところ',
    'Đang ở giữa lúc làm.',
    'Nhớ theo bộ ba: るところ (sắp), ているところ (đang), たところ (vừa xong).',
  ),
  211: lines(
    'Cách nối: (người)に + Vて + もらう',
    'Mình được người đó làm cho. Chủ ngữ là người nhận.',
  ),
  212: lines(
    'Cách nối: Vる (thường là thể khả năng) + ようになる',
    'Thay đổi: trở nên làm được, hoặc thành thói quen mới.',
    'Không còn nữa: Vなくなる.',
  ),
  213: lines(
    'Cách nối: Vます + やすい',
    'Dễ làm. Còn có nghĩa "dễ xảy ra": 壊れやすい.',
    'Ngược lại: にくい (mẫu 230).',
  ),
  214: lines(
    'Cách nối: N / Vる + までに',
    'Hạn chót: làm xong trước thời điểm đó.',
    'Phân biệt: まで (mẫu 66) là làm liên tục đến tận lúc đó.',
  ),
  215: lines(
    'Cách nối: N1 + という + N2',
    'N2 tên là N1. Dùng khi người nghe có thể chưa biết.',
  ),
  216: lines(
    'Cách nối: Vた + ところ',
    'Vừa mới xong, ngay lúc vừa rồi.',
    'Nhớ theo bộ ba: るところ, ているところ, たところ.',
  ),
  217: lines(
    'Cách nối: Vさせて + いただけませんか',
    'Xin phép người trên cho mình làm gì, rất lịch sự.',
  ),
  218: lines(
    'Cách nối: 音 / におい / 味 / 声 / 感じ + がする',
    'Cảm nhận bằng giác quan: nghe thấy, ngửi thấy, nếm thấy, cảm thấy.',
  ),
  219: lines(
    'Cách nối: Vない + ほうがいい',
    'Khuyên không nên làm.',
  ),
  220: lines(
    'Cách nối: Vば + いい',
    'Chỉ cách: "chỉ cần… là được".',
    'Hỏi cách làm: どうすればいいですか.',
  ),
  221: lines(
    'Cách nối: Vる + ところ',
    'Sắp sửa làm, chưa bắt đầu.',
    'Nhớ theo bộ ba: るところ (sắp), ているところ (đang), たところ (vừa xong).',
  ),
  222: lines(
    'Cách nối: Vて + もらえませんか',
    'Nhờ lịch sự, với người ngang hàng, không quá trang trọng.',
  ),
  223: lines(
    'Cách nối: Vて + くださいませんか',
    'Nhờ lịch sự hơn てください.',
  ),
  224: lines(
    'Cách nối: Vる / Vた / Nの + 場合(は)',
    'Trong trường hợp… Hay gặp trong hướng dẫn, quy định.',
  ),
  225: lines(
    'Cách nối: Thể thường + のに (N, Aな thêm な)',
    'Mặc dù A mà B. B trái mong đợi, có ý bất mãn, ngạc nhiên.',
    'Vế sau không dùng ý chí, mệnh lệnh.',
  ),
  226: lines(
    'Cách nối: Nの / Vる + 途中(で / に)',
    'Giữa chừng. Giống 途中で (mẫu 88).',
  ),
  227: lines(
    'Cách nối: Vる + のは + nhận xét',
    'Biến cả cụm động từ thành chủ ngữ: "việc làm V thì…".',
  ),
  228: lines(
    'Cách nối: Vます + 出す',
    'Bắt đầu đột ngột, bất ngờ: 泣き出す, 降り出す.',
    'Không dùng cho việc mình định làm.',
  ),
  229: lines(
    'Cách nối: Vる / Vた / Aい / Nの + 時',
    'Khi, lúc.',
    'Vる時: trước khi việc đó xong. Vた時: sau khi việc đó đã xong.',
  ),
  230: lines(
    'Cách nối: Vます + にくい',
    'Khó làm.',
    'Ngược lại: やすい (mẫu 213).',
  ),
  231: lines(
    'Cách nối: Vた + らどうですか',
    'Gợi ý, khuyên nhẹ. Không dùng với người trên.',
  ),
  232: lines(
    'Cách nối: Vます + ながら',
    'Vừa… vừa…, cùng một người làm.',
    'Hành động chính đứng sau.',
  ),
  233: lines(
    'Cách nối: Vさせて + いただきます',
    'Thông báo một cách khiêm nhường việc mình sắp làm: "tôi xin phép…".',
  ),
  234: lines(
    'Cách nối: Vます bỏ ます + ましょうか',
    '1. Đề nghị giúp: "để tôi làm nhé?".',
    '2. Rủ cùng làm.',
  ),
  235: lines(
    'Cách nối: Thể thường + んです (N, Aな thêm な)',
    'Giải thích lý do, hoàn cảnh.',
    'Hỏi んですか khi muốn biết lý do.',
  ),
  236: lines(
    'Cách nối: Vた / Nの + あとで',
    'Sau khi A thì B: nói thứ tự trước sau.',
  ),
  237: lines(
    'Cách nối: Vて (tha động từ) + ある',
    'Trạng thái do ai đó đã làm sẵn, có chủ ý.',
    'Phân biệt: tự động từ + ている (窓が開いている) chỉ tả trạng thái.',
  ),
  238: lines(
    'Cách nối: Vて + もかまわない',
    'Làm cũng không sao (cho phép).',
    'Trang trọng hơn てもいい.',
  ),
  239: lines(
    'Cách nối: Vる / Nの + 前に',
    'Trước khi… Động từ luôn ở thể từ điển.',
  ),
  240: lines(
    'Cách nối: Vる / Vた / Aい / Nの + 時',
    'Khi, lúc. Giống mẫu 229.',
  ),
};
