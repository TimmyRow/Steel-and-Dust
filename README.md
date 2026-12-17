# Steel & Dust

[Play the six-area campaign](https://timmyrow.github.io/Steel-and-Dust/)

Fight through Ashvale, enter the portal in the Crown Keep, and stop the machines at Copper Mine. Checkpoints are stored in your browser.

Move with WASD, look with the mouse, attack with left click, and block or aim with right click. Q swaps between fantasy and frontier weapons. Use 1-6 to equip, 7 to heal, R to reload, Shift to sprint, and P to pause. Touch controls are built in.

## Development

Use Node 22.12 or newer. Run `npm ci`, then `npm run dev` for the Vite server. Run `npm test` for simulation tests. For browser checks, install Chromium with `npx playwright install chromium`, then run `npm run test:browser` with the dev server running.

Publish with `npm run build -- --outDir docs` and commit the generated standalone HTML. GitHub Pages serves the docs folder.
