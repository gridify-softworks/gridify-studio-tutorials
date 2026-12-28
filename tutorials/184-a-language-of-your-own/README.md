# 184 – A language of your own

This tutorial teaches the highlighter of the library a language of our own: the rules of a shop, with keywords, actions, the fields of a basket, numbers and percents, comments, and texts with places for values in them. The code editor and the code block color it by its name, and find it in a text by its signs. You will learn how to:

- write a language as rules by state (`GrdCodeLanguage`, `states`, `match`, `kind`), with a function that gives a word its kind;
- go into a state and back (`push`, `pop`): a text in quotes with places for values;
- register it with the languages of the library (`provideGrdCodeHighlighter`), with a color of its own (`languageColors`);
- let the highlighter find it in a text (`detect`, `signs`, `language="auto"`), and see what it makes of a line (`languageOf()`, `tokenize()`).

```
npm run tutorial 184
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30184 and put the caret on the line with `say`.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the language in `src/app/rules-language.ts`, the texts of the editor in `src/app/samples.ts`, and a new `src/app/app.ts` and `src/app/app.config.ts`.

### Step 1: the words of the language

`src/app/rules-language.ts` starts with the words:

```ts
import type { GrdCodeLanguage, GrdCodeTokenKind } from '@gridify/studio';

/** The words of the language, each with the kind of token that it is. */
const KEYWORDS = new Set(['rule', 'when', 'then', 'and', 'or', 'not', 'in']);
const ACTIONS = new Set(['discount', 'free_shipping', 'say']);
const FIELDS = new Set(['total', 'items', 'country', 'day', 'member']);

/** A word is a keyword, an action, a field of the basket, or plain text. */
function kindOf(word: string): GrdCodeTokenKind | null {
  if (KEYWORDS.has(word)) return 'keyword';
  if (ACTIONS.has(word)) return 'function';
  if (FIELDS.has(word)) return 'variable';
  return null;
}
```

- **`KEYWORDS`, `ACTIONS` and `FIELDS`** are the words of the language.
- **`kindOf`** gives a word its kind of token: `keyword`, `function` (an action), `variable` (a field of the basket), or `null`, plain text without a color. A color belongs to a kind, not to a word: an action has the color of the functions of every other language.

### Step 2: the rules of the main state

```ts
export const RULES_LANGUAGE: GrdCodeLanguage = {
  id: 'rules',
  label: 'Shop rules',
  aliases: ['shop-rules'],
  states: {
    main: [
      // A comment runs to the end of its line.
      { match: /#[^\n]*/, kind: 'comment' },
      // A quote starts a text: the state `text` goes on from here.
      { match: /"/, kind: 'string', push: 'text' },
      // A number, and a percent.
      { match: /\d+(?:\.\d+)?%?/, kind: 'number' },
      // A word: its kind comes from the function.
      { match: /[A-Za-z_]\w*/, kind: kindOf },
    ],
```

- **`id`, `label` and `aliases`** are the names of the language: `language="rules"` and `language="shop-rules"` both mean it, in any case, and `label` is the name for people.
- **`states`** are the rules by state, and the text starts in `main`. At every place of the text the rules are tried in their order, and the first that matches makes a token: so the comment goes before everything, and the quote before the words.
- **A rule** is a regular expression and a kind: the kind itself, or a function of the matched text (`kindOf`). What matches no rule (the spaces, `>=`, the brackets) stays plain.

### Step 3: a state of its own

```ts
text: [
  // A place for a value of the basket in a text: {name}.
  { match: /\{\w+\}/, kind: 'variable' },
  // The closing quote ends the text, and so does the end of the line.
  { match: /"/, kind: 'string', pop: true },
  { match: /\n/, kind: null, pop: true },
  { match: /[^"{\n]+|\{/, kind: 'string' },
],
```

- **`push: 'text'`** on the quote of `main` goes on in the state `text`, and **`pop: true`** goes back to the state that was left.
- In **`text`**, `{name}` is a `variable`, the closing quote is a `string` that ends the text, and the rest of the text is a `string`.
- **A text that is not closed ends with its line**: the line break pops the state too, so a missing quote does not color the rest of the file.

### Step 4: how to find it

```ts
// How to tell the language from a text, for language="auto".
detect: {
  signs: [
    { match: /^rule[ \t]+"/m, weight: 4 },
    { match: /^[ \t]+when[ \t]/m, weight: 2 },
    { match: /^[ \t]+then[ \t]/m, weight: 2 },
  ],
},
```

- **`detect.signs`**: where a sign is found, the language earns its `weight` in points, for up to three places. A rule at the start of a line is worth 4, and a `when` or a `then` at the start of an indented line 2.
- The highlighter takes the language with at least 4 points, 1.5 times the points of the best other language, and 2 points more than it. A language without `detect` is never found, only chosen by its name.

### Step 5: register it

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdCodeHighlighter } from '@gridify/studio';
import { RULES_LANGUAGE } from './rules-language';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Our language joins the languages of the library. Its actions get the color that the theme
    // gives the decorators, so they stand out, in a light and in a dark theme.
    provideGrdCodeHighlighter({
      languages: [RULES_LANGUAGE],
      languageColors: { rules: { function: 'var(--grd-code-token-decorator)' } },
    }),
  ],
};
```

- **`provideGrdCodeHighlighter`** sets the highlighter of the application once: our language joins the languages of the library (a language with the id of a built-in one would replace it).
- **`languageColors`** gives one language colors of its own. Here the actions take the color of the decorators of the theme (`--grd-code-token-decorator`), so they stand out from the keywords, in a light and in a dark theme. A color is any CSS color, a variable too.
- `register(language)` of `GrdCodeHighlighter` does the same while the application runs.

### Step 6: the page

`src/app/app.ts` has an editor, the tokens of the line of the caret, and a code block:

<!-- prettier-ignore -->
```html
<grd-code-editor
  class="editor"
  ariaLabel="Text"
  [language]="language()"
  [(value)]="text"
  (cursorMoved)="caret.set($event)"
/>
```

<!-- prettier-ignore -->
```html
<grd-code-block language="shop-rules" heading="A rule in a code block" [code]="example" />
```

```ts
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
```

- **The editor** colors the text by `language`: a name (an id or an alias), `auto` to find the language in the text, or `plain` for no colors. Two selects choose the text (`src/app/samples.ts`: the rules, an order in JSON, a query in SQL) and the language.
- **`languageOf(name, text)`** is the language that a name means, or the one found in the text for `auto`: the editor asks the same, so _The text is in_ says what the editor does.
- **`tokenize(name, text)`** gives the tokens that the rules make, and the page lists those of the line of the caret (`(cursorMoved)`). A text in quotes is several tokens: the quote, the pieces of the text and the places for values.
- **The code block** colors with the same highlighter, here by the other name, `shop-rules`.

### Step 7: run it

```
npm run tutorial 184
```

## Try it

1. **Put the caret on the line with `say`.** Its tokens are listed: `say` is a `function`, the text is `string` pieces, and `{name}` and `{saving}` are `variable`s.
2. **Choose _An order in JSON_, then _A query in SQL_** as the text. _The text is in_ says JSON and SQL: the signs of the languages of the library find them. Back to _The rules of the shop_, it says _Shop rules_.
3. **Choose _Plain text_ as the language.** The editor has no colors. Back to _Find it in the text_.
4. **Type a new rule at the end** with a text that you do not close: `rule "Open`. The text ends with its line, and the next line has its colors.
5. **Switch the theme to IDE Dark** in the header. Every kind takes the color of the dark palette, and the actions the color of its decorators.

## The code

`src/app/rules-language.ts`:

```ts
import type { GrdCodeLanguage, GrdCodeTokenKind } from '@gridify/studio';

/** The words of the language, each with the kind of token that it is. */
const KEYWORDS = new Set(['rule', 'when', 'then', 'and', 'or', 'not', 'in']);
const ACTIONS = new Set(['discount', 'free_shipping', 'say']);
const FIELDS = new Set(['total', 'items', 'country', 'day', 'member']);

/** A word is a keyword, an action, a field of the basket, or plain text. */
function kindOf(word: string): GrdCodeTokenKind | null {
  if (KEYWORDS.has(word)) return 'keyword';
  if (ACTIONS.has(word)) return 'function';
  if (FIELDS.has(word)) return 'variable';
  return null;
}

/**
 * The rules of the shop, a language of our own: rules by state. The rules of a state are tried at
 * every place of the text in their order, and the first that matches wins.
 */
export const RULES_LANGUAGE: GrdCodeLanguage = {
  id: 'rules',
  label: 'Shop rules',
  aliases: ['shop-rules'],
  states: {
    main: [
      // A comment runs to the end of its line.
      { match: /#[^\n]*/, kind: 'comment' },
      // A quote starts a text: the state `text` goes on from here.
      { match: /"/, kind: 'string', push: 'text' },
      // A number, and a percent.
      { match: /\d+(?:\.\d+)?%?/, kind: 'number' },
      // A word: its kind comes from the function.
      { match: /[A-Za-z_]\w*/, kind: kindOf },
    ],
    text: [
      // A place for a value of the basket in a text: {name}.
      { match: /\{\w+\}/, kind: 'variable' },
      // The closing quote ends the text, and so does the end of the line.
      { match: /"/, kind: 'string', pop: true },
      { match: /\n/, kind: null, pop: true },
      { match: /[^"{\n]+|\{/, kind: 'string' },
    ],
  },
  // How to tell the language from a text, for language="auto".
  detect: {
    signs: [
      { match: /^rule[ \t]+"/m, weight: 4 },
      { match: /^[ \t]+when[ \t]/m, weight: 2 },
      { match: /^[ \t]+then[ \t]/m, weight: 2 },
    ],
  },
};
```

`src/app/samples.ts`:

```ts
/** Texts for the editor: rules of the shop in our language, and two in languages of the library. */
export const SAMPLES = {
  rules: `# The discounts of the shop, checked from the top
rule "Big basket"
  when total >= 100 and country = "CZ"
  then discount 10%
  say "Thanks, {name}! You save {saving}."

rule "Weekend"
  when day in (sat, sun) and not member
  then discount 5%

rule "Free shipping"
  when items > 3 or total >= 50
  then free_shipping
`,
  json: `{
  "order": 1042,
  "items": 4,
  "total": 120.5,
  "country": "CZ",
  "member": false
}
`,
  sql: `select country, count(*) as orders, sum(total) as total
from orders
where total >= 100
group by country
order by total desc;
`,
};

export type SampleName = keyof typeof SAMPLES;
```

`src/app/app.ts`:

```ts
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
```

## How it fits together

- **One highlighter for the whole application.** The code editor, the code block and the code of the application (`highlight()`, `tokenize()`) all use `GrdCodeHighlighter`, so a language is cut into the same tokens and colored the same everywhere.
- **A language is data.** Regular expressions and kinds by state, checked when it is registered: a rule that could match an empty text, or a back reference, is refused with an error that says what is wrong.
- **The tokens are the text.** The tokenizer never loses or changes a character; what no rule matches is plain.

## What you get without writing any of it

- **The colors of the theme** for every kind, light and dark, and the colors of a language over them.
- **The editor**: line numbers, the line of the caret, the keys of a code editor, and the colors that follow every key.
- **The detection** of the language among the languages of the library, in about a millisecond.

## More

- **A tokenizer of your own**: a language can be a `tokenize(text)` function instead of `states`, for what rules cannot see (the columns of COBOL and JCL).
- **Other places**: `detect.kindOf` makes a language a kind of another (as `ts` of `js`), and `detect.embeds` says that other languages are written inside it.
- **Colors while the application runs**: `setColors(colors, 'rules')` and `resetColors()`, and `tokenColors` of one editor or block.
- **The editor tells what it found**: `(languageDetected)` gives the id of the language that `auto` finds.

## Build it from 150

The quick way: `npm run tutorial:eject 184 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/rules-language.ts` and `src/app/samples.ts`, and replace `src/app/app.ts` and `src/app/app.config.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
