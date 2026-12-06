# AGENTS.md

Project-specific instructions for agents working in **C/C++ Quick Run & Debug** (`cpp-folder-project-auto-runner`).

## Module Map

- `src/extension.ts`: VS Code extension entry point (`activate` / `deactivate`), Editor Title Bar Stop/Run/Debug menus + optional Status Bar items, command registration, reusable/external terminal & build output management, first-time Setup Wizard, and unified Guide Center Webview.
- `src/i18n.ts`: Runtime UI localization (`auto` / `en` / `zh-TW`), `resolveLanguage()`, and `getMessages()`.
- `src/shellUtils.ts`: Pure cross-platform helpers (`detectShellType`, `escapePath`, `getCompileOutputBinary`, `resolveOutputTarget`, `resolveExistingExecutable`, `buildClearCommand`, `buildCdCommand`, `buildRunCommand`, `buildCompileAndRunCommand`, `buildExternalTerminalLaunchSpec`). Keep terminal/filesystem logic here so it stays unit-testable without VS Code host.
- `src/debugUtils.ts`: Pure zero-`launch.json` debug helpers (`splitCompilerFlags`, `collectCompileTargets`, `buildDebugCompileArgs`, `resolveDebuggerPath`, `selectDebugAdapter`, `buildDebugConfiguration`, `hasRelevantBreakpoint`).
- `src/setupUtils.ts`: Pure toolchain scanner (`getCommonSearchDirs`, `scanToolchains`) and language standard flag helpers (`extractStandardFlag`, `applyStandardFlag`).
- `src/setupWizard.ts`: Bilingual HTML generator (`buildSetupWizardHtml`) for the First-Time Setup Wizard Webview.
- `src/guideWebview.ts`: Bilingual interactive 3-tab HTML generator (`buildGuideWebviewHtml`) for the built-in Setup, Run & Debug Guide Center Webview (`setup` / `run` / `debug`).
- `src/test/unit.test.ts`: Node built-in test suite (`node:test`) covering `i18n`, `shellUtils`, `debugUtils`, `setupUtils`, `setupWizard`, `guideWebview`, and manifest/localization checks.
- `package.json`, `package.nls.json`, `package.nls.zh-tw.json`: Extension manifest and English / Traditional Chinese localization for Command Palette titles and Settings descriptions.
- `ROADMAP.md`: Planned milestones and technical specs (`v0.2.0` C language support & compile-only buttons; `v0.3.0` incremental `.o` build cache for Folder mode).

## Design Principles (Beginner-Friendly UX)

- **Target audience**: Many users of this extension are C/C++ beginners who may not yet understand what compiling means, why `-g` debug symbols or breakpoints are needed, or how VS Code's debugger works.
- **Plain-language guidance**: Keep all tooltips, notifications, error messages, and documentation clear, friendly, and self-explanatory in both `en` and `zh-TW`, avoiding unexplained compiler or debugger jargon.
- **Non-blocking hints & actionable recovery**: When a user hits a common beginner stumbling block (e.g., starting Debug with no breakpoints set, missing a C/C++ debugger extension, or missing an executable), prefer non-blocking hints or warnings with one-click action buttons (such as opening the built-in Debug Guide, enabling `debugStopAtEntry`, or searching/installing the required extension) over terse errors or silent failures.

## Hard Constraints & Pitfalls

- **Node16 ESM imports**: `tsconfig.json` uses `"module": "Node16"` and `"strict": true`. Every relative TypeScript import in `src/` MUST include the `.js` extension (for example, `import { ... } from './i18n.js';`).
- **VS Code engine compatibility**: `engines.vscode` and `@types/vscode` in `package.json` are `^1.50.0`. Do NOT use APIs introduced after VS Code 1.50 (such as `vscode.l10n`).
- **ESLint rules**: `eslint.config.mjs` enforces `curly`, `eqeqeq`, `no-throw-literal`, `semi`, and camelCase/PascalCase import naming. Keep `npm run lint` at 0 warnings and 0 errors.
- **Localization sync**:
  - Adding or changing any command or setting requires updating `package.json`, `package.nls.json`, `package.nls.zh-tw.json`, and `README.md`.
  - Adding or changing runtime UI strings requires updating both `en` and `zh-TW` in `src/i18n.ts`.
- **Cross-platform shell compatibility**:
  - PowerShell: `Clear-Host`, `cd '...'`, `& '.\bin'`, `; if ($LASTEXITCODE -eq 0) { ... }`.
  - CMD: `cls`, `cd /d "..."`, `".\bin"`, `&&`.
  - Bash / Zsh / Fish: `clear`, `cd '...'`, `./'bin'`, `&&`.
  - Executables: append `.exe` on Windows (`win32`), check `<name>.exe` then `<name>` on Windows, and check regular file + `X_OK` on POSIX.
  - Keep all cross-platform shell and filesystem logic in `src/shellUtils.ts` and cover Windows, macOS, and Linux behavior with unit tests in `src/test/unit.test.ts`.
- **Progress & Changelog sync**: Whenever a feature or milestone is completed, update progress status in `ROADMAP.md` and record the changes in `CHANGELOG.md`.
- **Repository & Distribution**:
  - Remote repo URLs point to `https://github.com/willstartgame/cpp-folder-project-auto-runner`.
  - `.vsix` artifacts are gitignored and distributed via GitHub Releases (never commit `.vsix`, `out/`, `node_modules/`, or scratch `.cpp` test files).

## Verification Commands

Run all checks after code or manifest changes:

```powershell
npm run compile
npm run lint
node --test out/test/unit.test.js
vsce ls
vsce package
```
