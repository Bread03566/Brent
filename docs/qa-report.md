# The Last Train — QA report

The side-scrolling demo passed the Node contract tests and the desktop and mobile-sized Chromium playthroughs on Windows with Node.js 24.18.1 and Chromium 151.0.7922.34.

## Run the checks

```powershell
npm.cmd test
npm.cmd start
```

In a second terminal, supply the path to an existing Playwright Core installation with Chromium available.

```powershell
node tools/check-browser.js "C:/path/to/node_modules/playwright-core"
```

The browser check uses the local server at http://127.0.0.1:4173 unless `GAME_URL` is set. It saves opening, phone, office, logbook, key pickup, train doorway, dawn, and ending summary screenshots for each viewport in the system temporary directory.

## Results

- **Node tests** — 13 passed. Coverage includes the eight-scene schema, all ending routes, the Staff key requirement and deduplicated grants, blocked and invalid transitions, state immutability, and restart.
- **Desktop** — Walked using both arrow keys and A/D at 1280 × 850. Verified E interaction and dialogue advance, visible keyboard focus, and restored heading focus on scene changes.
- **Mobile** — Played the same routes at 360 × 800 with Chromium touchscreen emulation and reduced motion. Held the touch direction buttons, released them at prompts, and tapped Interact. Confirmed the opening fits at 320px as well.
- **Story and exploration** — Verified the unsent text, separate PA delivery and boarding warning, the night log, locked-door explanation and recovery, Staff key pickup, the approach and step back from the carriage, and the explicit boarding and dawn decisions. Played all three animated endings from fresh sessions at each viewport. Restart and reload restored the opening and cleared the key.
- **Ending rewrite** — Reran the desktop and emulated mobile playthroughs for Across the Lane and Platform Closed. Both revised endings reached their new outcome summaries, and the boarding route passed as well.
- **Phone and dialogue** — Checked that the left-side phone shows the message to Ma with its delivery status and closes with the dialogue or restart. Verified the phone stays inside the stage at 1280px, 360px, and 320px. Dialogue reached at least 20px on desktop and 18px on mobile.
- **Inspection views** — Turned through all three logbook pages and checked the displayed entry and page number against the dialogue. Verified that the book fits inside the stage and closes when reading ends. The escape scene shows the unsent draft at 12:14 AM with the restored signal, then closes the phone on the next line.
- **Pickup and completion** — Staff key pickup played a finite animation on desktop and showed stationary feedback in reduced motion. The feedback expired while the key remained in inventory. Each ending displayed its own outcome under a focused The End heading after the final dialogue. Play again returned to a fresh opening and cleared the ending and pickup feedback.
- **Captions and audio** — Confirmed key text while muted, including the crossing bell and train-door chime captions. Instrumented the browser to check that audio starts after interaction, the output gain drops on mute, and old sources end across a room transition and restart. Mute survived restart, unmute restored output gain, and the mute button label did not move the play area.
- **Visual review** — Reviewed the phone, key pickup, and ending summary in desktop and mobile screenshots. The phone sat at the left of the scene, pickup feedback left the controls available, and the ending action fit its panel. The runner captured no page or browser-console errors.
- **Performance sample** — Over 90 frames with the phone open, the desktop median and 95th-percentile frame intervals were 16.7 ms. The emulated mobile viewport measured 16.7 ms median and 16.8 ms at the 95th percentile.

## Coverage limits

Physical touchscreen input, screen readers, Firefox, Safari, and real-device performance were outside this run. Audio coverage comes from the Web Audio graph and output-gain measurements. Physical listening, speaker playback, and subjective mix balance were outside this run.
