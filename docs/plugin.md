# Using the plugin

## Adding a figure

1. Open a note and run the command **Dance Step: Insert figure template**
   (or type a ```` ```stepnote ```` fence yourself).
2. Edit the steps. The drawing updates when you leave the block (Live Preview) or switch to
   Reading view.

### Starting from a basic

To see a working example for your dance, open the command palette, type **basic**, and pick
one of the **Dance Step: Insert basic: …** commands. Each inserts a short beginner figure
(the lead's part) that you can play, explore with the toolbar, and edit:

- Insert basic: Waltz (box step)
- Insert basic: Tango (basic)
- Insert basic: Viennese waltz (change steps)
- Insert basic: Foxtrot (basic)
- Insert basic: Quickstep (quarter turn to right)
- Insert basic: Cha-cha (basic)
- Insert basic: Samba (basic movement)
- Insert basic: Rumba (basic movement)
- Insert basic: Paso doble (basic movement)
- Insert basic: Jive (basic in place)
- Insert basic: Bolero (basic)
- Insert basic: Mambo (basic on 2)
- Insert basic: East Coast swing (triple-step basic)
- Insert basic: West Coast swing (sugar push)
- Insert basic: Salsa (basic on 1)
- Insert basic: Bachata (side basic)
- Insert basic: Hustle (basic)
- Insert basic: Country two step (basic)
- Insert basic: Line dance (vine left)

## The block toolbar

Above each figure is a left-aligned toolbar: the playback controls ([below](#playback)), then
two menus. Click a menu to open it; click outside it or press Esc to close it.

The first menu picks the mode. It shows the current mode's name, for example **Movement**:

| Mode | Shows |
|---|---|
| **Movement** | The whole figure as it travels: each foot drawn where it lands, an arrow from where it was, and a dashed line for the body's path. |
| **By panel** | The same, one drawing per `|` panel. Only shown when the figure has panels. |
| **In place** | One card per step, from the dancer's own view: facing up, centred on the standing foot (solid), with the moving foot's old spot dashed. |

| **Edit** | The [editor](#the-editor). The menu then reads **Editing**; pick a layout to stop editing. |

Picking a mode closes the menu.

The **View** menu holds the display options. It stays open while you tick options, so you
can try several.

- **Steps for** (only when the figure has a follow part, written after `=== follow` or
  worked out for a couple dance):
  - **Lead** draws only the lead's steps.
  - **Follow** draws only the follow's steps, turned so the follow faces up. This works in
    every layout.
  - **Both** draws both on one floor, with the follow lighter and numbered in italics. If
    the block or your settings use the side-by-side view, Both keeps that instead.
- **Layers** turns each drawing layer on and off (see the list below). Body path and Weight
  line are left out in the in-place layout, which doesn't draw them.

Hover a button or menu item to see what it does. Icons are from [Lucide](https://lucide.dev),
the set Obsidian uses.

| Icon | Layer | Shows |
|---|---|---|
| route | **Path** | The body path: a dashed line through the midpoint between the feet. |
| weight | **Weight** | The weight line: follows the foot carrying the weight, numbered by the step that moves it. Taps leave it still. |
| arrow | **Arrows** | Each foot's travel. |
| # | **Numbers** | Step numbers inside the feet. |
| music note | **Counts** | The count each step lands on, inside the feet. |
| half-filled circle | **Heel/toe** | Which part of the foot lands first. |
| circle with a dot | **Marker** | The ball that moves from foot to foot during playback (and along the body path). |
| handshake | **Hold changes** | A label at each step where the hold, hand hold or arms change. |

The mode and View menus change only that block, until the note
re-renders. To fix a block's layers, add `draw:` (the exact layers) or `hide:` (layers to
leave out) to its header, e.g. `draw: weight, arrows` or `hide: path`. To change the default, use
settings. To fix a block's view permanently, add `layout: in-place` (or `progression`,
`panels`) to its header.

## Reading a drawing

- **Blue** is the left foot, **amber** the right. The big number is the step, the small one
  the count.
- **Dashed outline:** start position (movement views) or a tap with no weight.
- **Heavy outline:** a replace (`ip`).
- **Darker shading** inside a foot: the part that lands first (heel or toe).
- **45°R** beside a foot: the body turns that much (right or left) on this step.
- **Dashed line through the middle:** the body path, the midpoint between the feet after
  each step. Toggle it with **Path** or `hide: path`.
- **Purple dotted line** (when **Weight** is on): where the weight is, over the
  weight-bearing foot after each step. The small numbered circle on each stretch is the step
  that moves the weight there. Taps don't move it, so they have no number on the line.
- **"facing ↑"** in the corner: the direction the dancer faces at the start.
- Where several steps land on one spot, their numbers are joined: `2·4`.

## The editor

Choose **Edit** in the toolbar's mode menu to open the editor. Pick a layout in the same menu to close it.

The editor has two modes, switched with **Add** / **Edit** at the left of its bar (or the
**M** key):

- **Add** shows dashed feet for the next step. Clicking an existing step makes it the place
  new steps go after.
- **Edit** hides the dashed feet, so clicking a step opens its details in the sidebar.

The editor opens in Edit for a figure that has steps, and in Add for an empty one.

**Adding steps** (Add mode). Dashed feet appear around the drawing, one for each direction the next
step could go: forward, back, side, close, the diagonals and the crosses. Each sits where
that step would land. Click one to add the step, and new dashed feet appear from there, so
you build the figure one step at a time on the floor plan.

- The foot is chosen for you: the free foot after the previous step. After a tap (no
  weight) the same foot moves again. Click **Next LF ⇆** in the bar (or press **F**) to use
  the other foot for the next step.
- The size menu in the bar sets the size of new steps. **In place** and **∠ Add** (any angle)
  cover moves that have no dashed foot.
- New steps go after the selected step, so select a step in the middle to insert there.
- Keyboard, with the drawing focused: **M** switches mode; in Add mode **Q W E / A D / Z X C** add the step in that direction
  as seen from the dancer (the keys are shown on the dashed feet), **S** steps in place, **F**
  swaps the foot, **←/→** move the selection, **Delete** removes the selected step,
  **Ctrl/Cmd+Z** undoes and **Ctrl/Cmd+Shift+Z** redoes, **Esc** closes the sidebar.

**Editing a step** (Edit mode). Click a step (on the drawing, the timeline or the table) to open the
sidebar with its details:
- foot, direction (or an exact angle), size and count;
- the flags: no weight (tap), CBM, CBMP and pivot;
- under "Turn, alignment, footwork…": turn, align, footwork, rise and fall, sway,
  hold (a held count), beats and a note;
- under "Hold and arms": the position from this step (**Keep** writes nothing; any other
  choice writes `pos=`), the hand hold, and the left and right arm. The section says what
  the hold is before the step and which step set it, so you only write changes.

The sidebar can also start a new panel at the step, move it earlier or later, and delete
it. Click the step again, or press Esc, to close the sidebar.

**Figure info** (the sliders button) edits the header: name, dance, timing, tempo, default
step size, starting weight, starting and ending alignment, starting hold and hand hold, level, notes, and the block's
layout and partner view. Each field has a short explanation. **Stepnote text** (the `<>`
button) shows the text the editor writes, which is a good way to learn the notation, and you
can edit it there too.

**Editing a routine.** A routine block's mode menu has **Edit** too. A routine is a list of
figures, so its editor works on that list: the floor plan stays on the left and redraws as you
change things, and the figures are listed on the right.
- **Add a figure:** type in the search box to find figures and patterns in your vault (ones
  for the routine's dance come first) and click one, or type any link (`Note#Heading`) and
  press Enter. It goes after the selected figure, or at the end.
- **Reorder:** drag a figure by its handle, use the ↑ ↓ buttons, or press Alt+↑/↓.
- **Repeat:** the × box is how many times it's danced in a row (written `x2`, `x3`).
- **Select:** click a figure in the list or on the floor plan. Its steps are highlighted on
  the floor and the rest fade, and you can change what it links to.
- **Remove:** the bin button, or Delete.
- Each figure shows its steps and bars, and a figure that can't be found is marked in red.
  **Routine info** edits the name, dance, room, stride, start and tempo.

**Saving.** By default the editor saves as you go (the **Editor saving** setting):

- **Live** (default): each change is written into the note about a second after you make it.
  It waits while you're typing in a text field, and writes once you leave the field. The
  bar shows *Saving…* and then *Saved*. Undo (Ctrl/Cmd+Z) works across saves. Closing
  the editor, or the note, writes anything still pending.
- **Manual:** nothing changes in your note until you press **Save**. **Revert** goes back to
  the last saved version. Picking a layout in the mode menu closes the editor, and asks
  first if you have unsaved changes.

Either way, the editor only writes if the block in the note still holds what it last saved.
If the block was changed some other way (in source mode, or by sync), it stops and says *Not
saved*, and you can copy your work from **Stepnote text**. The editor only rewrites the lines it changes: comments, spacing elsewhere, and a
`=== follow` section are kept as they are. While editing, the drawing shows the lead's
part in the movement layout.

## Playback

The first group in the toolbar plays the figure: **Play/Pause**, **previous** and **next**
step, **Reset**, the speed (click to cycle 0.25×, 0.5×, 0.75×, 1×), and the **metronome**
toggle. The current bar, count and step show at the end of the toolbar. Steps light up in time with the dance's tempo; heel and toe shading fill
as each part of the foot lands; in the timeline the contact chips light up.

A marker shows where the weight is, and a second marker (when **Path** is on) glides along
the body path the same way, lighting the node it ends on. It glides from the standing foot to the new foot during
each step, easing off one foot and settling onto the other. The weight arrives when the foot
has fully landed (its last heel or toe contact), or 60% of the way through the step if that
is later. It stays put on taps. With **Weight** on, the full weight line fades during
playback and only the current transfer is drawn, with its step number. Only one block
plays at a time, and playback pauses when you switch away.

## Settings

**Settings → Dance Step**

| Setting | Default | What it does |
|---|---|---|
| Step positioning | Movement (absolute) | The default layout: absolute movement, movement by panel, or in place (relative). |
| Partner | Lead only | Lead only, follow only, lead and follow side by side, or overlaid. |
| Let blocks override | on | Honour `layout:`, `partner:`, and `show:` lines in blocks. |
| Block toolbar | on | Show the playback controls and the mode and View menus above figures. |
| Editor saving | Live | Live writes editor changes into the note as you go; Manual waits for the Save button. |
| Scale | 96 | Pixels per stride. Big figures shrink to fit the note. |
| Body path | on | The dashed line between the feet. |
| Weight line | off | The line over the weight-bearing foot. |
| Step numbers | on | Step numbers inside the feet. |
| Counts | on | Counts inside the feet. |
| Playback marker | on | The ball that moves during playback. |
| Travel arrows | on | Arrows from each foot's previous spot. |
| Heel and toe shading | on | Contact shading inside the feet. |
| Natural footwork | on | Fill in heel/toe defaults when a step has no `fw=`. |
| Timeline / Step table / Warnings | on / off / off | Which sections appear under the drawing. Errors always show. |
| Default speed, Metronome | 0.5×, off | Playback defaults. |
| Left foot / Right foot colour | theme | Override the foot colours (outline, fill, and text are derived from each). |
| Playback highlight | theme accent | Active-step halo, weight dot, and timeline outline. |
| Body path and start markers | muted text | The dashed body path and the facing indicator. |
| Weight line | purple | The weight line and its dots. |

The command **Cycle step positioning** switches the default layout for every block, which is
handy as a hotkey.

## Organising a vault

One figure per note works best: the note can hold video links, teacher notes, and practice
logs, and routines can link to it by name.

```
Dance/
  Figures/Waltz/Waltz box.md
  Figures/Waltz/Natural turn.md
  Routines/Waltz bronze.md
```

A figure note:

````markdown
---
type: figure
dance: waltz
level: Bronze
enter: DW
exit: DW
aliases: [Box step]
---
# Waltz box

```stepnote
figure: Waltz box
dance: waltz
1 LF fwd   1
2 RF side  2
3 LF close 3
4 RF back  1
5 LF side  2
6 RF close 3
```

## Cues
- Heel lead on 1, rise through 2, lower at the end of 3.
````

A routine finds figures by their `figure:` name, the note's file name (when it holds one
figure), or a front-matter alias, anywhere in the vault:

````markdown
```stepnote
routine: Waltz bronze
dance: waltz
room: 14x9
start: 1,1 DW
---
[[Waltz box]] x2
[[Box step]]
```
````

Notes that collect several figures work too. Put each under its own heading and link it
with `[[Note#Heading]]`; a link inside the same note can be just `[[#Heading]]`. Obsidian
resolves the note part, so folder paths and same-named notes behave as they do for ordinary
links:

````markdown
# Waltz turns

## Natural turn

```stepnote
figure: Natural turn
dance: waltz
1 RF fwd   1 turn=1/8R
2 LF side  2 turn=1/8R
3 RF close 3
```

## Reverse turn

```stepnote
figure: Reverse turn
dance: waltz
1 LF fwd   1 turn=1/8L
2 RF side  2 turn=1/8L
3 LF close 3
```
````

```text
[[Waltz turns#Natural turn]]
```

A pattern (`pattern:` header) joins linked figures into one figure; a routine can link
patterns as well as figures. The **Insert pattern template** command starts one. Blocks that
link other notes redraw when those notes change.

Front matter also makes figures searchable with Dataview or Bases:

````markdown
```dataview
TABLE level, enter, exit
WHERE type = "figure" AND dance = "waltz"
```
````

The [`examples/vault`](../examples/vault) folder has notes to start from.

## Troubleshooting

| You see | Try |
|---|---|
| The block shows as plain code | Check the fence says `stepnote` and the plugin is on. |
| `SN060` (foot already carries weight) | An earlier step needs `noweight`, or a foot is wrong. |
| `SN082` in a routine or pattern (figure not found) | Check the name matches `figure:`, the note name, or an alias; for `[[Note#Heading]]`, that a stepnote block sits under that heading. |
| `SN088` (link matches several blocks) | Link the one you mean by heading, `[[Note#Heading]]`, or give each block its own heading. |
| Routine path leaves the room | Move `start:`, make `room:` bigger, or add a corner figure. |
| Figure is tiny | Raise **Scale** in settings; very large figures are shrunk to fit. |
