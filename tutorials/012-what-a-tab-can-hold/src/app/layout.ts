import { GrdDockContainerNodeInput } from '@gridify/studio';

/**
 * The documents on the left, empty at the start, and on the right the tool that shows what the
 * engine saved for each of them.
 */
export const LAYOUT: GrdDockContainerNodeInput = {
  type: 'row',
  size: 100,
  children: [
    {
      tag: 'documents',
      type: 'panel',
      role: 'document',
      size: 60,
      activeTab: 0,
      collapsed: false,
      tabs: [],
    },
    {
      tag: 'tools',
      type: 'panel',
      role: 'tool',
      size: 40,
      activeTab: 0,
      collapsed: false,
      tabs: [{ tag: 'saved', role: 'tool', title: 'Saved', componentKey: 'saved' }],
    },
  ],
};
