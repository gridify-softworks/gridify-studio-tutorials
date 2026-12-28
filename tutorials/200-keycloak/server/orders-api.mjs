// The server of the orders, on http://localhost:3000. `node server/orders-api.mjs` in the folder of
// the tutorial starts it. It knows no passwords and keeps no sessions: every request brings an
// access token of Keycloak, and the token says who asks.
import { createServer } from 'node:http';
import { createRemoteJWKSet, jwtVerify } from 'jose';

/** Whose tokens the server takes: the ones of the realm, the `authority` of identity.ts. */
const issuer = 'http://localhost:8080/realms/orders';

/**
 * The public keys of the realm: `jwks_uri` in its discovery document. `jose` loads them for the
 * first token and keeps them, so the server does not ask Keycloak on every request.
 */
const keys = createRemoteJWKSet(new URL(`${issuer}/protocol/openid-connect/certs`));

/**
 * The user of a request, from its access token. `jwtVerify` checks the signature with the keys of
 * the realm, the issuer, the audience (the token was made for this server) and the end. When one of
 * them is not right, it throws.
 */
async function userOf(request) {
  const [scheme, token] = (request.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer') throw new Error('the request has no access token');
  const { payload } = await jwtVerify(token, keys, { issuer, audience: 'orders-api' });
  return { id: payload.sub, name: payload.name, roles: payload.realm_access?.roles ?? [] };
}

/** The orders. A real server has them in its database. */
const orders = [
  { id: 1001, customer: 'Northwind', total: 1240, shippedBy: null },
  { id: 1002, customer: 'Contoso', total: 310, shippedBy: null },
  { id: 1003, customer: 'Fabrikam', total: 5890, shippedBy: null },
];

/** What the server does for a user that it knows: the status of the answer, and its body. */
function answerTo({ method, url }, user) {
  const may = (...roles) => roles.some((role) => user.roles.includes(role));

  // GET /api/orders: a viewer may see the orders, and so may an editor.
  if (method === 'GET' && url === '/api/orders') {
    if (!may('viewer', 'editor')) return [403, { error: 'you may not see the orders' }];
    return [200, orders];
  }

  // POST /api/orders/1002/ship: only an editor may change an order.
  const [, id] = /^\/api\/orders\/(\d+)\/ship$/.exec(url) ?? [];
  const order = orders.find((order) => order.id === Number(id));
  if (method === 'POST' && order) {
    if (!may('editor')) return [403, { error: 'only an editor may ship an order' }];
    // Who shipped it says the token, never the page.
    order.shippedBy = user.name;
    return [200, order];
  }

  return [404, { error: 'there is nothing at this address' }];
}

const server = createServer(async (request, response) => {
  let user, status, body;
  try {
    user = await userOf(request);
    [status, body] = answerTo(request, user);
  } catch (error) {
    // No access token, or one that is not right: the server does not know who asks.
    [status, body] = [401, { error: error.message }];
    response.setHeader('www-authenticate', 'Bearer');
  }
  const who = user ? `${user.name} (${user.roles.join(', ')})` : 'nobody';
  console.log(status, request.method, request.url, '-', who, body.error ? `- ${body.error}` : '');
  response.writeHead(status, { 'content-type': 'application/json' });
  response.end(JSON.stringify(body));
});

server.listen(3000, 'localhost', () => console.log('The orders: http://localhost:3000/api/orders'));
