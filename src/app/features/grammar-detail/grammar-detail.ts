import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { T } from '../../core/i18n/t';
import {
  AnswerMode,
  directionInfo,
  DIRECTIONS,
  LIMIT_CHOICES,
  practiceConfig,
  PracticeDirection,
} from '../../core/practice/practice.model';
import {
  GrammarExampleRef,
  GrammarPoint,
  Lesson,
  flattenGrammarExamples,
  shortLessonName,
} from '../../core/lessons/vocabulary.model';
import { GrammarDiagram, grammarDiagram } from '../../core/lessons/grammar-diagrams';
import { lessonTitle } from '../../core/lessons/lesson-title';
import type { GrammarExample } from '../../core/lessons/vocabulary.model';
import { buildQuestions } from '../../core/practice/build-questions';
import { PATH, idOfSlug } from '../../core/paths';
import { PracticeScreen } from '../../core/screens/practice-screen';
import { LessonStore } from '../../core/lessons/lesson-store';
import { IdeaList } from '../../shared/idea-list';
import { StarButton } from '../../shared/star-button';
import { PracticeSetup } from '../../shared/practice-setup';
import { LessonPager } from '../../shared/lesson-pager';
import { RubyText } from '../../shared/ruby-text';
import { GrammarCheck } from '../../shared/grammar-check';
import { GrammarDiagramView } from '../../shared/grammar-diagram';
import { GrammarStructure } from '../../shared/grammar-structure';
import { readJson, writeJson } from '../../core/services/local-storage';
import { checkedOf } from '../../core/utils/dom-events';

const PATTERN_KEY = 'jp-practice:grammar-show-pattern';

/** Khoá hai mục không phải mẫu ngữ pháp trên thanh mục lục, xem `GrammarDetail.sectionKeys`. */
const QUICK_SECTION = 'quick';
const PRACTICE_SECTION = 'practice';

/**
 * Trang một bài ngữ pháp: phần lý thuyết (công thức, giải thích, bảng biến đổi,
 * các cách dùng kèm ví dụ) và phần thiết lập luyện tập.
 *
 * Không dùng chung `features/lesson-detail` vì hai màn hình khác nhau về bản chất:
 * bên kia là một BẢNG dữ liệu phẳng cộng vài nút thiết lập, còn đây là trang lý
 * thuyết có phân cấp. Nhét cả hai vào một component thì template sẽ là hai nhánh
 * @if lớn chẳng dùng chung được gì ngoài cái khung.
 *
 * Phần chạy phiên và chấm điểm thì DÙNG LẠI toàn bộ: câu hỏi được dựng qua
 * `buildQuestions`, nên bài ngữ pháp đi qua đúng màn hình luyện tập và màn hình
 * kết quả như ba loại bài kia.
 *
 * Khung thiết lập và khối ★ đến từ `PracticeScreen`. Không có ô tìm: cả trang là
 * lý thuyết để đọc từ trên xuống, không phải bảng để tra.
 *
 * Để hiểu nhanh: bảng "Tóm tắt 30 giây" ở đầu trang (mỗi mẫu một công thức + một câu),
 * công thức tô màu theo vai trò (`GrammarStructure`), phần mẫu tô xanh trong câu ví dụ
 * (`RubyText.pattern`), sơ đồ cho các mẫu hay nhầm chiều / thời điểm (`GrammarDiagramView`)
 * và ba câu "Kiểm tra nhanh" dưới mỗi mẫu (`GrammarCheck`).
 */
@Component({
  selector: 'app-grammar-detail',
  imports: [
    GrammarCheck,
    GrammarDiagramView,
    GrammarStructure,
    IdeaList,
    LessonPager,
    PracticeSetup,
    RouterLink,
    RubyText,
    StarButton,
    T,
  ],
  templateUrl: './grammar-detail.html',
  styleUrl: './grammar-detail.css',
  host: { '(window:scroll)': 'onScroll()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrammarDetail extends PracticeScreen {
  private readonly route = inject(ActivatedRoute);
  private readonly lessonStore = inject(LessonStore);

  /** Bài ngữ pháp chỉ dịch qua lại Nhật/Việt — không có âm Hán Việt hay cách đọc cho cả câu. */
  readonly directions = DIRECTIONS.filter((item) => item.id === 'jp-vi' || item.id === 'vi-jp');

  readonly lessonId = signal('');
  readonly lesson = signal<Lesson | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  protected favoriteSessionId(): string {
    return this.lessonId();
  }

  // --- Thiết lập riêng của bài ngữ pháp ---
  readonly direction = signal<PracticeDirection>('vi-jp');
  /**
   * Furigana trên chữ Hán của câu ví dụ — cả ở phần lý thuyết lẫn câu hỏi luyện tập.
   * Tắt đi là tự đọc chữ Hán: cách luyện kanji ngay trong câu, như khu Luyện dịch.
   */
  readonly showFurigana = signal(true);

  toggleFurigana(event: Event): void {
    this.showFurigana.set(checkedOf(event));
  }

  /**
   * Tô phần mẫu ngữ pháp trong câu ví dụ. Bật sẵn và nhớ giữa các bài: người đã quen mẫu
   * muốn tự tìm ra nó trong câu thì tắt đi một lần là xong.
   */
  readonly showPattern = signal(readJson<boolean>(PATTERN_KEY, true) !== false);

  togglePattern(event: Event): void {
    this.showPattern.set(checkedOf(event));
    writeJson(PATTERN_KEY, this.showPattern());
  }

  /** Công thức để tô trong câu ví dụ của mẫu — null khi đã tắt tô. */
  patternOf(point: GrammarPoint): readonly string[] | null {
    return this.showPattern() ? point.structures : null;
  }

  /** Câu ví dụ đầu tiên của mẫu, cho bảng "Tóm tắt 30 giây". */
  firstExample(point: GrammarPoint): GrammarExample | null {
    return point.usages[0]?.examples[0] ?? null;
  }

  /** Sơ đồ của mẫu (`core/lessons/grammar-diagrams.ts`); phần lớn mẫu không có. */
  diagramOf(point: GrammarPoint): GrammarDiagram | null {
    return grammarDiagram(this.lessonId(), point.title);
  }

  /** Gõ cả câu là luyện thật; trắc nghiệm để ôn nhanh khi đã quen mẫu. */
  readonly answerMode = signal<Extract<AnswerMode, 'choice' | 'typing'>>('typing');

  /** Id các mẫu ngữ pháp được đem ra hỏi. Mặc định là tất cả, đặt lại mỗi lần đổi bài. */
  readonly selectedPointIds = signal<string[]>([]);

  readonly points = computed<GrammarPoint[]>(() => this.lesson()?.grammarPoints ?? []);

  /** Toàn bộ câu ví dụ của bài, đã trải phẳng và giữ nguyên thứ tự. */
  readonly allExamples = computed<GrammarExampleRef[]>(() =>
    flattenGrammarExamples(this.points()),
  );

  readonly exampleCount = computed(() => this.allExamples().length);

  /**
   * ★ ở đây đánh trên CÂU VÍ DỤ chứ không trên mẫu ngữ pháp, nên id nằm ở
   * `item.example.id` — không dùng được `favoritesOf` của lớp cha.
   */
  readonly favoriteCount = computed(
    () => this.allExamples().filter((item) => this.favoriteIds().has(item.example.id)).length,
  );

  readonly currentDirection = computed(() => directionInfo(this.direction()));

  /** Câu ví dụ còn lại sau khi lọc theo mẫu đã chọn và theo phạm vi. */
  readonly pool = computed<readonly GrammarExampleRef[]>(() => {
    const selected = new Set(this.selectedPointIds());
    const byPoint = this.allExamples().filter((item) => selected.has(item.point.id));
    return this.scope() === 'favorite'
      ? byPoint.filter((item) => this.favoriteIds().has(item.example.id))
      : byPoint;
  });

  readonly poolSize = computed(() => this.pool().length);

  readonly plannedQuestionCount = computed(() => {
    const limit = this.questionLimit();
    return limit === null ? this.poolSize() : Math.min(limit, this.poolSize());
  });

  readonly canStart = computed(() => this.plannedQuestionCount() > 0);

  readonly limitChoices = computed(() =>
    LIMIT_CHOICES.filter((limit) => limit < this.poolSize()),
  );

  /** Nhãn ngắn của chiều đang chọn, dùng cho dòng tóm tắt trước khi bắt đầu. */
  readonly modeShort = computed(() => this.lang.t(this.currentDirection().shortKey));

  constructor() {
    super();
    // Bài ngữ pháp mặc định BẬT gợi ý: mẫu ngữ pháp là thứ đang học, bắt tự nhớ ra
    // mẫu nào hợp với câu là một bài khó hơn hẳn.
    this.showHint.set(true);
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = idOfSlug(PATH.grammar, params.get('slug') ?? '');
      this.lessonId.set(id);
      this.resetView();
      void this.load(id);
    });
  }

  private async load(id: string): Promise<void> {
    this.loading.set(true);
    this.notFound.set(false);

    const lesson = await this.lessonStore.getLesson(id);
    // Mở /ngu-phap/<id-bài-từ-vựng> thì coi như không tìm thấy: màn hình này chỉ biết
    // vẽ bài ngữ pháp, hiện một bài từ vựng ở đây sẽ ra trang trắng không rõ lý do.
    const grammarLesson = lesson?.kind === 'grammar' ? lesson : null;

    this.lesson.set(grammarLesson);
    this.selectedPointIds.set(grammarLesson?.grammarPoints.map((point) => point.id) ?? []);
    this.notFound.set(grammarLesson === null);
    this.loading.set(false);
    if (grammarLesson) {
      this.rememberRecent({ title: grammarLesson.name, kindKey: 'kind.grammar' });
      this.labelPage(shortLessonName(grammarLesson.name));
    }
  }

  private resetView(): void {
    this.lesson.set(null);
    this.selectedPointIds.set([]);
    this.scope.set('all');
    this.resetQuestionLimit();
  }

  // --- Sự kiện thiết lập ---

  setDirection(direction: PracticeDirection): void {
    this.direction.set(direction);
  }

  setAnswerMode(mode: 'choice' | 'typing'): void {
    this.answerMode.set(mode);
  }

  isPointSelected(pointId: string): boolean {
    return this.selectedPointIds().includes(pointId);
  }

  togglePoint(pointId: string): void {
    const current = this.selectedPointIds();
    // Luôn phải còn ít nhất một mẫu được chọn, nếu không thì không còn gì để luyện.
    if (current.includes(pointId) && current.length === 1) return;

    this.selectedPointIds.set(
      current.includes(pointId)
        ? current.filter((id) => id !== pointId)
        : // Giữ đúng thứ tự trong bài thay vì thứ tự bấm, để dòng tóm tắt đọc xuôi.
          this.points().map((p) => p.id).filter((id) => current.includes(id) || id === pointId),
    );
    this.resetQuestionLimit();
  }

  /** Số câu ví dụ của một mẫu, hiện ngay trên nút chọn mẫu. */
  exampleCountOf(point: GrammarPoint): number {
    return point.usages.reduce((sum, usage) => sum + usage.examples.length, 0);
  }

  /**
   * Cuộn tới một mẫu ngữ pháp từ mục lục.
   *
   * Cuộn bằng script chứ không dùng <a href="#..."> vì bản offline định tuyến bằng
   * dấu # (xem `withHashLocation` trong app.config.ts) — một href như vậy sẽ bị
   * router hiểu thành đường dẫn chứ không phải neo trong trang.
   */
  scrollToPoint(pointId: string): void {
    this.scrollToSection(pointId);
  }

  // --- Thanh mục lục dính (rail) ---

  /** Tên bài tách ra cho đầu trang: ô số bài + tên giáo trình + "Bài 12". */
  readonly title = computed(() => {
    const lesson = this.lesson();
    return lesson ? lessonTitle(lesson) : null;
  });

  /**
   * Các mục của thanh mục lục, theo đúng thứ tự trên trang: tóm tắt, từng mẫu, luyện tập.
   * Khoá của mẫu là id mẫu; `sectionElementId` đổi khoá thành id phần tử.
   */
  readonly sectionKeys = computed(() => [QUICK_SECTION, ...this.points().map((point) => point.id), PRACTICE_SECTION]);

  /** Mục đang đọc — mục cuối cùng có mép trên đã cuộn qua dưới header. */
  readonly activeSection = signal<string>(QUICK_SECTION);

  sectionElementId(key: string): string {
    return key === QUICK_SECTION || key === PRACTICE_SECTION ? `grammar-${key}` : `point-${key}`;
  }

  scrollToSection(key: string): void {
    document.getElementById(this.sectionElementId(key))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private scrollFrame = 0;

  /**
   * Theo dõi mục đang đọc khi cuộn, gộp mỗi khung hình một lần: trang có tối đa chục mục,
   * đọc vị trí từng cái mỗi khung hình là quá rẻ để phải dùng IntersectionObserver — mà
   * IntersectionObserver lại khó trả lời đúng câu "mục nào đang ở trên cùng" khi một mục
   * dài hơn cả màn hình.
   */
  onScroll(): void {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64;
      const line = header + 120;
      let active = this.sectionKeys()[0];
      for (const key of this.sectionKeys()) {
        const element = document.getElementById(this.sectionElementId(key));
        if (element && element.getBoundingClientRect().top <= line) active = key;
      }
      // Cuộn chạm đáy trang thì mục cuối là mục đang đọc, dù nó ngắn không chạm được vạch.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        active = PRACTICE_SECTION;
      }
      if (active === this.activeSection()) return;
      this.activeSection.set(active);
      // Dải mục lục ngang (màn hình hẹp) cuộn theo để mục đang đọc luôn trong tầm nhìn.
      // Đợi một khung hình cho Angular gắn lớp is-active vào đúng nút mới.
      requestAnimationFrame(() => {
        const link = document.querySelector<HTMLElement>('.grammar-rail .rail-link.is-active');
        const list = link?.closest<HTMLElement>('.rail-list');
        if (!link || !list || list.scrollWidth <= list.clientWidth) return;
        list.scrollTo({ left: link.offsetLeft - list.clientWidth / 2 + link.clientWidth / 2 });
      });
    });
  }

  // --- Favorite ---

  // --- Bắt đầu ---

  start(): void {
    const lesson = this.lesson();
    if (!lesson || !this.canStart()) return;

    const config = practiceConfig({
      lessonId: lesson.id,
      lessonKind: lesson.kind,
      scope: this.scope(),
      questionLimit: this.questionLimit(),
      shuffle: this.shuffleQuestions(),
      ignoreDiacritics: this.ignoreDiacritics(),
      direction: this.direction(),
      answerMode: this.answerMode(),
      showFurigana: this.showFurigana(),
      showGrammarHint: this.showHint(),
    });

    this.launch(
      { id: lesson.id, name: lesson.name },
      config,
      buildQuestions(lesson, { kind: 'grammar', examples: this.pool() }, config),
    );
  }
}
