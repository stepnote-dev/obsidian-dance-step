import { build, type Layout, type Model, type PartnerView } from '@stepnote/core';
import { RoutineEditor, StepEditor } from '@stepnote/core/editor';
import { mountPlayer, type Player, type PlayerState } from '@stepnote/core/player';
import { DEFAULT_RENDER_OPTIONS, effectiveOptions, type LayerOption, mount, type RenderOptions, renderModel } from '@stepnote/core/render';
import { BASICS, basicBlock } from '@stepnote/core/templates';
import { buildToolbar, type MenuName } from '@stepnote/core/toolbar';
import { type Editor, type MarkdownPostProcessorContext, MarkdownRenderChild, Notice, Plugin, TFile } from 'obsidian';
import { confirmModal } from './confirm';

/** The step editor for figures, the routine editor for routines. */
type BlockEditor = StepEditor | RoutineEditor;

import { FigureLibrary } from './library';
import { DEFAULT_SETTINGS, type StepnoteSettings, StepnoteSettingTab, showParts } from './settings';

const FIGURE_TEMPLATE = `\`\`\`stepnote
figure: New figure
dance: waltz
timing: 1 2 3
---
1 LF fwd   1
2 RF side  2
3 LF close 3
\`\`\`
`;

const PATTERN_TEMPLATE = `\`\`\`stepnote
pattern: New pattern
dance: waltz
---
[[Figure name]]
[[Note name#Heading]]
\`\`\`
`;

const ROUTINE_TEMPLATE = `\`\`\`stepnote
routine: New routine
dance: waltz
room: 14x9
start: 1,1 DW
---
[[Figure name]] x2
\`\`\`
`;

const norm = (t: string) => t.replace(/\r/g, '').replace(/\s+$/, '');

/** How long after the last change live saving waits before writing to the note. */
const LIVE_DELAY = 1000;

/**
 * What a block passes on when its own save makes Obsidian re-render it: the open editor
 * (with its undo history and selection) and the reader's view choices.
 */
export interface Handoff {
  /** The block text that was written; the new block must have the same. */
  src: string;
  editor: BlockEditor | null;
  layout: Layout | null;
  partner: PartnerView | null;
  viz: Partial<Record<LayerOption, boolean>>;
  focus: HTMLElement | null;
  /** The block's height and its scroller's position when the save started, so the new block can hold them. */
  height: number;
  scroller: HTMLElement | null;
  scrollTop: number;
  at: number;
  taken?: boolean;
}

class StepnoteBlock extends MarkdownRenderChild {
  private player: Player | null = null;
  /** Playback to continue after a toolbar re-render. */
  private resume: PlayerState | null = null;
  private localLayout: Layout | null = null;
  private localPartner: PartnerView | null = null;
  private menuOpen: MenuName | null = null;
  private localViz: Partial<Record<LayerOption, boolean>> = {};
  private unsub: (() => void) | null = null;
  /** The graphical editor, while it is open. */
  private editor: BlockEditor | null = null;
  /** What the block showed last, so Edit opens the right editor. */
  private kind: Model['kind'] = 'figure';
  private bar: HTMLElement | undefined;
  /** A blank new block opens its editor once; closing it afterwards sticks. */
  private autoOpened = false;
  /** Whether the editor was only asking for a dance when it last rendered. */
  private choosing = false;
  private host: HTMLElement | null = null;
  /** Where the block's fences were last seen in the note. */
  private section: { lineStart: number; lineEnd: number } | null = null;
  private timer = 0;
  private writing = false;
  /** Live saving hit a conflict and stopped. */
  private failed = false;
  /** The hand-off made by this block's last save, until a new block takes it. */
  private handoff: Handoff | null = null;

  constructor(
    el: HTMLElement,
    private src: string,
    private plugin: StepnotePlugin,
    private ctx: MarkdownPostProcessorContext,
  ) {
    super(el);
  }

  private get live(): boolean {
    return this.plugin.settings.editorSaving === 'live';
  }

  onload(): void {
    this.plugin.blocks.add(this);
    const info = this.ctx.getSectionInfo(this.containerEl);
    if (info) this.section = { lineStart: info.lineStart, lineEnd: info.lineEnd };
    const h = this.plugin.takeHandoff(this.ctx.sourcePath, norm(this.src));
    if (h) {
      this.localLayout = h.layout;
      this.localPartner = h.partner;
      this.localViz = h.viz;
      // the new block starts empty; keep its space and the scroll position until it has drawn
      if (h.height) {
        this.containerEl.setCssProps({ '--sn-hold-height': `${h.height}px` });
        this.containerEl.addClass('sn-hold-height');
      }
      if (h.editor) {
        this.editor = h.editor;
        this.plugin.editorOwner.set(h.editor, this);
        this.editor.setCallbacks(this.editorCallbacks());
        this.editor.markSaved(norm(this.src));
        if (this.live && this.editor.dirty) this.schedule(); // edits made while the last write ran
      }
    }
    void this.render().then(() => {
      if (h?.focus?.isConnected) h.focus.focus({ preventScroll: true });
      if (!h) return;
      const restore = () => {
        const sc = h.scroller;
        if (sc?.isConnected && Math.abs(sc.scrollTop - h.scrollTop) > 1) sc.scrollTop = h.scrollTop;
      };
      restore();
      // Obsidian may still be laying out the note; check again over the next frames, then let go
      window.requestAnimationFrame(() => {
        restore();
        window.requestAnimationFrame(() => {
          restore();
          this.containerEl.removeClass('sn-hold-height');
        });
      });
    });
  }

  onunload(): void {
    this.plugin.blocks.delete(this);
    window.clearTimeout(this.timer);
    // the note is closing (not re-rendering after our save): write what's left
    const rerendering = this.handoff && !this.handoff.taken && Date.now() - this.handoff.at < 10000;
    if (this.owns() && this.live && this.editor!.dirty && !this.failed && !rerendering) void this.save(this.editor!.src);
    this.player?.destroy();
    this.player = null;
    this.unsub?.();
  }

  /** Re-render from a toolbar button, keeping playback where it is. */
  private rerender(): void {
    this.resume = this.player?.state() ?? null;
    void this.render();
  }

  /** Whether this block still drives its editor (a re-rendered block may have taken it over). */
  private owns(): boolean {
    return !!this.editor && this.plugin.editorOwner.get(this.editor) === this;
  }

  private editorCallbacks() {
    return {
      change: () => {
        // picking the first dance swaps the bare dropdown for the full editor and toolbar
        if (this.editor instanceof StepEditor && this.editor.choosingDance !== this.choosing) this.rerender();
        else void this.drawBody();
        if (this.live) this.schedule();
      },
      save: (src: string) => void this.save(src),
    };
  }

  private openEditor(): void {
    this.failed = false;
    this.editor =
      this.kind === 'routine'
        ? new RoutineEditor(this.src, this.editorCallbacks(), { live: this.live, catalog: async () => (await this.plugin.library.get()).catalog() })
        : new StepEditor(this.src, this.editorCallbacks(), { live: this.live });
    this.plugin.editorOwner.set(this.editor, this);
  }

  /** Close the editor. Live: writes anything pending. Manual: asks before dropping unsaved changes. */
  private async closeEditor(): Promise<boolean> {
    const ed = this.editor;
    if (ed?.dirty) {
      if (this.live && !this.failed) {
        window.clearTimeout(this.timer);
        this.editor = null;
        void this.save(ed.src);
        return true;
      }
      const discard = await confirmModal(this.plugin.app, {
        title: 'Discard changes?',
        message: 'Discard your unsaved changes to this figure?',
        confirm: 'Discard',
      });
      if (!discard || this.editor !== ed) return false;
    }
    this.editor = null;
    return true;
  }

  /** Live saving: write a moment after the last change, and not while a text field is being typed in. */
  private schedule(): void {
    window.clearTimeout(this.timer);
    if (this.failed || !this.editor?.dirty) return;
    this.timer = window.setTimeout(() => {
      const ed = this.editor;
      if (!ed?.dirty || !this.owns()) return;
      if (ed.typing || this.writing) return this.schedule();
      void this.save(ed.src);
    }, LIVE_DELAY);
  }

  /** Write the text back into the note, between this block's fences. */
  private async save(src: string): Promise<void> {
    const text = norm(src);
    const ed = this.editor;
    if (ed && !this.owns()) return;
    if (text === norm(this.src)) {
      ed?.markSaved(text);
      return;
    }
    const file = this.plugin.app.vault.getAbstractFileByPath(this.ctx.sourcePath);
    const info = this.ctx.getSectionInfo(this.containerEl) ?? this.section;
    if (!info || !(file instanceof TFile)) {
      return this.fail('Stepnote: could not find this block in its note, so the editor can\'t save. Copy your changes from "Stepnote text".');
    }
    this.writing = true;
    ed?.setLiveStatus('saving');
    // saving makes Obsidian re-render the block as a new instance; it picks this up
    // the focused control inside the editor (its inputs, selects and buttons are all HTML elements)
    const active = activeDocument.activeElement;
    const focus = ed?.el.contains(active) ? (active as HTMLElement) : null;
    const scroller = this.containerEl.closest<HTMLElement>('.cm-scroller, .markdown-preview-view, .view-content');
    const h: Handoff = {
      src: text,
      editor: ed,
      layout: this.localLayout,
      partner: this.localPartner,
      viz: this.localViz,
      focus,
      height: this.containerEl.offsetHeight,
      scroller,
      scrollTop: scroller?.scrollTop ?? 0,
      at: Date.now(),
    };
    this.handoff = h;
    this.plugin.addHandoff(this.ctx.sourcePath, h);
    let ok = false;
    try {
      await this.plugin.app.vault.process(file, (data) => {
        const eol = data.includes('\r\n') ? '\r\n' : '\n';
        const lines = data.split(/\r?\n/);
        const inner = lines.slice(info.lineStart + 1, info.lineEnd).join('\n');
        if (norm(inner) !== norm(this.src)) return data; // the note changed underneath us
        lines.splice(info.lineStart + 1, info.lineEnd - info.lineStart - 1, ...text.split('\n'));
        ok = true;
        return lines.join(eol);
      });
    } finally {
      this.writing = false;
    }
    if (!ok) {
      this.plugin.dropHandoff(this.ctx.sourcePath, h);
      return this.fail('Stepnote: this block changed in the note since the editor opened, so it wasn\'t saved. Copy your changes from "Stepnote text".');
    }
    this.src = text;
    this.section = { lineStart: info.lineStart, lineEnd: info.lineStart + text.split('\n').length + 1 };
    ed?.markSaved(text);
  }

  private fail(msg: string): void {
    if (this.live) {
      this.failed = true;
      this.editor?.setLiveStatus('error');
    }
    new Notice(msg);
  }

  private async buildModel(src: string): Promise<Model> {
    const links = /^\s*(routine|pattern)\s*:/im.test(src) || /^\s*\[\[/m.test(src);
    const lib = links ? await this.plugin.library.get() : {};
    if (links && !this.unsub) this.unsub = this.plugin.library.onChange(() => void this.render());
    return build(src, lib, { couple: true, naturalFootwork: this.plugin.settings.naturalFootwork, from: this.ctx.sourcePath });
  }

  private options(model: Model): RenderOptions {
    const s = this.plugin.settings;
    const base: RenderOptions = {
      ...DEFAULT_RENDER_OPTIONS,
      layout: s.layout,
      partner: s.partner,
      scale: s.scale,
      showPath: s.showPath,
      showArrows: s.showArrows,
      showZones: s.showZones,
      showWeight: s.showWeight,
      showNumbers: s.showNumbers,
      showCounts: s.showCounts,
      showMarker: s.showMarker,
      showHold: s.showHold,
      show: showParts(s),
      honorHints: s.honorHints,
    };
    const o = effectiveOptions(model, base);
    if (this.localLayout) o.layout = this.localLayout;
    if (this.localPartner) o.partner = this.localPartner;
    Object.assign(o, this.localViz);
    if (this.editor) {
      o.layout = 'progression'; // steps are added on the travelling drawing
      o.partner = 'none';
      if (!o.show.includes('figure')) o.show = ['figure', ...o.show];
      Object.assign(o, this.editor.extras());
    }
    return o;
  }

  async render(): Promise<void> {
    const s = this.plugin.settings;
    let model: Model;
    try {
      model = await this.buildModel(this.editor ? this.editor.src : this.src);
    } catch (e) {
      this.containerEl.empty();
      this.containerEl.createDiv({ cls: 'sn-diag', text: `Stepnote could not render this block: ${String(e)}` });
      return;
    }
    this.kind = model.kind;
    // a new, empty block goes straight to the editor, so starting a figure takes no extra clicks
    const blank = model.kind === 'figure' && !model.parts && model.steps.length === 0;
    if (blank && !this.editor && !this.autoOpened) {
      this.autoOpened = true;
      this.openEditor();
    }
    const o = this.options(model);
    if (this.editor instanceof RoutineEditor) this.editor.showModel(model);

    this.player?.destroy();
    this.player = null;
    const el = this.containerEl;
    this.holdHeight(el);
    el.empty();
    el.addClass('stepnote-block');
    const colors: [string, string][] = [
      ['--sn-lf', s.lfColor],
      ['--sn-rf', s.rfColor],
      ['--sn-accent', s.accentColor],
      ['--sn-path', s.pathColor],
      ['--sn-weight', s.weightColor],
    ];
    // an empty value removes the property, so the theme's default applies
    el.setCssProps(Object.fromEntries(colors.map(([prop, val]) => [prop, val || ''])));

    this.bar = undefined;
    // while the editor only asks for a dance there is nothing to lay out yet, so no toolbar
    const choosing = this.editor instanceof StepEditor && this.editor.choosingDance;
    this.choosing = choosing;
    if (s.showToolbar && !choosing && (model.kind === 'routine' || model.steps.length || this.editor || blank)) {
      this.bar = buildToolbar(model, o, {
        layout: (l) => {
          // set first, so a final live save passes the new layout on to the re-rendered block
          const prev = this.localLayout;
          this.localLayout = l;
          void this.closeEditor().then((closed) => {
            if (closed) this.rerender();
            else this.localLayout = prev;
          });
        },
        toggle: (key, on) => {
          this.localViz[key] = on;
          this.rerender();
        },
        partner: (p) => {
          this.localPartner = p;
          this.rerender();
        },
        menuOpen: this.menuOpen,
        menu: (open, redraw = true) => {
          this.menuOpen = open;
          if (redraw) this.rerender();
        },
        // a pattern's steps come from other notes, so the step editor would only see part of it
        edit:
          model.kind === 'figure' && model.parts && !this.editor
            ? undefined
            : () => {
                if (this.editor) {
                  void this.closeEditor().then((closed) => {
                    if (closed) this.rerender();
                  });
                  return;
                }
                this.openEditor();
                this.rerender();
              },
        editing: !!this.editor,
      });
      el.appendChild(this.bar);
    }
    if (this.editor) {
      el.appendChild(this.editor.el);
      this.editor.canvas.empty();
      this.host = this.editor.canvas.createDiv({ cls: 'sn-host' });
    } else this.host = el.createDiv({ cls: 'sn-host' });
    this.mountBody(model, o);
  }

  private mountBody(model: Model, o: RenderOptions): void {
    const s = this.plugin.settings;
    if (!this.host) return;
    mount(renderModel(model, o), this.host);
    this.player = mountPlayer(this.host, model, { speed: s.speed, sound: s.metronome, bar: this.bar, resume: this.resume ?? undefined });
    this.resume = null;
  }

  /**
   * Keep an element at its current height while it is rebuilt, until the next frame. Emptying
   * it would otherwise let the note get shorter for a moment, and a short note scrolled near
   * its end then jumps.
   */
  private holdHeight(el: HTMLElement): void {
    const h = el.offsetHeight;
    if (!h) return;
    el.setCssProps({ '--sn-hold-height': `${h}px` });
    el.addClass('sn-hold-height');
    window.requestAnimationFrame(() => el.removeClass('sn-hold-height'));
  }

  /** Redraw just the figure under the editor, leaving the editor's fields (and focus) alone. */
  private async drawBody(): Promise<void> {
    if (!this.editor || !this.host) return;
    const model = await this.buildModel(this.editor.src);
    if (this.editor instanceof RoutineEditor) this.editor.showModel(model);
    this.resume = this.player?.state() ?? null;
    this.player?.destroy();
    this.player = null;
    this.holdHeight(this.host);
    this.host.empty();
    this.mountBody(model, this.options(model));
  }
}

export default class StepnotePlugin extends Plugin {
  settings: StepnoteSettings = { ...DEFAULT_SETTINGS };
  library!: FigureLibrary;
  blocks = new Set<StepnoteBlock>();
  /** Editors and view state waiting for the block a save re-renders, by note path. */
  private handoffs = new Map<string, Handoff[]>();
  /** Which block drives each open editor. */
  editorOwner = new WeakMap<BlockEditor, StepnoteBlock>();

  addHandoff(path: string, h: Handoff): void {
    const now = Date.now();
    const list = (this.handoffs.get(path) ?? []).filter((x) => !x.taken && now - x.at < 10000);
    list.push(h);
    this.handoffs.set(path, list);
  }

  dropHandoff(path: string, h: Handoff): void {
    const list = (this.handoffs.get(path) ?? []).filter((x) => x !== h);
    if (list.length) this.handoffs.set(path, list);
    else this.handoffs.delete(path);
  }

  /** The newest hand-off for this note whose text matches the block's. */
  takeHandoff(path: string, src: string): Handoff | null {
    const list = this.handoffs.get(path);
    if (!list) return null;
    const now = Date.now();
    for (let i = list.length - 1; i >= 0; i--) {
      const h = list[i];
      if (!h.taken && h.src === src && now - h.at < 10000) {
        h.taken = true;
        this.dropHandoff(path, h);
        return h;
      }
    }
    return null;
  }
  private rerenderTimer = 0;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.library = new FigureLibrary(this.app);

    this.registerMarkdownCodeBlockProcessor('stepnote', (src, el, ctx) => {
      ctx.addChild(new StepnoteBlock(el, src, this, ctx));
    });

    const inv = (f: Parameters<FigureLibrary['invalidate']>[0]) => {
      window.clearTimeout(this.rerenderTimer);
      this.rerenderTimer = window.setTimeout(() => this.library.invalidate(f), 600);
    };
    this.registerEvent(this.app.vault.on('modify', inv));
    this.registerEvent(this.app.vault.on('delete', inv));
    this.registerEvent(this.app.vault.on('rename', inv));

    this.addCommand({
      id: 'insert-figure',
      name: 'Insert figure template',
      editorCallback: (editor: Editor) => editor.replaceSelection(FIGURE_TEMPLATE),
    });
    this.addCommand({
      id: 'insert-pattern',
      name: 'Insert pattern template',
      editorCallback: (editor: Editor) => editor.replaceSelection(PATTERN_TEMPLATE),
    });
    this.addCommand({
      id: 'insert-routine',
      name: 'Insert routine template',
      editorCallback: (editor: Editor) => editor.replaceSelection(ROUTINE_TEMPLATE),
    });
    // One "Insert basic" command per dance, as starter examples
    for (const b of BASICS) {
      this.addCommand({
        id: `insert-basic-${b.dance}`,
        name: `Insert basic: ${b.title}`,
        editorCallback: (editor: Editor) => editor.replaceSelection(basicBlock(b)),
      });
    }
    this.addCommand({
      id: 'cycle-layout',
      name: 'Cycle step positioning (movement / by panel / in place)',
      callback: async () => {
        const order: Layout[] = ['progression', 'panels', 'in-place'];
        this.settings.layout = order[(order.indexOf(this.settings.layout) + 1) % order.length];
        await this.saveSettings();
      },
    });

    this.addSettingTab(new StepnoteSettingTab(this.app, this));
  }

  onunload(): void {
    window.clearTimeout(this.rerenderTimer);
  }

  async loadSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...((await this.loadData()) as Partial<StepnoteSettings>) };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.blocks.forEach((b) => void b.render());
  }
}
