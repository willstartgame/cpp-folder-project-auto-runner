---
name: release-extension
description: >-
  Use this skill when updating, bumping versions, packaging a .vsix, or
  publishing a GitHub Release or VS Code Marketplace release for the
  cpp-folder-project-auto-runner extension.
---

# Release & Update Runbook

Follow these steps whenever preparing a new version or release of **C++ Folder Project Auto Runner**.

## 1. Pre-flight Check

1. Run `git status --short` to inspect modified and untracked files.
2. Ensure temporary or manual test files (such as `test.cpp`, `*.exe`, or scratch binaries) are not staged or accidentally included in commits.

## 2. Version, Manifest & Docs Sync

1. Bump `"version"` in `package.json`.
2. Verify `package.json`, `package.nls.json`, and `package.nls.zh-tw.json` have matching `%...%` keys if any commands or settings were added/changed.
3. Update `CHANGELOG.md` with a dated `## [<version>] - YYYY-MM-DD` entry.
4. Update `README.md` (keep **English** first and **繁體中文** second) to reflect any new features, settings, or `.vsix` filename in installation examples.

## 3. Clean Build, Lint & Test

Remove stale `out/` files and verify compilation, lint, and unit tests:

```powershell
if (Test-Path out) { Remove-Item -Recurse -Force out }
npm run compile
npm run lint
node --test out/test/unit.test.js
```

All three checks must exit `0` with zero lint warnings and zero failing tests.

## 4. Package & Audit `.vsix`

1. Run `vsce ls` and verify:
   - Included: `package.json`, `package.nls.json`, `package.nls.zh-tw.json`, `out/extension.js`, `out/i18n.js`, `out/shellUtils.js`, `README.md`, `CHANGELOG.md`, `LICENSE`.
   - Excluded: `out/test/**`, `AGENTS.md`, `.agents/**`, `.agent/**`, `PUBLISH.md`, `src/**`.
2. Run `vsce package` to generate `cpp-folder-project-auto-runner-<version>.vsix`.

## 5. Commit & Publish (Only When Requested)

Only execute remote git or release commands when the user explicitly asks to publish:

```powershell
git add AGENTS.md .agents .gitignore .vscodeignore CHANGELOG.md LICENSE README.md package.json package-lock.json package.nls.json package.nls.zh-tw.json src eslint.config.mjs tsconfig.json .vscode-test.mjs
git commit -m "Release v<version>"
git tag v<version>
git push && git push --tags
```

- **GitHub Release**: Create release `v<version>` (via GitHub UI or `gh release create v<version> cpp-folder-project-auto-runner-<version>.vsix --title "v<version>" --notes-file CHANGELOG.md`).
- **VS Code Marketplace (optional)**: Follow `PUBLISH.md` (`vsce publish`).
