import type {
  GrdAccordionLayout,
  GrdCardAppearance,
  GrdGroupBoxLegendStyle,
  GrdSeparatorLine,
  GrdSheetAppearance,
} from '@gridify/studio';

/** A look of the whole page: the defaults of the layout elements that go together. */
export interface Look {
  groupBoxLegendStyle: GrdGroupBoxLegendStyle;
  cardAppearance: GrdCardAppearance;
  sheetAppearance: GrdSheetAppearance;
  separatorLine: GrdSeparatorLine;
  accordionLayout: GrdAccordionLayout;
}

export const LOOKS: Record<'classic' | 'soft', Look> = {
  classic: {
    groupBoxLegendStyle: 'plain',
    cardAppearance: 'outlined',
    sheetAppearance: 'outlined',
    separatorLine: 'solid',
    accordionLayout: 'joined',
  },
  soft: {
    groupBoxLegendStyle: 'pill',
    cardAppearance: 'filled',
    sheetAppearance: 'flat',
    separatorLine: 'fade',
    accordionLayout: 'separated',
  },
};
