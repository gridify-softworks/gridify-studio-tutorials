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
