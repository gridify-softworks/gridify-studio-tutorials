import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdAvatarGroup,
  GrdBadge,
  GrdButton,
  GrdColorButton,
  GrdColorPanel,
  GrdColorStore,
  GrdGallery,
  GrdLightbox,
  GrdProgressRing,
  GrdTablePickerButton,
  type GrdTableSize,
} from '@gridify/studio';
import { type Block, type BlockStyle, PAPERS, PEOPLE, PICTURES, START, STYLES } from './document';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdAvatarGroup,
    GrdBadge,
    GrdButton,
    GrdColorButton,
    GrdColorPanel,
    GrdGallery,
    GrdLightbox,
    GrdProgressRing,
    GrdTablePickerButton,
  ],
  template: `
    <grd-app-header
      productName="Notes"
      subtitle="a document editor"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <!-- The toolbar of the editor: what it changes is the paragraph that was clicked last. -->
        <div class="toolbar">
          <grd-gallery
            ariaLabel="Style"
            [items]="styles"
            [columns]="4"
            [value]="currentStyle()"
            [disabled]="currentStyle() === null"
            (valueChange)="setStyle($event)"
          />
          <grd-color-button
            label="Text color"
            icon="A"
            automatic="#000000"
            moreColors
            [(value)]="textColor"
            (pressed)="paint($event)"
            (picked)="paint($event)"
          />
          <grd-table-picker-button label="Table" (picked)="insertTable($event)" />
          <grd-button label="Pictures" (pressed)="viewerOpen.set(true)" />
          <!-- The badge stands between the tags of the button: the button is the place it stands in. -->
          <grd-button label="Comments" (pressed)="comments.set(0)">
            @if (comments() > 0) {
              <grd-badge
                variant="danger"
                position="top-end"
                [count]="comments()"
                [label]="comments() + ' not read'"
              />
            }
          </grd-button>
        </div>

        <div class="editor">
          <!-- The document: a click chooses the paragraph that the toolbar changes. -->
          <article class="sheet" [style.background]="paper()">
            @for (block of blocks(); track block.id) {
              @if (block.kind === 'text') {
                <p
                  class="block"
                  [class]="block.style"
                  [class.current]="block.id === current()"
                  [style.color]="block.color === 'auto' ? null : block.color"
                  (click)="current.set(block.id)"
                >
                  {{ block.text }}
                </p>
              } @else {
                <table class="block" [class.current]="block.id === current()">
                  @for (row of count(block.rows); track row) {
                    <tr>
                      @for (column of count(block.columns); track column) {
                        <td (click)="current.set(block.id)">&nbsp;</td>
                      }
                    </tr>
                  }
                </table>
              }
            }
          </article>

          <aside class="side">
            <div class="part">
              <b>Paper</b>
              <!-- A color panel on its own: our four colors of paper, nothing else. -->
              <grd-color-panel
                ariaLabel="Paper"
                [palette]="papers"
                [columns]="4"
                [alpha]="false"
                [custom]="false"
                [(value)]="paper"
              />
            </div>
            <div class="part">
              <b>Your colors</b>
              <div class="swatches">
                @for (color of store.colors(); track color) {
                  <span class="swatch" [style.background]="color" [title]="color"></span>
                } @empty {
                  <span class="note">More colors… of Text color adds them here.</span>
                }
              </div>
              @if (store.colors().length > 0) {
                <grd-button label="Forget them" appearance="flat" (pressed)="store.clear()" />
              }
            </div>
            <div class="part">
              <b>People</b>
              <grd-avatar-group [items]="people" [max]="4" ariaLabel="People on this document" />
            </div>
            <div class="part saving">
              <grd-progress-ring [value]="saved()" size="small" ariaLabel="Saving" />
              <span>{{ saved() < 100 ? 'Saving…' : 'All changes saved' }}</span>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <!-- The viewer of the pictures: large, over the page. -->
    <grd-lightbox [items]="pictures" [(index)]="picture" [(open)]="viewerOpen" />
  `,
  styles: `
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }
    .editor {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
    }
    .sheet {
      flex: 1 1 26em;
      min-height: 24em;
      padding: 24px 32px;
      border: 1px solid var(--grd-border-color);
      color: #1f2937;
      box-shadow: 0 1px 6px rgb(0 0 0 / 0.12);
    }
    /* A paragraph and a table: a frame shows the one that the toolbar changes. */
    .block {
      margin: 0 0 12px;
      padding: 4px 6px;
      outline: 1px dashed transparent;
      cursor: pointer;
    }
    .block.current {
      outline-color: var(--grd-accent);
    }
    .heading {
      font-size: 1.6em;
      font-weight: 700;
    }
    .quote {
      padding-left: 16px;
      border-left: 4px solid #94a3b8;
      font-style: italic;
    }
    .code {
      font-family: var(--grd-font-mono);
      white-space: pre-wrap;
    }
    table.block {
      border-collapse: collapse;
    }
    td {
      width: 4em;
      height: 1.6em;
      border: 1px solid #94a3b8;
    }
    .side {
      display: grid;
      gap: 16px;
      flex: 0 0 18em;
    }
    .part {
      display: grid;
      justify-items: start;
      gap: 6px;
    }
    .swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .swatch {
      width: 20px;
      height: 20px;
      border: 1px solid var(--grd-border-color);
      border-radius: 4px;
    }
    .saving {
      display: flex;
      align-items: center;
    }
    .note {
      opacity: 0.75;
    }
  `,
})
export class App {
  /** The custom colors of the application: More colors… adds them, and the browser remembers them. */
  protected readonly store = inject(GrdColorStore);

  protected readonly styles = STYLES;
  protected readonly papers = PAPERS;
  protected readonly people = PEOPLE;
  protected readonly pictures = PICTURES;

  /** The blocks of the document, and the id of the one that the toolbar changes. */
  protected readonly blocks = signal<Block[]>(START);
  protected readonly current = signal(2);
  /** The color of Text color: its main part paints with it. */
  protected readonly textColor = signal('#c62828');
  /** The color of the paper. */
  protected readonly paper = signal('#ffffff');
  /** The viewer of the pictures: open or closed, and the picture it shows. */
  protected readonly viewerOpen = signal(false);
  protected readonly picture = signal(0);
  /** The comments that are not read yet. */
  protected readonly comments = signal(3);
  /** How far the last change is saved, in percent. */
  protected readonly saved = signal(100);

  /** The style of the current paragraph; a table has none. */
  protected readonly currentStyle = computed(() => {
    const block = this.blocks().find((item) => item.id === this.current());
    return block?.kind === 'text' ? block.style : null;
  });

  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** 0, 1, 2… for the rows and the columns of a table. */
  protected count(length: number): number[] {
    return Array.from({ length }, (_, index) => index);
  }

  /** A tile of the gallery was chosen: the current paragraph takes its style. */
  protected setStyle(style: BlockStyle | null): void {
    if (style) this.change((block) => (block.kind === 'text' ? { ...block, style } : block));
  }

  /** Text color was pressed, or a color was chosen in its popup: the current paragraph takes it. */
  protected paint(color: string): void {
    this.change((block) => (block.kind === 'text' ? { ...block, color: color || 'auto' } : block));
  }

  /** A size was chosen in the table picker: a table of that size comes after the current block. */
  protected insertTable(size: GrdTableSize): void {
    const id = Math.max(...this.blocks().map((block) => block.id)) + 1;
    const table: Block = { id, kind: 'table', columns: size.columns, rows: size.rows };
    this.blocks.update((blocks) => {
      const at = blocks.findIndex((block) => block.id === this.current()) + 1;
      return [...blocks.slice(0, at), table, ...blocks.slice(at)];
    });
    this.current.set(id);
    this.save();
  }

  /** Changes the current block, and saves; a block that stays as it was (a table) saves nothing. */
  private change(update: (block: Block) => Block): void {
    const block = this.blocks().find((item) => item.id === this.current());
    if (!block) return;
    const changed = update(block);
    if (changed === block) return;
    this.blocks.update((blocks) => blocks.map((item) => (item === block ? changed : item)));
    this.save();
  }

  /** Saves the document, as if to a server: the ring fills in four steps of a quarter. */
  private save(): void {
    clearInterval(this.timer);
    this.saved.set(0);
    this.timer = setInterval(() => {
      this.saved.update((done) => Math.min(100, done + 25));
      if (this.saved() === 100) clearInterval(this.timer);
    }, 250);
  }
}
