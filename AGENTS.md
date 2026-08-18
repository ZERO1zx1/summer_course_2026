# AGENTS.md

Mongolian web-development summer course (2026). Static HTML/CSS/JS sites teaching HTML → CSS → JS → p5.js → Three.js. Course materials and READMEs are written in Mongolian; keep that language when writing or editing prose.

## Structure

- `week01/`–`week07/` — course materials, one folder per week, subfolders per day (`monday`, `tuesday`/`tuersday`, `thursday`/`thuerday`, `friday`). Each day has lessons + student exercises; p5.js sketches appear from week05 on.
- `project/` — Firebase multi-site hosting project (`projects/project01`–`project04`). This is the deployable "portfolio" work, not lesson scratch.
- `mini car/` — standalone Three.js game (uses an importmap + unpkg CDN, so needs network to run).

## Gotchas

- **No build, test, lint, or package.json anywhere.** Verification is manual: open `index.html` in a browser. Don't hunt for test/lint commands.
- **Folder names with intentional typos/mixed languages are consistent and referenced across the repo and git history — do not "fix" them** (`tuersday`, `thuerday`, `nemelt`, `dasgal`, `execrises`, `arryexercises`, `mini car`, `" first-page.html"` with a leading space).
- **`js/p5.js` and `js/p5.min.js` are vendored copies of the p5.js library** in most sketch folders (week05+). Never edit them; edit `js/script.js`/`js/sketch.js` instead.
- Some HTML loads p5 from CDN instead of the vendored copy; `lang` mixes between `en` and `mn`.

## Firebase deployment

- Configured in `project/.firebaserc` + `project/firebase.json` (multi-site hosting). Targets map: `default` → `projects/project01`, `project02` → `project02-76b94`, `project04` → `project04-art`. `project03` exists but is **not** in `firebase.json` and is not deployed.
- Deploy from `project/`: `firebase deploy --only hosting:<target>` (e.g. `firebase deploy --only hosting:project04`).
- `week04/tuersday/project02/deployment.md` references an **old project ID** (`summer-course-2026-light-f36c1-4b4c8`); trust `.firebaserc` (`summer-course-2026-light-a55e5`) over that file.

## Submission docs

`project/projects/project04/README.md` shows the expected submission format: README per project with an "Engine Flow"/features section plus Mongolian sections (Юу хийсэн / Юу сурсан / Ямар асуудал шийдсэн), and a Submission footer with Student Name / GitHub Repository / Firebase Live Demo / Final Commit placeholders.