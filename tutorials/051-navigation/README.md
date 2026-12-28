# 051 – Navigation

This tutorial shows how the user finds the way in an application without a docking engine: a list of its parts at the side, the path to the page above it, the steps of an order, and a long list in pages, all following the Angular router, so that the address, Back, Forward and a reload keep working. You will learn how to:

- put a list of the parts of the application at the side that follows the router (`grd-nav-list`): the current row, a heading, a count, a row pinned at the end, and a rail on a narrow window;
- make the path to the page from the routes (`grd-breadcrumb`): the title of a route as a level, levels that are real links the router follows, and the other pages of a level in a menu (`siblings`);
- show where an order is in its steps (`grd-steps`, `[current]`);
- show a long list in pages and keep the page and its size in the address (`grd-pager`, `[(page)]`, `[(pageSize)]`);
- keep a page when only a number in its address changes (`paramMap` as a signal).

It goes deeper into 050: the same frame (the router, the header, a `<main>` that scrolls) with the pages of a tea shop instead of the table and the form.

```
npm run tutorial 051
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30051, press _Order 1042_, press _Next step_ three times, and then _Orders_ in the path above the page.

## Step by step

The application of 050 (or one made by `npm run tutorial:eject 050 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, `src/app/app.config.ts` and `src/main.ts`, a new `src/app/app.ts` and `src/app/app.routes.ts`, the orders in `src/app/orders.ts` and a file for each page. The table, the form and the countries of 050 go.

### Step 1: routes with titles

`src/app/app.routes.ts` gives every page a `title`. The router writes it into the tab of the browser, and the path above the page takes its levels from it:

```ts
{
  path: 'orders',
  title: 'Orders',
  children: [
    { path: '', loadComponent: () => import('./orders-page').then((m) => m.OrdersPage) },
    {
      path: ':id',
      title: (route) => `Order ${route.paramMap.get('id')}`,
      loadComponent: () => import('./order-page').then((m) => m.OrderPage),
    },
  ],
},
```

`orders` has no component of its own: it is a level with two pages under it, the list (`/orders`) and an order (`/orders/1042`). The title of an order is a function of its number. `settings` is a level of the same kind with two pages, `profile` and `delivery`, and `/settings` alone leads to the first one (`redirectTo`).

### Step 2: the orders

`src/app/orders.ts` holds 47 orders of the shop in a service that every page shares (`OrderStore`): the newest are on their way, the older ones delivered. An order knows how many of its steps are done, from 1 (ordered) to 5 (delivered):

```ts
export const ORDER_STEPS = ['Ordered', 'Paid', 'Packed', 'Shipped', 'Delivered'];
```

`open` counts the orders that are not delivered, and `advance(id)` moves an order on by a step. The orders live in a signal, so whatever shows them follows a change at once.

### Step 3: the side list

`grd-nav-list` is a list of places to go to. The `id` of every row here is the address of its page, so the address tells which row is current, and a press on a row is a navigation:

```html
<grd-nav-list
  ariaLabel="Parts of the shop"
  ariaCurrent="page"
  [items]="sections()"
  [selected]="section()"
  (itemInvoked)="openSection($event)"
/>
```

```ts
protected readonly sections = computed<GrdNavEntry[]>(() => [
  { id: 'orders', label: 'Orders', icon: 'grd:document', badge: this.store.open() || '' },
  { heading: 'Settings' },
  { id: 'settings/profile', label: 'Profile', icon: 'grd:user' },
  { id: 'settings/delivery', label: 'Delivery', icon: 'grd:calendar' },
  { id: 'help', label: 'Help', icon: '?', pinned: true },
]);

protected readonly section = computed(() => {
  const path = this.url().split(/[?#]/)[0];
  const rows = this.sections().filter((entry): entry is GrdNavItem => 'id' in entry);
  return rows.find((row) => path === `/${row.id}` || path.startsWith(`/${row.id}/`))?.id ?? null;
});

protected openSection(row: GrdNavItem): void {
  this.router.navigateByUrl(`/${row.id}`);
}
```

- **`[selected]`** is bound one way, from the address (`url` is the address after every finished navigation, as in 050). The list does not decide what is current; the router does, so Back, a link and a typed address mark the right row too.
- **`(itemInvoked)`** comes also for the row that is current, so _Orders_ on the page of an order goes back to the list.
- **A heading** (`{ heading: 'Settings' }`) stands between the rows; **a badge** at the end of a row counts the open orders (an empty text is no badge, so the count goes when every order is delivered); **a pinned row** (_Help_) stays at the end of the list.
- `ariaCurrent="page"` tells a screen reader that the current row is the page that is shown.

The list knows no router. A row with an `href` would be a link that the browser follows, loading the whole application again; rows without one are buttons, and the router goes there.

### Step 4: the path

`grd-breadcrumb` draws the levels it is given. They are made from the routes after every navigation: every route on the way to the page that has a part of the address and a title is a level, and the address up to it is its `id` and its `href`:

```ts
private levels(): GrdBreadcrumbItem[] {
  const levels: GrdBreadcrumbItem[] = [];
  let url = '';
  let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
  for (; route; route = route.firstChild) {
    const part = route.url.map((segment) => segment.path).join('/');
    if (!part) continue;
    const parent = url;
    url += `/${part}`;
    if (route.title) {
      const siblings = this.siblingsOf(route, parent);
      levels.push({ id: url, label: route.title, href: url, siblings });
    }
  }
  return levels;
}
```

The list of the orders (`path: ''` under `orders`) has no part of the address of its own, so it is not a level: `/orders/1042` is _Orders › Order 1042_.

A level with an `href` is a real link: Ctrl+click opens it in a new tab. A plain click is told to the application with the click, and the application takes it over: the router goes there, so the application is not loaded again:

```ts
protected goTo(click: GrdBreadcrumbClick): void {
  click.event?.preventDefault();
  this.router.navigateByUrl(click.item.id);
}
```

**The other pages of a level.** `siblingsOf` lists the pages of the route above with a title of text (`profile` and `delivery` under `settings`). A level with `siblings` has a small arrow after it that opens them as a menu, and `(siblingSelected)` tells the choice. The orders have none: the title of an order is a function.

A path of one level would only repeat the heading of the page, so the template shows it from two levels on (`@if (path().length > 1)`).

### Step 5: a list in pages

`src/app/orders-page.ts` shows the orders as cards, six on a page, with `grd-pager` under them. A card is a link to its order (`routerLink`), so it opens with a click, the keyboard, and in a new tab with Ctrl+click.

The pager holds no items: it says which page is shown, and the page cuts the orders for it. The page and its size are in the address (`/orders?page=2&size=12`), so Back goes to the page before, and a reload or a link sent to somebody else shows the same page:

```ts
private readonly address = computed(() => {
  const size = wholeNumber(this.query().get('size'), SIZES[0]);
  return {
    page: wholeNumber(this.query().get('page'), 1),
    size: SIZES.includes(size) ? size : SIZES[0],
  };
});

protected readonly page = linkedSignal(() => this.address().page);
protected readonly size = linkedSignal(() => this.address().size);
```

`query` is the query of the address as a signal. `page` and `size` are `linkedSignal`s: they take the value of the address whenever the address changes, and the pager writes them (`[(page)]="page"`, `[(pageSize)]="size"`). An `effect` puts what the pager wrote into the address:

```ts
effect(() => {
  const page = this.page();
  const size = this.size();
  const address = untracked(this.address);
  if (page === address.page && size === address.size) return;
  untracked(() =>
    this.router.navigate([], { relativeTo: this.route, queryParams: { page, size } }),
  );
});
```

A page that came from the address is there already, so it does not go into the address again. A new size moves to the page that holds the first order that was seen, and the two changes make one navigation.

### Step 6: the steps of an order

`src/app/order-page.ts` shows an order and where it is:

```html
<grd-steps ariaLabel="Progress of the order" [steps]="steps()" [current]="order.done" />
```

`[current]` is the index of the step the order is on: the steps before it are done (a check and the day under it), the line is filled up to it, and when every step is done (`current` is 5) the line turns green. A press on _Next step_ moves the order on in the store, and the list and the count of the side list follow.

**A page that stays.** _Newer order_ and _Older order_ go to `/orders/1043` and `/orders/1041`. Only the number changes, so the router keeps the page and gives it the new number. The page reads the number as a signal, and everything made of it follows:

```ts
private readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
protected readonly id = computed(() => Number(this.params().get('id')));
protected readonly order = computed(() => this.store.orders().find((o) => o.id === this.id()));
```

### Step 7: a rail on a narrow window

A side list of 13 rem leaves little of a narrow window. Below 720 px the list becomes a rail: the icon large, the label small under it.

```html
<grd-nav-list [appearance]="narrow() ? 'rail' : 'list'" [class.rail]="narrow()" … />
```

```ts
private readonly narrowWindow = matchMedia('(max-width: 720px)');
protected readonly narrow = toSignal(
  fromEvent(this.narrowWindow, 'change').pipe(map(() => this.narrowWindow.matches)),
  { initialValue: this.narrowWindow.matches },
);
```

### Step 8: run it

```
npm run tutorial 051
```

## Try it

1. **Press _Order 1042_**, the last card. The address is `/orders/1042`, the tab of the browser says _Order 1042_, and the path above the page _Orders › Order 1042_. _Ordered_ and _Paid_ are done, with their days, and the order is at _Packed_. _Orders_ stays the current row of the side list.
2. **Press _Next step_ three times.** _Packed_ and _Shipped_ get their checks; the third press delivers the order: every step is done, the line turns green, _Next step_ is greyed out, and the count at _Orders_ falls from 11 to 10.
3. **Press _Older order_.** The address, the title, the path and the steps are those of order 1041. Press Back in the browser: order 1042 is back, delivered.
4. **Press _Orders_ in the path.** The list comes without a reload of the application, and the card of order 1042 says _Delivered_.
5. **Press the arrow → of the pager.** The address gets `?page=2&size=6`, and the cards are the orders 1041 to 1036. Back shows the first page again, and Forward the second. Then choose _12_ in _Per page_: the page that holds order 1041 is the first one now, and the address says `?page=1&size=12`.
6. **Go to the second page and reload.** The page and its size come back from the address. The count at _Orders_ is 11 again: the orders live in the memory of the page.
7. **Press _Delivery_ in the side list.** The path is _Settings › Delivery_, with an arrow after _Delivery_. Press the arrow and choose _Profile_.
8. **Use the keys.** Press Tab until the focus is in the side list: it lands on the current row. Down goes to the next row, H to _Help_, and Enter opens it.
9. **Make the window narrower than 720 px.** The side list becomes a rail of icons with small labels, and the count stands at the icon of _Orders_.
10. **Type an address.** `/orders/2000` says that the shop has no order with this number; `/nothing` leads to the orders.

## The code

`src/app/app.routes.ts`:

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  // The address of the application alone shows the orders.
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  {
    // A route with a title and no component of its own: a level of the path, with pages under it.
    // The title is the name of the level in the path and the title of the tab of the browser.
    path: 'orders',
    title: 'Orders',
    children: [
      { path: '', loadComponent: () => import('./orders-page').then((m) => m.OrdersPage) },
      {
        path: ':id',
        // The title of an order is made from its number: Order 1042.
        title: (route) => `Order ${route.paramMap.get('id')}`,
        loadComponent: () => import('./order-page').then((m) => m.OrderPage),
      },
    ],
  },
  {
    path: 'settings',
    title: 'Settings',
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      {
        path: 'profile',
        title: 'Profile',
        loadComponent: () => import('./settings-pages').then((m) => m.ProfilePage),
      },
      {
        path: 'delivery',
        title: 'Delivery',
        loadComponent: () => import('./settings-pages').then((m) => m.DeliveryPage),
      },
    ],
  },
  {
    path: 'help',
    title: 'Help',
    loadComponent: () => import('./help-page').then((m) => m.HelpPage),
  },
  // An address that names no page leads to the orders too.
  { path: '**', redirectTo: 'orders' },
];
```

`src/app/app.ts`:

```ts
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import {
  GrdAppHeader,
  GrdBreadcrumb,
  type GrdBreadcrumbClick,
  type GrdBreadcrumbItem,
  type GrdBreadcrumbSibling,
  type GrdBreadcrumbSiblingChoice,
  type GrdNavEntry,
  type GrdNavItem,
  GrdNavList,
} from '@gridify/studio';
import { filter, fromEvent, map } from 'rxjs';
import { OrderStore } from './orders';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdBreadcrumb, GrdNavList, RouterOutlet],
  template: `
    <grd-app-header
      productName="Navigation"
      subtitle="a side list, a path, steps and pages"
      icon="grd:logo"
      preferences="theme density"
    />
    <div class="body">
      <!-- the side list follows the address: the row of the page that is shown is current -->
      <grd-nav-list
        [appearance]="narrow() ? 'rail' : 'list'"
        [class.rail]="narrow()"
        ariaLabel="Parts of the shop"
        ariaCurrent="page"
        [items]="sections()"
        [selected]="section()"
        (itemInvoked)="openSection($event)"
      />
      <main>
        <!-- the path to the page, made from the routes; one level would only repeat the heading -->
        @if (path().length > 1) {
          <grd-breadcrumb
            [items]="path()"
            (itemInvoked)="goTo($event)"
            (siblingSelected)="goToSibling($event)"
          />
        }
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .body {
      flex: 1;
      min-height: 0;
      display: flex;
    }
    grd-nav-list {
      flex: none;
      width: 13rem;
      --grd-nav-list-padding: 8px;
      border-inline-end: 1px solid var(--grd-border-color);
      background: var(--grd-bg-panel);
    }
    /* on a narrow window the list is a rail: an icon and a small label under it */
    grd-nav-list.rail {
      width: 5.5rem;
    }
    main {
      flex: 1;
      min-width: 0;
      overflow: auto;
      padding: 8px 20px 24px;
    }
    grd-breadcrumb {
      display: block;
      margin-bottom: 12px;
    }
  `,
})
export class App {
  private readonly router = inject(Router);
  private readonly store = inject(OrderStore);

  /** The address after every finished navigation, after the redirects (`/orders/1042`). */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: '' },
  );

  /** A narrow window: the side list becomes a rail. */
  private readonly narrowWindow = matchMedia('(max-width: 720px)');
  protected readonly narrow = toSignal(
    fromEvent(this.narrowWindow, 'change').pipe(map(() => this.narrowWindow.matches)),
    { initialValue: this.narrowWindow.matches },
  );

  /** The rows of the side list: the id of a row is the address of its page. */
  protected readonly sections = computed<GrdNavEntry[]>(() => [
    // the count of the orders that are not delivered follows the orders
    { id: 'orders', label: 'Orders', icon: 'grd:document', badge: this.store.open() || '' },
    { heading: 'Settings' },
    { id: 'settings/profile', label: 'Profile', icon: 'grd:user' },
    { id: 'settings/delivery', label: 'Delivery', icon: 'grd:calendar' },
    // a pinned row stays at the end of the list
    { id: 'help', label: 'Help', icon: '?', pinned: true },
  ]);

  /** The row of the page that is shown: the one whose address the address begins with. */
  protected readonly section = computed(() => {
    const path = this.url().split(/[?#]/)[0];
    const rows = this.sections().filter((entry): entry is GrdNavItem => 'id' in entry);
    return rows.find((row) => path === `/${row.id}` || path.startsWith(`/${row.id}/`))?.id ?? null;
  });

  /** The path above the page, made again after every navigation. */
  protected readonly path = computed(() => (this.url() ? this.levels() : []));

  /** A row of the side list opens its page, also when it is current (from an order to the list). */
  protected openSection(row: GrdNavItem): void {
    this.router.navigateByUrl(`/${row.id}`);
  }

  /** A level of the path is a real link; the router goes there instead of the browser. */
  protected goTo(click: GrdBreadcrumbClick): void {
    click.event?.preventDefault();
    this.router.navigateByUrl(click.item.id);
  }

  protected goToSibling(choice: GrdBreadcrumbSiblingChoice): void {
    this.router.navigateByUrl(choice.sibling.id);
  }

  /** Every route on the way to the page that has a part of the address and a title is a level. */
  private levels(): GrdBreadcrumbItem[] {
    const levels: GrdBreadcrumbItem[] = [];
    let url = '';
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    for (; route; route = route.firstChild) {
      const part = route.url.map((segment) => segment.path).join('/');
      if (!part) continue;
      const parent = url;
      url += `/${part}`;
      if (route.title) {
        const siblings = this.siblingsOf(route, parent);
        levels.push({ id: url, label: route.title, href: url, siblings });
      }
    }
    return levels;
  }

  /** The other pages of the route above, with a title of text: the menu of the arrow of a level. */
  private siblingsOf(route: ActivatedRouteSnapshot, parent: string): GrdBreadcrumbSibling[] {
    const pages = (route.parent?.routeConfig?.children ?? []).filter(
      (page) => page.path && typeof page.title === 'string',
    );
    if (pages.length < 2) return [];
    return pages.map((page) => ({ id: `${parent}/${page.path}`, label: String(page.title) }));
  }
}
```

`src/app/orders.ts`:

```ts
import { Injectable, computed, signal } from '@angular/core';

/** The steps of an order, one after another. */
export const ORDER_STEPS = ['Ordered', 'Paid', 'Packed', 'Shipped', 'Delivered'];

/** An order of the tea shop. */
export interface Order {
  /** Its number. */
  id: number;
  /** Who ordered. */
  customer: string;
  /** The day it was ordered (ISO), the day of its first step. */
  date: string;
  /** The teas in it. */
  teas: string[];
  /** What it costs, in EUR. */
  total: number;
  /** How many steps are done: 1 (ordered) to 5 (delivered). */
  done: number;
}

const CUSTOMERS = [
  'Ada Novak',
  'Ben Clarke',
  'Chloe Martin',
  'David Kim',
  'Eva Horak',
  'Felix Weber',
];
const TEAS = [
  'Sencha',
  'Assam',
  'Darjeeling',
  'Earl Grey',
  'Jasmine',
  'Rooibos',
  'Oolong',
  'Matcha',
];

/** 47 orders, the newest first: the newest are still on their way, the older ones delivered. */
function makeOrders(): Order[] {
  return Array.from({ length: 47 }, (_, i) => {
    const teas = [TEAS[i % TEAS.length]];
    if (i % 3) teas.push(TEAS[(i * 5 + 2) % TEAS.length]);
    return {
      id: 1047 - i,
      customer: CUSTOMERS[(i * 5) % CUSTOMERS.length],
      date: new Date(Date.UTC(2026, 10, 18 - Math.floor(i / 2))).toISOString().slice(0, 10),
      teas,
      total: 8 + ((i * 37) % 55) + (i % 2 ? 0.5 : 0),
      done: i < 4 ? 1 : i < 7 ? 2 : i < 9 ? 3 : i < 11 ? 4 : 5,
    };
  });
}

/** The orders of the shop: the list, the page of an order and the side list share them. */
@Injectable({ providedIn: 'root' })
export class OrderStore {
  readonly orders = signal(makeOrders());

  /** How many orders are not delivered yet. */
  readonly open = computed(
    () => this.orders().filter((order) => order.done < ORDER_STEPS.length).length,
  );

  /** The order moves on by one step. */
  advance(id: number): void {
    this.orders.update((orders) =>
      orders.map((order) =>
        order.id === id && order.done < ORDER_STEPS.length
          ? { ...order, done: order.done + 1 }
          : order,
      ),
    );
  }
}

/** The day of a step: an order moves on by one step a day. */
export function stepDay(order: Order, step: number): string {
  const day = new Date(order.date);
  day.setUTCDate(day.getUTCDate() + step);
  return day.toLocaleDateString('en', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** A price as the shop writes it: 28.50 EUR. */
export function priceText(total: number): string {
  return `${total.toFixed(2)} EUR`;
}
```

`src/app/orders-page.ts`:

```ts
import { Component, computed, effect, inject, linkedSignal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GrdBadge, GrdPager } from '@gridify/studio';
import { ORDER_STEPS, Order, OrderStore, priceText } from './orders';

/** The sizes of a page that the pager offers; the first is the default. */
const SIZES = [6, 12, 24];

/** A whole number from the address, or the fallback. */
function wholeNumber(text: string | null, fallback: number): number {
  const value = Number(text);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

@Component({
  selector: 'app-orders-page',
  imports: [GrdBadge, GrdPager, RouterLink],
  template: `
    <h1>Orders</h1>
    <div class="cards">
      @for (order of shown(); track order.id) {
        <!-- a real link: a click opens the order, Ctrl+click opens it in a new tab -->
        <a class="card" [routerLink]="['/orders', order.id]">
          <span class="title">Order {{ order.id }}</span>
          <grd-badge [variant]="variantOf(order)">{{ stateOf(order) }}</grd-badge>
          <span>{{ order.customer }}</span>
          <span class="quiet">{{ order.teas.join(', ') }} · {{ price(order.total) }}</span>
        </a>
      }
    </div>
    <!-- the page and its size are in the address (?page=2&size=12) -->
    <grd-pager
      [total]="store.orders().length"
      [(page)]="page"
      [(pageSize)]="size"
      [pageSizeOptions]="sizes"
    />
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
    }
    h1 {
      margin: 0;
      font-size: 1.15rem;
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
      gap: 12px;
    }
    .card {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 4px 8px;
      align-items: center;
      padding: 10px 12px;
      border: 1px solid var(--grd-border-color);
      border-radius: 6px;
      background: var(--grd-bg-panel);
      color: var(--grd-text-main);
      font-size: var(--grd-font-size, 13px);
      text-decoration: none;
    }
    .card:hover {
      border-color: var(--grd-accent);
    }
    .card:focus-visible {
      outline: 2px solid var(--grd-accent);
      outline-offset: 2px;
    }
    .card > span:not(.title) {
      grid-column: 1 / -1;
    }
    .title {
      font-weight: 600;
      color: var(--grd-text-active);
    }
    .quiet {
      opacity: 0.8;
    }
  `,
})
export class OrdersPage {
  protected readonly store = inject(OrderStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly query = toSignal(this.route.queryParamMap, { requireSync: true });

  protected readonly sizes = SIZES;
  protected readonly price = priceText;

  /** The page and its size that the address says (?page=2&size=12); 1 and 6 when it says none. */
  private readonly address = computed(() => {
    const size = wholeNumber(this.query().get('size'), SIZES[0]);
    return {
      page: wholeNumber(this.query().get('page'), 1),
      size: SIZES.includes(size) ? size : SIZES[0],
    };
  });

  /** The page and the size of the pager: they follow the address, and the pager writes them. */
  protected readonly page = linkedSignal(() => this.address().page);
  protected readonly size = linkedSignal(() => this.address().size);

  /** The orders of the page; a page after the last one shows the last one, as the pager does. */
  protected readonly shown = computed(() => {
    const orders = this.store.orders();
    const pages = Math.max(1, Math.ceil(orders.length / this.size()));
    const first = (Math.min(this.page(), pages) - 1) * this.size();
    return orders.slice(first, first + this.size());
  });

  constructor() {
    // What the pager chose goes into the address, as a new entry of the history: Back goes to
    // the page before. A page that came from the address (Back, a link) is there already.
    effect(() => {
      const page = this.page();
      const size = this.size();
      const address = untracked(this.address);
      if (page === address.page && size === address.size) return;
      untracked(() =>
        this.router.navigate([], { relativeTo: this.route, queryParams: { page, size } }),
      );
    });
  }

  /** What the badge of an order says: the last step that is done. */
  protected stateOf(order: Order): string {
    return ORDER_STEPS[order.done - 1];
  }

  protected variantOf(order: Order): 'success' | 'warning' | 'accent' {
    if (order.done === ORDER_STEPS.length) return 'success';
    return order.done === 1 ? 'warning' : 'accent';
  }
}
```

`src/app/order-page.ts`:

```ts
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { GrdButton, type GrdStepItem, GrdSteps } from '@gridify/studio';
import { ORDER_STEPS, OrderStore, priceText, stepDay } from './orders';

@Component({
  selector: 'app-order-page',
  imports: [GrdButton, GrdSteps],
  template: `
    @if (order(); as order) {
      <h1>Order {{ order.id }}</h1>
      <!-- where the order is: the steps before current are done -->
      <grd-steps ariaLabel="Progress of the order" [steps]="steps()" [current]="order.done" />
      <dl>
        <dt>Customer</dt>
        <dd>{{ order.customer }}</dd>
        <dt>Tea</dt>
        <dd>{{ order.teas.join(', ') }}</dd>
        <dt>Total</dt>
        <dd>{{ price(order.total) }}</dd>
      </dl>
      <div class="actions">
        <grd-button
          label="Next step"
          variant="primary"
          [disabled]="order.done === lastStep"
          (pressed)="store.advance(order.id)"
        />
        <grd-button label="Newer order" [disabled]="!newer()" (pressed)="open(newer())" />
        <grd-button label="Older order" [disabled]="!older()" (pressed)="open(older())" />
      </div>
    } @else {
      <h1>Order {{ id() }}</h1>
      <p>The shop has no order with this number.</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 16px;
      max-width: 48rem;
    }
    h1,
    p,
    dl {
      margin: 0;
    }
    h1 {
      font-size: 1.15rem;
    }
    dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 6px 16px;
      font-size: var(--grd-font-size, 13px);
    }
    dt {
      color: var(--grd-text-active);
      font-weight: 600;
    }
    dd {
      margin: 0;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  `,
})
export class OrderPage {
  protected readonly store = inject(OrderStore);
  private readonly router = inject(Router);

  /** The number in the address. The page stays when only the number changes (Newer order),
   *  so it reads the number as a signal and follows it. */
  private readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
  protected readonly id = computed(() => Number(this.params().get('id')));

  protected readonly order = computed(() => this.store.orders().find((o) => o.id === this.id()));
  protected readonly lastStep = ORDER_STEPS.length;
  protected readonly price = priceText;

  /** The steps of the order: a step that is done says its day. */
  protected readonly steps = computed<GrdStepItem[]>(() => {
    const order = this.order();
    return ORDER_STEPS.map((label, step) => ({
      label,
      description: order && step < order.done ? stepDay(order, step) : undefined,
    }));
  });

  /** The numbers of the orders next to this one in the list. */
  protected readonly newer = computed(() => this.neighbour(-1));
  protected readonly older = computed(() => this.neighbour(1));

  protected open(id: number | null): void {
    if (id !== null) this.router.navigate(['/orders', id]);
  }

  private neighbour(step: number): number | null {
    const orders = this.store.orders();
    const at = orders.findIndex((o) => o.id === this.id());
    return at < 0 ? null : (orders[at + step]?.id ?? null);
  }
}
```

`src/app/settings-pages.ts`:

```ts
import { Component, signal } from '@angular/core';
import { GrdCheckbox, GrdGroupBox, GrdInput, type GrdOption, GrdSelect } from '@gridify/studio';

/** The styles of the two pages of the settings. */
const STYLES = `
  :host {
    display: grid;
    gap: 12px;
    max-width: 28rem;
  }
  h1 {
    margin: 0;
    font-size: 1.15rem;
  }
`;

/** Settings › Profile: the name of the shop and where its mail goes. */
@Component({
  selector: 'app-profile-page',
  imports: [GrdGroupBox, GrdInput],
  template: `
    <h1>Profile</h1>
    <grd-group-box heading="The shop">
      <grd-input label="Name" [(value)]="name" />
      <grd-input label="E-mail" type="email" [(value)]="email" />
    </grd-group-box>
  `,
  styles: STYLES,
})
export class ProfilePage {
  protected readonly name = signal('Tea House');
  protected readonly email = signal('orders@tea-house.example');
}

/** Settings › Delivery: who takes the parcels, and on which days. */
@Component({
  selector: 'app-delivery-page',
  imports: [GrdCheckbox, GrdGroupBox, GrdSelect],
  template: `
    <h1>Delivery</h1>
    <grd-group-box heading="Parcels">
      <grd-select label="Carrier" [options]="carriers" [(value)]="carrier" />
      <grd-checkbox label="Deliver on Saturdays" [(checked)]="saturday" />
    </grd-group-box>
  `,
  styles: STYLES,
})
export class DeliveryPage {
  protected readonly carriers: GrdOption<string>[] = [
    { value: 'post', label: 'The post' },
    { value: 'courier', label: 'A courier' },
    { value: 'pickup', label: 'Pick-up at the shop' },
  ];
  protected readonly carrier = signal<string | null>('post');
  protected readonly saturday = signal(false);
}
```

`src/app/help-page.ts`:

```ts
import { Component } from '@angular/core';

/** Help: the keys of the side list, a page that stays at the end of the list. */
@Component({
  selector: 'app-help-page',
  template: `
    <article class="grd-text">
      <h1>Help</h1>
      <p>
        The list on the left goes to the parts of the shop. It is one stop of Tab: Up and Down move
        through its rows, Home and End go to the first and the last one, a letter goes to the next
        row that begins with it, and Enter opens the row.
      </p>
      <p>
        The path above the page goes back to a level before it. A level with an arrow after it has
        neighbours: the arrow, or Down on the level, lists them.
      </p>
      <p>
        Every page has an address of its own, so Back and Forward of the browser, a reload and a
        link sent to somebody else all lead to the same page.
      </p>
    </article>
  `,
  styles: `
    article {
      max-width: 40rem;
    }
    /* the heading as on the other pages */
    h1 {
      margin: 0 0 8px;
      font-size: 1.15rem;
    }
  `,
})
export class HelpPage {}
```

`src/styles.scss`, `src/app/app.config.ts` and `src/main.ts` are the ones of 050.

## How it fits together

- **The router decides, the components show.** The side list, the path and the pager are given what the address says, and what the user does in them is a navigation. So they are right whatever brought the page: a press, a link, Back, a typed address or a reload.
- **A route with a title is a level.** The title names the page in the tab of the browser and in the path. A route without a component of its own (`orders`, `settings`) groups pages under one level; a page with the empty path (the list of the orders) adds no level.
- **A page stays while its route stays.** Going from `/orders/1042` to `/orders/1041`, the router keeps the component of the page and gives it the new parameter, so a page reads its parameters as signals (`paramMap`), not once in the constructor.
- **The page of a list in the address** is a query parameter: it is not part of the route, so the router keeps the page of the list too, and only the query changes.
- **The orders are in memory.** The store is made when the application starts; a real shop would load the orders from its server, and the pages would stay as they are.

## What you get without writing any of it

- **The side list**: one stop of Tab that lands on the current row; Up, Down, Home, End and the first letter of a row move the focus, Enter opens the row; the current row bold with a bar; the count as a badge; the pinned row below a rule at the end; the rail with large icons, small labels and the count at the icon.
- **The path**: the levels that do not fit hide behind a "…" with a menu of them; the arrow of a level and Down on the level open its siblings, the page that is shown marked; the last level is the current page for a screen reader.
- **The steps**: the checks, the days, the line filled up to the current step and green at the end, and for a screen reader the state of every step.
- **The pager**: a press on _Page 1 / 8_ opens a field for the number of a page; _1–6 of 47_ says which orders are shown; a new size keeps the first order of the page in view.
- **The theme and the density** of the header, as in 050.

## More

- **Links in the side list**: a row with an `href` is a real link that the browser follows, for a page outside the application (the website of the shop, say). The rows of this application are buttons, so that the router goes there.
- **Steps the user can press**: `navigable="visited"` makes the steps that are done buttons, for a process whose steps are pages of their own (`[(current)]` then follows the press).
- **Another separator**: `separator="slash"` on the path, or `provideGrdControlDefaults({ breadcrumbSeparator: 'slash' })` for every path of the application.
- **Parameters as inputs**: `provideRouter(routes, withComponentInputBinding())` gives the parameters of the address to inputs of a page (`id = input<string>()`), instead of `ActivatedRoute`.
- **A grid in pages**: `grd-grid` has the same pager (`mode`, see 166).

## Build it from 050

The quick way: `npm run tutorial:eject 051 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 050 (see [Build it yourself from scratch](../050-router/README.md#build-it-yourself-from-scratch)), or eject 050.
2. Replace `src/app/app.ts` and `src/app/app.routes.ts` with the code above, delete `src/app/table-page.ts`, `src/app/form-page.ts` and `src/app/countries.ts`, and add `src/app/orders.ts`, `src/app/orders-page.ts`, `src/app/order-page.ts`, `src/app/settings-pages.ts` and `src/app/help-page.ts`.
3. Run it:

   ```
   ng serve
   ```
