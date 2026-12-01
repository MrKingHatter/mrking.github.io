# AGENTS.md

Static site for mrking.dk on GitHub Pages: plain HTML, CSS and native ES modules, no build step and no
dependencies. Layout: see `README.md`.

## Before you push
- **A push to `main` deploys live** within about a minute, with no CI. Test first.
- Serve with `npx serve .` and play the page in Chrome or Edge (ES modules do not load over `file://`).
- An engine (`games/engine/`) or `games/common/` change is retested in **both** Stefy games; there are no tests.
- Lint: `npx eslint@9 .` must report nothing (`eslint.config.js`; nothing to install).

## Code style
Formatting is in `.editorconfig` (UTF-8, LF, 2-space indent, final newline) and the lint rules in
`eslint.config.js`. Beyond those:

1. Relative imports with the `.js` extension; paths match the file's exact case (Pages runs on Linux).
2. Single quotes, `===`/`!==`, semicolons, `const` by default, `let` when reassigned, never `var`.
3. camelCase functions, `_camel` private members, PascalCase classes, UPPER_SNAKE module constants;
   lowercase single-word file names (`levelselect.js`; a hyphen where two words are unavoidable).
4. Every JS file opens with a one-line `/** name.js - purpose */`; further notes as `//` lines. JSDoc
   `/** ... */` on functions and methods is welcome; plain `/* */` blocks are not used.
5. Named exports only. Lowercase hex colours (`#rrggbb`) in JS, CSS and HTML.
6. Scenes read input through actions (`input.mapAction(...)` once, then `input.actionPressed(...)`), never
   raw key checks.
7. Visible scene changes fade: `manager.transitionTo(...)`, or `switchTo` at the end of the scene's own
   fade; never `switchTo` from a `setTimeout`.
8. A helper two scenes need lives in one module and is imported, never copied. Each game owns its own art.
9. HTML: valid markup (`<br>`, never `</br>`) and an `alt` on every `<img>` (`alt=""` when decorative).
10. No debug leftovers: no `window.__*` globals, `console.log` or hidden debug keys (`console.warn` and
    `console.error` for real failures are fine).
11. Keep `.nojekyll` and `CNAME`.
