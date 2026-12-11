# Quy ước viết code

Tài liệu này nói **viết một tính năng mới thì đặt code ở đâu và dùng lại cái gì**.
Nó không kể lại kiến trúc — phần đó ở [README.md](README.md) và [docs/ky-thuat.md](docs/ky-thuat.md).

Đọc trước khi thêm một khu mới (một tab, một màn hình chi tiết, một kiểu luyện
tập). Mọi mục dưới đây đều rút ra từ một chỗ đã bị chép nhầm ít nhất một lần.

---

## Nguyên tắc chung

**Chép một màn hình cũ rồi đổi tên biến là cách sai.** Đó chính là cách khu Kanji,
khu Bộ thủ và khu Bài tập ra đời, và cái giá là bảy bản sao của cùng một khung
thiết lập, 844 dòng CSS trùng nhau, và mỗi lần thêm một tuỳ chọn là phải sửa bảy
chỗ. Muốn thêm màn hình mới thì **kế thừa** lớp cha có sẵn và chỉ viết phần riêng.

**Comment giải thích VÌ SAO, không giải thích CÁI GÌ.** `// Đọc counts() trước để
Angular ghi nhận phụ thuộc` là comment tốt; `// lấy danh sách id` thì không. Toàn
bộ comment trong repo viết bằng tiếng Việt.

**Không có gì được viết cứng bằng chữ hiển thị.** Mọi chuỗi người dùng nhìn thấy
đều là `MessageKey` trong `core/i18n/messages.ts` (mỗi khu vực một file trong `core/i18n/messages/`); `npm run verify:i18n` chặn
việc quên.

---

## Đặt file ở đâu trong `core/`

`core/` chia theo **mảng nghiệp vụ**: `lessons/`, `practice/`, `review/`,
`kanji/`, `radical/`, `strokes/`, `topics/`, `audio/`… Model, store và hàm xử lý
của một mảng nằm chung thư mục của mảng đó — `review.model.ts` và
`review-store.ts` ở cạnh nhau trong `review/`, không phải một bên `models/` một
bên `services/`.

- `services/` chỉ giữ thứ dùng chung, không thuộc mảng nào (giao diện sáng/tối,
  tiếng chuông, localStorage, favorite, thanh tiến trình).
- `utils/` chỉ giữ hàm thuần không biết gì về nghiệp vụ. Hàm nào import kiểu của
  một mảng thì nó thuộc mảng đó.
- File do script sinh ra mang đuôi `.generated.ts` — đừng sửa tay, sửa nguồn rồi
  chạy lại `npm run generate:*`.

---

## Thêm một màn hình có khung "thiết lập luyện tập"

Kế thừa `core/screens/practice-screen.ts`:

```ts
export class MyScreen extends PracticeScreen {
  protected favoriteSessionId(): string {
    return MY_SESSION_ID; // hằng ở khu tra cứu, this.lessonId() ở màn chi tiết
  }

  readonly favoriteCount = computed(() => this.favoritesOf(this.myItems()).length);
}
```

Khung trong template là `<app-practice-setup>` (`shared/practice-setup.ts`), chia ba vùng:

```html
<app-practice-setup>
  <h2>{{ t('lesson.setup') }}</h2>
  <div class="field">…phạm vi, chiều hỏi, dạng bài — chọn HỌC GÌ, luôn hiện…</div>

  <ng-container ngProjectAs="[setupAdvanced]">
    <div class="field">…cách trả lời, số câu, tuỳ chọn — chỉnh HỌC THẾ NÀO, gập lại…</div>
  </ng-container>

  <ng-container ngProjectAs="[setupActions]">
    <div class="start-bar">…dòng tóm tắt + nút Bắt đầu…</div>
  </ng-container>
</app-practice-setup>
```

Dòng tóm tắt phải nói đủ những gì đang gập — người học không mở "Tuỳ chỉnh thêm" vẫn
phải biết mình sắp luyện bao nhiêu câu, trả lời kiểu gì.

Lớp cha đã có sẵn, **không khai lại**:

| Có sẵn | Dùng để |
|---|---|
| `scope` `questionLimit` `shuffleQuestions` `ignoreDiacritics` `showHint` | các lựa chọn của khung thiết lập |
| `setScope` `setQuestionLimit` `toggleShuffle` `toggleIgnoreDiacritics` `toggleShowHint` | template gọi thẳng |
| `search` `onlyFavorites` `onSearch` `clearSearch` `toggleOnlyFavorites` | ô tìm + lọc ★ của bảng |
| `favoriteIds` `isFavorite` `toggleFavorite` `clearFavorites` `favoritesOf` | khối ★ |
| `fixScope()` | gọi sau khi đổi cấp/nhóm/bài, vì phạm vi ★ có thể vừa rỗng đi |
| `resetQuestionLimit()` | gọi khi đổi dạng bài/nhóm làm số câu cũ hết nghĩa — quay về mặc định 10 câu |
| `launch(lesson, config, plan)` | ba dòng cuối của `start()` |
| `t` `lang` `maxWrongAttempts` | dịch và hằng số |

Lớp con **phải** khai `limitChoices` (các mốc số câu nhỏ hơn số mục đang hỏi).
`questionLimit()` được tính từ đó: mốc mặc định 10 mà màn hình không có nút "10 câu"
thì tự thành "Tất cả". Vì vậy không `set` thẳng `questionLimit` — dùng
`setQuestionLimit` hoặc `resetQuestionLimit`.

Cần khác một chút thì **override**, đừng khai lại từ đầu:

```ts
override setQuestionLimit(limit: number | null): void {
  super.setQuestionLimit(limit);
  this.pickedBatch.set(null); // đổi số câu là chia lại bài
}
```

Mặc định `showHint` là `false`. Khu nào cần bật sẵn thì đặt trong constructor:

```ts
constructor() {
  super();
  this.showHint.set(true);
}
```

**Vì sao là lớp cha chứ không phải hàm trả về object:** template gọi thẳng
`scope()`, `toggleShuffle($event)`, `isFavorite(id)` trên component. Gom vào một
object thì mọi template phải đổi thành `setup.scope()` — nhiều chỗ sửa mà không
được gì.

## Thêm một trang danh sách

Kế thừa `core/screens/lesson-browser.ts`:

- `LessonBrowser` — ô tìm (`search`, `needle`, `onSearch`, `clearSearch`) và
  `favoriteCount(id)`. Dùng cho trang không lọc theo cấp: tab Chủ đề, tab Bài tập.
- `LeveledLessonBrowser` — thêm bộ lọc cấp độ, `lessons`, `noMatch`,
  `resetFilters`, `reload`. Dùng cho trang chủ và tab Ngữ pháp. Lớp con khai đúng
  hai thứ:

```ts
protected levelStorageKey(): string {
  return 'jp-practice:my-level-filter'; // RIÊNG mỗi tab, đừng dùng chung khoá
}

readonly allLessons = computed(() =>
  this.lessonStore.summaries().filter((lesson) => lesson.kind === 'grammar'),
);
```

---

## Dựng một phiên luyện tập

**Đừng viết tay `PracticeConfig`.** Nó có hai mươi trường và phần lớn không liên
quan tới loại bài đang luyện. Dùng `practiceConfig()` và chỉ truyền cái của mình:

```ts
const config = practiceConfig({
  lessonId: entry.id,
  lessonKind: 'kanji',
  scope: this.scope(),
  questionLimit: this.questionLimit(),
  shuffle: this.shuffleQuestions(),
  showHanViet: this.showHint(),
  kanjiMode: this.mode(),
});

this.launch({ id: entry.id, name }, config, orderQuestions(questions, config));
```

**Đừng viết tay `PracticeQuestion`.** Nó có mười tám trường; `makeQuestion()` lo
mười hai trường trung tính, bạn chỉ khai phần thật sự khác:

```ts
makeQuestion({
  subject,
  labelKey: 'kanji.label.kanjiHanViet',
  prompt: entry.char,
  correctAnswer: entry.hanViet,
  acceptedAnswers: acceptedAnswersOf(entry.hanViet),
  answerPromptKey: 'kanji.answerPrompt.hanViet',
  maxWrongAttempts: limitAttempts(config.maxWrongAttempts, 'typing', 0),
})
```

Mặc định của nó là dạng phổ biến nhất: hỏi bằng chữ Nhật, gõ đáp án bằng chữ
Latin, không gợi ý, chấm đúng nguyên văn, không trắc nghiệm.

Dòng phản hồi sau khi chấm dùng ba helper thay vì object bốn trường:

```ts
recap('kanji.col.hanViet', readings)      // giá trị là chữ Latin
recapJp('kanji.col.kanji', entry.char)    // giá trị là chữ Nhật (đổi font)
recapKey('lesson.col.group', groupKey)    // giá trị phải dịch
```

Mọi builder câu hỏi đặt trong `core/practice/`, một file một loại bài.

---

## Luyện viết chữ (`core/strokes/`)

Câu hỏi vẽ tay không đi qua `isAnswerCorrect` như hai cách trả lời kia — đáp án của
nó là hình các nét, không phải chuỗi ký tự. Đường đi của một câu:

| File | Lo việc |
|---|---|
| `stroke.model.ts` | kiểu `Stroke`, mã hoá/giải mã, lấy mẫu lại nét vẽ tay |
| `stroke-score.ts` | `checkDrawing()` — so nét vẽ với nét mẫu, trả về sai ở đâu |
| `stroke-store.ts` | nạp dữ liệu nét (`import()` động) + `canDraw(char)` |
| `stroke-data.generated.ts` `stroke-coverage.generated.ts` | do `npm run generate:strokes` sinh từ KanjiVG |
| `shared/stroke-canvas.ts` | khung vẽ bằng chuột |
| `core/practice/draw-questions.ts` | dựng câu hỏi cho cả khu Kanji lẫn khu Bộ thủ |

Ba chỗ dễ sai:

- **Đừng import `stroke-data.generated.ts` thẳng.** Nó nặng gần 500 kB và cố ý nằm ở một gói
  tải riêng; import thẳng là ném ngần ấy vào gói của màn hình. Cần biết chữ nào viết
  được thì hỏi `canDraw()` — nó đọc `stroke-coverage.generated.ts`, chỉ vài kB.
- **Lọc pool bằng `drawableKanji()` / `drawableRadicals()`.** KanjiVG thiếu nét của
  14 chữ; để lọt vào phiên thì tới câu đó khung vẽ trống trơn, không có gì để chấm.
- **Đổi `STROKE_SAMPLES` là phải sinh lại dữ liệu.** Chuỗi cũ giải mã ra sai độ dài
  nét chứ không báo lỗi ở đâu cả. `npm run verify:drawing` bắt được chuyện này.
- **`<app-stroke-canvas>` xoá nét theo `resetKey`, không theo `reference`.** Bấm
  "viết lại" là vẫn chữ ấy với nét mẫu y nguyên, nên nhìn vào nét mẫu thì khung vẽ
  không có cách nào biết lúc nào phải xoá. Nơi gọi tự đặt khoá (xem `drawKey` ở
  `features/practice`).

---

## Đường dẫn

Mọi đường dẫn nằm ở `core/paths.ts`. Không viết tay `'/ngu-phap'`, không ghép `'/tu-vung/' + id`:

| Cần | Dùng |
|---|---|
| Trang cố định (danh sách, Ôn tập…) | `PATH.grammar`, `PATH.review`… — template của `PracticeScreen` / `LessonBrowser` có sẵn `PATH` |
| Trang một bài | `lessonPath(kind, id)` — tự rút gọn id: `ngu-phap-minano-12` → `/ngu-phap/bai-12` |
| Trang một chữ / một bộ | `itemPath(PATH.kanji, id)`, `itemPath(PATH.radicals, id)` |
| Màn hình chi tiết đọc id từ URL | `idOfSlug(base, params.get('slug'))` |

Thêm một khu mới: khai đường dẫn vào `PATH` (tiếng Việt không dấu, nằm dưới nhóm menu của nó),
route trong `app.routes.ts` viết `r(PATH.x)`, tab con vào `NAV_GROUPS`. Bài của khu phải nằm
**ngay dưới** danh sách liệt kê nó — `locate` dựa vào đúng điều đó để biết menu nào sáng, tab nào,
breadcrumb nói gì. Màn hình chi tiết gọi `labelPage(tên ngắn)` khi dữ liệu về, để breadcrumb và
tiêu đề tab có tên bài. Đổi một đường dẫn đã phát hành thì thêm nhánh vào `legacyPathTarget`, đừng
để link cũ rơi về trang chủ. `npm run verify:paths` kiểm cả ba điều trên cho mọi bài.

## Template

Ô tìm và nút ★ đã là component — **đừng chép lại markup**:

```html
<app-search-box
  class="search-input"
  [placeholder]="t('kanji.search')"
  [value]="search()"
  (changed)="search.set($event)"
/>

<button app-star [on]="isFavorite(word.id)" [name]="word.japanese"
        (click)="toggleFavorite(word.id)"></button>
```

Đầu thẻ bài ở trang danh sách (ô số bài + "Bài 12" + mô tả) cũng là component —
`<app-lesson-card-head [lesson]="lesson">`, nội dung chiếu vào là chỗ cho nhãn phụ. Nó
tách tên đầy đủ bằng `core/lessons/lesson-title.ts` và tự bỏ mô tả chỉ nói lại tên.
Trang kế thừa `LeveledLessonBrowser` lặp qua `sections()` chứ không qua `lessons()`, để
được tiêu đề nhóm theo cấp khi đang xem "Tất cả".

`<app-search-box>` nhận **chữ đã dịch**, không nhận khoá — vài màn hình dựng
placeholder theo loại bài đang mở. `button[app-star]` là selector thuộc tính chứ
không phải thẻ riêng, để không thêm một lớp bọc phá bố cục của bảng và của lưới.

Đọc giá trị từ sự kiện DOM bằng `core/utils/dom-events.ts`, đừng ép kiểu tay:

```ts
toggleX(event: Event): void { this.x.set(checkedOf(event)); }
onSearch(event: Event): void { this.search.set(valueOf(event)); }
```

---

## CSS

**Trước khi viết một luật mới, tìm nó trong `src/styles/` (điểm vào `src/styles.css`).** Mục *"Lớp dùng
chung của nhiều màn hình"* đã có: khung thiết lập (`.options-2`,
`.options-limit`, `.option-stacked`, `.start-bar`), hàng lọc (`.filter-row`,
`.search-input`, `.filter-check`), nút ★, bảng từ (`.word-table`, `.col-star`),
`.back-link`, thẻ bài học (`.lesson-card`, `.lesson-grid`, `.skeleton-*`), tab
chọn nhóm (`.level-tab*`), và phần lý thuyết ngữ pháp (`.structure-list`,
`.structure`, `.explain`, `.note-list`, `.grammar-table`).

Màn hình cần khác một chút thì **chỉ khai phần khác** trong file của nó. Việc đó
luôn thắng: Angular gắn `[_ngcontent-…]` vào selector của component nên
`.star-btn` trong `practice.css` luôn đè `.star-btn` ở `styles.css`.

File `.css` của component chỉ nên chứa thứ **riêng** của màn hình đó. Thấy mình
đang chép một khối sang màn hình thứ hai thì đó là dấu hiệu nó thuộc về
`styles.css`.

---

## Script trong `scripts/`

Dùng `scripts/script-utils.mjs`, đừng khai lại:

```js
import { c, emitGenerated, log, quote, toFileUrl } from './script-utils.mjs';
```

- `log` / `c` — in ra màn hình, có màu, tự tắt màu khi output bị pipe.
- `toFileUrl(path)` — đường dẫn Windows → URL để `await import()` nhận được.
- `quote(text)` — chuỗi TypeScript nháy đơn, đã escape.
- `emitGenerated(outputs, { checkOnly, root, rerun })` — bốn nhánh của
  "so với file cũ rồi ghi, hoặc báo lỗi khi chạy `--check`".

Script sinh mã phải hỗ trợ `--check` và đăng ký nó vào `verify:ci` trong
`package.json`: CI chỉ chặn được file sinh bị lệch nếu có ai đó đi hỏi.

> **Xuống dòng:** `.gitattributes` buộc file văn bản dùng LF cả trong thư mục làm
> việc, nên `verify:ci` chạy thẳng trên Windows như trên CI. Thấy `verify:kanji` hay
> `verify:radicals` báo lệch mà không sửa gì thì kiểm tra file có bị một trình soạn
> thảo đổi sang CRLF không.

---

## Kiểm tra trước khi commit

```
npm run build        # gồm cả kiểm tra template (strictTemplates)
npm run verify:ci    # parser, đường dẫn, chấm điểm, chia động từ, i18n, file sinh, lộ trình N3
```

Đừng chạy `prettier --write` trên cả repo: repo hiện không prettier-clean, nên
lệnh đó sẽ format lại vài nghìn dòng không liên quan và chôn mất thay đổi thật.
