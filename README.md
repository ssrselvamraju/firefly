# Project Firefly

Project Firefly is a local-first projection mapping toolkit for turning ordinary rooms into animated stories. Milestone 1 is a dependency-free browser editor: calibrate a wall and shelf, save a private mapping, and rehearse a fictional 20-second butterfly story entirely offline.

## Start in under a minute

1. Download or clone this repository.
2. Open `index.html` in Chrome, Edge, Firefox, or Safari. No server or install is required.
3. Choose **Calibrate**, drag the four corners of each surface, then choose **Demo** and press **Play**.
4. Use **Save mapping** to keep your room calibration outside the repository.

For the projector, mirror or extend the laptop display, move the browser to the projector, and press **Fullscreen**. Press `B` at any time for black standby; press it again to return.

## What works

- Two independent draggable quadrilaterals (`wall` and `shelf`)
- Crossed-corner rejection, keyboard nudging, undo, reset, JSON save/load
- Normalized clockwise coordinates with schema and frame metadata
- 16:9, 16:10, and 4:3 frame presets with aspect-preserving black bars
- A shared 20-second timeline in mapped and flat-screen views
- Offline playback, restart, pause, scrub, black standby, and last-frame hold
- A portable AI workflow in [`skills/firefly/SKILL.md`](skills/firefly/SKILL.md)

## Controls

| Key | Action |
| --- | --- |
| `Space` | Play or pause |
| `R` | Restart the story |
| `B` | Toggle black standby |
| `F` | Toggle fullscreen |
| Arrow keys | Nudge the selected calibration corner by 1 px |
| `Shift` + arrow | Nudge by 10 px |
| `Ctrl/Cmd` + `Z` | Undo |
| `1` / `2` | Select wall / shelf |

## Privacy

Room photos, family media, and exported mappings are not part of this repository. Saved mappings use the `.firefly.json` extension, which is ignored by Git. The included demo is procedural and fictional—there are no personal assets or network requests.

## Verification

Run the dependency-free geometry and project-format tests with:

```sh
npm test
```

See [`docs/SETUP.md`](docs/SETUP.md) for projector setup and [`DEVELOPMENT_STATUS.md`](DEVELOPMENT_STATUS.md) for current scope, verification, and next steps.

## License

Apache-2.0. See [`LICENSE`](LICENSE).
