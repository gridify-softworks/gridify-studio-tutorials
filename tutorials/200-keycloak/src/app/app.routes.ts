import { Routes } from '@angular/router';
import { grdAuthGuard } from '@gridify/studio';
import { CallbackPage } from './callback.page';
import { HomePage } from './home.page';
import { OrdersPage } from './orders.page';
import { SignInPage } from './sign-in.page';

/** The guard of a page that needs a signed-in user, as in tutorial 190. */
const signedIn = grdAuthGuard({ signIn: '/sign-in' });

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Home' },
  { path: 'sign-in', component: SignInPage, title: 'Sign in' },
  // Where Keycloak sends the user back to, with a code (`redirectUri` in identity.ts).
  { path: 'auth/callback', component: CallbackPage, title: 'Signing in' },
  { path: 'orders', component: OrdersPage, title: 'Orders', canActivate: [signedIn] },
  { path: '**', redirectTo: '' },
];
