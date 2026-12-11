# Nội dung và cách luyện

Từng khu của ứng dụng: học gì, luyện thế nào, dữ liệu lấy từ đâu và vì sao làm như vậy. Tổng quan ở [README](../README.md).

## Các loại bài học

| Loại | Nội dung | Dữ liệu | Nằm ở đâu |
| --- | --- | --- | --- |
| **Từ vựng** | Nghĩa từ vựng, Kanji, âm Hán Việt | 3 cột | **Từ vựng → Minano** |
| **Từ vựng theo chủ đề** | 26 chủ đề hay ra trong đề N3, cắt lại từ chính kho từ trên | Danh sách từ + kho từ có sẵn | **Từ vựng → Theo chủ đề** |
| **Chia động từ** | Thể Te / Ta / Ru / Nai, nhận diện nhóm | 4 cột (thêm cột nhóm) | **Luyện tập → Bài tập bổ trợ** |
| **Dịch hội thoại** | Dịch từng câu Việt ↔ Nhật | `câu Nhật \| câu Việt` | **Luyện tập → Bài tập bổ trợ** |
| **Bài tập chuyên đề** | Tự/tha động từ, chuyển thể động từ (N5→N2) | Cài sẵn trong mã nguồn | **Luyện tập → Bài tập bổ trợ** |
| **Ngữ pháp** | Mẫu ngữ pháp + giải thích + luyện viết câu | JSON | **Ngữ pháp → Minano** |
| **Sách ngữ pháp** | Tổng hợp N4 (tài liệu), Tổng hợp N3 (tài liệu) — lý thuyết + lộ trình 5 bậc | Cài sẵn trong mã nguồn | **Luyện tập → Ngữ pháp N4 / Ngữ pháp N3** |
| **Kanji** | Danh sách 2.123 chữ Hán N5→N1 + từ dùng chữ đó | Danh sách JLPT + kho từ có sẵn | **Kanji → Kanji** |
| **Bộ thủ** | 214 bộ thủ + các chữ Hán N5→N1 ghép từ bộ đó | Bảng bộ thủ + chiết tự + kho chữ khu Kanji | **Kanji → Bộ thủ** |
| **Trắc nghiệm Kanji** | Đề trắc nghiệm theo bài (N5 · Bài 17…): đọc chữ Hán, chọn cách viết | Chép tay từ đề người dùng đưa | **Kanji → Trắc nghiệm** |
| **Luyện thi N3** | Kanji, từ vựng, ngữ pháp đã ra trong đề JLPT N3 (2010 – 2026), chia nhóm 20 mục | Chép từ 3 tài liệu PDF | **Luyện tập → Luyện thi N3** |

Ranh giới giữa hai tab đầu là **nhớ nghĩa** hay **luyện một kỹ năng**. Tab **Từ vựng minano**
chỉ có bài từ vựng: mở ra là để nhớ nghĩa của một kho từ. Tab **Bài tập bổ trợ** gom mọi thứ
còn lại — chia thể động từ, dịch câu hội thoại, và ba bài tập chuyên đề — đều là luyện một
thao tác chứ không phải học thuộc một danh sách.

Vì trang chủ chỉ còn đúng một loại nên **bộ lọc "Loại bài học" đã bỏ**; một bộ lọc có duy nhất
một lựa chọn thì không lọc được gì. Loại bài nào thuộc tab nào khai ở bảng `LESSON_KIND_TAB`
trong [`paths.ts`](../src/app/core/paths.ts) — một chỗ duy nhất: hai màn hình danh sách, nút
"quay lại" ở trang chi tiết bài, và chính đường dẫn của bài đều tra vào đó.

**Bài nằm ngay dưới tab liệt kê nó.** Bài chia động từ và bài dịch hội thoại mở ở
`/luyen-tap/bai-tap/dong-tu-bai-33`, `/luyen-tap/bai-tap/hoi-thoai-bai-26`…, nên menu sáng đúng nhóm
Luyện tập. Link cũ `/lesson/<id>` tự chuyển tới đó, và dấu ★ "chưa nhớ" khoá theo id bài chứ
không theo URL nên không mất một mục nào.

Danh sách đã hơn 50 bài nên **cả ba tab** (Từ vựng minano, Bài tập bổ trợ, Ngữ pháp minano) đều
có ô tìm kiếm ở đầu trang. Gõ tên bài, số bài ("33"), hay chữ không dấu ("dong tu") đều ra — từ
khoá khớp theo từng từ nên "33 dong tu" vẫn tìm đúng bài. Ở tab Bài tập bổ trợ, ô tìm kiếm lọc
cả ba bài tập chuyên đề lẫn các bài học: tên chúng là khoá dịch nên được dịch ra rồi mới so
khớp, gõ "chuyen the" ở tiếng Việt và gõ "活用" ở tiếng Nhật đều ra đúng thẻ đó. Khác với bộ lọc
cấp độ, từ khoá KHÔNG được nhớ cho lần mở sau: mở app lên mà danh sách đã bị cắt sẵn theo thứ gõ
hôm trước thì trông y như mất bài học.

### Lọc theo cấp độ N5 / N4

Các tab danh sách có bộ lọc **Cấp độ**, chọn một lần cho cả app (xem README): **N5 = bài 1–25**,
**N4 = bài 26–50**. Mốc chia này lấy
đúng theo cuốn nguồn: hết bài 25 thì sách in tiêu đề “TỪ VỰNG MINNANO N4” rồi mới sang bài 26.

Ở tab Bài tập bổ trợ bộ lọc là **Tất cả · N5 · N4 · N3 · Tùy chọn**, và một thẻ thuộc MỌI cấp nó
phủ: hai bài tập động từ trải N5→N2 hiện ở cả N5, N4 lẫn N3; bài chia động từ / dịch hội thoại
theo số bài (bài 33 → N4). Bài không gắn cấp nào (động từ đặc biệt, bài tự nạp) nằm ở **Tùy chọn**.

Cấp độ KHÔNG lưu trong từng bài mà suy ra từ **số bài**. Số bài do
[`scripts/generate-lessons.mjs`](../scripts/generate-lessons.mjs) tính lúc sinh dữ liệu (hàm
`lessonNumberOf`: lấy cụm số cuối trong tên thư mục, hoặc `meta.lesson` nếu khai báo) rồi ghi
vào `index.json` và từng file bài học dưới khoá `lessonNumber`. Quy đổi số bài → cấp nằm ở
`levelOfLesson` trong [`vocabulary.model.ts`](../src/app/core/lessons/vocabulary.model.ts).

Vì sao tính ở bước sinh dữ liệu chứ không để giao diện tự tách chuỗi id: bài người dùng tự nạp
không đi qua bước đó nên không bao giờ bị gán nhầm cấp — một bài đặt tên “bai-5-cua-toi” mà bị
đọc thành bài 5 sẽ hiện sai cấp độ. Bài không gắn với bài số nào (`dong-tu-dac-biet`, gom động
từ của nhiều bài) rơi vào nhóm **“Không theo bài”**, không bị nhét đại vào N4 hay N5.

Phải ghi `lessonNumber` vào cả `index.json` lẫn từng file bài học, không thừa: bản offline nhúng
thẳng file bài học vào trang và dựng danh sách từ đó, không hề đọc `index.json`.

**Ngữ pháp có tab riêng.** Mỗi bài ngữ pháp là một trang lý thuyết dài, và khu này nay phủ
trọn 50 bài; gom 50 thẻ đó vào cùng lưới với từ vựng và động từ thì trang chủ chỉ còn là
một danh sách dài không đọc nổi. Tab Ngữ pháp có bộ lọc **Cấp độ**, dùng chung helper
`core/lessons/level-filter.ts` và cùng một lựa chọn cấp với mọi tab khác.

## Từ vựng theo chủ đề

Tab **Từ vựng chủ đề** (`/tu-vung/chu-de`) là **cách gom thứ hai** cho đúng kho từ mà tab Từ vựng minano
đang dùng — không phải một kho từ mới.

Lý do: giáo trình xếp từ theo thứ tự **DẠY** (bài 7 có 父 và 母, bài 11 có 兄 và 姉, bài 39 có
恋人), còn đề JLPT N3 hỏi theo **TÌNH HUỐNG** — một bài đọc về gia đình dùng cả ba nhóm đó cùng
lúc. Học theo bài thì tới lúc thi phải tự ghép lại trong đầu; khu này ghép sẵn.

### Các chủ đề

| # | Chủ đề | # | Chủ đề |
| --- | --- | --- | --- |
| 1 | 家族・人間関係 — Gia đình & quan hệ | 14 | 町・公共施設 — Phố xá & nơi công cộng |
| 2 | 体・健康・病気 — Cơ thể, sức khoẻ & bệnh tật | 15 | 時間・日付 — Thời gian & ngày tháng |
| 3 | 自然・天気 — Thiên nhiên & thời tiết | 16 | 数・量・単位 — Số lượng & đơn vị |
| 4 | 動物・植物 — Động vật & cây cỏ | 17 | 気持ち・性格 — Cảm xúc & tính cách |
| 5 | 家・家具・日用品 — Nhà cửa & đồ dùng trong nhà | 18 | 自動詞・他動詞 — Tự động từ & tha động từ · N5–N4 |
| 6 | 食べ物・料理 — Ăn uống & nấu nướng | 19 | 副詞・表現 — Trạng từ & cách nói |
| 7 | 衣類・持ち物 — Quần áo & đồ mang theo | 20 | あいさつ・敬語 — Chào hỏi & kính ngữ |
| 8 | 方向・位置 — Phương hướng & vị trí | 21 | 自動詞・他動詞（N3） — Tự động từ & tha động từ · N3 |
| 9 | 交通・乗り物 — Giao thông & đi lại | 22 | 四季 — Bốn mùa |
| 10 | 旅行・レジャー — Du lịch & giải trí | 23 | 形容詞（大きさ・長さ・高さ） — Tính từ: cao thấp, rộng hẹp, dài ngắn |
| 11 | 仕事・会社 — Công việc & công ty | 24 | 色 — Màu sắc |
| 12 | 学校・勉強 — Trường học & học tập | 25 | 副詞 — Phó từ |
| 13 | 買い物・お金 — Mua sắm & tiền bạc | 26 | 位置を表す言葉 — Từ chỉ hướng & vị trí |

Mười bảy chủ đề đầu bám vào **tình huống** (nhà cửa, giao thông, mua sắm…) vì phần 読解 và 聴解
của đề N3 đều là bài đọc và hội thoại theo tình huống. Chủ đề 18–20 bám vào **từ loại**, vì đó
đúng là ba nhóm mà chính đề thi tách riêng ra hỏi: cặp tự/tha động từ, trạng từ, và kính ngữ.
Chủ đề 21–26 thêm sau: cặp tự/tha của phần N3, và các nhóm từ hay học theo cặp đối lập hoặc theo
bảng (mùa, tính từ kích thước, màu sắc, phó từ, từ chỉ vị trí đặt cạnh nhau).

Số liệu trên màn hình (số chủ đề ở trang Hôm nay, số từ trên thẻ) đọc thẳng từ dữ liệu, nên thêm
chủ đề không phải sửa chữ ở đâu cả.

### Không có từ nào được soạn thêm

Đây là ràng buộc quan trọng nhất của khu này. `topic-list.ts` chỉ khai **tên chủ đề + danh sách
từ tiếng Nhật**; `npm run generate:topics` tra từng từ đó trong chính
`data-source/<bài>/vocabulary*.txt` rồi sinh ra âm Hán Việt, cách đọc, nghĩa và câu ví dụ.

Ba hệ quả, đều là lý do chọn cách này:

- **Không có bản sao thứ hai của nghĩa một từ.** Sửa nghĩa trong `data-source/` thì chủ đề đổi
  theo ngay lần chạy sau.
- **Không bịa được.** Khai một từ không có trong kho là **lỗi** — script dừng, không lặng lẽ bỏ
  từ đó đi.
- **Phát âm dùng lại được ngay.** File mp3 đặt tên theo chuỗi đem đọc, mà chuỗi đó y hệt bài gốc,
  nên không phải sinh thêm file nào.

Hiện có **1.583 lượt từ** trên 26 chủ đề (1.384 từ khác nhau). Một từ có mặt
ở nhiều chủ đề là **chủ ý**: gặp lại một từ trong ngữ cảnh khác chính là cách nhớ nó.

#### Ghim bài nguồn khi một từ có hai nghĩa

Mặc định script lấy nghĩa ở bài **dạy sớm nhất**. Vài từ được dạy hai lần với hai nghĩa khác
nhau, và chủ đề cần nghĩa thứ hai — lúc đó viết thêm `@id-bài`:

```ts
'先生@minano-nihongo-17'   // "Bác sĩ", trong khi bài 1 dạy "Thầy/ cô"
'私@minano-nihongo-50'     // わたくし, "tôi (cách nói lịch sự)"
```

Ghim vào một bài không có từ đó là lỗi, nên ghim rồi bỏ quên lúc dữ liệu đổi sẽ bị bắt.

### Âm Hán Việt cho phần 総まとめ N3

Sách 総まとめ **không chú âm Hán Việt**, nên cả 215 dòng N3 trong `data-source/` đều bỏ
trống ô đó. Trong số này 143 từ **có chữ Hán** — với chúng, ô trống là chỗ nguồn chưa
ghi chứ không phải một sự thật.

[`scripts/han-viet-compose.mjs`](../scripts/han-viet-compose.mjs) ghép âm của cả từ từ âm
của **từng chữ** mà `npm run generate:kanji` đã suy ra từ chính kho từ 皆の日本語, theo
đúng quy ước sẵn có của kho (nối âm các chữ Hán, bỏ qua kana: `時間に遅れます` →
`THỜI GIAN TRÌ`). Thiếu âm của dù chỉ một chữ thì để trống chứ không ghép nửa vời.

Kết quả: **140/143 từ** được điền. Ba từ còn lại thiếu chữ 栄 và 穴 — hai chữ này không
nằm trong danh sách JLPT của [`kanji-levels.ts`](../src/app/core/kanji/kanji-levels.ts) nên
chưa có âm nào; danh sách đó chép từ ảnh người dùng cung cấp nên không tự thêm vào.

72 từ N3 còn lại viết thuần kana/katakana (`キッチン`, `なべ`, `ほうき`, `ほえる`) thì
**không bao giờ** có âm Hán Việt — đó là sự thật về từ, không phải thiếu sót.

Hai điều đáng nhớ về cách làm này:

- **Ghép ở bước sinh dữ liệu, không ghi ngược vào `data-source/`.** Id của từ băm từ
  `japanese|hanViet`, mà id là khoá lưu dấu ★ — ghi vào nguồn là mất ★ của cả 140 từ.
  Hệ quả: với những từ này, `id` trong JSON đã sinh **không** bằng
  `hashId(japanese|hanViet)` của chính JSON đó; nó bằng `hashId(japanese|)` của dòng nguồn.
- **`generate-kanji.mjs` không bao giờ nhìn thấy âm ghép** — nó đọc thẳng `data-source/`.
  Nếu thấy, những âm này sẽ quay lại bỏ phiếu cho chính các chữ đã sinh ra chúng, và một
  âm sai sẽ tự củng cố mình mãi mãi.

### Sinh lại sau khi sửa danh sách

```bash
npm run generate:topics    # sinh lại topic-catalog.generated.ts + topic-words.generated.ts
npm run verify:topics      # kiểm tra file sinh có khớp nguồn không (nằm trong npm run verify:ci)
```

`verify:topics` nằm trong `npm run verify:ci`, tức workflow deploy chạy nó trước khi build: sửa
`topic-list.ts` mà quên sinh lại thì CI đỏ chứ trang thật không lệch dữ liệu.

### Năm file, và vì sao phải tách ra

| File | Vai trò |
| --- | --- |
| [`topic.model.ts`](../src/app/core/topics/topic.model.ts) | Kiểu + hàm dựng. Không chứa dữ liệu. |
| [`topic-list.ts`](../src/app/core/topics/topic-list.ts) | **Khai tay**: tên, mô tả, biểu tượng, danh sách từ. Chỉ script đọc file này. |
| `topic-catalog.generated.ts` | **Sinh tự động, nhẹ (~9 KB)**: id + tên + số từ của mọi chủ đề. |
| `topic-words.generated.ts` | **Sinh tự động, nặng (~280 KB mã nguồn)**: toàn bộ từ kèm ví dụ. |
| [`topic-entries.ts`](../src/app/core/topics/topic-entries.ts) | Dựng `Lesson` từ hai file sinh. **Nạp động**, chỉ khi mở một chủ đề. |

Tách nhẹ/nặng là có chủ ý: `LessonStore` là service gốc, nên nhập thẳng phần nặng vào đó sẽ kéo
toàn bộ từ vựng chủ đề vào **mọi trang** — kể cả trang chủ, nơi không hiện chủ đề nào cả. Lưới
chủ đề chỉ cần danh mục nhẹ; phần từ chỉ tải khi thật sự bấm vào một chủ đề.

### Màn hình chi tiết dùng chung với bài học thường

`/tu-vung/chu-de/<id>` chạy đúng component [`lesson-detail`](../src/app/features/lesson-detail/) như
`/tu-vung/bai-N`: một chủ đề **là** một `Lesson` đầy đủ, chỉ mang `kind: 'topic'`. Nhờ vậy bảng
tra, ô tìm trong bài, dấu ★, nút phát âm, học theo cụm, cả 6 chiều luyện và màn hình kết quả
đều có sẵn, không viết lại dòng nào.

Id chủ đề **chính là** id bài học **và** đoạn cuối URL. Ba thứ đó là một chuỗi duy nhất chứ
không phải ba chuỗi phải khớp nhau, vì cả ba đều là khoá — tách chúng ra thì mở cùng một chủ đề
bằng hai đường sẽ ra hai kho ★ khác nhau. Cái giá là id chủ đề không được đụng id bài nào trong
`data-source/`; `npm run generate:topics` kiểm tra đúng điều đó.

Tab này **không có bộ lọc cấp độ**: mỗi chủ đề gom từ của cả N5, N4 lẫn N3 nên không chủ đề nào
thuộc về một cấp, gán đại một cấp là nói dối người học.

## Dịch hội thoại

Vào tab **Bài tập bổ trợ** → nhóm **Dịch hội thoại** → chọn một bài. Trang bài liệt kê
文型 / 例文 / 会話 của bài đó, mỗi câu một dòng gồm người nói, câu tiếng Nhật và bản dịch tiếng Việt.

Nhóm này còn một bài **không** đi theo bài nào trong giáo trình: *Dịch câu & đoạn văn — N4 → N3*
(`dich-cau-va-doan-van`), gom 192 câu rời và 10 đoạn văn nhiều câu. Đoạn văn nằm chung một loại bài
với câu rời chứ không thành loại riêng: chúng đi qua đúng bộ chấm ấy, và ô gõ đáp án của câu dài đã
là `<textarea>` tự xuống dòng nên đoạn bốn câu vẫn soát lại được.

**Luyện cả bài** — bấm **Bắt đầu** như mọi loại bài khác, chọn chiều Nhật → Việt hoặc Việt → Nhật.

**Luyện riêng một câu** — mỗi dòng có sẵn hai nút **→ Tiếng Nhật** và **→ Tiếng Việt**. Bấm là vào
thẳng màn hình luyện với đúng câu đó, không phải đụng tới khung thiết lập ở trên. Xong câu, nút
**Làm lại** ở màn hình kết quả cho gõ lại chính câu vừa rồi — tiện khi muốn nhai đi nhai lại một
câu cho thuộc.

Nút ghi theo **đích đến** (`→ Tiếng Nhật`) chứ không theo cặp chiều (`Việt → Nhật`) như khung thiết
lập: đứng cạnh một câu cụ thể thì thứ cần biết là sắp phải viết ra thứ tiếng nào, vế còn lại đã nằm
sẵn ngay trước mắt.

- **Chỉ có gõ đáp án**, không có trắc nghiệm — cùng lý do với bài ngữ pháp.
- Chấm điểm **bỏ qua dấu câu và khoảng trắng**: thiếu một dấu `、` hay `……` không phải là dịch
  sai. Bỏ qua khoảng trắng là hệ quả bắt buộc, không phải tiện tay làm thêm — xoá dấu câu đi thì
  chỗ nó đứng có thành ranh giới từ hay không là chuyện không đoán được. Sách in `Ừ...m` mà người
  học gõ liền `Ừm`, in `15.000 yên` mà người học gõ `15000 yên`, in `Tachiiri-Kinshi` mà người học
  gõ `Tachiiri Kinshi` — cả ba đều đúng. Nếu dấu câu chỉ đổi thành dấu cách thì mỗi trường hợp lại
  bị chấm sai một kiểu. `npm run verify:answer` quét toàn bộ câu hội thoại và ví dụ ngữ pháp đã
  sinh để giữ đúng điều này.
- Phạm vi **★ Chưa nhớ**, giới hạn số câu, trộn thứ tự — giống các loại bài khác.

**Hiện có: bài 26, 28, 29, 33, 39, 40.** Riêng bài 39 mới có phần 会話 — trang 文型/例文
tiếng Nhật của bài đó chưa có ảnh nguồn, mà bài dịch cần đủ cặp Nhật/Việt mới luyện được.

## Ngữ pháp

Vào tab **Ngữ pháp** → chọn một bài. Trang bài gồm hai phần:

**1. Lý thuyết.** Mỗi mẫu ngữ pháp là một thẻ riêng, có mục lục ở đầu trang để nhảy nhanh:

- **Công thức** — `V thể ngắn ＋ んです`, `Aな [だ → な] ＋ んです`…
- **Giải thích** bằng tiếng Việt.
- **Bảng biến đổi** khi mẫu cần (bài 26 có 4 bảng: động từ, tính từ い, tính từ な, danh từ).
- **Lưu ý** — các lỗi hay gặp, hiện trong khung vàng.
- **Cách dùng**, mỗi cách dùng kèm các câu ví dụ minh hoạ đúng cách dùng đó. Bấm ★ ở câu nào
  để đánh dấu câu hay quên.

**Đọc nhanh.** Để hiểu một bài trong vài phút thay vì đọc hết từ trên xuống:

- **Tóm tắt 30 giây** ở đầu trang: mỗi mẫu một công thức, một câu tóm tắt, một câu ví dụ và
  lỗi hay gặp nhất (nếu có). Bấm vào mẫu nào để cuộn tới phần giải thích đầy đủ của mẫu đó.
- **Công thức tô màu:** chỗ trống N (danh từ) xanh dương, V (động từ) đỏ, A (tính từ) cam;
  phần chữ Nhật của mẫu — thứ phải nhớ — đậm màu xanh lá.
- **Mẫu tô trong câu ví dụ:** phần ứng với công thức được tô cùng màu xanh lá (tự tìm từ công
  thức, ~87% câu tô được; phần còn lại chủ yếu là câu đáp trong hội thoại). Tắt được bằng công
  tắc "Tô mẫu trong câu ví dụ".
- **Sơ đồ** cho 32 mẫu hay nhầm chiều hoặc thời điểm: cho / nhận (あげる・くれる・もらう, kể
  cả て-form và kính ngữ bài 41), こそあど, ている / てある / ておく / てしまう, tự / tha động
  từ, と / たら / ば, bị động, sai khiến, ba loại kính ngữ. Dữ liệu ở
  `core/lessons/grammar-diagrams.ts`, gắn theo tiêu đề mẫu.
- **Kiểm tra nhanh** dưới mỗi mẫu: ba câu ví dụ khoét phần mẫu, chọn phần còn thiếu trong các
  mẫu khác của cùng bài. Không vào lịch ôn.

`npm run verify:grammar-visual` soát cả năm phần trên cho đủ 50 bài.

**2. Luyện viết câu theo mẫu.** Gõ tay cả câu, hai chiều:

| Chiều | Câu hỏi | Đáp án |
| --- | --- | --- |
| Việt → Nhật | Tại sao bạn lại đến muộn vậy? | どうして おくれたんですか。 |
| Nhật → Việt | どうして おくれたんですか。 | Tại sao bạn lại đến muộn vậy? |

- **Chỉ có gõ đáp án**, không có trắc nghiệm — bốn câu dài bày ra để chọn thì đọc lướt là ra
  đáp án mà chẳng phải nhớ mẫu ngữ pháp nào.
- **Chọn mẫu đem ra luyện** — luyện riêng một mẫu hoặc trộn cả bài.
- **Gợi ý mẫu ngữ pháp** hiện dưới câu hỏi (`～んです — V thể ngắn ＋ んです`). Tắt đi thì
  phải tự nhớ ra mẫu nào hợp với câu.
- Chấm điểm **bỏ qua dấu câu và khoảng trắng**: thiếu một dấu `。` không có nghĩa là dùng sai
  ngữ pháp. Chiều Nhật → Việt còn nhận **các cách dịch tương đương** ngăn bằng dấu `/`.
- Phạm vi **★ Chưa nhớ**, giới hạn số câu, trộn thứ tự — giống các loại bài khác.

Bài ngữ pháp dùng lại nguyên màn hình luyện tập và màn hình kết quả của ba loại bài kia.

**Hiện có: trọn 50 bài** — 219 mẫu ngữ pháp, 828 câu ví dụ, 118 bảng biến đổi. Bài 1–25 là N5,
bài 26–50 là N4; lọc nhanh bằng nút **Cấp độ** ngay trên lưới thẻ.

Bài 1–25 và bài 39 soạn từ thư mục giáo trình trong `Downloads/Japanese`: slide `第NN課.pptx`
của phần N5, đối chiếu với mục "IV. Giải thích ngữ pháp" trong `Sách/Bản dịch và giải thích
ngữ pháp - Tập 1.pdf` và `Tập 2.pdf`. Riêng bài 39 không có slide nên bám hẳn theo Tập 2.

## Chia động từ

**Bốn dạng câu hỏi**

| Dạng | Ví dụ |
| --- | --- |
| Thể Mậu → thể khác | 逃げます → thể Te? → 逃げて |
| Thể khác → thể Mậu | 逃げて (thể Te) → thể Mậu? → 逃げます |
| Nhận diện nhóm động từ | 帰ります thuộc nhóm mấy? → Nhóm 1 |
| Nghĩa tiếng Việt → thể yêu cầu | "chạy trốn" → thể Te? → 逃げて |

Chọn được nhiều thể cùng lúc; mỗi động từ sẽ được hỏi một câu cho từng thể đã chọn.

**Không phải khai báo các thể.** Dữ liệu chỉ ghi thể ます + nhóm, app tự chia theo luật. Sửa một
động từ là sửa một dòng, không sợ gõ sai chính tả ở 4 cột khác nhau. Bảng chia đầy đủ hiện ngay
ở màn hình chi tiết bài học để tra cứu.

**Động từ đặc biệt.** Ba loại đều được xử lý:

- *Nhóm 1 nhìn như nhóm 2* — 帰ります, 入ります, 走ります, 切ります, 知ります… Đánh dấu bằng
  dấu `*` sau số nhóm; app gắn nhãn “đặc biệt” và cho **lọc riêng ra luyện** (phạm vi
  “Động từ đặc biệt”).
- *Ngoại lệ thể Te/Ta* — 行きます → 行って (không phải 行いて), あります → ない (không phải
  あらない). Nằm trong bảng bất quy tắc dựng sẵn, gắn nhãn “bất quy tắc”.
- *Nhóm 3* — します, 来ます và mọi động từ ghép ～します (勉強します, 結婚します…).

**Đáp án nhiễu bám sát lỗi thật.** Câu trắc nghiệm không lấy đại động từ khác mà ưu tiên theo thứ tự:

1. Chính động từ đó **chia nhầm nhóm** — hỏi thể Te của 走ります thì có đáp án 走りて (lỗi chia
   như nhóm 2). Đây là lỗi phổ biến nhất của người học.
2. Chính động từ đó ở **thể khác** — 走る, 走った, 走らない. Kiểm tra xem có phân biệt được các thể không.
3. Cùng thể đó của động từ khác, khi hai nguồn trên không đủ.

## Kanji

Tab **Kanji** là danh sách chữ Hán theo cấp JLPT: **2.123 chữ** — N5 118, N4 149, N3 375, N2 362,
N1 1.119 — lấy đúng theo `src/app/core/kanji/kanji-levels.ts`, và **giữ nguyên thứ tự** của danh
sách gốc (thứ tự dạy theo lối chiết tự: 一 二 八 六 日 目 三…, chữ ít nét và chữ làm thành phần của
chữ khác đi trước). Lưới hiện 12 ô một hàng, mỗi ô là chữ vẽ to kèm âm Hán Việt.

Mở một chữ ra là thấy chữ đó vẽ to, âm Hán Việt, số nét, dòng **Cấu tạo** (`燃` → `火 HỎA + 然
NHIÊN`, mỗi mảnh là link), và bảng các từ trong kho của ứng dụng có dùng chữ đó (từ · cách đọc ·
âm Hán Việt của cả từ · nghĩa · cấp độ). Ở giữa là hai khối:

- **Cách viết** — bên trái là *thứ tự nét*: từng nét đánh số ở đầu nét, nút "Xem cách viết"
  cho các nét hiện lần lượt như đang viết (tắt chuyển động trong hệ điều hành thì hiện ngay cả
  chữ). Bên phải là *viết thử*: viết bằng chuột / ngón tay, bấm Kiểm tra là thấy nét nào sai, sai
  kiểu gì, nét sai tô đỏ. Viết thử **không lưu gì** — muốn được chấm như một câu hỏi (4 lượt, màn
  kết quả, tính vào số câu hôm nay) thì vẫn có nút "Luyện viết chữ này" như trước. Cả hai dùng
  đúng dữ liệu nét và cách chấm của phần [Luyện viết chữ](#luyện-viết-chữ).
- **Cấu tạo chữ** — cây từ trên xuống: chữ ở gốc, các thành phần toả xuống theo thứ tự viết,
  mỗi thành phần lại tách tiếp (tối đa ba tầng: `燃 → 火 + 然 → 月 + 犬 + 灬 → 大 + 丶`). Màu nói
  thành phần là gì: xanh lam là chữ có trang riêng, vàng là bộ thủ, xám là mảnh chỉ có âm. Bấm
  một nút là sang trang chữ / trang bộ đó. Dưới cây là **"Chữ có chứa 燃"** — các chữ ghép
  *trực tiếp* từ chữ đang xem (寺 → 時 持 待…), hiện 24 chữ đầu, bấm "Hiện thêm" để xem hết.
  Chữ độc thể (日, 手) không có cây; nếu nó là bộ thủ thì đầu trang ghi "Chữ này cũng chính là
  bộ thủ 日" và dẫn sang trang bộ.

Cây cấu tạo đọc **đúng bảng chiết tự của khu Bộ thủ** (xem [Quy ước chiết tự](#quy-ước-chiết-tự))
qua bản gọn `kanji-parts.generated.ts` — không có cách tách nào viết riêng cho màn hình này.

### Đi từ một bài học sang

**Mọi bài từ vựng N3** (mười tám bài Mimikara N3) chia trang thành hai tab
ngay dưới tên bài: **Từ vựng** (khung luyện + bảng từ như mọi bài) và **Chữ Hán** (khung luyện âm +
thẻ từng chữ). Trước 2026-11-12 khối chữ nằm dưới bảng 50 từ trên cùng một trang, người dùng thấy
phải cuộn quá nhiều. Tab ghi trên URL (`?tab=kanji`): tải lại trang, quay về từ màn kết quả của
phiên luyện chữ, hay bấm "Bài sau" đều giữ đúng tab.
Điều kiện là `showsLessonKanji` ([`vocabulary.model.ts`](../src/app/core/lessons/vocabulary.model.ts)): bài từ
vựng có cấp N3 trong meta.json — bài N3 thêm sau này tự có khối, không phải khai id ở đâu. Bài
Minano (N5, N4) chưa bật; muốn bật thì nới điều kiện đó, khối tự dựng từ chính từ vựng của bài.

| Bài | Số chữ | Chữ của bài không có ô (không nằm trong danh sách Kanji của app) |
| --- | --- | --- |
| Mimikara N3 — Bài 1 / 2 / 3 / 4 / 5 / 6 | 77 / 78 / 52 / 30 / 40 / 59 | 叩 (bài 3), 儘 (bài 6) |
| Mimikara N3 — Bài 7 / 8 / 9 / 10 / 11 / 12 | 66 / 79 / 38 / 33 / 9 / 47 | 詫 (bài 7) |
| Mimikara N3 — Bài 13 / 14 / 15 / 16 / 17 / 18 | 41 / 85 / 53 / 21 / 5 / 15 | 炒 (bài 17) |

Sáu bài từ vựng 総まとめ N3 (Tuần 1) đã gỡ khỏi app ngày 2026-11-25; lộ trình N3 vẫn giữ các buổi đó
dưới dạng học trên sách.

々 (dấu lặp chữ) không phải chữ Hán nên không có ô — đúng như mong muốn. 栄 và 穴 thiếu vì danh sách
JLPT chép từ ảnh người dùng gửi (xem mục âm Hán Việt của từ N3 ở trên); 基 và 携 (Mimikara bài 12, 14, 15)
cũng thiếu như vậy và được bổ sung vào N2 cùng lượt. 叩, 儘, 詫, 炒 nằm ngoài bảng jōyō.

Bấm một chữ là mở `/kanji/<id>?lesson=<id bài>`. Tham số `lesson` làm ba việc:

- nút quay lại trỏ về **bài**, không về danh sách Kanji;
- "Chữ trước / Chữ sau" lật theo **thứ tự chữ trong bài** (滑 → 積 → 空…), không theo bảng JLPT;
- đầu trang nhắc lại **từ của bài** có dùng chữ đó (`積もる（つもる）Được tích tụ`) — bảng từ bên
  dưới chỉ lấy từ kho Minano và khu Bài tập, nên đây là chỗ duy nhất có đúng từ vừa đọc ở bài.

Bấm sang một thành phần (然 của 燃) thì tham số vẫn giữ để còn đường về bài; chữ đó không thuộc
bài nên "Chữ trước / Chữ sau" quay về dãy cùng cấp như thường.

Kho chữ (~300 kB) chỉ nạp ở bài có khối này; dữ liệu nét (~280 kB nén) chỉ nạp khi mở trang một
chữ, và chỉ lần đầu.

#### Âm On / Kun của chữ trong bài

Mỗi chữ của khối là một **thẻ học**: chữ to (bấm để mở trang chữ), âm Hán Việt, dòng **Âm On** và
dòng **Âm Kun**, rồi **các từ của chính bài** có dùng chữ đó — mỗi từ kèm cách đọc, phần đọc của chữ
được gạch dưới (冷蔵庫 <u>れい</u>ぞうこ) và nhãn **On** / **Kun** / **Đặc biệt** theo màu. Âm mà từ trong bài
dùng tới in đậm; âm "đặc biệt, dùng hẹp" của bảng gốc in mờ. Công tắc **"Che âm đọc để tự kiểm tra"**
làm mờ âm và cách đọc trên mọi thẻ; bấm một thẻ để mở thẻ đó. Nút ☆ trên thẻ đánh dấu "chữ chưa nhớ
âm".

- **Âm lấy từ đâu:** `joyo-readings.data.ts` — chép nguyên 常用漢字表 (平成22年内閣告示第2号, 2.136 chữ)
  cùng bảng 付表 (梅雨 つゆ, 部屋 へや…). Chữ hay âm bảng không có mà bài dùng tới thì khai tay ở
  `EXTRA_READINGS` (`kanji-readings.ts`): 叩, 儘 (ngoài bảng), 我 わ-が, 経 た-つ.
- **Từ nào đọc âm nào:** máy căn cách đọc của từ vào từng chữ (`alignReading`), có tính ba biến âm
  — đục âm đầu (誕生 → じょう), っ (出身 → しゅっ), okurigana lược khi viết (申込, 物置) — và chọn âm Kun
  theo đuôi viết sau chữ (倒す → たお-す, không phải たお-れる). Cụm 付表 (梅雨, 迷子, 手伝い) mang nhãn
  **Đặc biệt**: đọc cả cụm, không phải âm của chữ nào.
- `npm run verify:kanji-readings` soát bảng âm, 18 từ mẫu, và **mọi từ có chữ Hán của mọi bài N3** phải
  căn được — thêm bài N3 mới có âm ngoài bảng thì script báo đúng từ đó.

Trên thẻ là khung **"Luyện âm On / Kun"** (phạm vi: cả bài hoặc ★ chữ chưa nhớ; cụm, số câu, trắc
nghiệm hay gõ như bảng từ):

| Dạng | Hỏi | Đáp án | Lựa chọn nhiễu |
| --- | --- | --- | --- |
| Tổng hợp (mặc định) | ba câu liền nhau cho mỗi chữ: Hán Việt, On, Kun (thiếu loại âm nào thì bớt câu đó) | như ba dạng dưới | như ba dạng dưới |
| Chữ → âm Hán Việt | `冷` | `LÃNH` (gõ âm nào trong các âm của chữ cũng đúng; "Bỏ qua dấu" có tác dụng) | âm Hán Việt của chữ khác |
| Chữ → âm On, âm Kun | `冷` — âm On? / âm Kun? (mỗi chữ hai câu) | `れい` / `ひ・やす` (gõ âm nào của loại đó cũng đúng, hiragana hay katakana) | một âm loại kia của chính chữ đó + âm cùng loại của chữ khác trong bài |
| Đọc chữ gạch chân trong từ | `<u>冷</u>蔵庫` (từ ví dụ, kèm nghĩa) | phần đọc đúng như trong từ, kể cả biến âm: `れい`, 誕生 → `じょう` | các âm khác của chính chữ đó |
| Đề N3 · 問題1 漢字読み | `<u>関係</u>` + nghĩa (thay câu văn của đề); mỗi TỪ ví dụ một câu | `かんけい` (luôn trắc nghiệm) | đan xen các bẫy của đề thật: âm khác của chữ (せきけい), đục/trong (かんげい), trường âm (しょひ), っ (しゅけつ), âm ghép ゃゅょ (きんしょ), bỏ ん (かけい) — chỉ trong phần đọc của chữ Hán, không đụng okurigana; thiếu bẫy thì mượn cách đọc của từ khác cùng đuôi |
| Đề N3 · 問題2 表記 | `<u>かんけい</u>` + nghĩa | `関係` (luôn trắc nghiệm) | thay chữ đang học bằng chữ trong bộ cùng âm, đúng loại âm từ đó dùng (観係・感係; 押す → 負す・折す), rồi chữ cùng âm đầu |
| Viết chữ | `LÃNH` + gợi ý `れいぞうこ — tủ lạnh` | viết 冷 bằng chuột, chấm từng nét như khu Kanji | — (chữ chưa có nét mẫu bị bỏ, khung thiết lập báo số chữ bỏ) |

Phiên luyện là phiên của nơi mở nó (cờ `onKunMode`): ở bài N3 là phiên của **bài** (`lessonKind:
vocabulary`), ở tab Kanji › Âm On/Kun là bài tập `am-on-kun` — kết quả, "học cụm sau" và nút quay lại
về đúng trang. ★ của câu là ★ của **chữ**, lưu ở khoá riêng `<id>#am-on-kun` — không lẫn vào ★ từ
vựng của bài và không bị nút "Xoá ★" của bảng từ xoá. Câu âm On / Kun **không vào lịch ôn**: lịch
của bài từ vựng là lịch của TỪ.

#### Kanji luyện tập 320 từ có trong JLPT N3 — bảng chữ bài giảng

`/kanji/am-on-kun` (tab "Luyện 320 chữ N3" của khu Kanji, tên và thẻ ở Luyện tập › Bài tập do người dùng
đặt ngày 2026-11-10): 300 chữ chép từ tám ảnh bảng của bài giảng Kanji người dùng gửi ngày 2026-11-10
([`kanji-boards.data.ts`](../src/app/core/kanji/kanji-boards.data.ts)), đúng thứ tự trên bảng, mỗi ảnh
một "bảng". Hàng bị ảnh cắt ngang ở mép trên thì bỏ, không đoán — người dùng nói cả bộ là 320 chữ,
đọc được 300. Bộ chữ của bài giảng KHÔNG trùng danh sách N3 của app: trong 300 chữ có 186 chữ N3, 33
N4, 4 N5, 67 N2, 10 N1; ngược lại 189 / 375 chữ N3 không có trên bảng. Chữ thầy tô vàng (104 chữ) giữ dấu đó: nền vàng
trên thẻ, và công tắc "Chỉ chữ tô vàng trên bảng". Ảnh chụp ở các buổi khác nhau nên "tô vàng" là
"đã giảng tới lúc chụp", không phải danh sách học xong cố định.

| Bảng | Chữ đầu | Số chữ | Tô vàng |
| --- | --- | --- | --- |
| 1 | 駐無満… | 50 | 20 |
| 2 | 未末若… | 50 | 18 |
| 3 | 防救警… | 20 | 13 |
| 4 | 召必費… | 40 | 29 |
| 5 | 了登録… | 40 | 10 |
| 6 | 念涙笑… | 10 | 1 |
| 7 | 想練最… | 40 | 2 |
| 8 | 震波求… | 50 | 11 |

Thẻ và khung luyện là cùng khối với bài N3 (`shared/kanji-study`). Ví dụ của mỗi chữ, tối đa bốn từ:

1. **Từ viết tay** (`BOARD_EXAMPLES`): từ thầy ghi trên bảng (関係, 信じる, 血圧, 返事, 石けん, 津波,
   募集…) đứng đầu; rồi từ bù cho chữ kho từ chưa có ví dụ (各, 券, 鼻, 般…) hoặc thiếu một loại âm
   (過 thêm 過去 — On; 全 thêm 全く — Kun). Tất cả trong khoảng N5–N3.
2. **Từ trong kho** của khu Kanji (đã lọc N5–N3, bỏ cụm như 値段が上がります), ưu tiên từ dùng một âm
   chưa có ví dụ, rồi từ cấp thấp. Dạng ます của một từ đã có (押します cạnh 押す) không lặp lại.

`verify:kanji-readings` soát cả tám bảng: chữ có ở khu Kanji, không trùng giữa các bảng, từ viết tay
chứa chữ của nó và căn được âm, mỗi thẻ ít nhất hai ví dụ — trừ 召, 簡, 因, ba chữ mà trong khoảng
N5–N3 chỉ có một từ thông dụng (召し上がる, 簡単, 原因). Thêm bảng mới: nối một mục vào `KANJI_BOARDS`
với số bảng kế tiếp, chạy script, viết tay ví dụ cho chữ nào script báo thiếu.

### Các phần luyện tập

| Ở đâu | Chiều hỏi | Ví dụ | Cách trả lời |
| --- | --- | --- | --- |
| `/kanji` (danh sách) | Chữ Hán → âm Hán Việt | `海` → `HẢI` | gõ đáp án |
| `/kanji` (danh sách) | Âm Hán Việt → viết chữ | `HẢI` → vẽ 海 | viết bằng chuột |
| `/kanji/:id` (một chữ) | Viết đúng chữ đang mở | `HẢI` → vẽ 海 | viết bằng chuột |
| `/kanji/:id` | Từ kanji → nghĩa tiếng Việt | `海` → `biển` | gõ đáp án |
| `/kanji/:id` | Từ kanji → hiragana | `海` → `うみ` | gõ đáp án |
| `/kanji/:id` | Hỏi cả hai (mỗi từ 2 câu) | `海` → `biển` / `うみ` | gõ đáp án |

Phần viết tay xem ở mục [Luyện viết chữ](#luyện-viết-chữ) bên dưới.

Phần luyện âm Hán Việt nằm ở màn hình **danh sách** vì nó hỏi trên cả cấp đang xem — mở từng chữ
ra để luyện đúng một chữ thì mỗi phiên chỉ có một câu. Ba chiều còn lại hỏi trên **từ** nên nằm ở
màn hình một chữ.

Chữ có nhiều âm (行 HÀNH/HÀNG, 楽 LẠC/NHẠC, 長 TRƯỜNG/TRƯỞNG) thì gõ âm nào cũng được tính đúng.
Tuỳ chọn **"Bỏ qua dấu tiếng Việt khi chấm"** giúp gõ `HAI` cũng đúng cho `HẢI`.

### Ba file dữ liệu

```
src/app/core/kanji/
  kanji-levels.ts       ← DANH SÁCH JLPT: chữ nào thuộc cấp nào, và thứ tự hiển thị
  kanji-supplement.ts   ← âm Hán Việt viết tay cho chữ kho từ không suy được
  kanji-words.generated.ts  ← DO MÁY SINH: 2.123 chữ + âm Hán Việt + các từ dùng chữ đó
```

`kanji-levels.ts` là **nguồn duy nhất** quyết định chữ nào có mặt và thuộc cấp nào. Chữ có trong
kho từ nhưng không nằm trong ba danh sách thì không hiện ở khu Kanji.

### N2 và N1 khai khác ba cấp trên

Ba cấp N5→N3 nằm trong kho từ của ứng dụng nên âm Hán Việt **suy ra được từ chính nguồn**, và
chiết tự khai riêng ở `core/radical/radical-parts.ts`. Kho từ dừng ở 皆の日本語 bài 1-50, không
với tới N2 và N1 — hai cấp đó khai tay cả ba thứ trên **một dòng** ở `kanji-levels.ts`:

```
'病||疒+丙',        ← chữ | âm Hán Việt | chiết tự
'憲|HIẾN|宀+丰+罒+心'
```

Ô âm để trống nghĩa là "kho từ tự suy được" — script vẫn ưu tiên âm suy từ nguồn, dòng ở đây chỉ
là bản dự phòng. Gom ba thứ vào một dòng để chúng không bao giờ lệch nhau: thêm một chữ mà quên
âm hay quên chiết tự là điều không thể.

Hai cấp này chia theo nguyên tắc:

- **N2 (362 chữ)** — chữ mà **kho từ của ứng dụng có dùng** nhưng ba danh sách gốc chép thiếu
  (病 院 週 店 乗 近…). Vì kho từ có chúng nên chúng có sẵn từ minh hoạ và luyện được cả ba chiều
  như N5→N3. Vài chữ trong đó thật ra là trình độ N4/N3 — thà đứng hơi cao một cấp còn hơn vắng
  mặt khỏi ứng dụng.
- **N1 (1.119 chữ)** — phần còn lại của bảng jōyō, xếp theo **bộ thủ** của chữ. Kho từ không có
  chữ nào trong số này nên chúng chỉ luyện được "chữ → âm Hán Việt" ở khu Kanji; đổi lại chúng
  làm khu Bộ thủ dày lên hẳn (195/214 bộ có chữ ghép, so với 150 khi chỉ có N5→N3).

Tổng 2.123 chữ, thiếu 13 chữ so với bảng jōyō: bốn chữ 国字 không có âm Hán Việt (匂 峠 枠 匁) và
vài chữ hiếm. Thêm thì thêm dòng vào `KANJI_N1_ROWS` — script tự báo nếu thiếu âm hay chiết tự.

Muốn chữ N1 nào cũng luyện được nghĩa và cách đọc thì thêm từ chứa nó vào `data-source/` rồi chạy
lại `npm run generate:kanji` — script tự nhặt lên, và tự báo dòng âm Hán Việt ở đây đã thành thừa.

### Âm Hán Việt của từng chữ lấy ở đâu ra

Nguồn từ vựng ghi âm Hán Việt cho **cả từ** (`会社員 → HỘI XÃ VIÊN`), không ghi cho từng chữ. Mà
âm của một từ chính là âm các chữ ghép lại, nên khi số âm tiết khớp đúng số chữ Hán thì gán được
1:1: `会=HỘI`, `社=XÃ`, `員=VIÊN`. Một chữ được nhiều từ bỏ phiếu, âm nào nhiều phiếu nhất thì
thắng; các âm còn lại vẫn được nhận khi chấm. Từ nào lệch số âm tiết thì bỏ qua chứ không đoán.

`kanji-supplement.ts` lo phần còn lại, và là **dữ liệu duy nhất trong khu Kanji không tới từ
nguồn gốc**:

- **146 âm bổ sung** — phần lớn là chữ nằm trong danh sách JLPT mà kho từ chưa có từ nào chứa
  nó (chữ số kanji 三 六 八, và các chữ N3 như 匹 厚 肯 翌…), cộng vài chữ chỉ có trong bộ động từ
  khu Bài tập vốn không có cột âm Hán Việt.
- **0 chỗ sửa tay** — và đó là trạng thái đúng. Sáu chữ từng phải sửa (`試 泳 屋 洗 自 変`) đều
  là do một dòng nguồn gõ lệch dấu so với các dòng khác cùng chữ: `BỘ ÓC,部屋` cạnh `BỔN ỐC,本屋`,
  `THỦ TẢY,お手洗い` cạnh `TẨY,洗います`. Bản vá chữa cái BẢNG chứ không chữa cái NGUỒN, nên hai
  nơi nói khác nhau mãi. Nay 11 dòng nguồn đó đã sửa, kho từ tự nói đúng, và bảng chữ sinh ra
  **không đổi một chữ nào** sau khi bỏ hết bản vá — đúng bằng chứng rằng vá và sửa nguồn cho
  cùng một kết quả. Chỗ khai `HAN_VIET_FIX` vẫn giữ (rỗng) vì cơ chế còn cần cho lần sau.

```bash
npm run generate:kanji     # sinh lại kanji-words.generated.ts
npm run verify:kanji       # kiểm tra file sinh có khớp nguồn không (nằm trong npm run verify)
```

### Script tự soát những gì

- Chữ trong danh sách JLPT mà **chưa có âm Hán Việt** → phải thêm vào `kanji-supplement.ts`.
- Dòng bổ sung / dòng sửa tay đã **thừa** (kho từ tự lo được, hoặc chữ không còn trong danh sách).
- Chữ trong danh sách mà **chưa có từ nào** trong kho — vẫn hiện ở lưới và vẫn luyện âm Hán Việt
  được, chỉ chưa luyện từ được. Hiện có 139 chữ như vậy.
- **Danh sách JLPT có dấu hiệu chép thiếu**: chữ xuất hiện trong từ vựng bài 1-25 mà lại nằm
  ngoài cả ba danh sách. Giáo trình có dùng vài chữ khó thật, nhưng nếu trong danh sách cảnh báo
  có chữ cơ bản (病 院 週 切 所) thì gần như chắc chắn `kanji-levels.ts` đang thiếu hàng.

Mục từ vựng là cả một câu (`お帰りなさい。`, `国へ帰るの？`) bị loại khỏi khu Kanji — ở đây hỏi
nghĩa và cách đọc của MỘT TỪ. Chỉ lọc theo dấu câu chứ không lọc theo trợ từ: cụm cố định kiểu
`電車に乗ります` chính là thứ giáo trình dạy nguyên khối. Chúng vẫn nằm nguyên trong bài học.


## Bộ thủ

Tab **Bộ thủ** đi ngược chiều với tab Kanji: tab Kanji đi từ **chữ ra từ** (chữ 海 → 海外, 海岸),
tab này đi từ **mảnh ra chữ** (bộ 氵 → 海, 泳, 湯). Danh sách là **toàn bộ 214 bộ thủ Khang Hy**,
xếp theo số nét và chia thành 7 nhóm tab: 1-2, 3, 4, 5, 6, 7-8, 9+ nét.

Mỗi ô trong lưới là bộ vẽ to, **dạng viết khác** của nó khi nằm trong chữ (亻 của 人, 氵 của 水,
艹 của 艸) và âm Hán Việt. Mở một bộ ra là thấy âm Hán Việt, nghĩa tiếng Việt, **tên gọi tiếng
Nhật** (にんべん, さんずい…), số nét, và bảng các chữ Hán ghép từ bộ đó:

| Chữ | Âm Hán Việt | Chiết tự | Từ ví dụ | Cấp |
| --- | --- | --- | --- | --- |
| 休 | HƯU | 亻 + 木 — NHÂN MỘC | 休みます（やすみます）— nghỉ | N5 |
| 時 | THỜI | 日 + 寺 — NHẬT TỰ<br>寺=土+寸 | 時計（とけい）— đồng hồ | N5 |

Dòng `寺=土+寸` chỉ hiện khi bộ đang xem **nằm sâu bên trong** một thành phần: nhìn 時 = 日 + 寺
thì không ai đoán được vì sao chữ này lại nằm trong bộ 寸, nên bảng chỉ luôn ra chỗ đó.

### Các phần luyện tập

| Ở đâu | Chiều hỏi | Ví dụ | Cách trả lời |
| --- | --- | --- | --- |
| `/kanji/bo-thu` (danh sách) | Bộ thủ → âm Hán Việt | `氵` → `THỦY` | gõ đáp án |
| `/kanji/bo-thu` (danh sách) | Âm Hán Việt → viết bộ | `THỦY` → vẽ 氵 | viết bằng chuột |
| `/kanji/bo-thu/:id` (một bộ) | Viết đúng bộ đang mở | `THỦY` → vẽ 氵 | viết bằng chuột |
| `/kanji/bo-thu/:id` | Chữ ghép → âm Hán Việt | `休` → `HƯU` | gõ đáp án |
| `/kanji/bo-thu/:id` | Chữ ghép → các bộ tạo thành | `休` → `NHÂN MỘC` | gõ đáp án |
| `/kanji/bo-thu/:id` | Hỏi cả hai (mỗi chữ 2 câu) | `休` → `HƯU` / `NHÂN MỘC` | gõ đáp án |

Chiều **chiết tự** là phần riêng của khu này: gõ âm Hán Việt của từng bộ theo đúng thứ tự viết.
Gõ `NHÂN MỘC`, `NHÂN + MỘC` hay `NHÂN, MỘC` đều được tính đúng — dấu câu và khoảng trắng không
tính khi chấm. Đáp án là chữ Latin nên không cần bộ gõ tiếng Nhật.

Cũng như khu Kanji, phần luyện âm Hán Việt của **bộ** nằm ở màn hình danh sách (nó hỏi trên cả
nhóm nét đang xem), còn hai chiều hỏi trên **chữ ghép** nằm ở màn hình một bộ.

**Lịch ôn.** Câu gõ âm Hán Việt của một bộ vào lịch ôn dưới khoá `rc:<id bộ>`; câu hỏi trên chữ
ghép vào chung thẻ chữ Hán `kc:<id chữ>` với khu Kanji (cùng một chữ thì cùng một lịch), nguồn là
bộ đang mở. Nhờ vậy lưới bộ thủ chấm xanh bộ đã luyện, chấm cam bộ có mục đến hạn. Câu viết bằng
chuột không vào lịch, như khu Kanji.

### Ba file dữ liệu

```
src/app/core/radical/
  radical-list.ts       ← 214 BỘ THỦ: chữ, biến thể, âm Hán Việt, nghĩa, tên tiếng Nhật
  radical-parts.ts      ← CHIẾT TỰ N5→N3: mỗi chữ Hán gồm những bộ nào (642 dòng)
  radical-kanji.generated.ts  ← DO MÁY SINH: 214 bộ + 2.123 chữ + 5.604 lượt chữ ghép
  kanji-parts.generated.ts    ← DO MÁY SINH: bản chiết tự gọn cho cây cấu tạo ở trang một chữ
```

`kanji-parts.generated.ts` sinh cùng lượt với file trên, từ cùng bảng chiết tự, nhưng chỉ giữ
"chữ → thành phần" và "hình → bộ thủ, âm" (~50 kB) — trang một chữ không phải nạp cả 240 kB từ ví dụ
và bảng 214 bộ chỉ để đọc lại một chuỗi `日+寺`.

Khu này **không chép tay lại bất cứ âm Hán Việt hay nghĩa nào của CHỮ**: âm Hán Việt, cấp độ và
từ ví dụ của từng chữ ghép đều lấy thẳng từ `kanji-words.generated.ts` của khu Kanji, nên hai khu không
bao giờ nói khác nhau về cùng một chữ. Chạy `npm run generate:kanji` xong thì chạy tiếp
`npm run generate:radicals`.

```bash
npm run generate:radicals   # sinh lại radical-kanji.generated.ts
npm run verify:radicals     # kiểm tra file sinh có khớp nguồn không (nằm trong npm run verify)
```

### Quy ước chiết tự

- Tách theo **hình chữ nhìn thấy trên mặt giấy**, không theo từ nguyên: 服, 育, 勝 ghi là 月 (dù
  gốc là 肉月 ⺼), vì đó là thứ người học nhìn và gõ.
- Tách theo **biến thể đang thực sự viết** (亻 chứ không phải 人); bảng bộ thủ đã khai biến thể
  nên gom vẫn về đúng bộ gốc.
- Thành phần nào lại tách được nữa thì script **tự khai triển tiếp** (`時:日+寺` + `寺:土+寸` cho
  ra 時 gom được về cả bộ 寸), nhưng vẫn **giữ thành phần ở giữa**: 岩 = 山 + 石 mà khai triển hết
  thì bộ 石 mất sạch chữ của nó.
- 阝 là một hình nhưng **hai bộ**: đứng trước là 阜 (こざとへん — 降, 陽, 階), đứng sau là 邑
  (おおざと — 部). Script xét vị trí trong dòng chiết tự để chia đúng bộ.
- Chữ **độc thể** (bản thân nó là bộ thủ) ghi thành phần là chính nó (`日:日`) và không vào bảng
  của bộ nào cả.

### Script tự soát những gì

- Chữ trong danh sách JLPT mà **chưa có dòng chiết tự** → báo lỗi, phải thêm vào `radical-parts.ts`.
- Thành phần **chưa tra được âm Hán Việt** → cảnh báo; chữ đó vẫn hiện ở bảng nhưng bị loại khỏi
  chiều hỏi chiết tự (màn thiết lập nói rõ có bao nhiêu chữ bị loại).
- Dòng âm bù trong `PART_HAN_VIET` đã **thừa** (không ai dùng, hoặc tra được ở chỗ khác).
- Một hình được **hai bộ cùng nhận** — dấu hiệu bảng bộ thủ khai trùng biến thể.

Hiện có **195 / 214 bộ** có chữ ghép trong kho N5→N1; 19 bộ còn lại (龠, 鬯, 黹, 鼎…) vẫn hiện ở
lưới và vẫn luyện âm Hán Việt được, chỉ chưa luyện chữ được — bảng jōyō không có chữ thông dụng
nào ghép từ chúng.


## Trắc nghiệm Kanji theo bài

Tab **Kanji → Trắc nghiệm** (`/kanji/trac-nghiem`) là đề trắc nghiệm theo **bài** của nguồn đề,
khác hai tab bên cạnh vốn đi theo từng chữ / từng bộ. Hiện có **N5 · Bài 17, 19–24, 25 (phần 1, 2)** và **N4 · Bài 26, 28**
(20 câu mỗi bài). Mỗi bài hai phần như đề gốc:

| Phần | Câu hỏi | Ví dụ |
| --- | --- | --- |
| 問題1 · Đọc chữ Hán | chữ Hán gạch chân → chọn cách đọc | 〈雨戸〉を あけてください → あまど |
| 問題2 · Chọn cách viết | từ kana gạch chân → chọn chữ Hán | 〈はなび〉を みに 行きました → 花火 |

- **Dạng bài**: "Cả đề theo thứ tự" (không trộn, như làm bài thật), hoặc riêng 問題1 / 問題2.
- Bốn lựa chọn giữ **đúng thứ tự đề gốc**. Trả lời xong mỗi câu hiện từ (chữ Hán + cách đọc),
  nghĩa tiếng Việt và **mẹo phân biệt** với các lựa chọn nhiễu.
- Khối **Chữ & từ cần học** (bài soạn từ bài giảng, hiện có N4 · Bài 26, 28): mỗi chữ có âm Hán Việt,
  **âm On** và **âm Kun**, các từ dùng chữ đó — mỗi từ gắn nhãn đọc theo On hay Kun (hai màu cố
  định), bấm chữ để mở trang chữ ở tab Kanji.
- Khối **Xem đề** in cả đề như trên giấy, bật "Hiện đáp án" để dò. Dấu ★ và lịch ôn (thẻ `kq`,
  ôn cùng khu Kanji) như các khu khác.
- **Sửa so với đề gốc**: câu tiếng Nhật sai hoặc không tự nhiên được sửa, ghi rõ từng chỗ ở
  đầu mỗi bài trong `kanji-quiz.data.ts`. Bài 17: 1-10 (夢は…になることです), 2-5 (あまぎ,
  だれの). Bài 19: 1-3 (方言を話します), 1-5 (しゅみは読書です), 1-6 (店には), 2-6 (から),
  2-8 (日本語は). Bài 20 chỉ sửa trình bày (ngoặc kép thừa, khoảng trắng lạc). Bài 21: 1-10 (ワンさん). Bài 22: 1-5 (大好きな), 1-10 (大きな), 2-7 (神戸の). Bài 23: 1-4 (動きます), 1-5 (つくった), 1-8/1-9 (には), 2-3 (じゆうに使って), 2-5 (thêm ngữ cảnh), 2-6 (会社で), 2-7 (行きました), 2-8 (タイには). Bài 24: 2-9 thiếu lựa chọn thứ tư, thêm 支院. Bài 26, 28 không có đề gốc: đề do app soạn từ bảng từ trong ảnh bài giảng. Bài 25 phần 1 chỉ sửa trình bày; phần 2: 1-4 (パンダは), 2-4 (はってん), 2-8 (Ｂ社が, thêm 協刀), 2-9 (遅くなりました). Bản đề dán vào mất gạch chân nên chữ gạch chân suy từ bốn lựa chọn.

**Thêm một bài**: chép thêm một mục vào `core/kanji/kanji-quiz.data.ts` (cú pháp 〈gạch chân〉,
{漢字|かな}, đáp án ghi số 1–4), rồi chạy `npm run verify:kanji-quiz`. Bài mà nguồn chia thành
nhiều đề (Bài 25 phần 1, phần 2) thêm trường `part` — id bài thành `n5-25-p1`. Script soát bốn lựa chọn
khác nhau, đáp án trong 1–4, đúng một phần gạch chân, 問題1 gạch chữ Hán + lựa chọn kana,
問題2 ngược lại, và id câu không trùng.


## Luyện viết chữ

Cả tab **Kanji** lẫn tab **Bộ thủ** có thêm một chiều hỏi thứ hai: hiện âm Hán Việt rồi bắt
**viết chữ ra bằng chuột**. Trong khung vẽ có nét mẫu vẽ mờ kèm số thứ tự từng nét để đồ theo;
tắt tuỳ chọn *"Hiện nét mẫu để đồ theo"* thì phải viết từ trí nhớ.

Chấm xong, máy nói rõ **sai ở nét nào và sai kiểu gì**:

| Báo lỗi | Nghĩa |
| --- | --- |
| `Nét 3: viết ngược chiều` | đúng hình nhưng kéo ngược đầu (一 viết từ phải sang trái) |
| `Nét 2: đúng hình nhưng sai thứ tự nét` | nét này là nét khác của chữ, viết lộn trình tự |
| `Nét 4: lệch quá xa nét mẫu` | nét vẽ không khớp nét nào |
| `Nét 5: còn thiếu` / `thừa so với chữ mẫu` | số nét không đúng |

Những nét sai được **tô đỏ ngay trên khung vẽ**, nên đọc "sai nét 3" là nhìn thấy ngay nét nào.
Nhận xét hiện **ngay sau mỗi lần bấm Kiểm tra**, không đợi tới lúc hết bốn lượt: ba lần sai đầu
câu hỏi vẫn đang mở, mà đó mới là lúc cần biết mình hỏng nét nào để sửa.

Chấm xong — đúng hay hết bốn lượt đều vậy — có nút **"Viết lại chữ này"**: xoá khung và viết lại
bao nhiêu lần tuỳ ý. Lượt viết lại vẫn được chấm để đối chiếu nhưng **không đụng tới kết quả
phiên**; luyện thêm cho quen tay không phải là làm lại bài.

Mở một chữ ở `/kanji/:id` (hay một bộ ở `/kanji/bo-thu/:id`) là thấy ngay khối **"Luyện viết chữ này"**
— kể cả với hơn một nghìn chữ trong danh sách JLPT mà kho từ chưa có từ nào dùng tới. Trước đây
những chữ đó mở ra chỉ có đúng một dòng cảnh báo "chưa luyện từ ở đây được". Ở trang một chữ Hán,
khối này nay là **Cách viết**: thứ tự nét và ô viết thử nằm ngay trên trang (xem mục
[Kanji](#kanji)), nút mở phiên luyện vẫn ở đó.

Các nét thiếu (hay thừa) liền nhau được gộp thành một dòng — viết mỗi nét đầu của chữ 16 nét thì
nhận xét là `Nét 1: lệch quá xa nét mẫu` + `Nét 2–16: còn thiếu`, không phải mười sáu dòng.

### Chấm ngay trên máy, không gọi dịch vụ nào

Không có nhận dạng chữ viết tay, không gọi API, không tốn chi phí mỗi lượt chấm: ở đây đã biết
trước người học **đang viết chữ nào**, nên việc còn lại chỉ là so hình nét vừa vẽ với nét mẫu.
Cách so: mỗi nét được rút về 10 điểm cách đều theo chiều dài, rồi đo khoảng lệch trung bình giữa
nét vẽ và nét mẫu **cùng thứ tự**. Thêm một phép so hướng nét riêng, vì viết ngược một nét ngắn
chỉ làm các điểm lệch đi đúng bằng chiều dài nét — đo khoảng cách không thôi thì một phần ba số
chữ viết ngược vẫn lọt.

`npm run verify:drawing` chạy lại toàn bộ 2.231 chữ mỗi lần: chữ phải tự khớp chính nó, vẫn khớp
khi thêm nhiễu cỡ bàn tay run, và phải bị bắt lỗi khi cố tình viết ngược / lộn thứ tự / thiếu /
thừa nét.

### Dữ liệu nét lấy từ KanjiVG

Nét mẫu rút từ [**KanjiVG**](https://kanjivg.tagaini.net) — bộ dữ liệu nét viết chữ Hán, giấy
phép **CC BY-SA 3.0**, lấy qua devDependency `@madcat/kanjivg` (chỉ dùng lúc sinh dữ liệu, không
đi vào bản build).

```
src/app/core/strokes/
  stroke.model.ts       ← kiểu dữ liệu nét, mã hoá/giải mã, lấy mẫu lại nét vẽ tay
  stroke-score.ts       ← cách chấm: so nét vẽ với nét mẫu
  stroke-store.ts       ← nạp dữ liệu nét theo yêu cầu
  stroke-data.generated.ts  ← DO MÁY SINH: nét của 2.231 chữ (473 kB)
  stroke-coverage.generated.ts  ← DO MÁY SINH: danh sách chữ có dữ liệu nét
  stroke-path.ts        ← đọc đường gốc KanjiVG, rút nét chấm từ nó, đặt số thứ tự nét
  stroke-path-store.ts  ← nạp đường gốc theo nhóm cấp
  stroke-paths-<n5|n4|n3|n2|n1|radical>.generated.ts  ← DO MÁY SINH: đường gốc để VẼ
  stroke-path-shards.generated.ts  ← DO MÁY SINH: chữ nào ở nhóm nào
```

`stroke-data.generated.ts` **không đi vào gói chính**: nó chỉ được nạp bằng `import()` động lúc người học
mở phần luyện viết, nên ai không dùng tính năng này thì không phải tải 473 kB đó. Danh sách chữ
viết được tách riêng ra `stroke-coverage.generated.ts` (vài kB) để màn hình danh sách đếm được số câu mà
không phải nạp cả kho.

**Hai bản của cùng một nét: bản để CHẤM và bản để VẼ.** `stroke-data.generated.ts` giữ mỗi nét 10 điểm
làm tròn về lưới 64 mức — đủ để so hai nét, nhưng vẽ lại từ đó thì nét ngang gợn sóng và góc gập bị bo
tròn. Nên hình thứ tự nét và nét mẫu mờ trong khung viết vẽ từ **đường gốc** của KanjiVG (Bézier, làm
tròn một chữ số thập phân trên khung 109), chia theo cấp JLPT để trang một chữ chỉ tải nhóm của chữ đó
(15–290 kB nén, so với 280 kB nén của cả bản chấm). Trang một chữ còn rút luôn nét chấm cho ô viết thử
từ đường gốc này, nên không phải tải bản chấm; màn luyện vẫn chấm theo bản chấm như cũ.

Bộ đọc đường SVG (`pathToPoints` trong `stroke-path.ts`) là DUY NHẤT — script sinh dữ liệu gọi đúng hàm
đó để rút ra bản chấm. `verify:drawing` kiểm mỗi chữ có đường gốc ở đúng một nhóm, cùng số nét, và
điểm chấm rút từ đường gốc lệch bản chấm không quá một nấc của lưới 64 mức.

Bản KanjiVG trong gói npm không kèm vị trí số thứ tự nét, nên số được đặt tự động: lùi về trước đầu
nét, và nếu chỗ đó đã có số khác thì thử sang hai bên, xa hơn một chút (`strokeLabels`).

Sinh lại sau khi đổi danh sách chữ hoặc đổi số điểm lấy mẫu:

```bash
npm run generate:strokes
```

KanjiVG không có nét của **14 chữ** (叚 丩 业 丰 丂 乚 㔾 戶 爫 牜 犭 ⺼ 辵 靑 — phần lớn là biến thể
bộ thủ hiếm). Những chữ đó không hiện nút luyện viết, và màn thiết lập nói rõ có bao nhiêu chữ bị
loại khỏi phiên.


## Bài tập bổ trợ

Tab **Bài tập bổ trợ** gom mọi cách luyện không phải là bài từ vựng của giáo trình:

| Nhóm | Nội dung | Mở ở |
| --- | --- | --- |
| **Từ vựng** | Bộ từ luyện riêng, không thuộc bài nào của giáo trình: **60 phó từ N5–N4** (`data-source/pho-tu-so-cap`). Mở bằng màn hình bài từ vựng, luyện đủ 4 chiều | `/luyen-tap/bai-tap/pho-tu-so-cap` |
| **Bài tập** | Ba bài chuyên đề cài sẵn trong mã nguồn: tự/tha động từ, chuyển thể, số đếm | `/luyen-tap/bai-tap/<id>` |
| **Chia động từ** | Bài động từ theo giáo trình, từ `data-source/` | `/luyen-tap/bai-tap/dong-tu-bai-N` |
| **Dịch hội thoại** | Bài hội thoại theo giáo trình và bài dịch chuyên đề, từ `data-source/` | `/luyen-tap/bai-tap/hoi-thoai-bai-N` |

Đầu trang có **ô tìm kiếm** lọc mọi nhóm cùng lúc; nhóm không còn thẻ nào khớp thì mất luôn
cả tiêu đề nhóm chứ không để lại một tiêu đề trống. Số liệu ở góc phải đếm theo đúng phần đang
hiện.

Bài từ vựng nào xếp vào tab này thay vì tab Từ vựng là khai ở `EXERCISE_VOCAB_LESSONS` trong
[`core/paths.ts`](../src/app/core/paths.ts): danh sách hai tab, đường dẫn bài, nút quay lại và
nút trước/sau đều tra hàm `tabOfLesson` ở đó.

Ba bài chuyên đề nằm ngoài giáo trình. Hai bài động từ gom động từ của nhiều bài lẫn nhiều cấp
theo một chủ đề ngữ pháp, thay vì bám theo thứ tự bài trong sách; cả hai **chỉ có gõ đáp án** —
mục tiêu là tự viết ra được dạng đúng, mà bày sẵn bốn đáp án thì chỉ còn là nhận mặt chữ. Bài
**Số đếm & trợ số từ** có màn hình riêng ở `/luyen-tap/bai-tap/so-dem`. Hai sách ngữ pháp N4 không có thẻ
ở tab này: chúng có tab con riêng (xem [Luyện tập ngữ pháp N4](#luyện-tập-ngữ-pháp-n4)). Ghi
chú về cách trả lời đặt ngay trong nhóm của chúng chứ không ở cuối trang: bài **Chia động từ**
bên dưới có trắc nghiệm theo cách riêng, treo ghi chú ở cuối trang là nói sai về nó.

### 1. Tự động từ & Tha động từ (N5 → N3)

Cho một vế, viết ra vế còn lại của cặp. **58 cặp**, mỗi vế có nghĩa tiếng Việt riêng vì cả
cặp cùng nói về một sự việc nhưng khác hẳn ở chỗ ai làm.

| Chiều | Câu hỏi | Đáp án |
| --- | --- | --- |
| Tự → Tha | 開きます | 開けます |
| Tha → Tự | 消します | 消えます |
| Trộn cả hai chiều | mỗi cặp được hỏi cả xuôi lẫn ngược | |

### 2. Chuyển thể động từ (N5 → N2)

Chuyển thể lịch sự ます sang **12 thể** và ngược lại, chia ba nhóm bốn thể:

| Nhóm | Các thể |
| --- | --- |
| Thể cơ bản | từ điển (る), Te, Ta, Nai |
| Điều kiện · Ý chí · Mệnh lệnh | ば, よう, ろ, るな |
| Khả năng · Bị động · Sai khiến | れる, られる, させる, させられる |

**293 động từ**, đủ ba nhóm kể cả các trường hợp đặc biệt:

- *Nhóm 1 nhìn như nhóm 2* — 帰ります, 入ります, 走ります, 切ります, 知ります, 滑ります, 握ります,
  蹴ります, 喋ります, 参ります… Gắn nhãn “đặc biệt” và **lọc riêng ra luyện được**.
- *Ngoại lệ* — 行きます → 行って, あります → ない.
- *Kính ngữ chia bất quy tắc* — いらっしゃいます, くださいます, なさいます, おっしゃいます.
- *Nhóm 3* — します (khả năng là できる, 勉強できる), 来ます (来られる, 来い, こさせる…),
  持って来ます và các động từ ghép ～します.
- *Động từ không chủ ý* (分かります, あります, 見えます, 咲きます…) và *kính ngữ* (いらっしゃいます,
  伺います, 申します…) chỉ được hỏi thể cơ bản và thể ば: 分かれる, 見えられる là những chữ không ai
  dùng. Bảng tra cứu hiện “—” ở các ô đó. Danh sách nằm ở `NON_VOLITIONAL_IDS` / `KEIGO_IDS`
  trong `exercise-verbs.ts`.
- *Cách viết khác cũng đúng* — bị động sai khiến nhóm 1 gõ dạng rút gọn (書かされる) cũng được;
  する → せよ cũng được.

| Chiều | Câu hỏi | Đáp án |
| --- | --- | --- |
| ます → thể khác | 帰ります → thể Te? | 帰って |
| thể khác → ます | 帰って (thể Te) → thể Mậu? | 帰ります |
| Trộn cả hai chiều | mỗi cặp được hỏi cả xuôi lẫn ngược | |

Chọn được nhiều thể cùng lúc, hoặc cả nhóm một lần; mỗi động từ được hỏi một câu cho từng thể
đã chọn. Lịch ôn tập vẫn chỉ hỏi bốn thể cơ bản.

### Điểm chung của hai bài tập động từ

- **Lọc theo cấp độ** — bật tắt N5 / N4 / N3 / N2, bảng tra cứu và số câu đổi theo ngay.
- **Gõ bằng kana cũng đúng** — `かえって` được tính đúng như `帰って`. Cách đọc được chia bằng
  đúng engine chia thể (luật chia bám vào kana ở đuôi), nên không phải khai tay thể nào cả.
- **Phạm vi ★ Chưa nhớ**, giới hạn số câu, trộn thứ tự, hiện/ẩn nghĩa tiếng Việt — giống các
  loại bài khác. Dấu ★ lưu riêng cho từng bài tập.
- **Bảng tra cứu** ngay dưới phần thiết lập: bảng cặp tự/tha động từ, hoặc bảng chia đủ 12 thể
  (xem từng nhóm bốn thể; chọn thêm thể nào thì bảng mở đúng nhóm đó).
- Dùng lại nguyên màn hình luyện tập và màn hình kết quả của các loại bài kia.

Dữ liệu cả ba bài tập nằm thẳng trong mã nguồn (`src/app/core/exercises/`) chứ không đi qua
`data-source/` + `npm run generate`: đây là chức năng cố định của ứng dụng, không phải nội dung
người dùng tự nạp thêm. `npm run verify:conjugation` kiểm tra phần dữ liệu động từ — mọi động
từ phải chia được theo nhóm đã khai, cách đọc phải là kana thuần kết thúc bằng ます và cũng
phải chia được, không có id nào trùng.

## Luyện tập ngữ pháp N4

Tab con **Ngữ pháp N4** trong nhóm Luyện tập. Sách N3 dùng chung màn hình này (xem phần dưới).
Tab vnjpclub từng dùng chung màn hình này đã gỡ ngày 02/12/2026.

Chép từ tài liệu **“TỔNG HỢP NGỮ PHÁP N4”**, giữ đúng thứ tự và cách chia mục của tài liệu
(49 mục), thêm mục 50 **Trợ từ「で」** chép từ bài
[vnjpclub](https://www.vnjpclub.com/ngu-phap-n4/joshi-de-n4.html), và mục 51–65 (thêm 11/12/2026)
cho những mẫu có trong bộ ảnh "Tổng hợp ngữ pháp JLPT N4" (Tổ JP, 112 mẫu) mà tài liệu chưa có:
cho phép/cấm đoán, 前に/てから, so sánh, しか/ばかり/さえ/だけでなく, おかげで/せいで,
でしょう/そうにない/わけではない/っぽい/がる, とのことです/って/ように言う/と聞く,
について/に対して/として, まま/ようとする/てほしい, くなる, たことがある/たり, てくる/ていく,
ごろ/くらい, ている (thói quen, nghề nghiệp, trạng thái) — câu ví dụ đầu mỗi mẫu là câu trong ảnh,
còn lại app tự viết. Tổng **65 mục**, **134 mẫu** có ý nghĩa để luyện, **484 câu ví dụ** đem ra
luyện (thêm vài câu chỉ để đối chiếu). Màn hình riêng ở `/luyen-tap/ngu-phap-n4` gồm ba phần:

- **Cách học hiệu quả** — bốn bước ngắn ở đầu trang: đọc một mục, học mục đó theo lộ trình,
  đánh ★ câu còn lưỡng lự, hôm sau vào tab Ôn tập trước khi học mục mới.
- **Ngữ pháp & câu ví dụ** — danh sách 65 mục, đóng sẵn nên cũng là mục lục. Mở một mục ra là
  đủ phần tài liệu viết: ý nghĩa, công thức, giải thích, bảng (kể cả bảng 70 cặp tự/tha động từ,
  bảng kính ngữ), lưu ý, câu dùng sai (✗), từng câu ví dụ kèm lời giải thích, và bài luyện tập
  của tài liệu (đáp án gập lại). Câu tiếng Nhật có **furigana** — tài liệu ghi cách đọc trong
  ngoặc, ở đây đổi thành chữ nhỏ trên đầu, bật tắt được. Ô tìm lọc theo tên mẫu, ý nghĩa, câu
  ví dụ (cả chữ Hán lẫn kana) hay bản dịch, và mở sẵn các mục khớp. Mỗi mục có nút **Học mục
  này: dễ → khó**.
- **Thiết lập luyện tập** — một lộ trình năm bậc từ dễ đến khó, luyện cả lộ trình hoặc từng bậc:

| Bậc | Dạng | Câu hỏi | Trả lời |
| --- | --- | --- | --- |
| 1 · Dễ | Ngữ pháp → Ý nghĩa | ～ながら | chọn 1 trong 4 ý nghĩa |
| 2 · Dễ | Ý nghĩa → Ngữ pháp | Vừa … vừa … | chọn 1 trong 4 mẫu |
| 3 · Vừa | Điền vào chỗ trống | テレビをみ（　）、ごはんを食べます。 + nghĩa tiếng Việt | chọn 1 trong 4 mẫu |
| 4 · Vừa | Sắp xếp câu | Tôi vừa xem ti vi vừa ăn cơm. | bấm các mảnh câu theo thứ tự |
| 5 · Khó | Dịch Việt → Nhật | Cái cốc này khó vỡ. | gõ: このコップは われにくいです。 |

Ngoài lộ trình còn hai dạng: dịch Nhật → Việt, và ý nghĩa trộn cả hai chiều.

**Vì sao có hai bậc giữa.** Trước đây chỉ có bậc 1–2 (trắc nghiệm ý nghĩa) và bậc 5 (gõ cả câu
tiếng Nhật). Từ chọn một trong bốn ý nghĩa nhảy thẳng sang tự viết câu là hụt hẳn hai nấc —
đúng chỗ người học thấy "không biết bắt đầu từ đâu". Bậc 3 bắt đặt mẫu vào một câu cụ thể, bậc 4
bắt dựng câu nhưng chưa bắt nhớ từ vựng và gõ bộ gõ tiếng Nhật.

**Lộ trình** (dạng mặc định, cũng là nút **Học mục này: dễ → khó** ở cuối mỗi mục) đi **theo
mục**: mục này đủ năm bậc rồi mới sang mục sau, không phải bậc 1 của cả 65 mục rồi mới tới
bậc 2 — đi theo bậc thì tới lúc sắp xếp câu của ～ながら, người học đã qua hơn trăm câu của
mẫu khác. Trong một bậc thì trộn thứ tự, giữa các bậc thì không bao giờ. Chọn số câu là học theo
chặng: hết chặng, màn kết quả mời học tiếp chặng sau (cùng cơ chế "học theo cụm" của bài từ
vựng). Cả tài liệu là 1.071 câu hỏi nên khung thiết lập nhắc chia chặng khi chưa chọn số câu.

**Bậc 3 — chỗ trống.** Phần ngữ pháp của từng câu ví dụ được đánh dấu ngay trong dữ liệu bằng
`《…》` (bóc ra lúc nạp, không bao giờ tới màn hình hay bộ chấm, nên id câu không đổi):

```ts
['テレビをみ《ながら》、ごはんを{食|た}べます。', 'Tôi vừa xem ti vi vừa ăn cơm.'],
['{安|やす}《ければ@ba》、{買|か}います。', …],   // câu ở mục so sánh: chỗ trống thuộc mẫu ～ば
['{広|ひろ}い《し》、{家賃|やちん}が{安|やす}い《し》、…'],      // nhiều chỗ trống trong một câu
```

Lựa chọn là **tên mẫu**, không phải chữ điền vào: chữ điền vào mỗi câu một dạng chia (あれば,
飲んだら…), lấy chữ của câu khác làm đáp án nhiễu thì nhìn động từ là loại được. Nghĩa tiếng
Việt luôn hiện dưới câu — thiếu nó thì 「テレビをみ（　）」 điền ～たら cũng thành câu đúng ngữ
pháp. Để không có câu hai đáp án đúng, đáp án nhiễu **không** lấy trong cùng nhóm mẫu thay được
cho nhau ngay trong câu (`N4_INTERCHANGEABLE_GROUPS`: ば/たら/と/なら, ようと思う/つもり/予定,
よう/そう/らしい…) và không lấy mẫu có thể trùng hình thức (`N4_SAME_FORM`: 来られる vừa là
thể khả năng, bị động, tôn kính ngữ). Mười câu "Bài luyện tập" của tài liệu cũng vào bậc này —
chính phần phân biệt よう/そう/らしい mà câu tự sinh không hỏi được.

**Bậc 4 — mảnh câu.** [`translation/chunks.ts`](../src/app/core/translation/chunks.ts) cắt câu bằng
vài quy tắc đủ cho câu N4 (khoảng trắng, 、, trợ từ sau chữ Hán/katakana, を, の/こと + trợ từ),
không cần bộ tách từ. 236/351 câu ra được 3–7 mảnh; câu ngắn hơn bị bỏ khỏi bậc này vì hai mảnh
thì sắp xếp chỉ còn là đoán. Câu ghép xong chấm như câu gõ tay, nên cách nói khác tài liệu ghi
cũng đúng; xếp đúng ý mà khác thứ tự tài liệu thì người học tự xác nhận được. Sai một lần thì
giữ nguyên cách xếp để sửa từng mảnh. Phím số bấm mảnh, Backspace bỏ mảnh vừa xếp, Enter chấm.

Câu ví dụ viết theo cú pháp câu mẫu của khu Luyện dịch (`{漢字|かな}`, `[a/b]`), nên khi dịch
sang tiếng Nhật thì gõ chữ Hán, gõ kana hay gõ lẫn đều đúng, và chỗ tài liệu ghi hai cách nói
(いつ/何時に) thì cách nào cũng được. Phần ý nghĩa là trắc nghiệm vì ý nghĩa là một câu mô tả
dài; đáp án nhiễu ưu tiên lấy trong nhóm mẫu dễ nhầm (ば / たら / と / なら, よう / そう / らしい…),
và không bao giờ lấy mẫu cùng nghĩa (thể khả năng / ～ことができる).

Chọn được mục đem ra luyện, phạm vi ★ (★ đánh trên câu ví dụ ở các bậc câu, trên mẫu ở các bậc ý
nghĩa), số câu, gợi ý mẫu ngữ pháp, furigana. Câu đã chấm ở bậc 1–2 và bậc 5 tự vào lịch **Ôn
tập** ở khu Ngữ pháp — khoá `nm:<id mẫu>` cho ý nghĩa, `ne:<id câu>` cho câu ví dụ. Hai bậc giữa
**không** vào lịch: chúng là nấc để leo lên bậc dịch; ghi chung vào thẻ `ne` thì xếp đúng mảnh
một lần là đẩy thẻ dịch câu lên nấc, dù người học chưa tự viết nổi câu đó. Mỗi mục trong danh
sách hiện **Đã luyện x/y** — số mẫu và câu của mục đã có lịch ôn — để biết mình đang ở đâu trong
65 mục.

`npm run verify:n4` soát dữ liệu: cú pháp furigana, cách đọc phải là kana, id câu / id mẫu / id
câu luyện tập không trùng, ý nghĩa và tên mẫu không trùng (trùng là có câu trắc nghiệm hai đáp
án đúng), không còn cách đọc viết trong ngoặc như bản gốc. Với hai bậc giữa: mọi câu đem ra luyện
phải có chỗ trống `《…》` trỏ về một mẫu có ý nghĩa, câu nhắc lại ở mục so sánh phải đánh dấu y
như bản gốc, và các mảnh của mọi câu ghép lại phải được chấm đúng. `npm run verify:answer` thử chấm mọi câu ví dụ với các
cách gõ khác nhau.

## Luyện tập ngữ pháp N3

Tab con **Ngữ pháp N3** trong nhóm Luyện tập (`/luyen-tap/ngu-phap-n3`), cùng màn hình và cùng
lộ trình năm bậc với Ngữ pháp N4 ở trên — chỉ khác dữ liệu
([`n3-grammar.ts`](../src/app/core/exercises/n3-grammar.ts)).

Chép từ tài liệu **“TỔNG HỢP NGỮ PHÁP N3”** (110 mẫu – Tuần 1, 2, 4, 5, 6; bản tóm tắt quyển
総まとめ N3 文法, thiếu Tuần 3 vì file gốc không có). Giữ cách chia của tài liệu: **mục 1–12 là 12
nhóm theo chức năng** (bị động – sai khiến, dạng nói tắt, các mẫu ように, … わけ và phủ định mạnh),
mỗi mẫu có ý nghĩa, cách chia, câu ví dụ và dòng "Bài gốc: Tuần X, Ngày Y" để tra lại sách.
**Mục 13 là phần "Phân biệt các mẫu dễ nhầm"** của tài liệu (13 cặp/bộ, mỗi bộ một bảng). Tổng:
**110 mẫu** luyện ý nghĩa, **202 câu ví dụ** (142 câu đủ dài để sắp xếp).

Những chỗ thêm vào so với tài liệu, đều để luyện được:

- **Furigana** `{漢字|かな}` cho mọi câu ví dụ (tài liệu không ghi cách đọc) và dấu chỗ trống `《…》`.
- **Bài luyện tập của mục 13 — 35 câu do ứng dụng soạn**, theo đúng quy tắc phân biệt của tài liệu
  (tài liệu ghi rõ đã bỏ bài luyện tập và đề thực chiến Ngày 7). Mỗi câu chỉ có một đáp án đúng
  theo quy tắc, và có **lời giải thích hiện sau khi trả lời** (`explain` — trường thứ năm của câu
  luyện tập; `note` thì hiện ngay dưới câu hỏi nên không dùng để ghi lý do).
- Ý nghĩa rút thành một dòng để làm đáp án trắc nghiệm; vài mẫu gần nghĩa ("càng… càng", "ngay
  cả", "về", "tức là"…) khai ở `N3_SYNONYMS` để không bao giờ làm đáp án nhiễu cho nhau. Các nhóm
  mà chính câu ví dụ thay được cho nhau (みたい/らしい/っぽい, わりに/くせに, の/こと…) khai ở
  `N3_INTERCHANGEABLE_GROUPS` — bậc 3 không lấy nhiễu trong nhóm đó; phân biệt chúng là việc của
  mục 13.

Bước 1 của khối "Cách học hiệu quả" có lời riêng (`GrammarBook.guideReadKey`): một mục ở đây là cả
một nhóm 6–15 mẫu, nên gợi ý khoảng 5 mẫu mới mỗi ngày và chọn "Số câu" để học một nhóm dài làm
vài chặng. Id mẫu đều mang đầu `n3-` vì khoá lịch ôn `nm:<id mẫu>` dùng chung cho mọi sách.

## Tính năng chung

**Câu ví dụ tô sẵn từ đang học**

Ở mọi chỗ hiện câu ví dụ của một từ, từ đang học được tô màu nhấn ngay trong câu, **kể cả khi
đã chia**: 渇く → 渇いた, 殴る → 殴られました, 得意な → 得意です, 「（お）湯を沸かす」 → お湯を沸かして.

| Ở đâu | Câu nào |
| --- | --- |
| Cột **Ví dụ** của bảng từ | mọi bài có câu ví dụ: N3, 皆の日本語 26–50, chủ đề |
| Phần ôn lại sau mỗi câu **luyện từ vựng** | dòng **Ví dụ** kèm bản dịch, trọn một hàng — luyện theo bài, theo chủ đề và phiên ôn tập (cùng dựng câu ở `vocabulary-questions.ts`) |
| Bảng xem trước ở trang **Nạp bài** | để thấy trước câu nào máy không tìm ra từ |

Máy đoán gốc của từ rồi đi qua đuôi chia
([`example-highlight.ts`](../src/app/core/japanese/example-highlight.ts)), và dừng trước phần không
thuộc từ (渇いた|ので, 預かって|くれました) để chỉ sáng đúng từ đó. Không tìm ra thì hiện nguyên
câu — tô nhầm chỗ còn tệ hơn không tô. Kiểu tô `.example-word` nằm ở `styles/shared.css` để mọi
màn hình dùng chung. `npm run verify:example-highlight` chốt 25 ca khó và đòi **mọi câu ví dụ của
bài N3** (1.095 câu) đều tô được; 皆の日本語 tô được 804/805
câu (câu sót là kính ngữ お掛けください).

**Bốn chiều luyện tập (bài từ vựng)**

| Chiều | Câu hỏi | Đáp án |
| --- | --- | --- |
| Nhật → Việt | 逃げます | chạy trốn/ bỏ chạy |
| Việt → Nhật | chạy trốn/ bỏ chạy | 逃げます |
| Nhật → Hán Việt | 逃げます | ĐÀO |
| Hán Việt → Nhật | ĐÀO | 逃げます |

**Hai cách trả lời**

- **Trắc nghiệm 4 đáp án** — bấm chuột hoặc nhấn phím `1`–`4`.
- **Gõ đáp án** — gõ rồi nhấn `Enter`.

**Quy tắc chấm**

- Trả lời đúng → hiện phản hồi, nhấn `Space` để sang câu tiếp theo.
- Trả lời sai → được thử lại. Sai **4 lần** thì hiện đáp án và **tính sai** câu đó; xem xong
  nhấn `Space` để đi tiếp.
- Riêng trắc nghiệm, số lượt sai tối đa bằng số đáp án nhiễu (3 với câu 4 lựa chọn) — chọn hết
  đáp án sai là đã lộ đáp án đúng nên tính sai luôn.
- Nút **“Chịu, xem đáp án”** cho phép bỏ qua sớm, câu đó tính là sai.

**Tuỳ chọn độ khó**

- Hiện/ẩn âm Hán Việt kèm câu hỏi (chỉ ở hai chiều Nhật ↔ Việt; tắt đi để khó hơn).
- Trộn thứ tự câu hỏi.
- Giới hạn số câu (10 / 20 / 30 / 50 / tất cả).
- Bỏ qua dấu tiếng Việt khi chấm (chỉ áp dụng cho chế độ gõ).

**Học theo cụm — 10 / 20 / 30 từ mới mỗi lượt**

Chọn số câu xong sẽ hiện thêm hàng **“Học theo cụm”**: bài 34 từ chọn 10 câu thì chia thành
**Cụm 1 · 1–10**, **Cụm 2 · 11–20**, **Cụm 3 · 21–30**, **Cụm 4 · 31–34**.

- Mỗi cụm là một khúc liền nhau theo **đúng thứ tự trong bài**, nên xong cụm này là chắc chắn
  sang từ chưa gặp. Thứ tự chỉ trộn *bên trong* cụm, không lôi từ của cụm khác vào.
- Học xong một cụm, màn hình kết quả mời **“→ Học tiếp cụm 2 (11–20)”** ngay ở nút đầu tiên,
  giữ nguyên mọi thiết lập vừa dùng. Bấm tiếp cho tới cụm cuối thì đổi thành lời chúc mừng
  đã đi hết bài.
- Luyện lại câu sai giữa chừng không làm mất mạch: xong lượt luyện lại, lời mời học tiếp cụm
  sau vẫn còn đó.
- Thanh tiến độ lúc làm bài và huy hiệu ở màn hình kết quả đều hiện **“Cụm 2/4”** để biết mình
  đang ở đâu trong bài.
- Vẫn giữ nguyên lựa chọn cũ: **“Ngẫu nhiên cả bài”** là cách chọn mặc định, bốc N câu bất kỳ
  trong toàn bài như trước giờ.

Cụm nằm trong một lần mở app, không lưu lại giữa các phiên (giống mọi thứ khác ngoài ★ Chưa nhớ).
Mở lại bài thì chọn thẳng cụm muốn học tiếp ở hàng “Học theo cụm”.

**Phát âm chuẩn (bài từ vựng)**

Mỗi từ trong bảng từ vựng có một nút loa 🔊 ngay cạnh từ. Bấm là nghe đọc, bấm lại là dừng; bấm
sang từ khác thì từ đang đọc dừng ngay, không bao giờ có hai tiếng chồng lên nhau.

Tiếng là **file mp3 thu sẵn** (1282 file, ~14 MB, giọng `ja-JP-NanamiNeural` của edge-tts), không
phải `speechSynthesis` của trình duyệt. Lý do: giọng tiếng Nhật của Web Speech API phụ thuộc hoàn
toàn vào máy người học — Windows không cài gói tiếng Nhật thì im lặng, Android mỗi hãng một kiểu,
và cùng một từ nghe mỗi máy một khác. Từ vựng là thứ học thuộc bằng tai nên âm phải giống hệt nhau
ở mọi máy.

Sinh lại khi thêm/sửa từ vựng (cần `pip install edge-tts`):

```bash
npm run generate:audio             # chỉ sinh những file còn thiếu
npm run generate:audio -- --clean  # sinh file thiếu, xoá file không từ nào dùng tới
npm run verify:audio               # kiểm tra đủ file chưa, không ghi gì
```

Bản offline một file (`npm run build:offline`) **không có** phần này — mở bằng `file://` thì không
tải được tài nguyên ngoài, nên nút loa tự ẩn đi thay vì bày ra rồi bấm không kêu.

**Ảnh minh họa (bài từ vựng)**

Bài có ảnh thì bảng từ vựng có thêm cột **Hình ảnh** ở cuối: ảnh nhỏ 72px, để mỗi hàng chỉ cao
bằng hai dòng chữ (trước đây ảnh 120px kèm hai dòng ghi nguồn làm hàng cao gấp đôi, bài 50 từ dài
khoảng 7.000px). Rê chuột lên ảnh là thấy tác giả và giấy phép; **bấm vào ảnh** là mở khung phóng
to ([`photo-viewer.ts`](../src/app/shared/photo-viewer.ts)): cả ảnh không cắt, từ, cách đọc, nghĩa,
nút phát âm, ghi nguồn đầy đủ kèm link trang ảnh trên Commons, và ← → (phím mũi tên, vuốt trên
điện thoại) để xem ảnh của từ trước / sau theo đúng thứ tự và bộ lọc đang hiện của bảng. Esc, nút ✕
hoặc bấm ra ngoài để đóng.

Bảng có cột ảnh thì **cách đọc nằm ngay dưới từ** trong ô tiếng Nhật thay cho cột riêng: hàng đã
cao bằng ảnh nên dòng thứ hai không làm hàng cao thêm, còn bảng bớt một cột. Bài không có ảnh (hay
đã tắt ảnh) thì hàng chỉ một dòng chữ, nên vẫn giữ cột Cách đọc như cũ.

Ghi nguồn không còn nằm dưới ảnh nhỏ mà nằm ở `title` của ảnh và trong khung phóng to — giấy phép CC
cho ghi nguồn "theo cách hợp lý với phương tiện" (xem chú thích của
[`vocab-photo.ts`](../src/app/shared/vocab-photo.ts)). Ở màn luyện tập ảnh vẫn kèm dòng ghi nguồn
ngay dưới như trước.

Khi luyện, ảnh hiện ngay trên thẻ câu hỏi ở các chiều hỏi ra chữ Nhật / cách đọc / âm Hán Việt;
riêng chiều **Nhật → Việt** thì ảnh bị giấu vì nó chính là nghĩa — ảnh chỉ hiện ở phần phản hồi sau
khi chấm. Phiên Ôn tập cũng vậy.

**Ẩn ảnh** giống tuỳ chọn âm Hán Việt: công tắc "Hiện ảnh" cạnh ô tìm của bảng từ và "Hiện ảnh
minh họa" trong "Tuỳ chỉnh thêm" của khung thiết lập là CÙNG một lựa chọn (`ImagePreference`), nhớ
qua các lần mở và áp cho cả phiên Ôn tập. Tắt đi thì bảng bỏ cột ảnh, thẻ câu hỏi không có ảnh —
ảnh vẫn hiện lại ở phần phản hồi sau khi trả lời, lúc đó nó giúp nhớ chứ không còn là gợi ý.

Ảnh lấy từ **Wikimedia Commons** qua API công khai (không cần tài khoản hay API key), chỉ nhận ảnh
có giấy phép tự do: CC0, phạm vi công cộng, CC BY, CC BY-SA. Mỗi ảnh có giấy phép riêng, CC BY và
CC BY-SA bắt buộc ghi tác giả và giấy phép ở chỗ dùng ảnh — vì vậy dòng ghi nguồn đi chung một
component với ảnh (`shared/vocab-photo.ts`), không chỗ nào vẽ ảnh mà thiếu nó. Bản thu nhỏ 330px
lưu sẵn trong `public/images/vocab/` (mỗi ảnh vài chục KB), trang không gọi Commons lúc chạy.
Hiện có ảnh cho 582 từ của mười tám bài Mimikara N3: 283/300 từ ở bài 1–6 và 299/580 từ ở bài 7–18. Từ chưa có ảnh phần lớn là từ trừu tượng (目上, 遠慮, 悔しい, ましな…), phó từ và liên từ (cả bài 18), vì Commons không có ảnh nào đúng nghĩa. Ảnh do AI tạo, ảnh ghi tên người thật trong tên file và ảnh mang bối cảnh chính trị, quân sự bị loại dù khớp từ khoá.

Thêm ảnh cho từ khác: tìm ảnh trên commons.wikimedia.org, thêm một mục vào
`src/app/core/images/vocab-images.ts` — khoá `'chữ Nhật|cách đọc'`, giá trị là tên file trên
Commons, tác giả, giấy phép (chép đúng như trang ảnh ghi) — rồi:

```bash
npm run generate:images   # tải bản thu nhỏ còn thiếu, xoá ảnh không còn từ nào dùng
npm run verify:images     # đủ file, giấy phép tự do, có tác giả, mọi từ có thật, không hai từ chung ảnh
```

Từ trừu tượng (đủ, kịp giờ, hiệu quả…) chỉ có ảnh gợi ý gần nghĩa — Commons không có ảnh nào
"đúng" cho chúng. Bản offline một file không có ảnh, như phát âm.

**Favorite — luyện từ chưa nhớ**

Bấm ngôi sao ở bảng từ vựng, trong lúc luyện, hoặc ở màn hình kết quả để đánh dấu từ hay quên.
Khi bắt đầu luyện, chọn phạm vi **“★ Chưa nhớ”** để chỉ luyện nhóm này thay vì toàn bài.
Đây là dữ liệu duy nhất được lưu lại giữa các phiên (trong `localStorage`).

**Giao diện hai ngôn ngữ: Tiếng Việt / 日本語**

Nút 🌐 ở header đổi ngôn ngữ ngay lập tức, kể cả đang làm dở một câu. Lựa chọn được nhớ cho lần
mở sau, và `<html lang>` cũng đổi theo.

**Đổi ngôn ngữ không làm layout xê dịch** — chữ đổi còn mọi khung, cột, nút đứng nguyên tại chỗ.

Phần **dịch** là giao diện: nút, nhãn, thông báo lỗi, tiêu đề tab, tên các thể động từ, tên nhóm.
Phần **không dịch** là nội dung bài học — nghĩa tiếng Việt của từ vựng, tên và mô tả bài học lấy
từ `meta.json`. Đó là dữ liệu học chứ không phải giao diện; muốn tên bài hiện bằng tiếng Nhật thì
sửa `name` trong `data-source/<bài>/meta.json`.

**Giao diện sáng / tối / đèn đêm**

Nút ở góc phải header xoay vòng **Tự động → Sáng → Tối → Đèn đêm**. “Tự động” đi theo cài đặt
sáng/tối của hệ điều hành và đổi ngay khi bạn đổi cài đặt đó; ba lựa chọn còn lại ép cứng bất kể
hệ thống đang để gì. Lựa chọn được nhớ lại cho lần mở sau.

**Đèn đêm** làm đúng việc mà Night light của Windows làm, nhưng chỉ trong trang này: nền ngả màu
giấy kem, chữ nâu đen — dịu mắt mà vẫn là giao diện sáng, dễ đọc. Ngày 2026-11-12 tinh chỉnh cho bớt
chói (thẻ không còn gần trắng, chữ phụ và màu trạng thái đậm hơn) sau khi thử một bản nền nâu tối mà
người dùng thấy hại mắt; người dùng muốn giữ tông kem này chứ không thêm chế độ. Ngày 2026-11-14 bỏ
bảng màu toàn nâu: màu nhấn (nút, lựa chọn đang bật, liên kết) là xanh lá thông, khung ứng dụng (logo,
menu đang mở) là xanh chàm — cùng vai trò màu với bản Sáng nhưng trầm hơn — vì khi chữ, nền và màu
nhấn cùng một tông nâu thì không thứ gì nổi lên, nhìn lâu rất mỏi mắt. Viền và chữ phụ cũng đậm thêm
một bậc. Ba bậc chữ và năm màu nhấn / trạng thái đều ≥ 5:1 trên mọi lớp nền, đạt WCAG AA như hai tông
kia.

**Kết quả**

Mỗi lần luyện là một lần mới, không lưu lịch sử. Kết thúc phiên sẽ hiện tỉ lệ đúng, số câu đúng
ngay lần đầu / đúng sau khi thử lại / sai, thời gian làm, danh sách chi tiết từng câu, kèm nút
“Luyện lại các câu sai” và “Đánh dấu ★ tất cả câu sai”.

## Luyện thi N3

Tab con **Luyện thi N3** trong nhóm Luyện tập (`/luyen-tap/luyen-thi-n3`). Dữ liệu chép từ ba
tài liệu "Tổng hợp … đã xuất hiện trong đề JLPT N3 (2010 – 2026)" (Kanji, Từ vựng, Ngữ pháp) vào
[`n3-exam.data.ts`](../src/app/core/n3-exam/n3-exam.data.ts):

| Phần | Số mục | Loại (theo tiêu đề tài liệu) | Dạng bài |
|---|---|---|---|
| Kanji | 367 | Danh từ · Động từ · Tính từ い · Tính từ な | Đọc chữ Hán · Chọn cách viết · Chữ → nghĩa |
| Từ vựng | 915 | Danh từ · Động từ · Tính từ い · Tính từ な · Phó từ · Katakana | Từ → nghĩa · Nghĩa → từ · Cách đọc |
| Ngữ pháp | 240 | Ngữ pháp N3 · Kính ngữ · Liên từ · Phó từ · Ngữ pháp N4 trong đề N3 | Điền vào chỗ trống · Mẫu → ý nghĩa · Ý nghĩa → mẫu |

**Chia nhỏ để học**: chọn một phần (ba thẻ lớn đầu trang) → một loại → một hay vài **nhóm 20 mục**
liền nhau theo thứ tự tài liệu. Bảng "Danh sách học" chỉ liệt kê các nhóm đang chọn, có cột
**Âm Hán Việt** (Kanji, Từ vựng) và nút "Ẩn nghĩa" (che cả nghĩa lẫn âm Hán Việt) để tự kiểm tra
trước khi luyện. Lựa chọn của từng phần được nhớ riêng.

**Tiến độ học** (khối đầu trang): mỗi phần một dòng — thanh hai màu, số **đã thuộc / đang học /
chưa học**, số mục đến hạn ôn, **nhịp học** (mục mới mỗi ngày) và **ngày dự kiến xong**; thêm dòng
Tổng cho cả 1.522 mục, và phần "Chi tiết theo loại" cho phần đang chọn. Nút nhóm có ✓ khi mọi mục
trong nhóm đã thuộc. Không có kho riêng: số liệu đọc từ lịch ôn — có thẻ là đã học, thẻ ở nấc 4
(khoảng ôn 14 ngày) là đã thuộc. Nhịp học đo bằng nhật ký nhỏ (`jp-practice:n3-exam-started`, số
mục đã bắt đầu theo ngày, giữ 60 ngày) so hôm nay với ngày cũ nhất trong 14 ngày gần nhất, nên cần
mở tab ít nhất hai ngày khác nhau mới có nhịp; trước đó trang ước theo nhịp tham khảo một nhóm (20
mục) mỗi ngày. Ngày xong = ⌈mục chưa học / nhịp⌉ + 11 ngày (1 + 3 + 7, thời gian ít nhất để mục mới
lên nấc 4 nếu ôn đúng hạn và trả lời đúng) — tính trong
[`n3-progress.ts`](../src/app/core/n3-exam/n3-progress.ts).

**Cách trả lời**: mặc định **bốn lựa chọn** như đề thi; trong "Tuỳ chỉnh thêm" đổi được sang
**gõ đáp án** (lựa chọn được nhớ). Ở chế độ gõ: cách đọc gõ hiragana hay katakana đều được; hỏi
nghĩa thì gõ một nghĩa là đủ (chấm như nghĩa từ vựng, có tuỳ chọn bỏ qua dấu); "nghĩa → từ" nhận cả
cách đọc kana, còn "chọn cách viết" thì không (đề đã cho cách đọc); mẫu ngữ pháp không cần gõ ～ hay
V/N, gõ một vế của mẫu nhiều cách (～によって・により) cũng được — trừ vế chỉ một chữ (に); câu điền
chỗ trống còn nhận đúng đoạn chữ trong câu (đã chia thể). Phiên Ôn tập hỏi thẻ `jk` / `jv` / `jg`
theo cách trả lời đã chọn ở trang Ôn tập.

**Câu ví dụ trên đề** (bật sẵn, tắt được ở mục "Gợi ý" của khung thiết lập, được nhớ; phiên
Ôn tập luôn bật): câu ví dụ tiếng Nhật của mục đứng trên đề để đoán từ ngữ cảnh. Dạng hỏi cách đọc
/ nghĩa gạch chân từ đang hỏi trong câu (động từ đã chia thì gạch phần đầu: 包んだ → 包); dạng hỏi
ra chính chữ / từ / mẫu (chọn cách viết, nghĩa → từ, nghĩa → mẫu) thì khoét mọi chỗ có nó thành
（　　）, và không hiện câu khi không tìm được chỗ để khoét (46 mẫu ngữ pháp, 5 từ). Lời dịch chỉ
hiện sau khi trả lời.

**Gợi ý nhớ** ([`n3-memory.ts`](../src/app/core/n3-exam/n3-memory.ts)) — dựng từ dữ liệu có sẵn,
không viết tay: **âm Hán Việt** cả từ (規則 → QUY TẮC; chỉ ghép khi đủ âm từng chữ), **chiết tự**
từng chữ theo bảng của khu Bộ thủ (規 QUY = 夫 PHU + 見 KIẾN, chữ bấm sang trang Kanji), và các mục
**dễ nhầm**: cùng cách đọc (熱い / 厚い), gần nghĩa (やっと / ようやく), mẫu chung một đoạn
(～だけでなく / ～だけ), cùng chữ Hán (期待 / 期限 / 延期) — mỗi danh sách tối đa ba mục. Hiện ở
bảng "Danh sách học" (nút 💡 Hiện gợi ý nhớ) và ở phần phản hồi sau mỗi câu. Tuỳ chọn "Gợi ý" ở
khung thiết lập (vùng luôn hiện, tắt sẵn, được nhớ; Kanji / Từ vựng ghi "Hiện âm Hán Việt kèm câu
hỏi") đưa một gợi ý lên đề: âm Hán Việt với Kanji / Từ vựng; với Ngữ pháp là thứ
đề chưa cho — nghĩa của mẫu (câu điền), câu ví dụ (mẫu → nghĩa) hoặc lời dịch (nghĩa → mẫu).

**Giải thích ngữ pháp** ([`n3-grammar-explain.ts`](../src/app/core/n3-exam/n3-grammar-explain.ts))
— nghĩa ngắn của tài liệu ("Đối với…", "Nhờ có…") vẫn là đáp án để chọn / gõ; cả 240 mẫu có thêm
một lời giảng viết tay: **cách nối, dùng khi nào, dễ nhầm với mẫu nào** (おかげで /
せいで, 間 / 間に, まで / までに, にとって / に対して…; kính ngữ ghi rõ tôn kính hay khiêm nhường).
Mỗi ý một dòng ("Cách nối: …", từng nghĩa đánh số, "Phân biệt: …"). Hiện dưới nghĩa ở bảng học
(bị che cùng nghĩa khi "Ẩn nghĩa") và thành khung "Giải thích" riêng ở phần phản hồi, nhãn đầu
dòng in đậm.

**Nghĩa nhiều ý** (～てくる, ～によって, ～ぐらい…) cũng viết mỗi ý một dòng ("1. …", "2. …") thay vì
dồn một hàng; đáp án trắc nghiệm, phần phản hồi và bảng học đều giữ xuống dòng. Khi gõ đáp án,
gõ một ý (không cần số thứ tự) là đủ.

**Câu trắc nghiệm**: đáp án nhiễu lấy trong cùng loại trước; không bao giờ là
mục cùng chữ, cùng cách đọc (熱い / 厚い), chung một ý nghĩa (やっと / ようやく — "Cuối cùng") hay
chung một đoạn mẫu (～てしまう / Vてしまう) với đáp án đúng. Dạng đọc / viết ưu tiên đáp án nhiễu
trông giống đáp án đúng (chung chữ, cùng đuôi okurigana). Câu điền chỗ trống khoét mẫu ra khỏi câu
ví dụ — chỉ làm được với **194 / 240** mẫu có mặt nguyên văn trong câu (mẫu đã chia thể như
てしまいました, và kính ngữ dạng động từ, chỉ luyện ở hai dạng kia).

Id mục là `kanji-12`, `vocab-305`, `grammar-7` — phần + **STT của tài liệu** — và là khoá ★ lẫn
khoá lịch ôn (thẻ `jk` / `jv` / `jg`, ôn cùng khu Kanji / Từ vựng / Ngữ pháp). Mục đã bỏ khỏi tài
liệu (trùng lặp, sai) để trống số, không đánh số lại. Những chỗ đã sửa so với tài liệu ghi ở đầu
file dữ liệu. `npm run verify:n3-exam` soát dữ liệu và thử dựng đáp án nhiễu cho mọi mục ở mọi
dạng bài.
