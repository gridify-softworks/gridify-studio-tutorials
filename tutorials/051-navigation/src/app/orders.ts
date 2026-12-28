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
