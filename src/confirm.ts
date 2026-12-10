import { type App, Modal, Setting } from 'obsidian';

/** Ask a yes/no question in an Obsidian modal. Resolves false when the modal is dismissed. */
export function confirmModal(app: App, opts: { title: string; message: string; confirm: string; cancel?: string }): Promise<boolean> {
  return new Promise((resolve) => {
    let answer = false;
    const modal = new (class extends Modal {
      onOpen(): void {
        this.setTitle(opts.title);
        this.contentEl.createEl('p', { text: opts.message });
        new Setting(this.contentEl)
          .addButton((b) =>
            b.setButtonText(opts.cancel ?? 'Cancel').onClick(() => {
              this.close();
            }),
          )
          .addButton((b) =>
            b
              .setButtonText(opts.confirm)
              .setDestructive()
              .setCta()
              .onClick(() => {
                answer = true;
                this.close();
              }),
          );
      }
      onClose(): void {
        this.contentEl.empty();
        resolve(answer);
      }
    })(app);
    modal.open();
  });
}
