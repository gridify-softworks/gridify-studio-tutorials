import { Component, computed, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  GrdGroupBox,
  type GrdOption,
  type GrdProperty,
  type GrdPropertyChange,
  GrdPropertyGrid,
  type GrdPropertyGridView,
  GrdSelect,
} from '@gridify/studio';
import { LABELS, labelProperties, type LabelValues, withDefaults } from './label';

/** A change that the user made, with the label it was made on: Undo puts `previous` back. */
interface Change extends GrdPropertyChange {
  label: string;
}

/** The three orders of the properties: the toolbar of the grid has buttons for the first two. */
const VIEWS: GrdOption<GrdPropertyGridView>[] = [
  { value: 'categorized', label: 'By category' },
  { value: 'alphabetical', label: 'By name' },
  { value: 'declared', label: 'As declared' },
];

/** A price as text: €12.50. */
const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdGroupBox, GrdPropertyGrid, GrdSelect],
  template: `
    <grd-app-header
      productName="Shelf labels"
      subtitle="a property grid"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          Choose a label and change it in the property grid: the label follows at once. The list
          under them keeps what you changed, and Undo takes the last change back.
        </p>

        <div class="columns">
          <grd-group-box heading="Label" icon="grd:document">
            <grd-select label="Label" [options]="labelOptions" [(value)]="labelId" />
            <!-- The label as it will be printed: its look comes from the values. -->
            <div
              class="shelf-label"
              [style.background]="look()['background']"
              [style.color]="look()['color']"
              [style.text-align]="look()['align']"
            >
              @if (look()['onSale']) {
                <div class="sale">Sale</div>
              }
              <div
                class="name"
                [style.font-size.pt]="look()['fontSize']"
                [style.font-weight]="look()['bold'] ? 'bold' : 'normal'"
              >
                {{ look()['name'] }}
              </div>
              <div class="price">
                {{ money(shownPrice()) }}
                @if (salePrice() !== null) {
                  <s>{{ money(price()) }}</s>
                }
              </div>
              <div class="small">{{ look()['weight'] }} g, {{ money(perKilogram()) }} per kg</div>
              <div class="code">{{ look()['code'] }}</div>
            </div>
            <p class="note">
              {{ look()['copies'] }} {{ look()['copies'] === 1 ? 'copy' : 'copies' }} on
              {{ look()['paper'] === 'roll' ? 'a roll' : 'an A4 sheet' }}
            </p>
          </grd-group-box>

          <grd-group-box class="properties" heading="Properties" icon="grd:tool">
            <grd-select label="Order" [options]="views" [(value)]="view" />
            <!--
              The properties and the values are data of the page. The grid shows a row for every
              property, writes the values back, and tells every change that the user makes.
            -->
            <grd-property-grid
              class="grid"
              [properties]="properties()"
              [values]="values()"
              (valuesChange)="setValues($event)"
              [(view)]="view"
              (propertyChanged)="changed($event)"
            />
          </grd-group-box>
        </div>

        <grd-group-box heading="Changes" icon="grd:clock">
          <ul class="changes">
            @for (change of changes(); track $index) {
              <li>{{ changeText(change) }}</li>
            } @empty {
              <li class="note">Nothing changed yet.</li>
            }
          </ul>
          <grd-button
            class="undo"
            label="Undo"
            [disabled]="changes().length === 0"
            (pressed)="undo()"
          />
        </grd-group-box>
      </div>
    </main>
  `,
  styles: `
    /* The label and the grid side by side; one under the other on a narrow screen. */
    .columns {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 16px;
    }
    .properties {
      flex: 1 1 26em;
    }
    /* The grid fills its element and scrolls inside it: the page gives it a height and a frame. */
    .grid {
      height: 36em;
      margin-top: 8px;
      border: 1px solid var(--grd-border-color);
    }
    .shelf-label {
      position: relative;
      width: 16em;
      margin-top: 12px;
      padding: 12px 16px;
      overflow: hidden;
      border: 1px solid var(--grd-border-color);
      border-radius: 6px;
      box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
    }
    .price {
      margin-top: 6px;
      font-size: 1.6em;
      font-weight: bold;
    }
    .price s {
      font-size: 0.6em;
      font-weight: normal;
    }
    .small {
      font-size: 0.85em;
    }
    .code {
      margin-top: 8px;
      font-family: var(--grd-font-mono);
      font-size: 0.8em;
      letter-spacing: 0.1em;
    }
    /* The band of a label on sale, across its corner. */
    .sale {
      position: absolute;
      top: 10px;
      right: -30px;
      width: 110px;
      transform: rotate(35deg);
      background: #c62828;
      color: #fff;
      font-size: 0.75em;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
    }
    .changes {
      display: grid;
      gap: 4px;
      margin: 0 0 8px;
      padding: 0;
      list-style: none;
    }
    .undo {
      justify-self: start;
      align-self: flex-start;
    }
    .note {
      opacity: 0.75;
    }
  `,
})
export class App {
  /** The labels with their values: the grid changes the values of the chosen one. */
  private readonly labels = signal(LABELS);
  protected readonly labelOptions: GrdOption<string>[] = LABELS.map((label) => ({
    value: label.id,
    label: label.title,
  }));
  /** The id of the label that is chosen. */
  protected readonly labelId = signal('coffee');
  /** The order of the properties: the select and the toolbar of the grid both set it. */
  protected readonly view = signal<GrdPropertyGridView>('categorized');
  protected readonly views = VIEWS;
  /** The changes that the user made, the last one first. */
  protected readonly changes = signal<Change[]>([]);

  /** The values of the chosen label. A value that is not here is the default of its property. */
  protected readonly values = computed(
    () => this.labels().find((label) => label.id === this.labelId())?.values ?? {},
  );
  /** The properties, built from the values: Sale price is disabled while On sale is not ticked. */
  protected readonly properties = computed(() => labelProperties(this.values()));
  /** What the label shows: the values with the defaults filled in. */
  protected readonly look = computed(() => withDefaults(this.values()));

  protected readonly price = computed(() => Number(this.look()['price'] ?? 0));
  /** The sale price, while the label is on sale and has one. */
  protected readonly salePrice = computed(() => {
    const sale = this.look()['salePrice'];
    return this.look()['onSale'] && typeof sale === 'number' ? sale : null;
  });
  protected readonly shownPrice = computed(() => this.salePrice() ?? this.price());
  protected readonly perKilogram = computed(
    () => (this.shownPrice() * 1000) / Number(this.look()['weight'] || 1),
  );
  protected readonly money = (value: number) => money.format(value);

  /** The grid gives a new object of values: it is kept as the values of the chosen label. */
  protected setValues(values: LabelValues): void {
    this.store(this.labelId(), values);
  }

  /** The user changed a property: the change goes to the top of the list. */
  protected changed(change: GrdPropertyChange): void {
    // The grid sends every key that is typed (12.5, 1, 13): a change of the property of the change
    // on top only gives that one its new value, so the list has one line from 12.5 to 13, and one
    // Undo takes it back. A change back to where it began leaves the list.
    const label = this.labelId();
    this.changes.update((all) => {
      const [top, ...rest] = all;
      if (top?.label !== label || top.id !== change.id) return [{ ...change, label }, ...all];
      return Object.is(change.value, top.previous)
        ? rest
        : [{ ...top, value: change.value }, ...rest];
    });
  }

  /** Takes the last change back: the label gets the value it had, and is chosen to be seen. */
  protected undo(): void {
    const [last, ...rest] = this.changes();
    if (!last) return;
    const values = { ...this.labels().find((label) => label.id === last.label)?.values };
    if (last.previous === undefined) delete values[last.id];
    else values[last.id] = last.previous;
    this.store(last.label, values);
    this.labelId.set(last.label);
    this.changes.set(rest);
  }

  /** A change as a line of the list: Coffee beans, Price: €12.50 → €13.00. */
  protected changeText(change: Change): string {
    const label = LABELS.find((item) => item.id === change.label)?.title;
    const property = labelProperties({}).find((item) => item.id === change.id);
    const text = (value: unknown) => (property ? valueText(property, value) : String(value));
    return `${label}, ${property?.label}: ${text(change.previous)} → ${text(change.value)}`;
  }

  private store(id: string, values: LabelValues): void {
    this.labels.update((all) =>
      all.map((label) => (label.id === id ? { ...label, values } : label)),
    );
  }
}

/** A value of a property as text: a price with its unit, yes or no, the label of a choice. */
function valueText(property: GrdProperty, value: unknown): string {
  const shown = value ?? property.defaultValue;
  if (shown === undefined || shown === null || shown === '') return 'nothing';
  if (property.kind === 'boolean') return shown ? 'yes' : 'no';
  if (property.kind === 'select') {
    return property.options?.find((option) => option.value === shown)?.label ?? String(shown);
  }
  if (property.kind === 'number' && property.unit === '€') return money.format(Number(shown));
  return property.unit ? `${shown} ${property.unit}` : String(shown);
}
