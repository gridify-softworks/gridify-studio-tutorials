import { Component, inject } from '@angular/core';
import { Workspace } from './workspace';

/** What the items of the menus did, a line each. */
@Component({
  selector: 'app-output-tool',
  template: `
    <pre>{{
      workspace.lines().join(
        '
'
      ) || 'Open the menu of a tab: its button, the right mouse button, or Shift+F10.'
    }}</pre>
  `,
  styles: `
    :host {
      display: block;
      padding: 8px 12px;
    }
    pre {
      margin: 0;
      font-family: var(--grd-font-mono);
      white-space: pre-wrap;
    }
  `,
})
export class OutputTool {
  protected readonly workspace = inject(Workspace);
}
