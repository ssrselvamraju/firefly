# Development status

Last updated: 2026-12-23

## Milestone 1 · working local rehearsal

Status: **implemented and browser-smoke-tested; physical-projector verification remains**

The repository now contains a dependency-free static editor, the portable Firefly AI skill, calibration utilities, and the fictional “Midnight Garden” rehearsal. No files from the original family show, room coordinates, photos, recordings, or account history were imported.

### Implemented

- Local `index.html` launch with no build or network request
- Independent normalized wall and shelf quadrilaterals
- Clockwise TL/TR/BR/BL format with schema version and frame dimensions
- Dragging, selected-corner keyboard nudge, crossed-corner rejection, undo, reset
- JSON save/load and local browser restore; `.firefly.json` is ignored by Git
- 16:9 (1920×1080), 16:10 (1920×1200), and 4:3 (1600×1200) presets
- Mapped and flat rendering from one 20-second timeline
- Procedural flower, butterfly landing, shelf-light response, and final-frame hold
- Play/pause, scrub, restart, fullscreen, and black standby
- Portable interview/calibration/rehearsal guidance plus grid generator under `skills/firefly/`
- Dependency-free Node tests for geometry and project format

### Verification record

- Automated geometry and project-format tests pass, including rejection of clockwise corner lists that start at the wrong corner.
- Headless Chromium verified fullscreen fit at all three aspect presets, corner dragging, mapping import and restore after reload, one butterfly through the landing in both views, black standby with the scrubber focused, one render per animation frame during mode changes and restart, and the final-frame hold. The tests used localhost because the managed browser blocks direct file navigation.
- Physical hardware still required: projected edge accuracy, landing continuity from the audience seat, brightness/focus, cable safety, and real fullscreen display behavior.

### Architecture notes

- `src/geometry.js` owns pure coordinate and convexity rules.
- `src/project.js` owns the portable versioned mapping format.
- `src/renderer.js` owns procedural story content and quad mesh rendering.
- `src/app.js` owns UI state, local persistence, editing, and playback.
- Story content is generated at runtime; there are no third-party or personal media assets.
- The same normalized timeline time is passed to mapped and flat render paths.

### Next milestone

1. Add multiple user-created surfaces and editable names.
2. Add importable image/video layers with explicit local-only privacy controls.
3. Add timeline cue editing and optional local audio.
4. Add a packaged desktop launcher and projector-display selector.
5. Add camera-assisted calibration only after manual workflow testing on several rooms.
6. Add full-length offline export once playback and audio behavior are stable.

### Known limitations

- Manual calibration only; no camera estimation.
- Browser fullscreen still requires a user gesture.
- Mapping quality depends on keeping projector and furniture fixed.
- Procedural demo has no audio in Milestone 1.
