import { Component, input } from '@angular/core';

/**
 * A note: an ordinary Angular component with two inputs. The tab gives them (`inputs`), the
 * engine saves them with the key of the component, and after a reload it makes the component
 * again with them.
 */
@Component({
  selector: 'app-note',
  template: `
    <div class="note" [style.--note-color]="color()">
      <p>{{ text() }}</p>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding: 24px;
    }
    .note {
      max-width: 360px;
      padding: 4px 20px;
      border-left: 8px solid var(--note-color);
      border-radius: 4px;
      background: var(--grd-bg-panel);
      box-shadow: 0 1px 4px rgb(0 0 0 / 0.2);
      color: var(--grd-text-main);
      font-size: 18px;
    }
  `,
})
export class Note {
  /** What the note says. */
  readonly text = input('');
  /** The color of its stripe, a CSS color. */
  readonly color = input('#e0a800');
}
