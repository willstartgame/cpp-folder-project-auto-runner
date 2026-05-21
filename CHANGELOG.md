# Change Log

All notable changes to the "cpp-folder-project-auto-runner" extension are documented below.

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