import type { GrdOption, GrdProperty } from '@gridify/studio';

/** The values of a shelf label, by the ids of its properties. A value that is not here is the default. */
export type LabelValues = Record<string, unknown>;

/** A shelf label of the shop: its name in the list and its values. */
export interface ShelfLabel {
  id: string;
  title: string;
  values: LabelValues;
}

const ALIGNMENTS: GrdOption<string>[] = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];

const PAPERS: GrdOption<string>[] = [
  { value: 'sheet', label: 'A4 sheet, 24 labels' },
  { value: 'roll', label: 'Roll, one by one' },
];

/**
 * The properties of a shelf label, built from its values: the sale price can be changed only
 * while the label is on sale. The grid shows them in this order in the view "declared", and the
 * categories in the order of their first property.
 */
export function labelProperties(values: LabelValues): GrdProperty[] {
  const onSale = values['onSale'] === true;
  return [
    {
      id: 'name',
      label: 'Name',
      category: 'Product',
      description: 'The name of the product: the first line of the label.',
    },
    {
      id: 'price',
      label: 'Price',
      category: 'Product',
      kind: 'number',
      min: 0,
      max: 999,
      step: 0.1,
      decimals: 2,
      unit: '€',
      description: 'The price of one package.',
    },
    {
      id: 'weight',
      label: 'Weight',
      category: 'Product',
      kind: 'number',
      min: 1,
      max: 5000,
      unit: 'g',
      description: 'What one package holds. The label works out the price of a kilogram from it.',
    },
    {
      id: 'code',
      label: 'Barcode',
      category: 'Product',
      kind: 'readonly',
      description: 'The barcode comes from the warehouse, and cannot be changed here.',
    },
    {
      id: 'onSale',
      label: 'On sale',
      category: 'Sale',
      kind: 'boolean',
      defaultValue: false,
      description: 'A red band across the label, with the sale price.',
    },
    {
      id: 'salePrice',
      label: 'Sale price',
      category: 'Sale',
      kind: 'number',
      min: 0,
      max: 999,
      step: 0.1,
      decimals: 2,
      unit: '€',
      disabled: !onSale,
      placeholder: 'the price',
      description: 'The price while the product is on sale. Tick On sale to change it.',
    },
    {
      id: 'background',
      label: 'Background',
      category: 'Look',
      kind: 'color',
      defaultValue: '#fff8e1',
      description: 'The color of the paper of the label.',
    },
    {
      id: 'color',
      label: 'Text color',
      category: 'Look',
      kind: 'color',
      defaultValue: '#3e2723',
      description: 'The color of the text.',
    },
    {
      id: 'fontSize',
      label: 'Font size',
      category: 'Look',
      kind: 'number',
      min: 10,
      max: 32,
      unit: 'pt',
      defaultValue: 16,
      description: 'The size of the name. The other lines are a little smaller.',
    },
    {
      id: 'bold',
      label: 'Bold name',
      category: 'Look',
      kind: 'boolean',
      defaultValue: true,
      description: 'The name in bold letters.',
    },
    {
      id: 'align',
      label: 'Alignment',
      category: 'Look',
      kind: 'select',
      options: ALIGNMENTS,
      defaultValue: 'left',
      description: 'Where the lines stand on the label.',
    },
    {
      id: 'copies',
      label: 'Copies',
      category: 'Printing',
      kind: 'number',
      min: 1,
      max: 99,
      defaultValue: 1,
      description: 'How many labels are printed: one for every shelf with the product.',
    },
    {
      id: 'paper',
      label: 'Paper',
      category: 'Printing',
      kind: 'select',
      options: PAPERS,
      defaultValue: 'sheet',
      description: 'A sheet of 24 labels for many, a roll for a few.',
    },
  ];
}

/** The labels of the shop, with the values that are not the defaults. A real shop loads them from its server. */
export const LABELS: ShelfLabel[] = [
  {
    id: 'coffee',
    title: 'Coffee beans',
    values: { name: 'Coffee beans, Colombia', price: 12.5, weight: 500, code: '4006381333931' },
  },
  {
    id: 'tea',
    title: 'Green tea',
    values: {
      name: 'Green tea, Sencha',
      price: 6.5,
      weight: 100,
      code: '4012345678901',
      onSale: true,
      salePrice: 4.9,
      background: '#e8f5e9',
    },
  },
];

/** The values of a label with the defaults filled in: what the label shows. */
export function withDefaults(values: LabelValues): LabelValues {
  return Object.fromEntries(
    labelProperties(values).map((property) => [
      property.id,
      values[property.id] ?? property.defaultValue,
    ]),
  );
}
