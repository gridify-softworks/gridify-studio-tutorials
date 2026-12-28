import type { GrdDockContainerNodeInput } from '@gridify/studio';
import { ExplorerTool } from './explorer-tool';
import { OutputTool } from './output-tool';
import { FILES } from './workspace';

/** The Explorer on the left, the files in the middle, and the Output under them. */
export const LAYOUT: GrdDockContainerNodeInput = {
  type: 'column',
  size: 100,
  children: [
    {
      type: 'row',
      size: 70,
      children: [
        {
          type: 'panel',
          role: 'tool',
          size: 25,
          activeTab: 0,
          collapsed: false,
          // The Explorer has no menu at all: the right mouse button leaves the menu of the browser.
          tabs: [
            {
              role: 'tool',
              title: 'Explorer',
              tag: 'explorer',
              componentType: ExplorerTool,
              tabMenu: false,
            },
          ],
        },
        {
          type: 'panel',
          role: 'document',
          size: 75,
          activeTab: 0,
          collapsed: false,
          // The tag of a file is its path: the menu finds the file by it.
          tabs: FILES.map((file) => ({
            role: 'document' as const,
            title: file.name,
            tag: file.path,
            content: file.html,
          })),
        },
      ],
    },
    {
      type: 'panel',
      role: 'tool',
      size: 30,
      activeTab: 0,
      collapsed: false,
      tabs: [{ role: 'tool', title: 'Output', tag: 'output', componentType: OutputTool }],
    },
  ],
};
