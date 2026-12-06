# Change Log

All notable changes to the "cpp-folder-project-auto-runner" extension are documented below.

## [Unreleased]
### Added
- **Customizable Executable Output Directory (`cpp-auto-runner.outputDirectory`):** Added support for placing compiled binaries either in the same directory as the source file (default `""`) or inside an auto-created subfolder (such as `output`, `build`, or `bin`) or custom absolute path across Compile, Run, Run-Only, External Terminal, and Debug modes — while keeping the working directory (`cwd`) in the source folder so relative file I/O (e.g. `input.txt`) keeps working. Configurable directly in Settings and in the Quick Setup Wizard.
- **First-Time Quick Setup Wizard:** Automatically opens `src/setupWizard.ts` (`cpp-auto-runner.openSetupWizard`, re-openable via `Settings & Guide ▸`) on first C/C++ activation to scan `PATH` and common installation directories for `g++`/`clang++`/`gcc`/`clang`/`gdb`/`lldb`, let beginners bind compilers, pick Integrated vs. Dev-C++ External Terminal mode, choose executable output location & OOP folder `outputName`, select default C++/C language standards, and check debugger extension readiness.
- **Dynamic Stop Program Button & Auto-Focus Terminal:** Added `cpp-auto-runner.stopProgram` (`$(debug-stop)`) appearing dynamically in both the Editor Title Bar (`navigation@0`) and bottom-left Status Bar while an integrated run is active — executes integrated runs via dedicated VS Code Task lifecycle tracking (`vscode.tasks.executeTask` + `onDidEndTask`) so the Stop button disappears automatically when a program finishes or when the user presses `Ctrl+C`, and re-running automatically terminates any previous stuck run. Added `cpp-auto-runner.focusTerminalOnRun` (default `true`) and a one-time beginner tip explaining `cin`/`scanf` input and `Ctrl+C` aborting.
- **Dev-C++ Style External Terminal Mode:** Added `cpp-auto-runner.runInExternalTerminal` (default `false`) to compile in VS Code first (showing compiler errors in `C++ Auto Runner (Build)` without popping a window) and launch successful builds in a standalone pop-out console window that pauses before closing (Windows/macOS/Linux).
- **Collapsible Editor Title Bar Play Submenu & Nested Settings/Guide Menu:** Added a dedicated `cpp-auto-runner.runMenu` dropdown submenu in `editor/title` (`navigation@1`) with custom light/dark `C + Play` SVG icons (`images/run-menu-light.svg`, `images/run-menu-dark.svg`) for C/C++ editors, grouping all 6 actions into **File** and **Folder** sections plus a nested **`Settings & Guide ▸`** (`cpp-auto-runner.moreMenu`) submenu (`cpp-auto-runner.openSetupWizard`, `cpp-auto-runner.openSettings`, `cpp-auto-runner.showUsageGuide`).
- **Collapsible Editor Title Bar Debug Submenu (`launch.json`-free):** Added a matching `cpp-auto-runner.debugMenu` dropdown submenu (`navigation@2`) with custom light/dark `C + Bug` SVG icons (`images/debug-menu-light.svg`, `images/debug-menu-dark.svg`), `Debug Active File` (`cpp-auto-runner.debugActiveFile`), `Debug Whole Folder` (`cpp-auto-runner.debugFolder`), automatic `-g -O0` debug compilation to a dedicated `C++ Auto Runner (Debug Build)` Output Channel, and auto-detection for **Microsoft C/C++ (`cppdbg`)**, **CodeLLDB (`lldb`)**, and **WebFreak Native Debug**.
- **Unified 3-Tab Bilingual Guide Center & Non-Blocking Hints:** Replaced the single-page debug guide with a 3-tab interactive Webview (`src/guideWebview.ts`: **① Compiler Setup & PATH**, **② Run & Compiler Flags**, **③ Beginner Debug Guide**) featuring in-page `繁體中文 | English` switching and one-click **Open Extension Settings**, plus a non-blocking hint when debugging starts without breakpoints.
- **Rich Markdown Settings Descriptions:** Upgraded compiler, flag, output name, and debugger path settings to `markdownDescription` in English and Traditional Chinese with copy-pasteable flag examples (`-std=c++11/17/20/23`, `-std=c99/11/17`, `-Wall -Wextra`, `-O2`, `-lm`, `-fexec-charset=UTF-8`) and clickable links to the built-in Guide Center.
- **UI & Debug Settings:** Added `cpp-auto-runner.showEditorTitleMenu` (default `true`), `cpp-auto-runner.showDebugEditorTitleMenu` (default `true`), `cpp-auto-runner.showStatusBarButtons` (default `false`), `showDebugActiveFileButton` / `showDebugFolderButton` (default `false`), `debugFlags` (default `"-g -O0"`), `debugStopAtEntry` (default `false`), `debuggerBackend` (`"auto"` / `"cppdbg"` / `"lldb"`), and `debuggerPath`.
- **Project Guidelines (`AGENTS.md`):** Documented the beginner-friendly UX design principles alongside the updated module map.

### Changed
- **Rebranded Display Name to `C/C++ Quick Run & Debug`:** Updated visible display name, Marketplace description/keywords, Command Palette category, Settings title, Output Channel, Task/Terminal labels, Setup Wizard, and Guide Center titles to **C/C++ Quick Run & Debug**, while keeping the extension ID (`cpp-folder-project-auto-runner`) and all `cpp-auto-runner.*` command/setting keys unchanged for 100% backward compatibility.
- **Command Palette & Menu Titles:** Refactored the registered commands to use `category` so dropdown menu items stay concise while Command Palette entries retain the `C/C++ Quick Run & Debug: ` prefix.

## [0.2.1] - 2026-12-06
### Added
- **Extension Icon & Gallery Banner:** Added custom `256x256` PNG extension logo (`images/icon.png`) featuring the C hexagon emblem with a centered play button, and configured `icon` and `galleryBanner` (`#121D2F`, `dark`) in `package.json`.

## [0.2.0] - 2026-12-01
### Added
- **C Language Support (`.c`):** Activated extension for `onLanguage:c` alongside `onLanguage:cpp`, supporting both `c` and `cpp` editors and keybinding `when` clauses (`editorLangId == cpp || editorLangId == c`).
- **Dedicated C Compiler Settings:** Added `cpp-auto-runner.cCompiler` (default `"gcc"`) and `cpp-auto-runner.cCompilerFlags` (default `"-std=c11 -Wall"`), compiling active `.c` files or `*.c` in folder mode.
- **Compile-Only Workflow:** Added `cpp-auto-runner.compileOnlyActiveFile` and `cpp-auto-runner.compileOnlyFolder` Command Palette commands (no default keybindings) and optional status bar buttons (`showCompileOnlyActiveFileButton`, `showCompileOnlyFolderButton`, hidden by default) with cross-shell `Build succeeded: <binary>` confirmation.
- **Unit Tests:** Expanded `src/test/unit.test.ts` to cover dynamic C/C++ tooltips, `isSupportedLanguage`, `getFolderSourceGlob`, `buildCompileCommand`, and `buildCompileOnlyCommand` across PowerShell, CMD, and Bash.

### Changed
- **Dynamic Status Bar Tooltips & Ordering:** Status bar tooltips dynamically display `.c` or `.cpp` for the active file, and buttons are ordered `Compile & Run File` → `Compile File` → `Run File` → `Compile & Run Folder` → `Compile Folder` → `Run Folder`.
- **Localization & Documentation:** Updated `package.nls.json`, `package.nls.zh-tw.json`, `src/i18n.ts`, `README.md`, and `ROADMAP.md` for C language support and compile-only commands.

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
