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
