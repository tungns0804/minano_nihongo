import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { LanguageStore } from '../core/i18n/language-store';
import type { GrammarDiagram } from '../core/lessons/grammar-diagrams';
import { RubyText } from './ruby-text';

/**
 * Sơ đồ của một mẫu ngữ pháp (`core/lessons/grammar-diagrams.ts`), vẽ bằng HTML + CSS — không
 * cần ảnh: chữ trong sơ đồ vẫn chọn, chép, phóng to được, có furigana như câu ví dụ, và đổi
 * màu theo giao diện sáng / tối.
 *
 *  - arrows   : ô "ai" — mũi tên mang câu tiếng Nhật — ô "ai"; ô chủ ngữ tô đậm.
 *  - timeline : các mốc trước / bây giờ / sau trên một trục; mốc của mẫu đang học tô màu.
 *  - zones    : ba vùng gần tôi / gần bạn / xa cả hai.
 *  - levels   : nâng lên / ngang / hạ xuống của kính ngữ.
 *
 * `active` (nếu có) là dòng của mẫu đang học; các dòng khác mờ đi nhưng vẫn hiện, vì cái
 * cần thấy chính là sự KHÁC NHAU giữa các dòng.
 */
@Component({
  selector: 'app-grammar-diagram',
  imports: [RubyText],
  templateUrl: './grammar-diagram.html',
  styleUrl: './grammar-diagram.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrammarDiagramView {
  readonly diagram = input.required<GrammarDiagram>();
  readonly furigana = input(true);

  private readonly lang = inject(LanguageStore);
  protected readonly t = this.lang.t.bind(this.lang);

  protected dimmed(index: number, active: number | undefined): boolean {
    return active !== undefined && active !== index;
  }
}
