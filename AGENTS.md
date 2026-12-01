# AGENTS.md

Project-specific instructions for agents working in **C++ Folder Project Auto Runner**.

## Module Map

- `src/extension.ts`: VS Code extension entry point (`activate` / `deactivate`), 4 status bar items (`Compile & Run File`, `Run File`, `Compile & Run Folder`, `Run Folder`), command registration, and reusable terminal management.
- `src/i18n.ts`: Runtime UI localization (`auto` / `en` / `zh-TW`), `resolveLanguage()`, and `getMessages()`.
- `src/shellUtils.ts`: Pure cross-platform helpers (`detectShellType`, `escapePath`, `getCompileOutputBinary`, `resolveExistingExecutable`, `buildClearCommand`, `buildCdCommand`, `buildRunCommand`, `buildCompileAndRunCommand`). Keep terminal/filesystem logic here so it stays unit-testable without VS Code host.
- `src/test/unit.test.ts`: Node built-in test suite (`node:test`) covering `i18n` and `shellUtils`.
- `package.json`, `package.nls.json`, `package.nls.zh-tw.json`: Extension manifest and English / Traditional Chinese localization for Command Palette titles and Settings descriptions.
- `ROADMAP.md`: Planned milestones and technical specs (`v0.2.0` C language support & compile-only buttons; `v0.3.0` incremental `.o` build cache for Folder mode).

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
