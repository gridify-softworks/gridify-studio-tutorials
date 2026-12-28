import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';
import { LOOKS } from './looks';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The look of every layout element of the application, in one place: the stacks, the group
    // boxes, the cards, the property sheets, the separators and the accordions that set none.
    provideGrdControlDefaults({ stackGap: '0.5em', ...LOOKS.classic }),
  ],
};
