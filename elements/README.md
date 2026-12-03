# ELEMENT ATLAS v0.1.0

Standalone Korean-language element-discovery game. 70 elements (4 initial), 75 unique unordered recipes. Choose two known elements and combine. Same-element recipes supported. Hints identify available undiscovered recipes. Progress and journal are stored only in the browser using the isolated key `element-atlas:save:v1`. No server or account. Fictional recipes are not scientific experiments. Temporary title; no assets from Doodle God.

Run `node elements/engine.test.cjs` and `node --check elements/game.js` from the repository root. Serve with `python -m http.server 8000` and open /elements/. Confirm touch selection, same element, new/known/miss, hints, filters, search, reset cancel, reload save and narrow viewport.
