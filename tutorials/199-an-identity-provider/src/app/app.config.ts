import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideGrdAuth } from '@gridify/studio';
import { routes } from './app.routes';
import { identity } from './identity';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The pages of the application, the page of the return, and the pages of Pretend ID.
    provideRouter(routes),
    // The sign-in, with one way: the identity provider (see identity.ts). The tokens stay in
    // memory, so F5 ends the session here; Pretend ID remembers the user, and the next sign-in is
    // one click.
    provideGrdAuth({ providers: [identity] }),
  ],
};
