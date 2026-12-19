# Nguồn dữ liệu bài học

Mỗi thư mục con ở đây là **một bài học**. Chạy `npm run generate` để sinh
`public/lessons/<id>.json` và cập nhật `index.json`.

```
data-source/
  <ten-thu-muc>/          ← tên thư mục chính là id của bài học
    meta.json             ← tuỳ chọn: tên hiển thị, mô tả, thứ tự
    vocabulary.txt        ← HOẶC verbs.txt / conversation.txt / grammar.json — chỉ một loại
```

## Quy tắc bắt buộc

**1. Tên file quyết định loại bài học.** Không phải tên thư mục, cũng không phải `meta.json`.

| Loại bài | Đặt tên file là |
| --- | --- |
| Từ vựng | `vocabulary.txt`, `vocab.txt`, `tu-vung.txt`, `tuvung.txt` |
| Chia động từ | `verbs.txt`, `verb.txt`, `dong-tu.txt`, `dongtu.txt` |
| Dịch hội thoại | `conversation.txt`, `dialog.txt`, `hoi-thoai.txt`, `hoithoai.txt` |
| Ngữ pháp | `grammar.json`, `ngu-phap.json`, `nguphap.json` |

Thêm hậu tố sau dấu `-` hay `_` để tách thành nhiều file, chúng sẽ được gộp lại:
`verbs-1.txt`, `verbs-2.txt`, `tu-vung_bai33.txt`. Riêng bài ngữ pháp **chỉ được một
file** — nội dung là JSON nên không nối nhiều file lại được; gộp các mẫu vào cùng
mảng `points`.

Tên file không khớp danh sách trên thì script **báo lỗi và dừng**, không đoán bừa.
Đây là chủ ý: dữ liệu động từ (4 cột) nếu bị đọc nhầm bằng parser từ vựng (3 cột) sẽ
không báo lỗi gì cả mà lặng lẽ nhét cột nhóm vào phần nghĩa — `về/ trở về,1*`.

**2. Một thư mục chỉ chứa một loại.** Có cả `vocabulary.txt` lẫn `verbs.txt` là lỗi.
Bài 33 có cả từ vựng và động từ thì tách thành hai thư mục.

**3. Tên thư mục chính là id bài học**, và id là khoá lưu danh sách ★ "chưa nhớ".
Đổi tên thư mục = mất ★ của bài đó. Nếu buộc phải đổi tên mà muốn giữ ★, ghim id cũ
lại trong `meta.json`:

```json
{ "id": "ten-thu-muc-cu" }
```

## meta.json

Tất cả các trường đều tuỳ chọn.

```json
{
  "name": "皆の日本語 — Bài 33",
  "description": "Từ vựng bài 33",
  "order": 3301
}
```

| Trường | Ý nghĩa |
| --- | --- |
| `name` | Tên hiển thị. Không có thì suy ra từ tên thư mục (`minna-33` → `Minna 33`). Phải **khác nhau giữa các bài** — script cảnh báo nếu trùng. |
| `description` | Mô tả ngắn hiện dưới tên bài. |
| `order` | Số nguyên quyết định thứ tự hiển thị. Bài không có `order` xếp sau cùng, theo tên thư mục. |
| `id` | Chỉ dùng khi cần giữ id cũ sau khi đổi tên thư mục (xem quy tắc 3). |
| `lesson` | Bài số mấy. Không khai thì lấy cụm số cuối trong tên thư mục. |
| `level` | Cấp độ JLPT: `N5`, `N4` hoặc `N3`. Xem mục dưới. |
| `listed` | `false` thì bài không hiện trong danh sách Từ vựng — chỉ làm nguồn từ cho chủ đề (ví dụ `tu-bo-sung-pho-tu`). Mặc định là hiện. |

### `level` — bắt buộc với bài 日本語総まとめ

App suy cấp độ từ **số bài**: bài 1–25 là N5, bài 26–50 là N4. Cách đó chỉ đúng với
皆の日本語, nơi 50 bài đánh số liền mạch.

総まとめ đánh số lại từ đầu (6 tuần × 7 ngày), nên bài "Tuần 1 · Ngày 1" mang số 1 và
sẽ bị khoảng 1–25 nuốt mất, hiện nhầm sang N5. Vì vậy **mọi bài 総まとめ phải khai
thẳng cấp độ**:

```json
{
  "name": "総まとめ N3 · Từ vựng · Tuần 1 · Ngày 1",
  "order": 10101,
  "lesson": 1,
  "level": "N3"
}
```

Cấp khai thẳng luôn thắng cấp suy từ số bài. Bài 皆の日本語 **không cần khai** — nhưng
nếu khai mà lệch với khoảng bài thì script báo lỗi và dừng (`"level": "N4"` cho bài 1
là lỗi), coi như một lớp kiểm tra chéo chống chép nhầm meta.json.

`kind` không còn tác dụng đặt loại bài nữa. Nếu vẫn khai báo mà lệch với tên file thì
script báo lỗi — coi như một lớp kiểm tra chéo.

### Quy ước đặt `name`

Một bài trong giáo trình thường tách thành hai thư mục (từ vựng và động từ). Hai thư mục đó
phải có `name` khác nhau, nếu không màn hình kết quả sẽ không cho biết vừa luyện bài nào:

```
皆の日本語 — Bài 33 · Từ vựng
皆の日本語 — Bài 33 · Động từ
```

### Quy ước đặt `order`

Dùng `<số bài><thứ tự trong bài>` để bài trong cùng một giáo trình nằm cạnh nhau:

| Bài | `order` |
| --- | --- |
| Bài 33 — từ vựng | `3301` |
| Bài 33 — động từ | `3302` |
| Bài 34 — từ vựng | `3401` |
| Chuyên đề (không thuộc bài nào) | `9001` trở lên |

## Định dạng nội dung

### Từ vựng — 3 cột

```
ÂM HÁN VIỆT,TIẾNG NHẬT,NGHĨA TIẾNG VIỆT
```

```
ĐÀO,逃げます,chạy trốn/ bỏ chạy
TỊCH,席,chỗ ngồi/ ghế
```

Chỉ tách ở **hai dấu phẩy đầu tiên**, nên nghĩa chứa dấu phẩy vẫn đúng.

#### Viết dạng đầy đủ: có chữ Hán thì viết chữ Hán, có âm thì ghi âm

Giáo trình hay viết một số từ bằng kana cho dễ đọc (めん, やかん, ふた, かぎ, いす,
はんこ, ひも, 子ども…). Ở đây **chép về dạng đầy đủ**: viết chữ Hán và ghi đủ âm Hán
Việt của TỪNG chữ, còn cách đọc kana đặt trong ngoặc nên vẫn học được như sách.

```
MIẾN,麺 (めん),mì sợi
Ỷ TỬ HOẠI,椅子が壊れます (いすがこわれます),ghế bị hỏng
HỘI XÃ HƯU,会社を休みます (かいしゃをやすみます),nghỉ làm việc
```

Giới hạn: chỉ đổi khi chữ Hán đó là **常用漢字** và cách viết ấy có thật trong từ điển.
Dạng cổ / 表外 thì giữ nguyên kana — のし袋 không viết 熨斗袋, ごみ箱 không viết 塵箱,
すき焼き không viết 鋤焼き, ある～ không viết 或る～.

#### Cột âm Hán Việt được phép để trống

Chỉ để trống khi từ **không có dạng chữ Hán nào** để lấy âm: từ katakana, tên riêng,
mẫu ngữ pháp — bỏ trống ô đầu, **giữ nguyên dấu phẩy**:

```
,アイデア,ý tưởng
,～によって,bởi ～
```

Bài nào không có từ nào mang âm Hán Việt thì cột đó tự ẩn khỏi bảng, và hai chiều luyện
liên quan (Nhật → Hán Việt, Hán Việt → Nhật) cũng biến mất khỏi khung thiết lập.

**Từ CÓ chữ Hán mà bỏ trống ô này thì script tự điền.** `npm run generate` ghép âm Hán
Việt của cả từ từ âm của từng chữ mà chính app đã suy ra từ kho từ 皆の日本語 — xem
[`scripts/han-viet-compose.mjs`](../scripts/han-viet-compose.mjs). Nhờ vậy 140 từ của
総まとめ N3 (sách này không chú âm Hán Việt) có âm mà không phải chép tay chữ nào.

Ghép ở bước sinh dữ liệu chứ **không ghi ngược vào file nguồn**: id của từ băm từ
`japanese|hanViet` và id là khoá lưu dấu ★, nên ghi vào nguồn là mất ★ của cả 140 từ.

`npm run generate` in ba dòng khác nhau cho ba tình huống khác nhau:

| Dòng in ra | Nghĩa |
| --- | --- |
| `ghep am Han Viet cho N tu` | N từ có chữ Hán được điền tự động. Bình thường với bài 総まとめ. |
| `N/M tu thuan kana, khong co am Han Viet` | Từ katakana / thuần kana. Không bao giờ có âm, không phải thiếu sót. |
| `N tu co chu Han nhung chua ghep duoc am` | **Đáng đọc kỹ.** Bảng âm còn thiếu chữ nào đó; script in luôn danh sách từ. |

Với bài 皆の日本語 mà hiện dòng đầu tiên thì gần như chắc chắn là gõ thiếu ô âm Hán Việt —
âm ghép được nhưng đáng ra người nhập phải ghi.

#### Câu ví dụ (tuỳ chọn)

Viết sau dấu `|` ở cuối cột nghĩa:

```
ĐÀO,逃げます,chạy trốn/ bỏ chạy|犯人は窓から逃げました。
TỊCH,席,chỗ ngồi/ ghế
```

Muốn kèm **bản dịch tiếng Việt** của câu thì thêm một dấu `|` nữa:

```
TRÌ KHẮC,遅刻 (ちこく),đến muộn|寝坊して、会社に遅刻しました。|Tôi ngủ quên nên đã đến công ty muộn.
```

Bản dịch hiện thành dòng nhỏ ngay dưới câu tiếng Nhật trong bảng. Mọi từ vựng N3 đều có
đủ câu ví dụ lẫn bản dịch; bài 皆の日本語 26–50 chỉ có câu tiếng Nhật.

Dùng `|` chứ **không thêm một dấu phẩy nữa** là có chủ ý: cột nghĩa được phép chứa dấu phẩy, nên
nếu tách bằng dấu phẩy thì mọi dòng có nghĩa kiểu `nghĩa a, nghĩa b` sẽ âm thầm bị cắt mất một nửa
và nửa đó biến thành câu ví dụ.

Nếu dán từ Excel bằng TAB thì đặt câu ví dụ ở **cột thứ 4** và bản dịch ở **cột thứ 5**,
không cần dấu `|`.

Cột ví dụ chỉ hiện trong bảng từ vựng khi bài có ít nhất một câu — bài chưa có ví dụ thì bảng giữ
nguyên 4 cột như cũ.

### Động từ — 4 cột

```
ÂM HÁN VIỆT,THỂ MẬU,NGHĨA TIẾNG VIỆT,NHÓM
```

```
ĐÀO,逃げます,chạy trốn,2
THỦ,守ります,bảo vệ/ giữ,1
QUY,帰ります,về/ trở về,1*
VI,します,làm,3
```

- Động từ phải ở **thể ます**.
- Nhóm là `1`, `2` hoặc `3`. Thêm `*` để đánh dấu động từ đặc biệt — nhóm 1 nhưng
  hình dạng dễ nhầm sang nhóm 2 (帰ります, 入ります, 走ります…). App gắn nhãn và cho lọc
  riêng ra luyện.
- **Không khai báo các thể còn lại.** App tự chia ra る / て / た / ない theo luật.
- Cột nhóm là cột **cuối cùng**, nên nghĩa vẫn chứa được dấu phẩy.

### Dịch hội thoại — cột ngăn bằng `|`

```
## Hội thoại — ダラットへ旅行に行こう
A|来月は仕事が少し暇になるので、…一緒に行きませんか。|Tháng sau công việc sẽ bớt bận… Bạn đi cùng không?
>39|～ので、～|暇に なるので: nêu lý do nhẹ nhàng, khách quan.
>|ところで|"Nhân tiện" — chuyển sang chuyện khác.
```

- `TIẾNG NHẬT|TIẾNG VIỆT` cho câu không thuộc lời ai, `NGƯỜI NÓI|TIẾNG NHẬT|TIẾNG VIỆT`
  cho lời thoại. Ngăn bằng `|` vì cả hai thứ tiếng đều đầy dấu phẩy.
- **Ngữ pháp của câu (tuỳ chọn):** mỗi mẫu một dòng `>BÀI|MẪU|GIẢI THÍCH`, đặt ngay dưới
  câu. `BÀI` là số bài 皆の日本語 dạy mẫu đó (1–50), để trống khi mẫu không có trong giáo
  trình. Bài có ngữ pháp thì danh sách câu có thêm công tắc **Hiện ngữ pháp** (bật sẵn, app nhớ lựa chọn), khung thiết
  lập có **Gợi ý mẫu ngữ pháp phải dùng**, và sau mỗi câu trả lời hiện khung **Ngữ pháp
  trong câu**. Dòng `>` đứng trước mọi câu, ngay dưới một câu bị loại (trùng, lỗi), hay
  sai số cột là lỗi — gắn vào câu khác là gắn nhầm.

### Ngữ pháp — JSON

Ngữ pháp là loại bài duy nhất dùng JSON, vì một mẫu ngữ pháp không phải một dòng phẳng
mà là cả một cụm lồng nhau: công thức, giải thích, bảng biến đổi, các cách dùng, và mỗi
cách dùng lại có nhiều câu ví dụ.

```json
{
  "points": [
    {
      "title": "～んです",
      "summary": "Hỏi hoặc giải thích lý do của điều vừa nhìn thấy, vừa nghe được.",
      "structures": ["V thể ngắn ＋ んです", "N [だ → な] ＋ んです"],
      "explanation": ["Phần đứng trước んです luôn ở thể ngắn."],
      "notes": ["Không nói んですから."],
      "tables": [
        {
          "caption": "Động từ",
          "headers": ["Thể lịch sự", "Thêm ～んです"],
          "rows": [["みます", "みるんです"], ["みました", "みたんです"]]
        }
      ],
      "usages": [
        {
          "title": "Hỏi lý do — どうして ～んですか",
          "detail": "Muốn người nghe giải thích lý do.",
          "examples": [
            {
              "japanese": "どうして {遅|おく}れたんですか。",
              "vietnamese": "Tại sao bạn lại đến muộn vậy?",
              "note": "Ghi chú tuỳ chọn cho riêng câu này."
            }
          ]
        }
      ]
    }
  ]
}
```

| Trường | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `points[].title` | ✔ | Tên mẫu, ví dụ `～んです`. Hiện làm tiêu đề và làm gợi ý lúc luyện. |
| `points[].summary` | | Một câu tóm tắt ý nghĩa. |
| `points[].structures` | | Các dòng công thức. Dòng đầu được ghép vào gợi ý khi luyện. |
| `points[].explanation` | | Các đoạn giải thích, mỗi phần tử là một đoạn. |
| `points[].notes` | | Lưu ý / lỗi hay gặp, hiện trong khung vàng. |
| `points[].tables` | | Bảng biến đổi. Mỗi dòng phải đủ số ô bằng số `headers`. |
| `points[].usages[].title` | ✔ | Tên cách dùng. |
| `points[].usages[].detail` | | Giải thích thêm cho cách dùng đó. |
| `usages[].examples[].japanese` | ✔ | Câu tiếng Nhật, viết kèm chữ Hán theo cú pháp furigana `{漢字|かんじ}` (xem bên dưới). Phần kana của nó là khoá sinh id. |
| `usages[].examples[].vietnamese` | ✔ | Bản dịch tiếng Việt. |
| `usages[].examples[].reading` | | Cách đọc cả câu bằng kana, khi câu có kanji khó. |
| `usages[].examples[].note` | | Ghi chú ngắn cho riêng câu, ví dụ câu hỏi mà nó đang trả lời. |

Mọi trường dạng danh sách (`structures`, `explanation`, `notes`) viết được cả bằng một
chuỗi đơn lẻ khi chỉ có một dòng.

- **Chữ Hán viết kèm furigana**: `{飲|の}みすぎました` — cùng cú pháp với khu Luyện dịch
  (`src/app/core/translation/markup.ts`). Trang hiện chữ Hán có furigana (tắt được), luyện
  tập chấm đúng cả khi gõ chữ Hán, gõ toàn kana hay gõ lẫn. Giữ khoảng trắng giữa các
  cụm như sách 皆の日本語. Câu trích 「…」 trong `explanation`/`notes`/`summary`/`detail` và
  ô của `tables` cũng viết được như vậy; chữ ngoài 「」 thì không.
- **Id câu ví dụ băm từ PHẦN KANA của câu tiếng Nhật** (bỏ chữ Hán, giữ cách đọc), giống
  bài hội thoại: sửa bản dịch tiếng Việt, hay thêm chữ Hán mà giữ nguyên từng chữ kana và
  khoảng trắng, thì dấu ★ của câu đó không mất. Đổi phần kana thì mất.
- Hai câu tiếng Nhật giống hệt nhau trong cùng một bài sẽ bị loại bớt kèm cảnh báo.
- Dấu `/` trong bản dịch tiếng Việt tách các **cách dịch tương đương**: gõ đúng một
  trong số đó là được tính đúng ở chiều Nhật → Việt. Vì vậy **đừng dùng `/` với nghĩa
  khác** trong cột này (chiều Việt → Nhật thì không tách, vì `/` không xuất hiện trong
  câu tiếng Nhật).
- Script báo lỗi kèm **đường dẫn trong cây JSON** (`points[0].usages[1].examples[2]`)
  thay cho số dòng.

Bài ngữ pháp không hiện ở trang chủ mà nằm ở tab **Ngữ pháp** (`/grammar`) — mỗi bài là
một trang lý thuyết dài, gom chung vào lưới thẻ trang chủ thì phần từ vựng và động từ
không còn nhìn thấy được nữa.

### Quy tắc chung cho các loại bài dạng .txt

- Dòng trống và dòng bắt đầu bằng `#` bị bỏ qua.
- Dòng có ký tự TAB được tách bằng TAB (tiện khi dán từ Excel / Google Sheet).
- Dấu `/` tách các nghĩa tương đương — khi gõ đáp án, đúng một trong số đó là được tính đúng.
- Dòng trùng nhau tự động bị loại, có cảnh báo kèm số dòng.

## Kiểm tra sau khi thêm bài

```bash
npm run generate          # sinh JSON, báo lỗi kèm số dòng
npm run generate:check    # chỉ kiểm tra, không ghi file
npm run verify            # đối chiếu parser + kiểm tra luật chia động từ
```

`npm run verify:conjugation` quét mọi động từ đã sinh và báo từ nào khai báo sai nhóm —
nên chạy mỗi lần thêm bài động từ mới.
