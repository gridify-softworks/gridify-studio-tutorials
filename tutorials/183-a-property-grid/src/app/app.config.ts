import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Every property grid of this application gives the names a little more room than the 40 % of
    // the library; a grid can still set its own nameWidth.
    provideGrdControlDefaults({ propertyGridNameWidth: 45 }),
  ],
};
