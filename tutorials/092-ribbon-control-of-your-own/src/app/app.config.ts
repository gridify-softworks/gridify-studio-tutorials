import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { GrdIcons, provideGrdRibbonControls } from '@gridify/studio';
import { APP_ICONS } from './app-icons';
import { ZoomControl } from './zoom-control';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The icons of the ribbon are in the registry before the first component is drawn.
    provideAppInitializer(() => inject(GrdIcons).setMany(APP_ICONS)),
    // Our control, under the name that an item gives as its type: { type: 'zoom' }.
    provideGrdRibbonControls({ zoom: ZoomControl }),
  ],
};
