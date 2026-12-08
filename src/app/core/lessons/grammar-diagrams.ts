/**
 * Sơ đồ minh hoạ cho những mẫu ngữ pháp mà chữ khó nói rõ bằng sơ đồ: đồ vật đi TỪ ai SANG
 * ai (あげる / くれる / もらう), vật ở GẦN ai (こそあど), việc xảy ra LÚC NÀO so với bây giờ
 * (ている, てある, ておく, たら), ai TÁC ĐỘNG lên ai (bị động, sai khiến), và nâng ai lên,
 * hạ ai xuống (kính ngữ).
 *
 * Không vẽ cho mọi mẫu: một bức tranh "người đang ăn" không giúp hiểu ngữ pháp hơn câu ví
 * dụ. Chỉ những mẫu mà người học hay nhầm CHIỀU hay THỜI ĐIỂM mới có sơ đồ.
 *
 * Gắn theo id bài + đúng tiêu đề mẫu trong grammar.json. Đổi tiêu đề mẫu mà quên sửa ở
 * đây thì `npm run verify:grammar-visual` báo ngay. Chữ Nhật viết theo cú pháp furigana
 * (`{漢字|かな}`) để công tắc furigana của trang áp dụng cho cả sơ đồ.
 */

/** Một mũi tên: đồ vật / việc làm đi từ `from` sang `to`. `to` null là việc tự xảy ra. */
export interface DiagramArrow {
  from: string;
  to: string | null;
  /** Câu tiếng Nhật trên mũi tên. */
  jp: string;
  vi: string;
  /** Ai là CHỦ NGỮ của câu — ô đó được tô đậm. Thứ người học hay nhầm nhất. */
  subject: 'from' | 'to';
}

/** Một mốc trên trục thời gian; `now` là mốc câu đang nói tới. */
export interface DiagramStep {
  when: string;
  jp: string;
  vi: string;
  now?: boolean;
}

export interface DiagramZone {
  who: string;
  jp: string;
  vi: string;
}

export interface DiagramLevel {
  /** Lên: nâng người khác; xuống: hạ mình; ngang: lịch sự chung. */
  dir: 'up' | 'down' | 'flat';
  name: string;
  jp: string;
  vi: string;
}

export type GrammarDiagram =
  | { kind: 'arrows'; caption: string; rows: readonly DiagramArrow[]; active?: number }
  | { kind: 'timeline'; caption: string; steps: readonly DiagramStep[] }
  | { kind: 'zones'; caption: string; zones: readonly DiagramZone[] }
  | { kind: 'levels'; caption: string; rows: readonly DiagramLevel[]; active?: number };

// ── Cho / nhận: cùng một bản đồ, mỗi mẫu tô một dòng ─────────────────────

const GIVE_ROWS: readonly DiagramArrow[] = [
  { from: 'わたし', to: 'Người khác', jp: '{私|わたし}は {友達|ともだち}に {本|ほん}を あげます', vi: 'Tôi cho bạn sách', subject: 'from' },
  { from: 'Người khác', to: 'わたし', jp: '{友達|ともだち}は {私|わたし}に {本|ほん}を くれます', vi: 'Bạn cho tôi sách', subject: 'from' },
  { from: 'Người khác', to: 'わたし', jp: '{私|わたし}は {友達|ともだち}に {本|ほん}を もらいます', vi: 'Tôi nhận sách từ bạn', subject: 'to' },
];

const GIVE_CAPTION =
  'Đồ vật đi từ trái sang phải. Ô đậm là chủ ngữ (đứng trước は). あげます: đồ đi RA khỏi tôi. くれます: đồ đi VỀ phía tôi, chủ ngữ là người cho. もらいます: cũng đi về phía tôi, nhưng chủ ngữ là TÔI — người cho đứng trước に.';

const FAVOR_ROWS: readonly DiagramArrow[] = [
  { from: 'わたし', to: 'Người khác', jp: '{私|わたし}は {友達|ともだち}に {本|ほん}を {貸|か}して あげました', vi: 'Tôi cho bạn mượn sách (giúp bạn)', subject: 'from' },
  { from: 'Người khác', to: 'わたし', jp: '{友達|ともだち}は {私|わたし}に {傘|かさ}を {貸|か}して くれました', vi: 'Bạn (tự nguyện) cho tôi mượn ô', subject: 'from' },
  { from: 'Người khác', to: 'わたし', jp: '{私|わたし}は {友達|ともだち}に {傘|かさ}を {貸|か}して もらいました', vi: 'Tôi được bạn cho mượn ô', subject: 'to' },
];

const FAVOR_CAPTION =
  'Giống hệt bản đồ cho / nhận, chỉ khác thứ được trao là MỘT VIỆC GIÚP. Vてくれます: người kia tự làm giúp tôi. Vてもらいます: tôi nhờ và được người kia làm giúp — thường kèm lòng biết ơn.';

const RESPECT_GIVE: readonly DiagramArrow[] = [
  { from: 'わたし', to: 'Người trên', jp: '{先生|せんせい}に {花|はな}を さしあげました', vi: 'Tôi biếu thầy hoa', subject: 'from' },
  { from: 'わたし', to: 'Bạn bè', jp: '{友達|ともだち}に {花|はな}を あげました', vi: 'Tôi tặng bạn hoa', subject: 'from' },
  { from: 'わたし', to: 'Người dưới, con vật, cây', jp: '{犬|いぬ}に えさを やりました', vi: 'Tôi cho chó ăn', subject: 'from' },
];

const RESPECT_RECEIVE_FROM: readonly DiagramArrow[] = [
  { from: 'Người trên', to: 'わたし', jp: '{部長|ぶちょう}が {私|わたし}に お{土産|みやげ}を くださいました', vi: 'Trưởng phòng cho tôi quà', subject: 'from' },
  { from: 'Bạn bè', to: 'わたし', jp: '{友達|ともだち}が {私|わたし}に お{土産|みやげ}を くれました', vi: 'Bạn cho tôi quà', subject: 'from' },
];

const RESPECT_RECEIVE: readonly DiagramArrow[] = [
  { from: 'Người trên', to: 'わたし', jp: '{私|わたし}は {部長|ぶちょう}に お{土産|みやげ}を いただきました', vi: 'Tôi nhận quà của trưởng phòng', subject: 'to' },
  { from: 'Bạn bè', to: 'わたし', jp: '{私|わたし}は {友達|ともだち}に お{土産|みやげ}を もらいました', vi: 'Tôi nhận quà của bạn', subject: 'to' },
];

// ── こそあど ──────────────────────────────────────────────────────────────

const ZONE_WHO = ['Gần người nói (tôi)', 'Gần người nghe (bạn)', 'Xa cả hai người'] as const;

function zones(words: readonly [string, string, string], vi: readonly [string, string, string]): DiagramZone[] {
  return ZONE_WHO.map((who, i) => ({ who, jp: words[i], vi: vi[i] }));
}

// ── Kính ngữ ──────────────────────────────────────────────────────────────

const KEIGO_ROWS: readonly DiagramLevel[] = [
  { dir: 'up', name: '尊敬語 — tôn kính ngữ', jp: '{先生|せんせい}が いらっしゃいます', vi: 'NÂNG hành động của người trên lên (thầy đến)' },
  { dir: 'flat', name: '丁寧語 — thể lịch sự', jp: '{行|い}きます・でございます', vi: 'Nói lịch sự với người nghe, không nâng không hạ ai' },
  { dir: 'down', name: '謙譲語 — khiêm nhường ngữ', jp: '{私|わたし}が {参|まい}ります', vi: 'HẠ hành động của chính mình xuống (tôi đi)' },
];

const KEIGO_CAPTION =
  'Cùng nghĩa "đi / đến", chọn từ theo AI làm hành động: người trên làm → nâng lên (尊敬語); mình làm → hạ xuống (謙譲語). Không bao giờ dùng tôn kính ngữ cho việc của chính mình.';

/** Id bài → tiêu đề mẫu → sơ đồ. */
export const GRAMMAR_DIAGRAMS: Readonly<Record<string, Readonly<Record<string, GrammarDiagram>>>> = {
  'ngu-phap-minano-2': {
    'これ ／ それ ／ あれ': {
      kind: 'zones',
      caption: 'Chọn theo vật đang ở gần ai. これ / それ / あれ đứng một mình, thay cho cả danh từ.',
      zones: zones(['これ', 'それ', 'あれ'], ['cái này', 'cái đó', 'cái kia']),
    },
    'この N ／ その N ／ あの N': {
      kind: 'zones',
      caption: 'Cùng ba vùng như これ / それ / あれ, nhưng この / その / あの PHẢI có danh từ theo sau: この{本|ほん}, không nói この.',
      zones: zones(['この {本|ほん}', 'その {本|ほん}', 'あの {本|ほん}'], ['quyển sách này', 'quyển sách đó', 'quyển sách kia']),
    },
  },
  'ngu-phap-minano-3': {
    'ここ ／ そこ ／ あそこ': {
      kind: 'zones',
      caption: 'Ba vùng như これ / それ / あれ, dùng cho NƠI CHỐN. Hỏi "ở đâu" thì dùng どこ.',
      zones: zones(['ここ', 'そこ', 'あそこ'], ['chỗ này', 'chỗ đó', 'chỗ kia']),
    },
    'こちら ／ そちら ／ あちら ／ どちら': {
      kind: 'zones',
      caption: 'Bản lịch sự của ここ / そこ / あそこ (và cũng chỉ phương hướng). Câu hỏi tương ứng là どちら.',
      zones: zones(['こちら', 'そちら', 'あちら'], ['phía này (lịch sự)', 'phía đó (lịch sự)', 'phía kia (lịch sự)']),
    },
  },
  'ngu-phap-minano-7': {
    'N（người）に あげます ／ かします ／ おしえます': { kind: 'arrows', caption: GIVE_CAPTION, rows: GIVE_ROWS, active: 0 },
    'N（người）に もらいます ／ かります ／ ならいます': { kind: 'arrows', caption: GIVE_CAPTION, rows: GIVE_ROWS, active: 2 },
  },
  'ngu-phap-minano-14': {
    'V て います — hành động đang diễn ra': {
      kind: 'timeline',
      caption: 'Vています ở đây = đang ở GIỮA hành động: đã bắt đầu, chưa kết thúc. Giống "đang" trong tiếng Việt.',
      steps: [
        { when: 'Bắt đầu', jp: '{雨|あめ}が {降|ふ}り{始|はじ}めました', vi: 'Trời bắt đầu mưa' },
        { when: 'Bây giờ', jp: '{雨|あめ}が {降|ふ}って います', vi: 'Trời đang mưa', now: true },
        { when: 'Kết thúc', jp: '{雨|あめ}が やみます', vi: 'Mưa sẽ tạnh' },
      ],
    },
  },
  'ngu-phap-minano-15': {
    'V て います — trạng thái sau hành động': {
      kind: 'timeline',
      caption: 'Động từ xảy ra trong chốc lát (kết hôn, đến, mở, sống ở) ＋ ています = KẾT QUẢ còn lại tới bây giờ, KHÔNG phải "đang". 結婚して います = đã có gia đình, không phải "đang cưới".',
      steps: [
        { when: 'Trước đây', jp: '{結婚|けっこん}しました', vi: 'Đã kết hôn (xảy ra một lần)' },
        { when: 'Bây giờ', jp: '{結婚|けっこん}して います', vi: 'Đã có gia đình (kết quả vẫn còn)', now: true },
      ],
    },
  },
  'ngu-phap-minano-23': {
    'V る と、～': {
      kind: 'timeline',
      caption: 'Hễ A thì B luôn xảy ra — như máy móc, quy luật tự nhiên, chỉ đường. Vế sau KHÔNG được là ý muốn hay lời nhờ (～ましょう, ～てください).',
      steps: [
        { when: 'Hễ A', jp: 'この ボタンを {押|お}すと', vi: 'Hễ bấm nút này' },
        { when: 'Thì B (luôn luôn)', jp: 'お{釣|つ}りが {出|で}ます', vi: 'Tiền thừa sẽ ra', now: true },
      ],
    },
  },
  'ngu-phap-minano-24': {
    'くれます': { kind: 'arrows', caption: GIVE_CAPTION, rows: GIVE_ROWS, active: 1 },
    'V て あげます': { kind: 'arrows', caption: FAVOR_CAPTION, rows: FAVOR_ROWS, active: 0 },
    'V て もらいます': { kind: 'arrows', caption: FAVOR_CAPTION, rows: FAVOR_ROWS, active: 2 },
    'V て くれます': { kind: 'arrows', caption: FAVOR_CAPTION, rows: FAVOR_ROWS, active: 1 },
  },
  'ngu-phap-minano-25': {
    '～たら、～': {
      kind: 'timeline',
      caption: 'A xảy ra (xong) TRƯỚC, rồi mới tới B. Vế B tự do nhất trong các thể điều kiện: được nhờ, mời, nói ý định.',
      steps: [
        { when: 'A xong trước', jp: '{駅|えき}に {着|つ}いたら', vi: 'Khi tới ga rồi' },
        { when: 'Rồi mới B', jp: '{電話|でんわ}して ください', vi: 'thì hãy gọi điện cho tôi', now: true },
      ],
    },
  },
  'ngu-phap-minano-29': {
    'Tự động từ 自動詞 và tha động từ 他動詞': {
      kind: 'arrows',
      caption: 'Tha động từ: có người tác động lên vật → vật đi với を. Tự động từ: vật tự thay đổi, không nói ai làm → vật đi với が.',
      rows: [
        { from: 'Người', to: 'Cửa', jp: '{私|わたし}が ドアを {開|あ}けます', vi: 'Tôi mở cửa (tha động từ)', subject: 'from' },
        { from: 'Cửa', to: null, jp: 'ドアが {開|あ}きます', vi: 'Cửa mở ra (tự động từ)', subject: 'from' },
      ],
    },
    'N が V tự động từ ＋ て います': {
      kind: 'timeline',
      caption: 'Tả điều đang NHÌN THẤY trước mắt — kết quả của một việc đã xảy ra. Không quan tâm ai làm.',
      steps: [
        { when: 'Lúc trước', jp: '{窓|まど}が {割|わ}れました', vi: 'Kính cửa sổ đã vỡ' },
        { when: 'Bây giờ', jp: '{窓|まど}が {割|わ}れて います', vi: 'Kính cửa sổ đang bị vỡ (nhìn thấy)', now: true },
      ],
    },
    'Vて しまいます / Vて しまいました': {
      kind: 'timeline',
      caption: 'Làm tới tận cùng, không quay lại được. Với việc tốt: làm xong hết. Với việc xấu: lỡ mất rồi — kèm tiếc nuối.',
      steps: [
        { when: 'Hành động', jp: '{財布|さいふ}を なくしました', vi: 'Làm mất ví' },
        { when: 'Không lấy lại được', jp: '{財布|さいふ}を なくして しまいました', vi: 'Lỡ làm mất ví mất rồi (tiếc quá)', now: true },
      ],
    },
  },
  'ngu-phap-minano-30': {
    'N1に N2が V tha động từ ＋ て あります': {
      kind: 'timeline',
      caption: 'Có người CỐ Ý làm, kết quả còn đến giờ. So sánh: 窓が 開いて います (cửa đang mở — không rõ vì sao) / 窓が 開けて あります (cửa được ai đó mở sẵn, có mục đích).',
      steps: [
        { when: 'Lúc trước (có người làm)', jp: '{母|はは}が カレンダーに {予定|よてい}を {書|か}きました', vi: 'Mẹ ghi lịch hẹn lên lịch' },
        { when: 'Bây giờ', jp: 'カレンダーに {予定|よてい}が {書|か}いて あります', vi: 'Trên lịch có ghi sẵn lịch hẹn', now: true },
      ],
    },
    'N を Vて ＋ おきます': {
      kind: 'timeline',
      caption: 'Làm TRƯỚC để chuẩn bị cho một việc SAU. Điểm nhấn là bước chuẩn bị.',
      steps: [
        { when: 'Trước (chuẩn bị)', jp: 'ビールを {冷|ひ}やして おきます', vi: 'Ướp lạnh bia sẵn', now: true },
        { when: 'Sau', jp: 'パーティーで {飲|の}みます', vi: 'Uống ở bữa tiệc' },
      ],
    },
  },
  'ngu-phap-minano-35': {
    'Thể điều kiện 条件形（ば形）': {
      kind: 'timeline',
      caption: 'Điều kiện A là đủ để có B. Hay dùng khi nói điều kiện cần (nếu rẻ thì mua). Vế B thường không phải lời nhờ khi A là động từ hành động.',
      steps: [
        { when: 'Nếu có A', jp: '{安|やす}ければ', vi: 'Nếu rẻ' },
        { when: 'Thì B', jp: '{買|か}います', vi: 'thì tôi mua', now: true },
      ],
    },
  },
  'ngu-phap-minano-37': {
    'Động từ thể bị động 受身形': {
      kind: 'arrows',
      caption: 'Hành động vẫn đi cùng một chiều (thầy → tôi). Chỉ đổi người làm chủ ngữ: câu bị động lấy NGƯỜI CHỊU tác động làm chủ ngữ, người làm đứng trước に.',
      rows: [
        { from: 'Thầy', to: 'Tôi', jp: '{先生|せんせい}が {私|わたし}を {褒|ほ}めました', vi: 'Thầy khen tôi (chủ động)', subject: 'from' },
        { from: 'Thầy', to: 'Tôi', jp: '{私|わたし}は {先生|せんせい}に {褒|ほ}められました', vi: 'Tôi được thầy khen (bị động)', subject: 'to' },
      ],
    },
  },
  'ngu-phap-minano-41': {
    'さしあげます・あげます・やります': {
      kind: 'arrows',
      caption: 'Đồ vẫn đi từ tôi ra ngoài; chọn động từ theo vị thế người NHẬN: người trên → さしあげます, ngang hàng → あげます, người dưới / con vật / cây → やります.',
      rows: RESPECT_GIVE,
    },
    'くださいます・くれます': {
      kind: 'arrows',
      caption: 'Đồ đi VỀ phía tôi, chủ ngữ là người cho. Người cho là người trên → くださいます.',
      rows: RESPECT_RECEIVE_FROM,
    },
    'いただきます・もらいます': {
      kind: 'arrows',
      caption: 'Đồ đi về phía tôi, nhưng chủ ngữ là TÔI. Nhận từ người trên → いただきます.',
      rows: RESPECT_RECEIVE,
    },
  },
  'ngu-phap-minano-48': {
    'Động từ thể sai khiến 使役形': {
      kind: 'arrows',
      caption: 'Người ra lệnh hoặc cho phép làm chủ ngữ. Người THẬT SỰ làm việc đứng trước に (hoặc を với động từ không có tân ngữ).',
      rows: [
        { from: 'Mẹ', to: 'Tôi', jp: '{母|はは}は {私|わたし}に {野菜|やさい}を {食|た}べさせました', vi: 'Mẹ bắt tôi ăn rau (tôi là người ăn)', subject: 'from' },
        { from: 'Trưởng phòng', to: 'Tôi', jp: '{部長|ぶちょう}は {私|わたし}を {出張|しゅっちょう}させました', vi: 'Trưởng phòng cử tôi đi công tác', subject: 'from' },
      ],
    },
  },
  'ngu-phap-minano-49': {
    '敬語 — ba loại kính ngữ': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS },
    'Tôn kính ngữ 1 — dùng thể bị động': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS, active: 0 },
    'Tôn kính ngữ 2 — お ＋ V ます ＋ に なります': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS, active: 0 },
    'Tôn kính ngữ 3 — động từ đặc biệt': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS, active: 0 },
  },
  'ngu-phap-minano-50': {
    '謙譲語 — khiêm nhường ngữ': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS, active: 2 },
    'Khiêm nhường ngữ — động từ đặc biệt': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS, active: 2 },
    '丁寧語 — ございます・でございます': { kind: 'levels', caption: KEIGO_CAPTION, rows: KEIGO_ROWS, active: 1 },
  },
};

export function grammarDiagram(lessonId: string, pointTitle: string): GrammarDiagram | null {
  return GRAMMAR_DIAGRAMS[lessonId]?.[pointTitle] ?? null;
}
