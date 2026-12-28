import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The tooltips of this application start with a small arrow, and the titles of the application
    // are shown as tooltips of the library too, not only the titles that the library draws.
    provideGrdControlDefaults({ tooltipArrow: true, tooltipTitles: 'all' }),
  ],
};
