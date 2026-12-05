# CREL (크렐) — Craft Elementals World v0.9.9

487 elements (4 initial), 504 unique unordered recipes, 9 groups. All 8 user-specified swamp-to-black recipes are included. Cloud + water now yields rain; ice is made with cold + water. All v0.1.0 IDs are preserved; prior discovery of ice and prior journal entries remain valid. Isolated browser localStorage key unchanged: `element-atlas:save:v1`; journal retains up to 500 discoveries. Fictional recipes are game rules, not scientific experiments.

Data: catalog.js. Engine: elements.js. UI: game.js. Run `node elements/engine.test.cjs`, `node --check elements/game.js`, and `node --check elements/catalog.js`. Serve repository with `python -m http.server 8000`, open /elements/, and verify touch selection, filters, search, hints and save reload.


v0.3.0: always-visible favorite strip immediately above combination slots. The four initial elements are pinned by default; star toggles in discovered cards add/remove, and favorite chips directly choose or drag elements. Sort by catalog, recent discovery, Korean name or favorites first. Favorites and sort persist alongside the existing save data (old saves migrate automatically). On portrait mobile at <=760px and >=500px height, the compact lab stays sticky during collection scrolling; no forced scrolling when choosing a card. Reset also resets favorites and sort. Run `node elements/preferences.test.cjs` for pure preferences and UI mock-DOM behavior checks; verify sticky positioning and touch on a real device separately.


v0.4.0: settings dialog, Dark/Light, free simulated purchase (no payment), offline procedural synthesis for missing pairs when enabled. Existing recipes win, generated results are reusable and persist as ordered recipe records, even after switching mode off. Base progress remains /487. Settings are retained on game reset; generated discoveries are cleared. Browser storage is finite. No network or LLM. Test `node elements/synthesis.test.cjs` and existing tests.


Official name selected by the user: CREL (크렐), Craft Elementals World. Keep /elements/ and the existing localStorage key for compatibility.


v0.4.2: selecting a third element by tap/click begins a fresh pair instead of repeatedly replacing the second slot. Explicit drops target their chosen slot. A single vacant slot is filled normally; same-element combinations and result reuse remain supported.


v0.5.0: 549 base elements, 712 fixed recipes. User recipes fire+fire→energy, energy+fire→plasma, energy+plant/animal→life, life+animal→human. Prior light/human discovery records and old generated elements remain valid; fixed recipes override old generated pairs. New science-inspired recipes are fictional game rules.


v0.6.0: Korean comic-style campaign from credits/start through Chapter 3; story save is separate (`crel:story:v1`), existing discoveries trigger gates automatically, replay is non-destructive. Three touch targets and AND goal revolution/civilization. Placeholder emoji/CSS artwork; chosen generated credit image not yet transferred. Test `node elements/story.test.cjs`.


v0.6.1: generated credits and all 18 cropped comic illustrations included as local WebP assets. Auto-advance 4.2–6.5 seconds per caption, scene-dependent synthesized chimes, mute, pause, manual next/skip, visibility pause, stops at discovery gates. Sound requires browser user gesture; no network, paid audio, or music files. Test `node elements/story-autoplay.test.cjs` (mock UI).


v0.7.0: 995 fixed elements, 2045 unique fixed recipes. Existing fixed pairs preserved, palette and civilian nuclear power available without infinite mode. Synthesis v2 uses curated semantic associations, category-aware modifiers, bounded names, meaningful rejection, fixed recipe priority, and metadata-preserving legacy restore. No remote API, model download, or real payment. Tests: `node elements/engine.test.cjs` and `node elements/synthesis.test.cjs`. Chapter 4 timed gameplay is not part of this catalog update.


v0.7.1: removes page-transition chimes. Explicit story-event cues only: three low impacts and rumble for Greyders, invasion impacts, barrier and plasma effects, plus the actual counter-game laser tap. Normal dialogue is silent. Mute/skip/pause cancel pending effects. Test `node elements/story-sound.test.cjs`.


v0.7.2: keyboard shortcuts 1 clear, 2 reuse, 0 open settings, standalone Shift (on release) hint. Input/IME, modal, modifier chords, repeat and disabled-action guards. Keyboard labels on desktop; existing touch controls unchanged. Test `node elements/shortcuts.test.cjs`.


v0.8.0: Chapter 4 after both revolution and civilization, including old completed saves. Isolated 300–360 second civilian energy puzzle, 30 second fictional rune-seal puzzle, touch activation, kingdom-loss ending, sharing and Chapter 5 title. Separate temporary challenge materials, persistent wall-clock deadline, retries. New vector comic placeholder illustrations; no real-world weapon construction. `node elements/chapter4.test.cjs`.


v0.9.0: chapters 5–6, medical technology goal, network discovery and fictional rune-link puzzle, Greyders reveal, dual magic guard and titanium goal. Chapter 4 continuation and dismissed-save migration. New vector placeholder scenes; three added fixed elements, no weapon construction or real network intrusion. 998 fixed elements / 2054 recipes.


v0.9.1: in-game essential recipe guide: 87 verified fixed recipes, 86 unique discovery targets, seven sections, actual discovery progress, category and undiscovered filters. All listed results reachable using only guide recipes. No changes to existing combinations or save format. `node elements/guide.test.cjs`.


v0.9.2: removed the in-game essential recipe button, dialog, initialization and guide styles at the user's request. Recipe handbook data retained as inactive source; all actual combinations, saved data and story flow unchanged.


v0.9.3: story audio expanded to 50/52 panels, 29 scene-specific cue types. Environmental sounds and event foley instead of generic transition music, separate rune tap feedback. Credits/teaser silent, volume attenuated, pending sounds cancelled by pause/skip/hidden/mute. Test `node elements/story-sound.test.cjs`.


v0.9.4: replaces chapters 5–6 vector placeholders with seven previously generated 960px WebP illustrations. All 15 narrative panels use generated art, with repeated illustrations where appropriate. Chapter 4 retains its existing SVGs. Story audio, progress, recipes and mechanics unchanged. Test `node elements/story-art.test.cjs`.


v0.9.5: unify chapters 4–6 with the original chibi wizard style. Six new chapter 4 illustrations and seven replacement chapter 5–6 illustrations, including challenge modal art; all 25 panels reference WebP. Existing story, save and audio unchanged. Test `node elements/story-art.test.cjs`.


v0.9.6: Chapter 6 last panel requests sharing, followed by an optional share dialog with native share/clipboard/link fallback and a persistent dismiss flag. Chapter 7 remains unimplemented. Test `node elements/chapter6-share.test.cjs`.


v0.9.7: save deltas merge discoveries, discovery history, generated recipe records, attempt increments and preference edits instead of overwriting with stale snapshots. Web Locks serialize saves when supported; read-before-write fallback on older browsers. Storage/focus events refresh the inventory, and a reset epoch rejects stale writes. Story progress is still separately saved; simultaneous story playback is not synchronized. Settings dialog wraps Tab/Shift+Tab and restores focus. Test `node elements/multitab.test.cjs`.


v0.9.8: apply the previously reviewed challenge-timer patch. Countdown ticks update only the clock; existing ingredient buttons are reused, expiry/retry and stale callback cancellation are guarded. Original story data, recipes and save format unchanged. The exact patch was tested in the local isolated Node mock fixture (12/12); real mobile/Chromium playback remains unverified.


v0.9.9: five initial hints, +2 per local calendar day (midnight), capped at five. Hint spending uses a dedicated persistent localStorage key and Web Locks when available. Button and Shift share the allowance; no valid suggestion costs nothing. Game reset does not reset hints. Older browsers without Web Locks have a read-before-write fallback. Test `node elements/hint-bank.test.cjs`.
