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
