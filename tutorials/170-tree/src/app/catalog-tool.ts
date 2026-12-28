import { Component, computed, inject, linkedSignal } from '@angular/core';
import {
  GrdButton,
  GrdMessageBox,
  GrdSpinner,
  GrdStack,
  GrdTabContext,
  GrdTree,
  type GrdTreeSelectionChangingEvent,
} from '@gridify/studio';
import { type CatalogNode, findProduct } from './catalog';
import { CatalogState } from './catalog-state';
import { openProduct } from './product-tabs';

/** The tool on the left: the catalog as a tree, and under it the price of the selected product. */
@Component({
  selector: 'app-catalog-tool',
  imports: [GrdTree, GrdSpinner, GrdButton, GrdStack],
  template: `
    <!--
      The tree shows the open, the selected and the checked nodes, and gives new sets when the
      user changes them: [(…)] binds both ways to the signals of CatalogState.
      (selectionChanging) comes before the tree selects another node: the tool can stop it.
    -->
    <grd-tree
      [nodes]="state.nodes()"
      [(expanded)]="state.open"
      [(selected)]="state.selected"
      checkboxes
      [(checked)]="state.checked"
      filterable
      [tools]="['collapseAll', 'expandAll']"
      ariaLabel="Catalog"
      (nodeActivated)="activate($event)"
      (selectionChanging)="leaving($event)"
    />

    <!-- The price of the selected product: Save writes it into CatalogState. -->
    <div class="detail">
      @if (product(); as selected) {
        <grd-spinner
          [label]="'Price of ' + selected.label"
          [step]="0.1"
          [decimals]="2"
          [min]="0"
          startText="€"
          required
          [(value)]="draft"
        />
        <grd-stack direction="row" gap="8px" align="center">
          <grd-button label="Save" variant="primary" [disabled]="!changed()" (pressed)="save()" />
          <span>{{ changed() ? 'The new price is not saved' : 'Saved' }}</span>
        </grd-stack>
      } @else {
        <p class="hint">Select a product to change its price.</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    /* Some room around the tree, so that its filter does not touch the edges of the panel. */
    grd-tree {
      flex: 1;
      min-height: 0;
      margin: 8px;
    }
    .detail {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 8px 12px;
      border-top: 1px solid var(--grd-border-color);
    }
    .hint {
      margin: 0;
      opacity: 0.88;
    }
  `,
})
export class CatalogTool {
  protected readonly state = inject(CatalogState);
  /** The tab this tool is in: through it the tool reaches the engine. */
  private readonly tab = inject(GrdTabContext);
  private readonly box = inject(GrdMessageBox);

  /** The selected product; `undefined` when a category or nothing is selected. */
  protected readonly product = computed(() => {
    const id = this.state.selected();
    return id === null ? undefined : findProduct(id)?.node;
  });

  /**
   * The price in the field. It starts from the saved price, and again whenever another product
   * is selected; the field sets it while the user types.
   */
  protected readonly draft = linkedSignal(() => {
    const product = this.product();
    return product ? (this.state.prices().get(product.id) ?? null) : null;
  });

  /** The field has a price that is not saved. An empty field is no price, so it is no change. */
  protected readonly changed = computed(() => {
    const product = this.product();
    const draft = this.draft();
    return product !== undefined && draft !== null && draft !== this.state.prices().get(product.id);
  });

  /**
   * A double click or Enter on a node: a product opens in a tab. A category only opens or
   * closes (the tree does that by itself).
   */
  protected activate(node: CatalogNode): void {
    if (node.price !== undefined) openProduct(this.tab.engine, node);
  }

  /** Writes the price of the field into the state. */
  protected save(): void {
    const product = this.product();
    const price = this.draft();
    if (product && price !== null) this.state.setPrice(product.id, price);
  }

  /**
   * Before the tree selects another node. Leaving a product with a new price that is not saved:
   * the tree keeps the selection, and the user says what becomes of the price.
   */
  protected leaving(event: GrdTreeSelectionChangingEvent<CatalogNode>): void {
    const product = this.product();
    if (!product || !this.changed()) return;
    // The handler cannot wait for the answer: the selection is kept now, and changed after it.
    event.cancel();
    void this.box
      .question(`Save the new price of ${product.label}?`, { buttons: 'yesNoCancel' })
      .closed.then((answer) => {
        // Cancel, Escape and the cross: the product stays selected, with the new price.
        if (answer !== 'yes' && answer !== 'no') return;
        if (answer === 'yes') this.save();
        // After No the new price goes: the field starts from the price of the next product.
        // The tree never asks about a node that the application selects.
        this.state.selected.set(event.to);
      });
  }
}
