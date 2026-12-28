import { Component } from '@angular/core';

/** Help: the keys of the side list, a page that stays at the end of the list. */
@Component({
  selector: 'app-help-page',
  template: `
    <article class="grd-text">
      <h1>Help</h1>
      <p>
        The list on the left goes to the parts of the shop. It is one stop of Tab: Up and Down move
        through its rows, Home and End go to the first and the last one, a letter goes to the next
        row that begins with it, and Enter opens the row.
      </p>
      <p>
        The path above the page goes back to a level before it. A level with an arrow after it has
        neighbours: the arrow, or Down on the level, lists them.
      </p>
      <p>
        Every page has an address of its own, so Back and Forward of the browser, a reload and a
        link sent to somebody else all lead to the same page.
      </p>
    </article>
  `,
  styles: `
    article {
      max-width: 40rem;
    }
    /* the heading as on the other pages */
    h1 {
      margin: 0 0 8px;
      font-size: 1.15rem;
    }
  `,
})
export class HelpPage {}
