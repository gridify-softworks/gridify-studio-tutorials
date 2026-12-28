import { Component, effect, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  type GrdSplitResize,
  GrdSplitPane,
  GrdSplitter,
  type GrdSplitTrack,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** The sizes the page starts with: the folders between 160 and 360 px, the tools locked at 48 px. */
const COLUMNS: GrdSplitTrack[] = [
  { size: '220px', min: 160, max: 360 },
  '1fr',
  { size: '48px', resizable: false },
];
const ROWS: GrdSplitTrack[] = ['2fr', '3fr'];

/** Sizes kept in localStorage under a key, or the ones the page starts with. */
function kept(key: string, start: GrdSplitTrack[]): GrdSplitTrack[] {
  try {
    const text = localStorage.getItem(key);
    return text ? (JSON.parse(text) as GrdSplitTrack[]) : start;
  } catch {
    return start;
  }
}

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdSplitPane, GrdSplitter, GrdStack, GrdSwitch],
  template: `
    <grd-app-header
      productName="Resizable panes"
      subtitle="the splitter"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A splitter cuts its place into panes by lines that the user drags. Drag the lines between
          the folders, the messages and the message, or the crossing of two lines.
        </p>

        <grd-stack direction="row" gap="8px" align="last-baseline" wrap>
          <grd-button label="Reset the sizes" (pressed)="reset()" />
          <grd-switch label="Lines while nothing is on them" [(checked)]="lines" />
          <grd-switch label="Locked" [(checked)]="locked" />
        </grd-stack>

        <div
          style="
            height: 24em;
            overflow: hidden;
            border: 1px solid var(--grd-border-color);
            border-radius: 8px;
            background: var(--grd-bg-panel);
          "
        >
          <grd-splitter
            [(columns)]="columns"
            [(rows)]="rows"
            [showLines]="lines()"
            [disabled]="locked()"
            (resized)="told($event)"
          >
            <grd-split-pane [rowSpan]="2">
              <grd-stack style="padding: 8px 12px">
                <b>Folders</b>
                @for (folder of folders; track folder) {
                  <span>{{ folder }}</span>
                }
              </grd-stack>
            </grd-split-pane>
            <grd-split-pane>
              <grd-stack style="padding: 8px 12px">
                <b>Messages</b>
                @for (subject of subjects; track subject) {
                  <span>{{ subject }}</span>
                }
              </grd-stack>
            </grd-split-pane>
            <grd-split-pane [rowSpan]="2">
              <grd-stack
                align="center"
                style="padding: 8px 0; height: 100%; background: var(--grd-bg-header)"
              >
                <span title="Tools">⚙</span>
              </grd-stack>
            </grd-split-pane>
            <grd-split-pane>
              <grd-stack style="padding: 8px 12px">
                <b>The message</b>
                <p>
                  The sizes of the panes are the model of the splitter: they are written back after
                  every drag, kept in localStorage, and there again after F5.
                </p>
              </grd-stack>
            </grd-split-pane>
          </grd-splitter>
        </div>

        <grd-stack>
          <b>What the splitter told</b>
          <code>columns: {{ format(columns()) }}</code>
          <code>rows: {{ format(rows()) }}</code>
          <span aria-live="polite">{{ said() }}</span>
        </grd-stack>
      </grd-stack>
    </main>
  `,
})
export class App {
  protected readonly folders = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Spam'];
  protected readonly subjects = [
    'The offer for May',
    'Lunch on Friday?',
    'Your invoice',
    'Holiday photos',
  ];

  /** The sizes, two-way: a drag writes them, the page writes them on Reset. */
  protected readonly columns = signal<readonly GrdSplitTrack[]>(
    kept('tutorial-148-columns', COLUMNS),
  );
  protected readonly rows = signal<readonly GrdSplitTrack[]>(kept('tutorial-148-rows', ROWS));
  protected readonly lines = signal(true);
  protected readonly locked = signal(false);
  /** What the page was told last. */
  protected readonly said = signal('');

  constructor() {
    // Every change of the sizes is kept, so it is there again after F5.
    effect(() => {
      const columns = JSON.stringify(this.columns());
      const rows = JSON.stringify(this.rows());
      try {
        localStorage.setItem('tutorial-148-columns', columns);
        localStorage.setItem('tutorial-148-rows', rows);
      } catch {
        // A browser that keeps nothing (a blocked storage): the sizes last until the page closes.
      }
    });
  }

  /** resized comes when a drag is let go, or when a key moved a line. */
  protected told(resize: GrdSplitResize): void {
    this.said.set(`resized: ${resize.columns.length} columns, ${resize.rows.length} rows`);
  }

  protected reset(): void {
    this.columns.set(COLUMNS);
    this.rows.set(ROWS);
    this.said.set('');
  }

  /** The sizes as text: a size, or the size of an object with its limits. */
  protected format(tracks: readonly GrdSplitTrack[]): string {
    return tracks
      .map((track) => (typeof track === 'object' ? String(track.size) : String(track)))
      .join(', ');
  }
}
