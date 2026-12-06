# Roadmap — C/C++ Quick Run & Debug

[English](#english) | [繁體中文](#繁體中文)

This document defines the planned milestones and technical specifications for upcoming releases of **C/C++ Quick Run & Debug** (`cpp-folder-project-auto-runner`).

---

## English

### Milestone `v0.2.0` — C Language Support & Compile-Only Workflow ✅ Completed

#### 1. C Language Support (`.c`)
* **Activation & Editor Detection:**
  * Update `activationEvents` in `package.json` to include both `onLanguage:cpp` and `onLanguage:c`.
  * Update status bar visibility, active-editor checks (`languageId === 'cpp' || languageId === 'c'`), and keybinding `when` clauses (`editorLangId == cpp || editorLangId == c`).
* **Dedicated C Compiler Settings:**
  * `cpp-auto-runner.cCompiler` (`string`, default `"gcc"`): Compiler command used when a `.c` file is active.
  * `cpp-auto-runner.cCompilerFlags` (`string`, default `"-std=c11 -Wall"`): Compiler flags used for `.c` compilation.
  * Existing `cpp-auto-runner.compiler` (`"g++"`) and `cpp-auto-runner.compilerFlags` (`"-std=c++17 -Wall"`) remain dedicated to `.cpp` files.
* **Compilation Scope:**
  * When editing a `.c` file: single-file mode compiles the active `.c` file; folder mode compiles `*.c` in the current folder using `cCompiler` + `cCompilerFlags`.
  * When editing a `.cpp` file: single-file mode compiles the active `.cpp` file; folder mode compiles `*.cpp` using `compiler` + `compilerFlags`.
  * *(Mixed `.c` + `.cpp` folder linking is deferred to `v0.3.0` together with per-unit `.o` object compilation.)*
* **Localization & Docs Sync:** Update `package.json`, `package.nls.json`, `package.nls.zh-tw.json`, `src/i18n.ts`, and `README.md`.

#### 2. Compile-Only Counterparts (`Compile File` & `Compile Folder`)
* **New Commands (No Default Keybindings):**
  * `cpp-auto-runner.compileOnlyActiveFile`: Compile the active `.cpp` / `.c` file without running the resulting binary.
  * `cpp-auto-runner.compileOnlyFolder`: Compile the folder project without running the resulting binary.
  * Always accessible from the Command Palette; users may bind custom shortcuts if desired.
* **Status Bar Buttons (Hidden by Default):**
  * `cpp-auto-runner.showCompileOnlyActiveFileButton` (`boolean`, default `false`): Toggle the **Compile File** status bar button.
  * `cpp-auto-runner.showCompileOnlyFolderButton` (`boolean`, default `false`): Toggle the **Compile Folder** status bar button.
* **Behavior & Localization:**
  * Follow existing `saveAllBeforeRun` and `clearTerminal` settings.
  * Provide full English and Traditional Chinese labels/tooltips in `src/i18n.ts` and `package.nls*.json`.

---

### Milestone `v0.3.0` — Incremental Build Cache (`.o` Object Files) for Folder Mode

* **Goal & Positioning:** Deliver zero-config incremental compilation for medium-sized multi-file OOP projects (5–30+ source files) without forcing users to author a `Makefile` or `CMakeLists.txt`.
* **Clean Cache Storage (`globalStorageUri`) & Platform Isolation:**
  * Store compiled `.o` object files, `.d` dependency files, and `meta.json` inside VS Code's `context.globalStorageUri` (supported since VS Code `1.49.0`, compatible with `engines.vscode: ^1.50.0`), keyed by a hash of `(normalizedProjectDir, process.platform, process.arch)`.
  * Keeps the user's workspace folder completely clean with zero `.o` / `.d` artifacts or `.gitignore` clutter, and guarantees environments sharing the same folder (e.g., Windows native vs. WSL, or x64 vs. ARM64) never collide or reuse incompatible `.o` files.
* **Header Dependency Tracking (`-MMD -MP`) & Content Hashing:**
  * Compile each translation unit with `-MMD -MP -c <src> -o <cache>/<unit>.o` so GCC/Clang automatically emits `.d` files listing all included headers.
  * Parse `.d` files in a pure, unit-testable `src/buildCache.ts` module and verify **content hashes (SHA-256)** of each source file and its transitive headers (using `mtime` + size as a fast check before hashing) so Git operations like `git checkout`, switching branches, or restoring older commits never cause stale `.o` cache hits.
  * Invalidate cached `.o` files whenever the compiler command, compiler flags, or `platform`/`arch` change (tracked via `meta.json`).
  * Prune stale `.o` / `.d` files when source files are deleted or renamed, then link all active `.o` files into the target output binary.
* **Mixed `.c` + `.cpp` Folder Support:**
  * Per-unit `.o` compilation naturally enables mixed `.c` (`gcc -c`) and `.cpp` (`g++ -c`) projects in the same folder, linked together with `g++`.
* **Settings & Controls:**
  * `cpp-auto-runner.incrementalBuild` (`boolean`, default `false` initially): Opt-in toggle for Folder Mode incremental caching.
  * `cpp-auto-runner.cleanBuildCache`: Command Palette action to clear cached `.o`/`.d` files for the current folder (force full rebuild).
* **Explicit Non-Goals / Boundaries:**
  * Targets GCC/Clang-compatible toolchains and single-folder projects. MSVC `cl.exe`, complex multi-directory build trees, and third-party library management remain better served by **CMake**, **Makefile**, or full C++ IDEs.

---

## 繁體中文

本文件記錄 **C/C++ Quick Run & Debug**（`cpp-folder-project-auto-runner`）接下來預計實作的功能里程碑與技術規格。

### 里程碑 `v0.2.0` — C 語言支援與純編譯按鈕 ✅ 已完成

#### 1. 支援 C 語言（`.c`）
* **啟用與編輯器偵測：**
  * `package.json` 的 `activationEvents` 同時註冊 `onLanguage:cpp` 與 `onLanguage:c`。
  * 狀態列顯示邏輯、目前編輯器檢查（`languageId === 'cpp' || languageId === 'c'`）與快捷鍵 `when` 條件（`editorLangId == cpp || editorLangId == c`）同步支援 C。
* **獨立 C 編譯器設定：**
  * `cpp-auto-runner.cCompiler`（字串，預設 `"gcc"`）：編輯 `.c` 檔時使用的編譯器指令。
  * `cpp-auto-runner.cCompilerFlags`（字串，預設 `"-std=c11 -Wall"`）：編譯 `.c` 檔時的附加參數。
  * 原有的 `cpp-auto-runner.compiler`（`"g++"`）與 `cpp-auto-runner.compilerFlags`（`"-std=c++17 -Wall"`）維持專用於 `.cpp`。
* **編譯範圍：**
  * 開啟 `.c` 檔時：單檔模式編譯當前 `.c` 檔；資料夾模式使用 `cCompiler` + `cCompilerFlags` 編譯該資料夾的 `*.c`。
  * 開啟 `.cpp` 檔時：維持編譯當前 `.cpp` 或資料夾內的 `*.cpp`。
  * *（同資料夾 `.c` 與 `.cpp` 混編連結將於 `v0.3.0` 結合 `.o` 獨立編譯一併支援。）*
* **語系與文件同步：** 同步更新 `package.json`、`package.nls.json`、`package.nls.zh-tw.json`、`src/i18n.ts` 與 `README.md`。

#### 2. 只編譯不執行按鈕（`Compile File` / `Compile Folder`）
* **新增指令（不綁定預設快捷鍵）：**
  * `cpp-auto-runner.compileOnlyActiveFile`：只編譯當前 `.cpp` / `.c` 檔，不執行程式。
  * `cpp-auto-runner.compileOnlyFolder`：只編譯整個資料夾，不執行程式。
  * 指令面板隨時可用，有需要可自行綁定快捷鍵。
* **狀態列按鈕（預設隱藏，由使用者自行開啟）：**
  * `cpp-auto-runner.showCompileOnlyActiveFileButton`（布林值，預設 `false`）：控制「只編譯檔案」狀態列按鈕顯示。
  * `cpp-auto-runner.showCompileOnlyFolderButton`（布林值，預設 `false`）：控制「只編譯資料夾」狀態列按鈕顯示。
* **行為與多語系：**
  * 遵循既有的 `saveAllBeforeRun` 與 `clearTerminal` 設定。
  * 於 `src/i18n.ts` 與 `package.nls*.json` 補齊英文與繁體中文文案。

---

### 里程碑 `v0.3.0` — Folder 模式增量編譯快取（`.o` 目的檔）

* **目標與定位：** 為 5～30+ 個檔案的中小型多檔 OOP 專案提供**零設定增量編譯**，無需自己寫 `Makefile` 或 `CMakeLists.txt`。
* **乾淨的快取存放位置（`globalStorageUri`）與平台隔離：**
  * 將 `.o` 目的檔、`.d` 相依檔與 `meta.json` 存放在 VS Code 提供的 `context.globalStorageUri`（VS Code `1.49.0+` 支援，相容 `^1.50.0`），並以 `(專案資料夾路徑, process.platform, process.arch)` 雜湊作為獨立快取鍵。
  * 完全不污染使用者的專案資料夾與 Git 版控狀態，且確保共用同份資料夾的不同環境（例如原生 Windows 與 WSL、或 x64 與 ARM64）各自隔離，不會誤用不相容的 `.o` 檔。
* **Header 相依性自動追蹤（`-MMD -MP`）與內容雜湊（防 `git checkout` 誤判）：**
  * 每個原始碼單元以 `-MMD -MP -c <src> -o <cache>/<unit>.o` 編譯，讓 GCC/Clang 自動產生 `.d` 相依清單（涵蓋所有直接與間接引入的 `.h`/`.hpp`）。
  * 新增純 TypeScript 模組 `src/buildCache.ts` 解析 `.d` 檔，並比對原始碼與 Header 的 **SHA-256 內容雜湊**（先以 `mtime` + 檔案大小作快速初篩），確保 `git checkout`、切換分支或還原舊版提交時，不會因檔案時間戳比 `.o` 舊而誤用過期快取。
  * 若偵測到編譯器、flags 或 `platform`/`arch` 變更（記錄於 `meta.json`），自動觸發全量重編。
  * 來源檔被刪除或改名時自動清理對應的舊 `.o` / `.d`，再將有效 `.o` 連結成最終執行檔。
* **順勢支援 `.c` / `.cpp` 混編：**
  * 採獨立 `.o` 編譯後，同資料夾的 `.c`（`gcc -c`）與 `.cpp`（`g++ -c`）可自然混合編譯並以 `g++` 連結。
* **設定與控制指令：**
  * `cpp-auto-runner.incrementalBuild`（布林值，初期預設 `false`）：可選開啟 Folder 模式增量編譯快取。
  * `cpp-auto-runner.cleanBuildCache`：指令面板提供「清除編譯快取 / 強制重新編譯」指令。
* **適用邊界（Non-Goals）：**
  * 鎖定 GCC/Clang 系工具鏈與單資料夾專案；MSVC `cl.exe`、多層子目錄建置圖與大型第三方套件管理仍建議交給 **CMake**、**Makefile** 或完整 C++ IDE。
