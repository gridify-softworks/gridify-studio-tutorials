import { Injectable, signal } from '@angular/core';

/** What the application did with the layouts, the newest on top. A service, so the lines stay when the tab Output goes (a layout without it, or the user closes it). */
@Injectable({ providedIn: 'root' })
export class LayoutLog {
  readonly lines = signal<string[]>([]);

  write(line: string): void {
    const time = new Date().toLocaleTimeString();
    this.lines.update((lines) => [`${time}  ${line}`, ...lines].slice(0, 50));
  }
}
