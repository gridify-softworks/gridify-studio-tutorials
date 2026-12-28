import type { GrdDockContainerNodeInput } from '@gridify/studio';

/** The engine on the left: the work. Two notes as documents, and two tools beside them. */
export const WORK_LAYOUT: GrdDockContainerNodeInput = {
  type: 'row',
  size: 100,
  children: [
    {
      type: 'panel',
      role: 'document',
      size: 65,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'document',
          title: 'Plan',
          tag: 'plan',
          content:
            '<h2>Plan</h2><p>Write the release notes on Monday, and test the shop on Tuesday.</p>',
        },
        {
          role: 'document',
          title: 'Ideas',
          tag: 'ideas',
          content: '<h2>Ideas</h2><p>A search that finds a word as it is typed.</p>',
        },
      ],
    },
    {
      type: 'panel',
      role: 'tool',
      size: 35,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'tool',
          title: 'Outline',
          tag: 'outline',
          content: '<ul><li>Release notes</li><li>Tests of the shop</li></ul>',
        },
        {
          role: 'tool',
          title: 'Tasks',
          tag: 'tasks',
          content: '<ul><li>Write the release notes</li><li>Test the shop</li></ul>',
        },
      ],
    },
  ],
};

/** The engine on the right: the help, three pages as tools, arranged and saved on their own. */
export const HELP_LAYOUT: GrdDockContainerNodeInput = {
  type: 'column',
  size: 100,
  children: [
    {
      type: 'panel',
      role: 'tool',
      size: 60,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'tool',
          title: 'Start',
          tag: 'start',
          content: '<h2>Start</h2><p>Open a note on the left, and keep the help on the right.</p>',
        },
        {
          role: 'tool',
          title: 'Keys',
          tag: 'keys',
          content: '<h2>Keys</h2><p>Alt opens the menu bar, and Ctrl+M maximizes a panel.</p>',
        },
      ],
    },
    {
      type: 'panel',
      role: 'tool',
      size: 40,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'tool',
          title: 'Contact',
          tag: 'contact',
          content: '<h2>Contact</h2><p>Write to the team of the application.</p>',
        },
      ],
    },
  ],
};
