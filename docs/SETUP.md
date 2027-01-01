# Projector setup and rehearsal

## Before the room goes dark

1. Place the projector on a stable surface and keep cables away from walkways.
2. Set the laptop to mirror or extend its display. Disable notifications and automatic sleep.
3. Match Firefly's frame preset to the projector's actual fullscreen resolution—not its advertised maximum.
4. Open `index.html`, move it to the projector display, and choose **Fullscreen**.
5. Press `B` to confirm that black standby works before guests arrive.

## Calibrate two physical planes

Work from the intended audience seat. Keep the projector, furniture, zoom, keystone, and display settings fixed after calibration.

1. In **Calibrate**, select **Story wall** and drag TL, TR, BR, BL clockwise onto a rectangular wall region.
2. Select **Landing shelf** and align it independently. A wall transform is not valid for a shelf plane.
3. Use arrow keys for a one-pixel adjustment or Shift + arrow for ten pixels.
4. Save the result as a `.firefly.json` file somewhere private. Do not add it to Git.
5. Load the saved file and visually confirm that both outlines return to the same physical edges.

Firefly rejects folded, crossed, out-of-frame, or extremely small quadrilaterals. It does not yet estimate geometry from a camera.

For mapping files, the first corner must be the closest along the upper-left diagonal of the normalized frame. Firefly uses the smallest `x + y`, breaking ties by the smaller `y`. List the other three corners clockwise.

## Rehearse the fictional demo

Choose **Demo**, restart, and watch from the audience seat. At 12 seconds, the butterfly should move from the flower wall to the gold landing marker at the shelf edge. At 14 seconds, shelf lights should illuminate from left to right. The final message holds at 20 seconds.

Choose **Flat view** to verify the same timing without projection mapping. This is the screen-backup version.

## What can be checked without a projector

- Mapping JSON save/load round trip
- Independent wall and shelf editing
- 16:9, 16:10, and 4:3 letterboxed framing
- Undo, reset, keyboard nudge, restart, black standby, and final-frame hold
- Offline launch after the repository has been downloaded

## What needs physical hardware

- Projector focus, brightness, and black levels in the actual room
- Edge alignment on non-coplanar wall and shelf surfaces
- Landing continuity from the intended audience seat
- Safe projector placement, cable routing, and heat clearance
- Audio sync and volume when audio is added in a later milestone

Keep a flat-screen backup available. If furniture or projector position changes, recalibrate rather than nudging an old mapping by guesswork.
