# Build and test

Run all commands from the repository root. Plugin modules live in `src/`, CSS in `src/styles/`, build scripts in `src/build/` and tests in `src/tests/`. The [Obsidian submission guide](https://docs.obsidian.md/plugins/releasing/submit-plugin) describes the root files and release assets.

- Use Node.js 22 or 24, npm and the checked-in lockfile. Run `npm ci` and `npm test`. The compiler is Microsoft TypeScript 5.9.3.
- For a build without tests run `npm run build`. The desktop build joins the source modules in the order listed in `src/build/build-desktop.cjs`. It writes `main.js`, `manifest.json` and `styles.css` to the root. Keep manifest.json, LICENSE, NOTICE and SOURCES.md with the distribution.
- Optional offline browser fixtures use Microsoft Playwright Core 1.65.2. Install locally with `npm install --no-save --package-lock=false playwright-core@1.65.2`, then `npx playwright-core install chromium`. Run `node src/tests/qa0812.cjs` from a disposable checkout. The fixture mocks the operating system file picker and default application, and writes two sample screenshots in `.build/`. No real library is needed. Run `node src/tests/qa0813.cjs` to check medium filters, device selection, medium-specific layouts, appearance settings, editing and legacy titles.
- Never commit a vault, settings, access tokens, logs or personal screenshots. Use fictional titles and images for examples. The source archive needs a build. Release assets are for installation.

### 0.8.15
Run `node src/tests/qa0815.cjs` after the desktop build with Playwright Core and local Chromium available. No user vault is required. The fixture checks orientation, colour, zoom, load errors and persistence across recreated views.

### 1.0.0

Run `npm ci` and `npm test` at the repository root. The latter builds the desktop files before testing. For a focused offline run after the build, use `node --test src/tests/link-key.test.cjs src/tests/year-origin-test.cjs`. The inputs are synthetic. These tests cover playlist links, individual video parts, cover preservation, generated share text and unchanged cards. They do not authenticate with any platform.

The optional browser fixtures use a disposable checkout. Run `node src/tests/layout-qa.cjs` after the build to prepare `layout-qa.html` for fixtures that load it directly. The simulated host does not replace a smoke test in desktop Obsidian.
