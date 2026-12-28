import { Component, computed, inject, viewChild } from '@angular/core';
import {
  GrdContentRegistry,
  type GrdDockContainerNodeInput,
  GrdDockingEngine,
  GrdEngineSettings,
  type GrdMenu,
  GrdMenuBar,
} from '@gridify/studio';
import { MessageStore } from './message';
import { MessageDocument } from './message-document';
import { TooltipsTool } from './tooltips-tool';

/** The message (a document) on the left, the settings of the tooltips (a tool) on the right. */
const LAYOUT: GrdDockContainerNodeInput = {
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
      tabs: [{ tag: 'message', role: 'document', title: 'Message', componentKey: 'message' }],
    },
    {
      tag: 'right',
      type: 'panel',
      role: 'tool',
      size: 40,
      activeTab: 0,
      collapsed: false,
      tabs: [{ tag: 'tooltips', role: 'tool', title: 'Tooltips', componentKey: 'tooltips' }],
    },
  ],
};

@Component({
  selector: 'app-root',
  imports: [GrdMenuBar, GrdDockingEngine],
  template: `
    <grd-menu-bar [menus]="menus()" [shortcuts]="true" />
    <grd-docking-engine layoutStorageKey="tutorial-103-layout" [defaultLayout]="layout" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    grd-docking-engine {
      flex: 1;
      min-height: 0;
    }
  `,
})
export class App {
  private readonly engine = viewChild.required(GrdDockingEngine);
  private readonly message = inject(MessageStore);

  protected readonly layout = LAYOUT;

  /** The commands with their keys: the tooltips of the buttons show the same keys. */
  protected readonly menus = computed<GrdMenu[]>(() => [
    {
      id: 'file',
      label: '&File',
      items: [{ label: '&Reset layout', run: () => this.engine().resetLayout() }],
    },
    {
      id: 'message',
      label: '&Message',
      items: [
        {
          label: '&Send',
          shortcut: 'Mod+Enter',
          enabled: this.message.canSend(),
          run: () => this.message.send(),
        },
        { label: 'Save &draft', shortcut: 'Mod+S', run: () => this.message.save() },
        { separator: true },
        {
          label: 'D&iscard',
          enabled: !this.message.isEmpty(),
          run: () => this.message.discard(),
        },
      ],
    },
  ]);

  constructor() {
    inject(GrdEngineSettings).setAutoSaveLayout(true);
    const registry = inject(GrdContentRegistry);
    registry.registerComponent('message', MessageDocument);
    registry.registerComponent('tooltips', TooltipsTool);
  }
}
