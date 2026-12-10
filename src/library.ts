import { type App, type TAbstractFile, TFile } from 'obsidian';
import { NoteLibrary } from './core/links';

export { extractBlocks } from './core/links';

/**
 * Obsidian adapter for the core NoteLibrary: feeds it the vault's notes that hold Stepnote
 * blocks, and lets Obsidian resolve link paths (folders, relative links, shortest paths).
 * All matching of names, headings and block ids lives in src/core/links.ts.
 * Rebuilt lazily after vault changes.
 */
export class FigureLibrary {
  private lib: NoteLibrary | null = null;
  private building: Promise<NoteLibrary> | null = null;
  private listeners = new Set<() => void>();

  constructor(private app: App) {}

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  invalidate(file?: TAbstractFile): void {
    if (file && !(file instanceof TFile && file.extension === 'md')) return;
    this.lib = null;
    this.listeners.forEach((fn) => {
      fn();
    });
  }

  async get(): Promise<NoteLibrary> {
    if (this.lib) return this.lib;
    if (!this.building) {
      this.building = this.build().then((l) => {
        this.lib = l;
        this.building = null;
        return l;
      });
    }
    return this.building;
  }

  private async build(): Promise<NoteLibrary> {
    const lib = new NoteLibrary([], {
      locate: (linkPath, from) => this.app.metadataCache.getFirstLinkpathDest(linkPath, from ?? '')?.path ?? null,
    });
    for (const file of this.app.vault.getMarkdownFiles()) {
      const cache = this.app.metadataCache.getFileCache(file);
      if (cache && !cache.sections?.some((s) => s.type === 'code')) continue;
      const text = await this.app.vault.cachedRead(file);
      if (!text.includes('stepnote')) continue;
      const fm = cache?.frontmatter;
      const aliases: string[] = Array.isArray(fm?.aliases) ? fm!.aliases : typeof fm?.aliases === 'string' ? [fm!.aliases] : [];
      lib.set({ path: file.path, name: file.basename, aliases, text });
    }
    return lib;
  }
}
