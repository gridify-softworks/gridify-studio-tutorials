// The icons of the ribbon: SVG texts, registered under names of their own in app.config.ts. They
// are drawn the way the icons of the library are: a 16 x 16 viewBox, no width and height (the
// button gives the size), in currentColor.

const LINE =
  'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const LETTER = (text: string, extra = '') =>
  `<svg viewBox="0 0 16 16" aria-hidden="true"><text x="8" y="12.25" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="currentColor" ${extra}>${text}</text></svg>`;

export const APP_ICONS: Record<string, string> = {
  'app:bold': LETTER('B', 'font-weight="700"'),
  'app:italic': LETTER('I', 'font-style="italic"'),
  'app:underline': `<svg viewBox="0 0 16 16" aria-hidden="true"><text x="8" y="10.75" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="currentColor">U</text><path ${LINE} d="M3.5 14h9"/></svg>`,
};
