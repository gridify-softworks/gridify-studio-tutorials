import { grdOidcProvider } from '@gridify/studio';
import { CLIENT_ID, PRETEND_ID, pretendIdFetch, REDIRECT_URI, SIGNED_OUT_URI } from './pretend-id';

/**
 * The sign-in through an identity provider that speaks OpenID Connect: the Authorization Code flow
 * with PKCE. The button takes the page to the identity provider, which sends the user back to
 * `redirectUri` with a code; the page there trades the code for the tokens (see callback.page.ts).
 */
export const identity = grdOidcProvider({
  id: 'oidc',
  label: 'Sign in with Pretend ID',
  // The address of the identity provider: its other addresses come from its discovery document.
  authority: PRETEND_ID,
  // What the application is registered under there.
  clientId: CLIENT_ID,
  redirectUri: REDIRECT_URI,
  // offline_access asks for a refresh token: the session is renewed before it ends.
  scope: 'openid profile email offline_access',
  // Signing out leaves for the identity provider too, which sends the user back here.
  postLogoutRedirectUri: SIGNED_OUT_URI,
  // Only for Pretend ID, whose back channel is played in this page: a real one needs no fetch.
  fetch: pretendIdFetch,
});
