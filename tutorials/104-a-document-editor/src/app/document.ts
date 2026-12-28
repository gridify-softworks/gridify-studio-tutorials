import type {
  GrdAvatarItem,
  GrdColorSwatch,
  GrdGalleryItem,
  GrdLightboxItem,
} from '@gridify/studio';

/** The styles of a paragraph. */
export type BlockStyle = 'normal' | 'heading' | 'quote' | 'code';

/** A block of the document: a paragraph with a style and a color, or a table. */
export type Block =
  | { id: number; kind: 'text'; style: BlockStyle; color: string; text: string }
  | { id: number; kind: 'table'; columns: number; rows: number };

/** The document at the start. The color `auto` is the color of the text of the theme. */
export const START: Block[] = [
  { id: 1, kind: 'text', style: 'heading', color: 'auto', text: 'The spring fair' },
  {
    id: 2,
    kind: 'text',
    style: 'normal',
    color: 'auto',
    text: 'Our shop takes part in the spring fair of the town: we need a stand, two tables, and people for three days.',
  },
  {
    id: 3,
    kind: 'text',
    style: 'quote',
    color: 'auto',
    text: 'A fair is the best place to meet our customers in person.',
  },
  {
    id: 4,
    kind: 'text',
    style: 'normal',
    color: 'auto',
    text: 'The plan of the days comes in a table.',
  },
];

/** The styles as the tiles of the gallery: each tile shows how its style looks. */
export const STYLES: GrdGalleryItem<BlockStyle>[] = [
  { value: 'normal', label: 'Normal', preview: 'AaBbCc' },
  {
    value: 'heading',
    label: 'Heading',
    preview: 'AaBbCc',
    previewStyle: { 'font-size': '1.3em', 'font-weight': '700' },
  },
  { value: 'quote', label: 'Quote', preview: 'AaBbCc', previewStyle: 'font-style: italic' },
  { value: 'code', label: 'Code', preview: 'AaBbCc', previewStyle: 'font-family: monospace' },
];

/** The colors of the paper: a small palette of our own. */
export const PAPERS: GrdColorSwatch[] = [
  { value: '#ffffff', name: 'White' },
  { value: '#fff8e1', name: 'Cream' },
  { value: '#ecfdf3', name: 'Mint' },
  { value: '#eef4ff', name: 'Sky' },
];

/** The people who work on the document now. */
export const PEOPLE: GrdAvatarItem[] = [
  { name: 'Eva Müller', status: 'online' },
  { name: 'Jan Novák', status: 'online' },
  { name: 'Lea Svoboda', status: 'away' },
  { name: 'Tom Berg' },
  { name: 'Ana Silva' },
  { name: 'Ken Ito' },
];

/** A picture drawn in SVG, as a data address, so the tutorial needs no files for it. */
function picture(title: string, color: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">` +
    `<rect width="640" height="400" fill="${color}"/>` +
    `<circle cx="520" cy="100" r="54" fill="#ffffff" fill-opacity="0.5"/>` +
    `<text x="40" y="350" font-family="sans-serif" font-size="44" fill="#ffffff">${title}</text>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** What the viewer shows: two pictures and a piece of HTML. */
export const PICTURES: GrdLightboxItem[] = [
  { src: picture('The stand', '#2f5f9e'), alt: 'A drawing of the stand', caption: 'The stand' },
  { src: picture('The tables', '#4c7a34'), alt: 'A drawing of the tables', caption: 'The tables' },
  {
    kind: 'html',
    html: '<h2>The style guide</h2><p>A heading is short. A quote stands alone. Code is written in letters of one width.</p>',
    alt: 'The style guide',
    caption: 'A piece of HTML',
  },
];
