import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The switches of the page never show a message, so they keep no room for one under them: an
    // exception for the kind of control "switch". The other controls keep the defaults.
    provideGrdControlDefaults({ controls: { switch: { reserveMessageSpace: false } } }),
  ],
};
