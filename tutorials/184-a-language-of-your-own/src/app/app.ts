import { Component, computed, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdCodeBlock,
  type GrdCodeCursor,
  GrdCodeEditor,
  GrdCodeHighlighter,
  GrdGroupBox,
  type GrdOption,
  GrdSelect,
} from '@gridify/studio';
import { SAMPLES, type SampleName } from './samples';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdCodeBlock, GrdCodeEditor, GrdGroupBox, GrdSelect],
  template: `
    <grd-app-header
      productName="Shop rules"
      subtitle="a language of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The rules of the shop are written in a language of our own. The editor colors it with the
          highlighter of the library, finds it in a text by its signs, and the code block colors it
          too.
        </p>

        <div class="bar">
          <grd-select
            label="Text"
            [options]="samples"
            [value]="sample()"
            (valueChange)="load($event)"
            [reserveMessageSpace]="false"
          />
          <grd-select
            label="Language"
            [options]="languages"
            [(value)]="language"
            [reserveMessageSpace]="false"
          />
          <p class="found">The text is in: {{ current().label ?? current().id }}</p>
        </div>

        <div class="columns">
          <!-- The editor colors the text by the name of the language, or finds it (auto). -->
          <grd-code-editor
            class="editor"
            ariaLabel="Text"
            [language]="language()"
            [(value)]="text"
            (cursorMoved)="caret.set($event)"
          />

          <grd-group-box heading="The line of the caret, in tokens">
            <ul class="tokens">
              @for (token of tokens(); track $index) {
                <li>
                  <code>{{ token.text }}</code>
                  <span>{{ token.kind ?? 'plain' }}</span>
                </li>
              } @empty {
                <li>An empty line.</li>
              }
            </ul>
          </grd-group-box>
        </div>

        <!-- The same language in a code block, by its other name. -->
        <grd-code-block language="shop-rules" heading="A rule in a code block" [code]="example" />
      </div>
    </main>
  `,
  styles: `
    .bar {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 8px 16px;
    }
    .found {
      margin: 0 0 6px;
    }
    .columns {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 760px) {
      .columns {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    .editor {
      height: 22em;
    }
    .tokens {
      display: grid;
      gap: 4px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .tokens li {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    .tokens code {
      min-width: 0;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .tokens span {
      opacity: 0.75;
    }
  `,
})
export class App {
  private readonly highlighter = inject(GrdCodeHighlighter);

  protected readonly samples: GrdOption<SampleName>[] = [
    { value: 'rules', label: 'The rules of the shop' },
    { value: 'json', label: 'An order in JSON' },
    { value: 'sql', label: 'A query in SQL' },
  ];
  protected readonly languages: GrdOption<string>[] = [
    { value: 'auto', label: 'Find it in the text' },
    { value: 'rules', label: 'Shop rules' },
    { value: 'plain', label: 'Plain text' },
  ];

  protected readonly sample = signal<SampleName>('rules');
  protected readonly text = signal(SAMPLES.rules);
  protected readonly language = signal<string | null>('auto');
  protected readonly caret = signal<GrdCodeCursor>({ line: 1, column: 1 });
  protected readonly example = 'rule "Members"\n  when member\n  then discount 3%\n';

  /** The language of the text: the one chosen, or the one that the highlighter finds (auto). */
  protected readonly current = computed(() =>
    this.highlighter.languageOf(this.language(), this.text()),
  );

  /** The tokens of the line of the caret: what the rules of the language make of it. */
  protected readonly tokens = computed(() => {
    const line = this.text().split('\n')[this.caret().line - 1] ?? '';
    return this.highlighter
      .tokenize(this.current().id, line)
      .filter((token) => token.text.trim() !== '');
  });

  /** Another text goes into the editor. */
  protected load(name: SampleName | null): void {
    if (!name) return;
    this.sample.set(name);
    this.text.set(SAMPLES[name]);
  }
}
