import { Component, inject } from '@angular/core';
import { FILES, Workspace } from './workspace';

/** The files of the workspace; the one that a menu of a tab revealed is marked. */
@Component({
  selector: 'app-explorer-tool',
  template: `
    <ul>
      @for (file of files; track file.path) {
        <li [class.revealed]="file.path === workspace.revealed()">{{ file.path }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
      padding: 8px;
    }
    ul {
      margin: 0;
      padding: 4px 0;
      list-style: none;
    }
    li {
      padding: 2px 8px;
      border-radius: 4px;
    }
    .revealed {
      background: var(--grd-accent);
      color: var(--grd-accent-contrast);
    }
  `,
})
export class ExplorerTool {
  protected readonly workspace = inject(Workspace);
  protected readonly files = FILES;
}
