import { type App, PluginSettingTab, Setting } from 'obsidian';
import type { Layout, PartnerView, ShowPart } from './core/types';
import type StepnotePlugin from './main';

export interface StepnoteSettings {
  layout: Layout;
  partner: PartnerView;
  showTimeline: boolean;
  showTable: boolean;
  showDiagnostics: boolean;
  honorHints: boolean;
  showToolbar: boolean;
  /** live: the editor writes changes to the note as you go; manual: only when you press Save. */
  editorSaving: 'live' | 'manual';
  scale: number;
  showPath: boolean;
  showArrows: boolean;
  showZones: boolean;
  showWeight: boolean;
  showNumbers: boolean;
  showCounts: boolean;
  showMarker: boolean;
  showHold: boolean;
  naturalFootwork: boolean;
  speed: number;
  metronome: boolean;
  lfColor: string;
  rfColor: string;
  accentColor: string;
  pathColor: string;
  weightColor: string;
}

export const DEFAULT_SETTINGS: StepnoteSettings = {
  layout: 'progression',
  partner: 'none',
  showTimeline: true,
  showTable: false,
  showDiagnostics: false,
  honorHints: true,
  showToolbar: true,
  editorSaving: 'live',
  scale: 96,
  showPath: true,
  showArrows: true,
  showZones: true,
  showWeight: false,
  showNumbers: true,
  showCounts: true,
  showMarker: true,
  showHold: true,
  naturalFootwork: true,
  speed: 0.5,
  metronome: false,
  lfColor: '',
  rfColor: '',
  accentColor: '',
  pathColor: '',
  weightColor: '',
};

export const LAYOUT_LABELS: Record<Layout, string> = {
  progression: 'Movement (absolute)',
  panels: 'Movement by panel',
  'in-place': 'In place (relative)',
};

export function showParts(s: StepnoteSettings): ShowPart[] {
  const out: ShowPart[] = ['figure'];
  if (s.showTimeline) out.push('timeline');
  if (s.showTable) out.push('table');
  if (s.showDiagnostics) out.push('diag');
  return out;
}

export class StepnoteSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private plugin: StepnotePlugin,
  ) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;
    const save = async () => {
      await this.plugin.saveSettings();
    };

    new Setting(containerEl).setName('Layout').setHeading();

    new Setting(containerEl)
      .setName('Step positioning')
      .setDesc(
        'Movement (absolute) draws every step where it lands on the floor, so you see the figure travel. Movement by panel splits that drawing at each | marker. In place (relative) draws each step on its own, from the dancer’s point of view, with travel removed.',
      )
      .addDropdown((d) => {
        (Object.keys(LAYOUT_LABELS) as Layout[]).forEach((k) => {
          d.addOption(k, LAYOUT_LABELS[k]);
        });
        d.setValue(s.layout).onChange(async (v) => {
          s.layout = v as Layout;
          await save();
        });
      });

    new Setting(containerEl)
      .setName('Partner')
      .setDesc(
        'Show the lead only, lead and follow side by side, or both overlaid in one drawing. The follow part is mirrored from the lead unless the block has a === follow section.',
      )
      .addDropdown((d) =>
        d
          .addOptions({ none: 'Lead only', follow: 'Follow only', split: 'Lead and follow, side by side', overlay: 'Lead and follow, overlaid' })
          .setValue(s.partner)
          .onChange(async (v) => {
            s.partner = v as PartnerView;
            await save();
          }),
      );

    new Setting(containerEl)
      .setName('Let blocks override')
      .setDesc('Use layout:, partner:, and show: lines inside a block when present.')
      .addToggle((t) =>
        t.setValue(s.honorHints).onChange(async (v) => {
          s.honorHints = v;
          await save();
        }),
      );

    new Setting(containerEl)
      .setName('Block toolbar')
      .setDesc('Show the playback controls and the mode and View menus above each figure. They change only that block.')
      .addToggle((t) =>
        t.setValue(s.showToolbar).onChange(async (v) => {
          s.showToolbar = v;
          await save();
        }),
      );

    new Setting(containerEl)
      .setName('Editor saving')
      .setDesc(
        'Live writes your changes into the note as you go, a moment after each one (Ctrl/Cmd+Z undoes them). Manual keeps them in the editor until you press Save.',
      )
      .addDropdown((d) =>
        d
          .addOptions({ live: 'Live (save as you go)', manual: 'Manual (Save button)' })
          .setValue(s.editorSaving)
          .onChange(async (v) => {
            s.editorSaving = v as StepnoteSettings['editorSaving'];
            await save();
          }),
      );

    new Setting(containerEl).setName('Movement drawing').setHeading();

    new Setting(containerEl)
      .setName('Scale')
      .setDesc('Pixels per stride. Large figures shrink to fit.')
      .addSlider((sl) =>
        sl
          .setLimits(40, 160, 4)
          .setValue(s.scale)
          .setDynamicTooltip()
          .onChange(async (v) => {
            s.scale = v;
            await save();
          }),
      );

    const toggle = (
      name: string,
      desc: string,
      key: 'showPath' | 'showWeight' | 'showArrows' | 'showNumbers' | 'showCounts' | 'showZones' | 'showMarker' | 'showHold' | 'naturalFootwork',
    ) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc(desc)
        .addToggle((t) =>
          t.setValue(s[key]).onChange(async (v) => {
            s[key] = v;
            await save();
          }),
        );
    toggle('Body path', 'Trace the midpoint between the feet as a dashed line.', 'showPath');
    toggle('Weight line', 'Trace the body over the foot carrying the weight. Taps and points leave it still.', 'showWeight');
    toggle('Travel arrows', 'Draw an arrow from where each foot was to where it lands.', 'showArrows');
    toggle('Step numbers', 'Show step numbers inside the feet.', 'showNumbers');
    toggle('Counts', 'Show the count each step lands on inside the feet.', 'showCounts');
    toggle('Playback marker', 'Show the ball that moves from foot to foot (and along the body path) during playback.', 'showMarker');
    toggle('Hold changes', 'Mark the steps where the hold, hand hold or arms change.', 'showHold');
    toggle('Heel and toe shading', 'Shade the part of the foot that lands first.', 'showZones');
    toggle('Natural footwork', 'Fill in heel/toe contacts from the dance when a step has no fw=.', 'naturalFootwork');

    new Setting(containerEl).setName('Sections').setHeading();
    const sect = (name: string, key: 'showTimeline' | 'showTable' | 'showDiagnostics') =>
      new Setting(containerEl).setName(name).addToggle((t) =>
        t.setValue(s[key]).onChange(async (v) => {
          s[key] = v;
          await save();
        }),
      );
    sect('Timeline', 'showTimeline');
    sect('Step table', 'showTable');
    sect('Warnings (errors are always shown)', 'showDiagnostics');

    new Setting(containerEl).setName('Playback').setHeading();
    new Setting(containerEl).setName('Default speed').addDropdown((d) =>
      d
        .addOptions({ '0.25': '0.25×', '0.5': '0.5×', '0.75': '0.75×', '1': '1×' })
        .setValue(String(s.speed))
        .onChange(async (v) => {
          s.speed = parseFloat(v);
          await save();
        }),
    );
    new Setting(containerEl).setName('Metronome on by default').addToggle((t) =>
      t.setValue(s.metronome).onChange(async (v) => {
        s.metronome = v;
        await save();
      }),
    );

    new Setting(containerEl).setName('Colours').setHeading();
    const color = (name: string, key: 'lfColor' | 'rfColor' | 'accentColor' | 'pathColor' | 'weightColor', fallback: string) =>
      new Setting(containerEl)
        .setName(name)
        .setDesc('Leave at the default to follow your theme.')
        .addColorPicker((c) =>
          c.setValue(s[key] || fallback).onChange(async (v) => {
            s[key] = v;
            await save();
          }),
        )
        .addExtraButton((b) =>
          b
            .setIcon('reset')
            .setTooltip('Use default')
            .onClick(async () => {
              s[key] = '';
              await save();
              this.display();
            }),
        );
    color('Left foot', 'lfColor', '#2d6fb7');
    color('Right foot', 'rfColor', '#a8641a');
    color('Playback highlight', 'accentColor', '#0e6a78');
    color('Body path and start markers', 'pathColor', '#586271');
    color('Weight line', 'weightColor', '#8a4fc2');
  }
}
