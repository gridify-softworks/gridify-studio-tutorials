import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { grdAuthInterceptor, provideGrdAuth } from '@gridify/studio';
import { routes } from './app.routes';
import { identity } from './identity';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The pages of the application, and the page of the return.
    provideRouter(routes),
    // The sign-in, with one way: Keycloak (see identity.ts). The tokens stay in memory, so F5 ends
    // the session here; Keycloak remembers the user, and the next sign-in asks for no password.
    provideGrdAuth({ providers: [identity] }),
    // The requests of the application: the interceptor puts the access token on every request of
    // this site (Authorization: Bearer ...), and on no request to another one. /api is this site
    // too: the dev server sends it on to the server of the orders (see src/proxy.conf.json).
    provideHttpClient(withInterceptors([grdAuthInterceptor()])),
  ],
};
