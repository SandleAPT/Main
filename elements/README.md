# ELEMENT ATLAS v0.2.0

487 elements (4 initial), 504 unique unordered recipes, 9 groups. All 8 user-specified swamp-to-black recipes are included. Cloud + water now yields rain; ice is made with cold + water. All v0.1.0 IDs are preserved; prior discovery of ice and prior journal entries remain valid. Isolated browser localStorage key unchanged: `element-atlas:save:v1`; journal retains up to 500 discoveries. Fictional recipes are game rules, not scientific experiments.

Data: catalog.js. Engine: elements.js. UI: game.js. Run `node elements/engine.test.cjs`, `node --check elements/game.js`, and `node --check elements/catalog.js`. Serve repository with `python -m http.server 8000`, open /elements/, and verify touch selection, filters, search, hints and save reload.
