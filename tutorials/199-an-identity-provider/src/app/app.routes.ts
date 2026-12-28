import { Routes } from '@angular/router';
import { grdAuthGuard } from '@gridify/studio';
import { CallbackPage } from './callback.page';
import { HomePage } from './home.page';
import { OrdersPage } from './orders.page';
import { PretendIdLogoutPage } from './pretend-id-logout.page';
import { PretendIdPage } from './pretend-id.page';
import { SignInPage } from './sign-in.page';

/** The guard of a page that needs a signed-in user, as in tutorial 190. */
const signedIn = grdAuthGuard({ signIn: '/sign-in' });

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Home' },
  { path: 'sign-in', component: SignInPage, title: 'Sign in' },
  // Where the identity provider sends the user back to, with a code (`redirectUri` in identity.ts).
  { path: 'auth/callback', component: CallbackPage, title: 'Signing in' },
  { path: 'orders', component: OrdersPage, title: 'Orders', canActivate: [signedIn] },
  // The pages of Pretend ID. A real identity provider is a site of its own: these routes play it.
  { path: 'pretend-id/authorize', component: PretendIdPage, title: 'Pretend ID' },
  { path: 'pretend-id/logout', component: PretendIdLogoutPage, title: 'Pretend ID' },
  { path: '**', redirectTo: '' },
];
