import { Injectable, signal } from '@angular/core';

/** A file of the workspace: its path (the tag of its tab), its name and what it shows. */
export interface WorkspaceFile {
  path: string;
  name: string;
  html: string;
}

export const FILES: readonly WorkspaceFile[] = [
  {
    path: 'docs/report.md',
    name: 'report.md',
    html: '<h2>Report</h2><p>Sales grew by a tenth in the autumn.</p>',
  },
  {
    path: 'data/budget.csv',
    name: 'budget.csv',
    html: '<h2>Budget</h2><p>Rent 1200, travel 300, books 80.</p>',
  },
  {
    path: 'notes.txt',
    name: 'notes.txt',
    html: '<h2>Notes</h2><p>Call the printer on Friday.</p>',
  },
];

/** What the tools show: the file that was revealed in the Explorer, and the lines of the Output. */
@Injectable({ providedIn: 'root' })
export class Workspace {
  readonly revealed = signal<string | null>(null);
  readonly lines = signal<string[]>([]);

  write(line: string): void {
    this.lines.update((lines) => [...lines, line]);
  }

  clear(): void {
    this.lines.set([]);
  }
}
