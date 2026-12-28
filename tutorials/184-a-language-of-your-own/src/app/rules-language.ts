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
