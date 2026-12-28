import { grdOidcProvider } from '@gridify/studio';

/**
 * The sign-in at Keycloak, an identity provider that runs on this machine (see compose.yaml): the
 * Authorization Code flow with PKCE, as in tutorial 199. The button takes the page to Keycloak,
 * which sends the user back to `redirectUri` with a code; the page there trades the code for the
 * tokens (see callback.page.ts).
 */
export const identity = grdOidcProvider({
  id: 'oidc',
  label: 'Sign in with Keycloak',
  // The issuer: Keycloak and the realm of the tutorial (keycloak/orders-realm.json). The other
  // addresses come from its discovery document, /.well-known/openid-configuration.
  authority: 'http://localhost:8080/realms/orders',
  // The client of the realm, and the address where Keycloak may send it a code.
  clientId: 'orders-app',
  redirectUri: `${location.origin}/auth/callback`,
  // No offline_access: Keycloak gives a refresh token for its session anyway.
  scope: 'openid profile email',
  // Where Keycloak writes the roles of the realm: { "realm_access": { "roles": ["editor"] } }.
  rolesClaim: 'realm_access.roles',
  // Signing out ends the session at Keycloak too, which sends the user back here.
  postLogoutRedirectUri: `${location.origin}/`,
});
