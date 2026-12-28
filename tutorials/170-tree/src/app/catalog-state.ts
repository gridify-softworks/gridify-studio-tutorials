import { computed, Injectable, signal } from '@angular/core';
import { grdTreeCheckedLeaves, grdTreeEntries } from '@gridify/studio';
import { CATALOG, type CatalogNode, PRICES, withPrices } from './catalog';

/**
 * What the user did with the tree: the open nodes, the selected one and the checked ones, and
 * the prices. The tree only shows these sets; the application keeps them (here in a service, so
 * that the tool Order and the product pages can read them too).
 */
@Injectable({ providedIn: 'root' })
export class CatalogState {
  /** The ids of the open nodes. At the start Coffee is open. */
  readonly open = signal<ReadonlySet<string>>(new Set(['coffee']));
  /** The id of the selected node. */
  readonly selected = signal<string | null>(null);
  /** The ids of the checked nodes: the products, and the categories whose products are all checked. */
  readonly checked = signal<ReadonlySet<string>>(new Set());
  /** The prices of the products by their ids. They start as the catalog has them. */
  readonly prices = signal<ReadonlyMap<string, number>>(PRICES);

  /** The nodes of the tree: the catalog with the prices of now. */
  readonly nodes = computed(() => withPrices(CATALOG, this.prices()));

  /** The checked products: the leaves among the checked nodes (a checked category is not a product). */
  readonly order = computed(() => {
    const entries = grdTreeEntries<CatalogNode>(this.nodes());
    const products = new Set(grdTreeCheckedLeaves(entries, this.checked()));
    return entries.filter((entry) => products.has(entry.id)).map((entry) => entry.node);
  });

  /** A new price of a product: the tree, the order and the product page show it. */
  setPrice(id: string, price: number): void {
    this.prices.update((prices) => new Map(prices).set(id, price));
  }
}
