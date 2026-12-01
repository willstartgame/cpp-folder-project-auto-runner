# Change Log

All notable changes to the "cpp-folder-project-auto-runner" extension are documented below.

## [0.1.0] - 2026-12-01
### Added
- **Run Without Compiling:** Added dedicated **Run File** (`cpp-auto-runner.runOnlyActiveFile`) and **Run Folder** (`cpp-auto-runner.runOnlyFolder`) status bar buttons and commands to run existing executables directly across Windows, macOS, and Linux.
- **Missing Executable Prompt:** Shows a warning notification prompting the user to use Compile & Run, with an attached one-click **Compile & Run** action button.
- **Multi-Language UI (`auto` / `en` / `zh-TW`):** Added `cpp-auto-runner.language` (default `auto`: Traditional Chinese for `zh-TW`/`zh-HK`/`zh-Hant` VS Code locales, English for all others) with live status bar updates, plus `package.nls.json` and `package.nls.zh-tw.json` localization for Settings and Commands.
- **Individual Button Visibility:** Added `cpp-auto-runner.showRunOnlyActiveFileButton` and `cpp-auto-runner.showRunOnlyFolderButton` settings.
- **Unit Tests:** Added Node test suite (`src/test/unit.test.ts`) covering language resolution, shell detection, path escaping, command building, and executable lookup.

### Fixed & Changed
- **Cross-Shell Reliability:** Fixed Windows CMD screen clearing (`cls` instead of `clear`), cross-drive directory switching (`cd /d`), safe current-directory execution (`".\<binary>"`), and `.exe` resolution across all Windows shells (PowerShell, CMD, Git Bash).
- **Repository & Documentation:** Updated `package.json` repository/bugs/homepage URLs to `willstartgame`, updated `README.md` with English-first documentation and `.vsix` installation steps, and excluded test artifacts and `PUBLISH.md` from `.vsix` packaging.

## [0.0.3] - 2026-05-22
### Added
- **Dual Mode Support:** Added `activeFile` mode to compile and run only the currently active `.cpp` file.
- **Dual Status Bar Buttons:** Added "Compile & Run Active File" button (Ctrl+F5).
- **Smart Output Naming:** Automatically uses the filename as the output name in `activeFile` mode.
- **Configuration Options:** Added `cpp-auto-runner.compileMode` to switch between `allFiles` and `activeFile`.

### Changed
- **Mode Handling:** Updated `runCppProject` core logic to support both compilation modes.
- **UI Integration:** Enhanced `updateStatusBar` to show/hide buttons based on current mode and file language.

## [0.0.2] - 2026-05-21
### Added
- **Dynamic Shell Detection:** Automatically detects terminal shells (**PowerShell**, **CMD**, or **Bash/Zsh/Fish**) instead of assuming based on OS.
- **Robust Path Escaping:** Safely handles directories and file names with spaces, single quotes, and special characters (like `$`) in all shell types.
- **Customizable C++ Settings:** Added user configuration preferences in VS Code Settings for compiler command, compiler flags, and target output name.
- **Bilingual Documentation:** Completely updated `README.md` in Traditional Chinese and English with features, setup, and troubleshooting.

### Changed
- **Compiler Compatibility:** Automatically appends `.exe` on Windows terminals (except Bash) to ensure correct executable paths.
- **PowerShell Reliability:** Commands are chained using PowerShell-safe `; if ($LASTEXITCODE -eq 0) { ... }` syntax.

## [0.0.1] - 2026-05-21
- **Initial Release:** Automatically saves files and compiles all C++ files in a directory via `g++` and runs the generated program.
