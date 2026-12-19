import { Injectable, signal } from '@angular/core';

import { readJson, writeJson } from '../services/local-storage';

const STORAGE_KEY = 'jp-practice:show-line-grammar';

/**
 * Hiện hay ẩn mẫu ngữ pháp dưới từng câu ở danh sách câu của bài hội thoại, nhớ qua các
 * lần mở app.
 *
 * Mặc định BẬT: ban đầu là tắt, và người học mở bài ra không thấy hướng dẫn ngữ pháp nào
 * nên tưởng tính năng chưa có (2026-12-19). Ai muốn tự nghĩ trước thì tắt, và lần tắt đó
 * được nhớ.
 */
@Injectable({ providedIn: 'root' })
export class LineGrammarPreference {
  private readonly showRef = signal(readJson<unknown>(STORAGE_KEY, true) !== false);
  readonly show = this.showRef.asReadonly();

  set(show: boolean): void {
    if (show === this.showRef()) return;
    this.showRef.set(show);
    writeJson(STORAGE_KEY, show);
  }
}
