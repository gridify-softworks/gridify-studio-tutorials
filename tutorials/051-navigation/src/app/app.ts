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
