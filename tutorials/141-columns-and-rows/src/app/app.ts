import { Component, inject, signal } from '@angular/core';
import {
  GRD_STACK_ALIGNS,
  GRD_STACK_JUSTIFIES,
  GrdAppHeader,
  GrdButton,
  GrdControlDefaults,
  GrdInput,
  type GrdOption,
  GrdSelect,
  GrdStack,
  type GrdStackAlign,
  type GrdStackJustify,
  GrdTextarea,
} from '@gridify/studio';

/** Options of a select whose labels are the values themselves. */
const choices = <T extends string>(values: readonly T[]): GrdOption<T>[] =>
  values.map((value) => ({ value, label: value }));

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdInput, GrdSelect, GrdStack, GrdTextarea],
  template: `
    <grd-app-header
      productName="Columns and rows"
      subtitle="the stack"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          Every arrangement on this page is a <b>grd-stack</b>: its children in a column or in a
          row, with an even gap between them. The page writes no flex CSS of its own.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="The gap of every stack that sets none"
            [options]="gaps"
            [value]="defaults.stackGap()"
            (valueChange)="setGap($event)"
            style="width: 20em"
          />
          <grd-button label="Reset" (pressed)="defaults.stackGap.reset()" />
        </grd-stack>

        <grd-stack>
          <h2>A column</h2>
          <grd-stack style="max-width: 36em">
            <grd-stack direction="row" wrap>
              <grd-input label="Name" [(value)]="name" style="flex: 1 1 12em" />
              <grd-input label="E-mail" type="email" [(value)]="email" style="flex: 1 1 12em" />
            </grd-stack>
            <grd-select label="Subject" [options]="subjects" [(value)]="subject" />
            <grd-textarea label="Message" [rows]="4" [(value)]="message" />
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>A row that wraps</h2>
          <grd-stack direction="row" gap="8px" wrap role="group" aria-label="Format">
            @for (format of formats; track format) {
              <grd-button [label]="format" appearance="flat" (pressed)="said.set(format)" />
            }
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>Level with the field</h2>
          <grd-select label="align" [options]="aligns" [(value)]="align" style="width: 14em" />
          <grd-stack direction="row" [align]="align()">
            <grd-input
              label="Search"
              hint="A word of the subject or of the message"
              [(value)]="query"
              style="flex: 1"
            />
            <grd-button label="Search" icon="grd:zoom" (pressed)="search()" />
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>The room that is left</h2>
          <grd-select
            label="justify"
            [options]="justifies"
            [(value)]="justify"
            style="width: 14em"
          />
          <grd-stack direction="row" [justify]="justify()">
            <grd-button label="Clear" appearance="flat" (pressed)="clear()" />
            <grd-stack direction="row" gap="8px">
              <grd-button label="Cancel" (pressed)="said.set('Cancel')" />
              <grd-button label="Send" variant="primary" (pressed)="send()" />
            </grd-stack>
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>In a line of text</h2>
          <p>
            Show
            <grd-stack
              inline
              direction="row"
              gap="4px"
              role="group"
              aria-label="Messages on a page"
            >
              @for (size of sizes; track size) {
                <grd-button
                  [label]="size"
                  [variant]="size === pageSize() ? 'primary' : 'default'"
                  (pressed)="pageSize.set(size)"
                />
              }
            </grd-stack>
            messages on a page.
          </p>
        </grd-stack>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a stack that sets no gap takes stackGap from here. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly subject = signal<string | null>('question');
  protected readonly message = signal('');
  protected readonly query = signal('');
  protected readonly align = signal<GrdStackAlign | null>('last-baseline');
  protected readonly justify = signal<GrdStackJustify | null>('between');
  protected readonly pageSize = signal('25');
  /** What the page was told last. */
  protected readonly said = signal('');

  protected readonly gaps: GrdOption<string>[] = [
    { value: '0.3em', label: '0.3em, the default of the library' },
    { value: '0.75em', label: '0.75em' },
    { value: '1.5em', label: '1.5em' },
  ];
  protected readonly subjects: GrdOption<string>[] = [
    { value: 'question', label: 'A question' },
    { value: 'order', label: 'An order' },
    { value: 'complaint', label: 'A complaint' },
  ];
  protected readonly formats =
    'Bold Italic Underline Link Picture Table Quote Code Undo Redo'.split(' ');
  /** The values of align and justify, as the library lists them. */
  protected readonly aligns = choices(GRD_STACK_ALIGNS);
  protected readonly justifies = choices(GRD_STACK_JUSTIFIES);
  protected readonly sizes = ['10', '25', '50'];

  /** The select sets the default; every stack without a gap of its own follows at once. */
  protected setGap(gap: string | null): void {
    if (gap) this.defaults.stackGap.set(gap);
  }

  protected search(): void {
    this.said.set(this.query() ? `Searching for "${this.query()}".` : 'Type a word to search for.');
  }

  protected send(): void {
    this.said.set(this.message() ? 'The message would be sent now.' : 'Write a message first.');
  }

  protected clear(): void {
    for (const value of [this.name, this.email, this.message, this.query]) value.set('');
    this.said.set('');
  }
}
