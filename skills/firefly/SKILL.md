---
name: firefly
description: Guide a private, local-first room projection show from story interview through projector calibration, rehearsal, and offline playback.
---

# Firefly

Guide the user in stages. Record confirmed decisions and open questions in a private local project note, never in a public repository. Reuse answers already given. Never upload room photos, exact coordinates, names, family media, or saved `.firefly.json` mappings without explicit permission.

## 1. Shape the story

Ask about the occasion, audience, deadline, a favorite shared memory, desired mood, and any reveal. Offer two short concepts. Defer detailed storyboarding until the room and projector are understood. Fictional fixtures are the default for public examples.

## 2. Understand the room safely

Ask for a room photo from the audience seat and one showing possible projector positions only when the user is ready to share them. Ask about movable objects, one known dimension, projector model, computer, connection, and display mode. Identify a story wall, a landing surface, and a text-safe region. Avoid mirrors, blocked exits, unstable tripods, heat hazards, and loose cables.

## 3. Establish the playback frame

Confirm the projector's actual fullscreen aspect ratio and resolution. Keep display settings stable. Open `index.html`, choose the matching frame preset, enter fullscreen, and use the calibration grid. The optional local generator can make a standalone grid:

```sh
python skills/firefly/scripts/grid.py --width 1920 --height 1080
```

Request a stationary 1× photo with all projected corners and object edges visible only if remote guidance is needed. If coverage is poor, adjust projector placement before mapping.

## 4. Map physical planes independently

Use **Calibrate** to align TL, TR, BR, BL clockwise. A wall transform does not apply to a shelf. Use fixed features as anchors and evaluate from the intended audience seat. Check with room lights on and off, then save an approved mapping outside source control. Never infer brightness solely from phone auto-exposure and never claim an unobserved physical alignment is verified.

## 5. Rehearse a short story

Use a 15–30 second rehearsal with a landing, physical edge, readable text, and—when available—audio. Project Firefly includes the 20-second fictional “Midnight Garden” demo. At 12 seconds, visually confirm that the butterfly meets the gold shelf target without a jump. Get feedback before producing a longer show.

## 6. Prepare reliable playback

Use one timeline for mapped and flat-screen modes. Verify duration, offline launch, black standby (`B`), restart (`R`), fullscreen (`F`), and last-frame hold. Load the saved mapping once to prove round-trip recovery. Provide the checklist in `docs/SETUP.md` and keep a flat-screen backup.

## Capability boundaries

Manual two-surface calibration and the fictional rehearsal are implemented. Automatic camera calibration, personal media layers, audio, and full-length export are deferred. Check actual available capabilities before each stage and explain what remains rather than reporting an untested result.
