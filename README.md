# Dance Step for Obsidian

Write dance figures as plain text and see them as footprint diagrams that move across the
floor, step-by-step views, timelines, animations, and floor plans.

```stepnote
figure: Waltz box
dance: waltz
timing: 1 2 3
---
| Forward half
1 LF fwd   1
2 RF side  2
3 LF close 3
| Back half
4 RF back  1
5 LF side  2
6 RF close 3
```

The notation is **Stepnote**, an open specification that lives in its own repository,
[stepnote-spec](https://github.com/stepnote-dev/stepnote-spec). Parsing, drawing, playback and
the editors come from [@stepnote/core](https://github.com/stepnote-dev/stepnote-js), the
JavaScript implementation; this repository is the Obsidian plugin around it.

![A paso doble mid-playback: the active step glows, and the timeline follows the beat](docs/images/playback.png)

| | |
|---|---|
| ![A tango routine drawn as a floor plan, one lap of the room](docs/images/floor-plan.png) | ![Samba voltas travelling across the floor, with weight and body path](docs/images/movement.png) |
| **Floor plans** for routines built from linked figure notes | **Movement** view with weight, body path and holds |
| ![Rumba fan and hockey stick as step-by-step cards](docs/images/in-place.png) | |
| **In place** cards: one panel per step | |

## What you get

- **Movement view (absolute).** Every step drawn where it lands, with an arrow for each
  foot's travel and a dashed line for the body's path. See how a figure actually moves.
- **In-place view (relative).** One small diagram per step from the dancer's own point of
  view, centred on the standing foot, with travel removed. See what each step *is*.
- **Movement by panel.** The movement view split at each `|` phrase, for figures that
  double back over themselves.
- **Any direction, any size.** Named directions (`fwd`, `side`, `fs`, `xb`, …), any angle
  (`45deg`, `-110deg`, `1/8R`), and sizes from `tiny` rhythm steps to `reaching` travel.
- **Timing and footwork.** Counts, slows and quicks, `&` and `a`, held counts; heel/toe/ball
  contacts that fill in during playback.
- **Holds and arms.** Closed, promenade, outside partner and more, plus hand holds and free
  arms, written only where they change and marked on the drawing, timeline and table.
- **Lead and follow.** The follow's part mirrored automatically, or written out, shown side
  by side or overlaid.
- **Patterns and routines.** Link figures from anywhere in your vault, by name or by heading
  (`[[Waltz turns#Natural turn]]`). Join them into a pattern that plays as one figure, or
  draw them around a room as a routine, with checks for alignment and walls.
- **Editors.** Place steps by clicking on the drawing, and build routines by adding,
  dragging and repeating figures while the floor plan redraws.
- **Helpful errors.** Every problem has a code, a line number, and usually a "did you mean".

## Install

Until the plugin is in the community directory:

1. Build it (below), or download `main.js`, `manifest.json`, and `styles.css` from a release.
2. Copy the three files to `<your vault>/.obsidian/plugins/dance-step/`.
3. In Obsidian, open **Settings → Community plugins**, turn on **Dance Step**.

Requires Obsidian 1.13 or later.

### What the plugin reads and writes

- **Your notes.** To resolve links between figures (`[[Waltz turns#Natural turn]]`), the
  plugin lists the Markdown notes in your vault and reads the ones that contain a `stepnote`
  block. It reads nothing else, and nothing leaves your device.
- **Its own blocks.** The editor writes changes back only between the fences of the block
  you are editing.
- No network access, no clipboard access, no telemetry.

## Use

Put a fenced code block with the language `stepnote` in any note. The
[syntax guide](https://github.com/stepnote-dev/stepnote-js/blob/main/docs/syntax.md) walks
through everything, and [examples](https://github.com/stepnote-dev/stepnote-js/blob/main/docs/examples.md)
has figures from waltz to line dance.
[Using the plugin](docs/plugin.md) covers settings, commands, and organising a vault.

## Develop

The plugin is built on [@stepnote/core](https://github.com/stepnote-dev/stepnote-js) from
npm. Changes to the notation, drawing, playback or editors go there. To try library changes
here before they are released, link a checkout of it:

```bash
npm install --no-save ../stepnote-js
```

```bash
npm install
```

```bash
npm run dev        # rebuild main.js on change
```

```bash
npm test           # every example in the plugin docs and the sample vault
```

```bash
npm run build      # type-check, produce a minified main.js, and copy the library's styles.css
```

```bash
npm run lint       # Biome lint; lint:fix applies safe fixes
```

```bash
npm run format     # Biome formatter; npm run check runs lint, format and import order together
```

Layout:

```
src/main.ts     code block processor, commands, saving editor changes into the note
src/settings.ts settings tab
src/library.ts  feeds vault notes to the library's NoteLibrary for links between figures
src/confirm.ts  yes/no modal
docs/           plugin documentation
examples/vault  sample notes you can copy into a vault
```

To link the build into a test vault while developing:

```bash
ln -s "$PWD" "<your vault>/.obsidian/plugins/dance-step"
```

To release, set the new version in `manifest.json` and `package.json`, add it to
`versions.json` with its minimum Obsidian version, commit, then push a tag equal to the
version (no `v` prefix):

```bash
git tag -a 0.2.1 -m 0.2.1 && git push origin 0.2.1
```

The release workflow checks the versions match, builds, and opens a draft release with
`main.js`, `manifest.json`, and `styles.css` attached. Add notes and publish it.

## Roadmap

- Rigid-couple model for turning figures.
- Drawing the couple in hold (frames, not only markers); rise and fall strip.
- Export as SVG or PNG.

## License

[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only). The
[Stepnote specification](https://github.com/stepnote-dev/stepnote-spec) is under the same license.

Toolbar icons are from [Lucide](https://lucide.dev) (ISC licence).
