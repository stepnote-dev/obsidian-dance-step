import type { Layout, PartnerView, ShowPart } from '@stepnote/core';
import { type App, type ColorComponent, PluginSettingTab, type SettingDefinition, type SettingDefinitionItem } from 'obsidian';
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

type ToggleKey = { [K in keyof StepnoteSettings]: StepnoteSettings[K] extends boolean ? K : never }[keyof StepnoteSettings];
type ColorKey = 'lfColor' | 'rfColor' | 'accentColor' | 'pathColor' | 'weightColor';

export class StepnoteSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private plugin: StepnotePlugin,
  ) {
    super(app, plugin);
  }

  getControlValue(key: string): unknown {
    const s = this.plugin.settings;
    // dropdowns hold strings; speed is stored as a number
    if (key === 'speed') return String(s.speed);
    return s[key as keyof StepnoteSettings];
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    Object.assign(this.plugin.settings, { [key]: key === 'speed' ? parseFloat(String(value)) : value });
    await this.plugin.saveSettings();
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const toggle = (name: string, desc: string, key: ToggleKey): SettingDefinition => ({ name, desc, control: { type: 'toggle', key } });
    return [
      {
        type: 'group',
        heading: 'Layout',
        items: [
          {
            name: 'Step positioning',
            desc: 'Movement (absolute) draws every step where it lands on the floor, so you see the figure travel. Movement by panel splits that drawing at each | marker. In place (relative) draws each step on its own, from the dancer’s point of view, with travel removed.',
            control: { type: 'dropdown', key: 'layout', options: { ...LAYOUT_LABELS } },
          },
          {
            name: 'Partner',
            desc: 'Show the lead only, lead and follow side by side, or both overlaid in one drawing. The follow part is mirrored from the lead unless the block has a === follow section.',
            control: {
              type: 'dropdown',
              key: 'partner',
              options: { none: 'Lead only', follow: 'Follow only', split: 'Lead and follow, side by side', overlay: 'Lead and follow, overlaid' },
            },
          },
          toggle('Let blocks override', 'Use layout:, partner:, and show: lines inside a block when present.', 'honorHints'),
          toggle('Block toolbar', 'Show the playback controls and the mode and View menus above each figure. They change only that block.', 'showToolbar'),
          {
            name: 'Editor saving',
            desc: 'Live writes your changes into the note as you go, a moment after each one (Ctrl/Cmd+Z undoes them). Manual keeps them in the editor until you press Save.',
            control: { type: 'dropdown', key: 'editorSaving', options: { live: 'Live (save as you go)', manual: 'Manual (Save button)' } },
          },
        ],
      },
      {
        type: 'group',
        heading: 'Movement drawing',
        items: [
          { name: 'Scale', desc: 'Pixels per stride. Large figures shrink to fit.', control: { type: 'slider', key: 'scale', min: 40, max: 160, step: 4 } },
          toggle('Body path', 'Trace the midpoint between the feet as a dashed line.', 'showPath'),
          toggle('Weight line', 'Trace the body over the foot carrying the weight. Taps and points leave it still.', 'showWeight'),
          toggle('Travel arrows', 'Draw an arrow from where each foot was to where it lands.', 'showArrows'),
          toggle('Step numbers', 'Show step numbers inside the feet.', 'showNumbers'),
          toggle('Counts', 'Show the count each step lands on inside the feet.', 'showCounts'),
          toggle('Playback marker', 'Show the ball that moves from foot to foot (and along the body path) during playback.', 'showMarker'),
          toggle('Hold changes', 'Mark the steps where the hold, hand hold or arms change.', 'showHold'),
          toggle('Heel and toe shading', 'Shade the part of the foot that lands first.', 'showZones'),
          toggle('Natural footwork', 'Fill in heel/toe contacts from the dance when a step has no fw=.', 'naturalFootwork'),
        ],
      },
      {
        type: 'group',
        heading: 'Sections',
        items: [
          { name: 'Timeline', control: { type: 'toggle', key: 'showTimeline' } },
          { name: 'Step table', control: { type: 'toggle', key: 'showTable' } },
          { name: 'Warnings (errors are always shown)', control: { type: 'toggle', key: 'showDiagnostics' } },
        ],
      },
      {
        type: 'group',
        heading: 'Playback',
        items: [
          { name: 'Default speed', control: { type: 'dropdown', key: 'speed', options: { '0.25': '0.25×', '0.5': '0.5×', '0.75': '0.75×', '1': '1×' } } },
          { name: 'Metronome on by default', control: { type: 'toggle', key: 'metronome' } },
        ],
      },
      {
        type: 'group',
        heading: 'Colours',
        items: [
          this.color('Left foot', 'lfColor', '#2d6fb7'),
          this.color('Right foot', 'rfColor', '#a8641a'),
          this.color('Playback highlight', 'accentColor', '#0e6a78'),
          this.color('Body path and start markers', 'pathColor', '#586271'),
          this.color('Weight line', 'weightColor', '#8a4fc2'),
        ],
      },
    ];
  }

  /** A colour picker with a reset button; an empty value follows the theme. */
  private color(name: string, key: ColorKey, fallback: string): SettingDefinition {
    const desc = 'Leave at the default to follow your theme.';
    return {
      name,
      desc,
      render: (setting) => {
        const s = this.plugin.settings;
        let picker: ColorComponent | null = null;
        let resetting = false;
        setting
          .setName(name)
          .setDesc(desc)
          .addColorPicker((c) => {
            picker = c;
            c.setValue(s[key] || fallback).onChange(async (v) => {
              if (resetting) return;
              s[key] = v;
              await this.plugin.saveSettings();
            });
          })
          .addExtraButton((b) =>
            b
              .setIcon('reset')
              .setTooltip('Use default')
              .onClick(async () => {
                s[key] = '';
                await this.plugin.saveSettings();
                resetting = true;
                picker?.setValue(fallback);
                resetting = false;
              }),
          );
      },
    };
  }
}
