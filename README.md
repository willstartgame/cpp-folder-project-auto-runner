# C/C++ Quick Run & Debug

[English](#english) | [繁體中文](#繁體中文)

---

## English

> Learning C/C++ and tired of typing compiler commands in the terminal every single time?
> Want VS Code to have one-click Compile, Run, and Breakpoint Debug buttons without writing `launch.json` or `Makefile`?
> Need both single-file practice and multi-file folder project compilation in one lightweight extension?
>
> **This is the VS Code extension you've been looking for! Now presenting the cross-OS C/C++ Quick Run & Debug** — first-time setup wizard, automatic file saving, **C & C++** support (`.c` / `.cpp`), customizable executable output folder, smart shell detection (**PowerShell**, **CMD**, **Bash/Zsh/Fish**), Dev-C++ style external console option, and clean **Editor Title Bar Run & Debug dropdown menus**!

### 🎯 Use Cases & Limitations

* **Single-File Practice & Assignments (`Compile & Run File` / `Compile File` / `Run File`):** Ideal for learning C/C++ basics, competitive programming, or homework folders where multiple `.c` or `.cpp` files each have their own `main()`.
* **Small Multi-File / OOP Projects (`Compile & Run Folder` / `Compile Folder` / `Run Folder`):** Great for small C/C++ projects where source and header files live in one folder (e.g. `main.cpp`, `Player.cpp`, `Player.h`, or `main.c`, `utils.c`, `utils.h`) and you want zero-config compilation without writing a `Makefile`.
* **Quick Re-Runs (`Run File` / `Run Folder`):** Re-run an already-compiled executable with different test inputs without waiting for recompilation.

> [!NOTE]
> * **Supports `.c` and `.cpp` files** (activates on C and C++ files; compiles `*.c` with `gcc` when a `.c` file is active, or `*.cpp` with `g++` when a `.cpp` file is active). Mixed `.c` + `.cpp` linking in the same folder is planned for `v0.3.0`.
> * **Not recommended for large OOP projects:** Because **Folder Runner / Folder Compiler** currently does not maintain IDE project metadata, dependency graphs, or incremental build caches (`.o` object files) — it compiles all `*.c` or `*.cpp` files in the current directory from scratch on every build — it is **not well-suited for large multi-directory OOP projects** or projects requiring external libraries and incremental builds. For larger projects, please use **CMake**, **Makefile**, or a full IDE.

### ✨ Key Features
* **💾 Auto-Save Before Compile (Optional):** Automatically saves all unsaved documents before compiling, preventing you from compiling or running outdated code.
* **🛠️ C & C++ Dedicated Toolchains:** Automatically picks `cpp-auto-runner.cCompiler` (`gcc`) + `cCompilerFlags` (`-std=c11 -Wall`) for `.c` files, and `cpp-auto-runner.compiler` (`g++`) + `compilerFlags` (`-std=c++17 -Wall`) for `.cpp` files.
* **🚀 Compile & Run, Compile-Only, and Run-Only Modes:**
  * **Compile & Run File (`Ctrl+F5`):** Compiles and runs only the currently active `.c` / `.cpp` file, naming the output binary after the file itself (avoiding multiple `main()` conflicts across practice files).
  * **Compile File (Optional Button / Command Palette):** Compiles only the active `.c` / `.cpp` file without running it, printing `Build succeeded: <binary>` on success.
  * **Run File (No Compile):** Directly runs the already-compiled executable for the active `.c` / `.cpp` file without recompiling. If no executable exists, it prompts you to use **Compile & Run** with a one-click button.
  * **Compile & Run Folder (`Ctrl+Shift+F5`):** Compiles all `.c` or `.cpp` files in the current directory into a single executable (default: `main`) and runs it.
  * **Compile Folder (Optional Button / Command Palette):** Compiles the folder project without running it, printing `Build succeeded: <binary>` on success.
  * **Run Folder (No Compile):** Directly runs the already-compiled folder executable without recompiling, or prompts you to compile first if missing.
* **🌐 Cross-Platform & Multi-Shell Support:**
  * Works on Windows, macOS, and Linux.
  * Dynamically detects **PowerShell**, **Command Prompt (CMD)**, and **Bash/Zsh/Fish**, using safe path escaping (spaces, single quotes, `$`), `cd /d` & `cls` on CMD, and `.exe` resolution on Windows.
* **🗣️ Multi-Language UI (English Default / Auto-Detect / 繁體中文):**
  * Defaults to `auto`: automatically uses Traditional Chinese in `zh-TW`/`zh-HK` VS Code environments and English everywhere else.
  * Switchable anytime via `cpp-auto-runner.language` (`auto`, `en`, `zh-TW`) without reloading VS Code.
* **⚙️ Clean Editor Title Bar Menus & Optional Status Bar:**
  * Displays matching collapsible dropdown menus in the top-right Editor Title Bar: **C + Play** (`Compile & Run`, `Compile`, `Run`, plus a nested **`Settings & Guide ▸`** submenu) and **C + Bug** (`Debug Active File`, `Debug Whole Folder`, `Beginner Debug Guide`), plus a dynamic **`■ Stop (Ctrl+C)`** button whenever the integrated runner terminal is open.
  * Prefer classic bottom-left buttons? Enable `cpp-auto-runner.showStatusBarButtons` in Settings and individually toggle any of the status bar buttons, plus customize C/C++ compilers, flags, output binary name, and terminal behavior.
* **🚀 First-Time Setup Wizard & Dev-C++ Friendly Terminal Controls:**
  * Automatically opens a **Quick Setup Wizard** the first time you open a `.c`/`.cpp` file to detect & bind compilers (even outside `PATH`), pick **VS Code Bottom Terminal** vs. **Dev-C++ Style Pop-Out Window**, customize your OOP folder output name (`main`), pick C++/C standards, and check debugger readiness.
  * Integrated terminal runs auto-focus (`focusTerminalOnRun`) for immediate `cin`/`scanf` input, show a one-time beginner tip, and provide a dynamic **Stop Program** button (`Ctrl+C` + one-click Force Close).
* **📚 Built-in Bilingual Guide Center & Settings Cheat Sheet:**
  * Includes an interactive 3-tab Guide Webview (**① Compiler Setup & PATH**, **② Run & Compiler Flags**, **③ Beginner Debug Guide**) with an in-page `繁體中文 | English` switch and a one-click **Open Extension Settings** button.
  * VS Code Settings fields display Markdown examples (such as switching C++11/17/20/23 or C99/11/17, `-Wall`, `-O2`, `-lm`) with clickable links directly to the built-in guide.
* **🐞 Zero-`launch.json` Debugging & Beginner Guidance:**
  * Automatically compiles with `-g -O0` debug symbols and launches VS Code's native breakpoint & variable debugger via **Microsoft C/C++** (`cppdbg`) or **CodeLLDB** (`lldb`) without writing `launch.json`.
  * Includes a non-blocking hint if no red breakpoint is set and a built-in **Beginner Debug Guide** explaining why compiling is required, how to set breakpoints, and what every debug toolbar button does.

### 📦 Installation (from GitHub Releases `.vsix`)

1. Download the latest `.vsix` file (e.g. `cpp-folder-project-auto-runner-0.2.1.vsix`) from the [GitHub Releases](https://github.com/willstartgame/cpp-folder-project-auto-runner/releases/latest) page.
2. **Option A — VS Code UI:**
   * Open the **Extensions** view (`Ctrl + Shift + X`).
   * Click the **`...`** menu in the top-right corner of the Extensions sidebar → **Install from VSIX...**.
   * Select the downloaded `.vsix` file.
3. **Option B — Terminal CLI:**
   ```bash
   code --install-extension cpp-folder-project-auto-runner-0.2.1.vsix
   ```

### 🚀 How to Use & Shortcuts
1. Open a folder containing C or C++ files and open a `.c` or `.cpp` file in VS Code.
2. Click the **`▶` Play dropdown icon** in the top-right Editor Title Bar (or use the Command Palette, shortcuts, or optional bottom-left status bar buttons):
   * **`▶ Compile & Run File`** (`Ctrl + F5`): Save, compile active `.c` / `.cpp`, and run.
   * **`🔧 Compile File`**: Save and compile active `.c` / `.cpp` without running.
   * **`▶ Run File`**: Run existing executable for active `.c` / `.cpp` without compiling.
   * **`▶ Compile & Run Folder`** (`Ctrl + Shift + F5`): Save, compile all `*.c` or `*.cpp` in the folder, and run.
   * **`📦 Compile Folder`**: Save and compile all `*.c` or `*.cpp` in the folder without running.
   * **`▶ Run Folder`**: Run existing folder executable (`outputName`) without compiling.
   * **`⚙ Settings & Guide ▸`**: Nested submenu with **Quick Setup Wizard**, **Extension Settings**, and **Setup & Usage Guide** (compiler installation, `PATH` setup, and compiler flags cheat sheet).
   * **`■ Stop Running Program (Ctrl+C)`**: Appears dynamically in both the Editor Title Bar and bottom-left Status Bar while the integrated runner terminal is open — click it to abort infinite loops (with an optional Force Close action).
3. Click the **`🐞` Debug dropdown icon** next to Play in the top-right Editor Title Bar to debug without `launch.json`:
   * **`🐞 Debug Active File`**: Auto-save, compile active `.c` / `.cpp` with `-g -O0`, and start VS Code's breakpoint debugger.
   * **`🐞 Debug Whole Folder`**: Auto-save, compile all `*.c` or `*.cpp` in the folder with `-g -O0`, and start VS Code's breakpoint debugger.
   * **`📖 Beginner Debug Guide`**: Open the built-in Guide Center directly on the Debug tab (explaining compilation, red breakpoints, variable inspection, and every debug toolbar button).

### 🛠️ Quick Compiler Setup & Common Flags
* **Compiler required:** VS Code is an editor, not a compiler.
  * **Windows:** Install **MSYS2** (`https://www.msys2.org/`), run `pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain` in **MSYS2 UCRT64**, add `C:\msys64\ucrt64\bin` to `PATH`, and restart VS Code.
  * **macOS:** Run `xcode-select --install`.
  * **Linux (Ubuntu/Debian):** Run `sudo apt update && sudo apt install build-essential gdb`.
* **Useful flags (`cpp-auto-runner.compilerFlags` / `cCompilerFlags`):**
  * Change C++ / C version: `-std=c++20`, `-std=c++23`, `-std=c11`, `-std=c17`
  * Warnings & optimization: `-Wall -Wextra`, `-O2`
  * Libraries & headers: `-lm`, `-lpthread`, `-I./include`
  * Windows UTF-8 console output: `-finput-charset=UTF-8 -fexec-charset=UTF-8`

### 🐞 Beginner's Debug Guide
* **Prerequisites:** Make sure a compiler (`gcc`/`g++` with `gdb`, or `clang`/`lldb` on macOS) and either **Microsoft C/C++** (`ms-vscode.cpptools`) or **CodeLLDB** (`vadimcn.vscode-lldb`) are installed.
* **Why compile before debugging?** Computers cannot run `.c`/`.cpp` text directly; compiling with `-g -O0` embeds line numbers and variable names so VS Code can pause and show values.
* **How to pause (Red Breakpoint):** Click in the empty margin to the left of a line number to place a **red dot**. (Or turn on `cpp-auto-runner.debugStopAtEntry` to pause automatically at `main()`.)
* **Debug Toolbar Buttons:**

| Icon | Button | Shortcut | What it does |
| :--- | :--- | :--- | :--- |
| ▶ | **Continue** | `F5` | Resume running until the next red breakpoint or program end. |
| ↷ | **Step Over** | `F10` | Execute the current line and move to the next line (runs function calls in one step). |
| ↓ | **Step Into** | `F11` | Step inside a function called on the current line to trace it line by line. |
| ↑ | **Step Out** | `Shift+F11` | Finish the rest of the current function and return to its caller. |
| ↻ | **Restart** | `Ctrl+Shift+F5` | Restart the debug session from the beginning. |
| ■ | **Stop** | `Shift+F5` | Stop debugging and terminate the program. |

### ⚙️ Settings
Search for `C/C++ Quick Run & Debug` in VS Code **Settings** to customize the behavior:

| Setting Name | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `cpp-auto-runner.compiler` | string | `"g++"` | C++ compiler command for `.cpp` files (e.g. `g++`, `clang++`). |
| `cpp-auto-runner.compilerFlags` | string | `"-std=c++17 -Wall"` | Additional C++ compiler flags (e.g. `-std=c++20 -O2`). |
| `cpp-auto-runner.cCompiler` | string | `"gcc"` | C compiler command for `.c` files (e.g. `gcc`, `clang`). |
| `cpp-auto-runner.cCompilerFlags` | string | `"-std=c11 -Wall"` | Additional C compiler flags (e.g. `-std=c11 -O2`). |
| `cpp-auto-runner.outputName` | string | `"main"` | Output executable name for folder compilation (`.exe` is appended automatically on Windows). |
| `cpp-auto-runner.outputDirectory` | string | `""` | Output folder for executables (`""` = same folder; e.g. `"output"` auto-creates subfolder; `cwd` stays in source folder). |
| `cpp-auto-runner.showEditorTitleMenu` | boolean | `true` | Show the collapsible Play dropdown menu in the top-right Editor Title Bar for C/C++ files. |
| `cpp-auto-runner.showDebugEditorTitleMenu` | boolean | `true` | Show the collapsible Debug dropdown menu in the top-right Editor Title Bar for C/C++ files. |
| `cpp-auto-runner.showStatusBarButtons` | boolean | `false` | Show action buttons on the bottom status bar (controlled individually by the `show*Button` settings below). |
| `cpp-auto-runner.showRunActiveFileButton` | boolean | `true` | Show `Compile & Run File` button on the status bar. |
| `cpp-auto-runner.showCompileOnlyActiveFileButton` | boolean | `false` | Show `Compile File` (no run) button on the status bar. |
| `cpp-auto-runner.showRunOnlyActiveFileButton` | boolean | `true` | Show `Run File` (no compile) button on the status bar. |
| `cpp-auto-runner.showDebugActiveFileButton` | boolean | `false` | Show `Debug File` button on the status bar. |
| `cpp-auto-runner.showRunFolderButton` | boolean | `true` | Show `Compile & Run Folder` button on the status bar. |
| `cpp-auto-runner.showCompileOnlyFolderButton` | boolean | `false` | Show `Compile Folder` (no run) button on the status bar. |
| `cpp-auto-runner.showRunOnlyFolderButton` | boolean | `true` | Show `Run Folder` (no compile) button on the status bar. |
| `cpp-auto-runner.showDebugFolderButton` | boolean | `false` | Show `Debug Folder` button on the status bar. |
| `cpp-auto-runner.debugFlags` | string | `"-g -O0"` | Additional compiler flags appended when compiling for debugging. |
| `cpp-auto-runner.debugStopAtEntry` | boolean | `false` | Automatically pause at the first line of `main()` when debugging starts. |
| `cpp-auto-runner.debuggerBackend` | string | `"auto"` | Debug adapter extension (`"auto"`, `"cppdbg"`, or `"lldb"`). |
| `cpp-auto-runner.debuggerPath` | string | `""` | Custom path to `gdb` or `lldb` executable (empty = auto-detect). |
| `cpp-auto-runner.saveAllBeforeRun` | boolean | `true` | Save all open files before compiling and running. |
| `cpp-auto-runner.clearTerminal` | boolean | `true` | Clear terminal screen before compiling/running. |
| `cpp-auto-runner.focusTerminalOnRun` | boolean | `true` | Focus the bottom integrated terminal on Run for `cin`/`scanf` input and `Ctrl+C`. |
| `cpp-auto-runner.runInExternalTerminal` | boolean | `false` | Dev-C++ style pop-out window mode (compile in VS Code first, then run in a standalone console window). |
| `cpp-auto-runner.language` | string | `"auto"` | UI language (`"auto"`, `"en"`, `"zh-TW"`). |

### 🔍 Troubleshooting & FAQ
* **Q: Why does it say `g++ is not recognized`, `gcc is not recognized`, or `command not found`?**
  * A: Make sure a C/C++ compiler (GCC/Clang) is installed and added to your system `PATH`.
* **Q: I have multiple files with their own `main()` in one folder, and compiling the whole folder fails.**
  * A: Use **`Compile & Run File`** (`Ctrl + F5`) to compile only the active file. You can also hide the folder buttons in Settings.
* **Q: I clicked `Run File` / `Run Folder` and got a warning that the executable was not found.**
  * A: Click the **`Compile & Run`** button right inside the warning notification to compile it first; after that, `Run File` / `Run Folder` will execute it directly without recompiling.

### 🗺️ Roadmap
Planned features and technical specifications are tracked in [ROADMAP.md](./ROADMAP.md):
* **`v0.2.0` (Completed) — C Support & Compile-Only Buttons:**
  * Supports `.c` files with dedicated `cCompiler` (`gcc`) and `cCompilerFlags` (`-std=c11 -Wall`), plus **Compile File** / **Compile Folder** commands and opt-in status bar buttons.
* **`v0.3.0` — Incremental Build Cache (`.o` Object Files):**
  * Opt-in Folder Mode incremental compilation using GCC/Clang `-MMD -MP` header dependency tracking stored cleanly in VS Code's extension cache directory, plus a Clean Build Cache command and mixed `.c` + `.cpp` folder linking.

---

## 繁體中文

> 在學 C/C++，懶得每次都要在 Terminal 打指令編譯？
> 想讓 VS Code 像其他 C++ IDE 一樣，直接有編譯與執行按鈕？
> 在學 C++ OOP，想快速編譯整個資料夾的所有檔案，但寫 `Makefile` 太麻煩？
>
> **這就是你要的 VS Code 擴充功能！Now presenting 所有 OS 都通用的 C/C++ Quick Run & Debug** — 首次開啟自動精靈引導、自動存檔、**完整支援 C 與 C++**（`.c` / `.cpp`）、自訂 `.exe` 輸出資料夾、跨平台偵測終端機（**PowerShell**、**CMD**、**Bash/Zsh/Fish**）、Dev-C++ 獨立彈出視窗模式，並在編輯器右上角提供清爽的 **執行 / 除錯摺疊下拉選單**，免寫 `launch.json` 與 `Makefile` 一次滿足單檔練習與多檔資料夾專案！

### 🎯 使用情境與適用範圍

* **單檔語法練習 / 刷題 / 作業（`編譯並執行檔案` / `編譯檔案` / `執行檔案`）：** 適合資料夾內放了很多練習題、每個 `.c` 或 `.cpp` 都有各自 `main()` 的情境，單獨編譯不怕重複定義衝突。
* **中小型多檔 / C/C++ OOP 練習專案（`編譯並執行資料夾` / `編譯資料夾` / `執行資料夾`）：** 適合把 `main.cpp`、各類別的 `.cpp` 與 `.h`（或 `main.c`、`utils.c`、`utils.h`）放在同一個資料夾內的小型專案，免寫 `Makefile` 一鍵全部編譯執行。
* **重複測資快速測試（`執行檔案` / `執行資料夾`）：** 沒改程式碼、只想用不同輸入多測幾次時，直接跑既有執行檔省去重編時間。

> [!NOTE]
> * **支援 `.c` 與 `.cpp` 檔案**（在開啟 C 或 C++ 檔案時啟用；開啟 `.c` 時以 `gcc` 編譯 `*.c`，開啟 `.cpp` 時以 `g++` 編譯 `*.cpp`）。同資料夾 `.c` 與 `.cpp` 混編連結預計於 `v0.3.0` 支援。
> * **大型 OOP 專案不太適用：** 由於 **Folder Runner / Folder Compiler** 目前不會保存專案設定檔、相依性追蹤或增量編譯紀錄（`.o` 檔），每次編譯都是將目前資料夾下的所有 `*.c` 或 `*.cpp` 重新一起編譯；因此**不適合大型、多層子資料夾、需要連結外部函式庫或講求增量編譯速度的 OOP 專案**。這類專案建議改用 **CMake**、**Makefile** 或完整的 C++ IDE。

### ✨ 核心功能
* **💾 編譯前自動存檔（可選）：** 編譯時自動儲存所有未存檔的檔案，避免編譯或執行到舊程式碼。
* **🛠️ 獨立 C / C++ 編譯器設定：** 編輯 `.c` 檔自動使用 `cpp-auto-runner.cCompiler`（`gcc`）+ `cCompilerFlags`（`-std=c11 -Wall`）；編輯 `.cpp` 檔則使用 `cpp-auto-runner.compiler`（`g++`）+ `compilerFlags`（`-std=c++17 -Wall`）。
* **🚀 編譯並執行 + 純編譯 + 純執行三組模式：**
  * **編譯並執行檔案 (`Ctrl+F5`)：** 僅編譯並執行目前開啟的 `.c` / `.cpp` 檔案，輸出執行檔自動與該檔同名，解決練習題多個 `main()` 衝突。
  * **編譯檔案（不執行，可選按鈕 / 指令面板）：** 僅編譯當前 `.c` / `.cpp` 檔案，成功時於終端機顯示 `Build succeeded: <執行檔>`。
  * **執行檔案（不編譯）：** 直接執行該 `.c` / `.cpp` 對應的既有執行檔（不重新編譯）；若找不到執行檔，會跳出警告提示並附帶一鍵「立即編譯並執行」按鈕。
  * **編譯並執行資料夾 (`Ctrl+Shift+F5`)：** 一次編譯資料夾內所有 `.c` 或 `.cpp` 檔案並輸出為自訂主檔名（預設 `main`）。
  * **編譯資料夾（不執行，可選按鈕 / 指令面板）：** 僅編譯資料夾所有同語言檔案，成功時於終端機顯示 `Build succeeded: <執行檔>`。
  * **執行資料夾（不編譯）：** 直接執行整個資料夾對應的既有執行檔，若找不到一樣會提示改用編譯並執行。
* **🌐 跨平台與多終端機相容：**
  * 支援 Windows、macOS 與 Linux。
  * 自動偵測 **PowerShell**、**CMD**、**Bash/Zsh/Fish**，支援路徑空白/單引號/`$` 安全逸出、CMD 跨磁碟切換 (`cd /d`) 與清空畫面 (`cls`)，以及 Windows `.exe` 執行檔自動對應。
* **🗣️ 多語系介面（預設英文 / 自動偵測 / 繁體中文）：**
  * 預設 `auto`：偵測到 VS Code 為繁體中文環境時顯示中文，其餘環境一律顯示英文。
  * 可於設定 `cpp-auto-runner.language` 隨時切換 `auto` / `en` / `zh-TW`，免重開立即生效。
* **⚙️ 清爽的右上角摺疊選單與可選狀態列：**
  * 預設於編輯器右上角提供成套的 **C + ▶ 執行選單**（含折疊子選單 **`設定與教學 ▸`**）與 **C + 🐞 除錯選單**；執行時還會動態出現 **`■ 停止程式 (Ctrl+C)`** 按鈕（右上角與左下角雙入口），關閉終端機即自動隱藏。
  * 若習慣舊版底部狀態列按鈕，可於設定開啟 `cpp-auto-runner.showStatusBarButtons`，即可搭配下方獨立開關顯示所需按鈕，並支援自訂 C/C++ 編譯器、編譯參數、輸出檔名與終端機行為。
* **🚀 首次開啟自動導覽「初始設定精靈」& Dev-C++ 友善終端機體驗：**
  * 首次開啟 `.c`/`.cpp` 檔自動彈出**初始設定精靈**，幫你自動掃描與綁定編譯器（含常見免 PATH 路徑）、選擇**內建終端機**或 **Dev-C++ 風格獨立彈出視窗**、調整 OOP 資料夾執行檔名（預設 `main`）、選擇 C++/C 標準與檢查除錯器狀態。
  * 內建終端機執行時會自動聚焦（`focusTerminalOnRun`）方便直接輸入 `cin`/`scanf`，並於首次執行顯示新手友善提示。
* **📚 內建雙語「完整教學中心」與設定頁參數速查：**
  * 整合 **① 編譯器安裝與 PATH**、**② 執行與編譯參數**、**③ 新手除錯指南** 三大分頁，支援頁內切換 **繁體中文 / English** 與一鍵打開擴充設定。
  * VS Code 擴充設定頁支援 Markdown 顯示常用版本與參數範例（例如 `-std=c++20`、`-std=c11`、`-Wall -Wextra`、`-O2`、`-lm`）並可點擊連結直接打開對應教學。
* **🐞 免寫 `launch.json` 原生斷點除錯與新手引導：**
  * 自動以 `-g -O0` 編譯並呼叫 **Microsoft C/C++**（`cppdbg`）或 **CodeLLDB**（`lldb`）啟動 VS Code 原生中斷點與變數檢視介面。
  * 若尚未設紅點會跳出不中斷的友善提醒，並內建**新手除錯指南**分頁，用白話解釋為何要編譯、如何下紅點與除錯時每顆按鈕的用處。

### 📦 安裝方式（從 GitHub Releases 下載 `.vsix`）

1. 前往 [GitHub Releases](https://github.com/willstartgame/cpp-folder-project-auto-runner/releases/latest) 下載最新版的 `.vsix` 安裝檔（例如 `cpp-folder-project-auto-runner-0.2.1.vsix`）。
2. **方法 A — VS Code 介面安裝：**
   * 打開左側 **延伸模組 (Extensions)** 面板（`Ctrl + Shift + X`）。
   * 點擊面板右上角的 **`...`** → 選擇 **「從 VSIX 安裝... (Install from VSIX...)」**。
   * 選取剛才下載的 `.vsix` 檔案即可完成安裝。
3. **方法 B — 終端機指令安裝：**
   ```bash
   code --install-extension cpp-folder-project-auto-runner-0.2.1.vsix
   ```

### 🚀 如何使用與快速鍵
1. 用 VS Code 開啟包含 C 或 C++ 檔案的資料夾並打開一個 `.c` 或 `.cpp` 檔案。
2. 點擊編輯器右上角的 **`▶` Play 下拉選單圖示**（或使用指令面板、快捷鍵，亦可於設定開啟底部狀態列按鈕）：
   * **`▶ 編譯並執行檔案`**（`Ctrl + F5`）：存檔 → 編譯當前 `.c` / `.cpp` → 執行。
   * **`🔧 編譯檔案`**：存檔 → 僅編譯當前 `.c` / `.cpp`（不執行）。
   * **`▶ 執行檔案`**：不編譯，直接執行當前 `.c` / `.cpp` 對應的既有執行檔。
   * **`▶ 編譯並執行資料夾`**（`Ctrl + Shift + F5`）：存檔 → 編譯資料夾所有 `*.c` 或 `*.cpp` → 執行。
   * **`📦 編譯資料夾`**：存檔 → 僅編譯資料夾所有 `*.c` 或 `*.cpp`（不執行）。
   * **`▶ 執行資料夾`**：不編譯，直接執行資料夾既有執行檔（預設 `main`）。
   * **`⚙ 設定與教學 ▸`**：巢狀子選單，內含「**初始設定精靈**」、「**擴充功能設定**」與「**完整安裝與使用教學**」（編譯器安裝、PATH 設定與常用編譯參數速查）。
   * **`■ 停止執行中的程式 (Ctrl+C)`**：執行中才會在右上角與左下角動態出現，遇無窮迴圈點一下即可送出 `Ctrl+C`（並附「強制關閉終端機」按鈕）。
3. 點擊 Play 旁邊的 **`🐞` Debug 下拉選單圖示**即可免寫 `launch.json` 直接除錯：
   * **`🐞 除錯當前檔案`**：存檔 → 自動以 `-g -O0` 編譯當前 `.c` / `.cpp` → 啟動原生斷點除錯。
   * **`🐞 除錯整個資料夾`**：存檔 → 自動以 `-g -O0` 編譯資料夾所有 `*.c` 或 `*.cpp` → 啟動原生斷點除錯。
   * **`📖 新手除錯指南`**：直接切換到內建教學中心的除錯分頁，白話解釋編譯、紅點中斷點、看變數與每顆除錯按鈕的功用。

### 🛠️ 編譯器安裝與常用參數速查
* **必須先安裝編譯器：** VS Code 只是編輯器，本身不含編譯器：
  * **Windows：** 安裝 **MSYS2**（`https://www.msys2.org/`），在 **MSYS2 UCRT64** 執行 `pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain`，將 `C:\msys64\ucrt64\bin` 加入環境變數 `PATH` 後**重開 VS Code**。
  * **macOS：** 執行 `xcode-select --install`。
  * **Linux (Ubuntu/Debian)：** 執行 `sudo apt update && sudo apt install build-essential gdb`。
* **常用參數範例（可貼在 `cpp-auto-runner.compilerFlags` / `cCompilerFlags`）：**
  * 切換 C++ / C 標準版本：`-std=c++20`、`-std=c++23`、`-std=c11`、`-std=c17`
  * 警告與最佳化：`-Wall -Wextra`、`-O2`
  * 函式庫與標頭檔路徑：`-lm`、`-lpthread`、`-I./include`
  * Windows 終端機 UTF-8 中文輸出：`-finput-charset=UTF-8 -fexec-charset=UTF-8`

### 🐞 新手除錯快速入門
* **前置需求：** 需已安裝編譯器與除錯器（`gcc`/`g++` 搭配 `gdb`，或 macOS 的 `clang`/`lldb`），並在 VS Code 安裝 **Microsoft C/C++**（`ms-vscode.cpptools`）或 **CodeLLDB**（`vadimcn.vscode-lldb`）。
* **為什麼除錯前要先編譯？** 電腦看不懂 `.c`/`.cpp` 文字程式碼，必須先編譯成執行檔；加上 `-g -O0` 後，VS Code 才知道每一行程式碼對應到哪裡並顯示變數值。
* **如何設紅點中斷點？** 在行號左邊空白處點一下就會出現紅點，程式跑到這一行之前會暫停。（也可以到設定開啟 `cpp-auto-runner.debugStopAtEntry` 自動停在 `main()` 第一行。）
* **除錯工具列按鈕用處：**

| 圖示 | 名稱 | 快捷鍵 | 用處說明 |
| :--- | :--- | :--- | :--- |
| ▶ | **繼續 (Continue)** | `F5` | 全速繼續執行，直到下一個紅點或程式結束。 |
| ↷ | **單步跳過 (Step Over)** | `F10` | 執行目前這一行並停在下一行（遇到函式呼叫會直接跑完不跳入）。 |
| ↓ | **單步進入 (Step Into)** | `F11` | 跳進目前這行呼叫的函式內部一行一行追蹤。 |
| ↑ | **單步跳出 (Step Out)** | `Shift+F11` | 跑完目前函式並停在回到呼叫處的那一行。 |
| ↻ | **重新開始 (Restart)** | `Ctrl+Shift+F5` | 從頭重新開始本次除錯。 |
| ■ | **停止 (Stop)** | `Shift+F5` | 立即停止除錯並結束程式。 |

### ⚙️ 設定選項
到 VS Code **設定 (Settings)** 搜尋 `C/C++ Quick Run & Debug` 即可調整：

| 設定項目 | 型態 | 預設值 | 說明 |
| :--- | :--- | :--- | :--- |
| `cpp-auto-runner.compiler` | 字串 | `"g++"` | C++ 編譯器指令，用於 `.cpp`（例如 `g++`、`clang++`）。 |
| `cpp-auto-runner.compilerFlags` | 字串 | `"-std=c++17 -Wall"` | C++ 編譯參數（例如 `-std=c++20 -O2`）。 |
| `cpp-auto-runner.cCompiler` | 字串 | `"gcc"` | C 語言編譯器指令，用於 `.c`（例如 `gcc`、`clang`）。 |
| `cpp-auto-runner.cCompilerFlags` | 字串 | `"-std=c11 -Wall"` | C 語言編譯參數（例如 `-std=c11 -O2`）。 |
| `cpp-auto-runner.outputName` | 字串 | `"main"` | 編譯整個資料夾時的執行檔主檔名（Windows 會自動補 `.exe`）。 |
| `cpp-auto-runner.outputDirectory` | 字串 | `""` | 執行檔輸出資料夾（`""` = 與原始碼同層；填入如 `"output"` 會自動建立子資料夾，工作目錄仍維持原程式碼資料夾）。 |
| `cpp-auto-runner.showEditorTitleMenu` | 布林值 | `true` | 是否在編輯器右上角標題列顯示 C/C++ 摺疊 Play 下拉選單。 |
| `cpp-auto-runner.showDebugEditorTitleMenu` | 布林值 | `true` | 是否在編輯器右上角標題列顯示 C/C++ 摺疊 Debug 下拉選單。 |
| `cpp-auto-runner.showStatusBarButtons` | 布林值 | `false` | 是否在底部狀態列顯示按鈕（開啟後由下方各別 `show*Button` 設定控制顯示項目）。 |
| `cpp-auto-runner.showRunActiveFileButton` | 布林值 | `true` | 是否顯示「編譯並執行檔案」按鈕。 |
| `cpp-auto-runner.showCompileOnlyActiveFileButton` | 布林值 | `false` | 是否顯示「編譯檔案（不執行）」按鈕。 |
| `cpp-auto-runner.showRunOnlyActiveFileButton` | 布林值 | `true` | 是否顯示「執行檔案（不編譯）」按鈕。 |
| `cpp-auto-runner.showDebugActiveFileButton` | 布林值 | `false` | 是否顯示「除錯檔案」按鈕。 |
| `cpp-auto-runner.showRunFolderButton` | 布林值 | `true` | 是否顯示「編譯並執行資料夾」按鈕。 |
| `cpp-auto-runner.showCompileOnlyFolderButton` | 布林值 | `false` | 是否顯示「編譯資料夾（不執行）」按鈕。 |
| `cpp-auto-runner.showRunOnlyFolderButton` | 布林值 | `true` | 是否顯示「執行資料夾（不編譯）」按鈕。 |
| `cpp-auto-runner.showDebugFolderButton` | 布林值 | `false` | 是否顯示「除錯資料夾」按鈕。 |
| `cpp-auto-runner.debugFlags` | 字串 | `"-g -O0"` | 除錯編譯時額外附加的參數。 |
| `cpp-auto-runner.debugStopAtEntry` | 布林值 | `false` | 開始除錯時是否自動暫停在 `main()` 第一行。 |
| `cpp-auto-runner.debuggerBackend` | 字串 | `"auto"` | 除錯後端擴充功能（`"auto"` / `"cppdbg"` / `"lldb"`）。 |
| `cpp-auto-runner.debuggerPath` | 字串 | `""` | 自訂 `gdb` 或 `lldb` 執行檔路徑（留空代表自動偵測）。 |
| `cpp-auto-runner.saveAllBeforeRun` | 布林值 | `true` | 編譯或執行前是否自動儲存所有未儲存檔案。 |
| `cpp-auto-runner.clearTerminal` | 布林值 | `true` | 編譯或執行前是否先清空終端機畫面。 |
| `cpp-auto-runner.focusTerminalOnRun` | 布林值 | `true` | 執行時是否自動聚焦到底部終端機，方便直接輸入 `cin`/`scanf` 與按 `Ctrl+C`。 |
| `cpp-auto-runner.runInExternalTerminal` | 布林值 | `false` | Dev-C++ 風格獨立彈出視窗模式（先在 VS Code 編譯，成功後彈出獨立黑框執行，結束暫停）。 |
| `cpp-auto-runner.language` | 字串 | `"auto"` | 介面語言（`"auto"` 自動偵測 / `"en"` 英文 / `"zh-TW"` 繁體中文）。 |

### 🗺️ 未來規劃 (Roadmap)
完整目標與技術規格詳見 [ROADMAP.md](./ROADMAP.md)：
* **`v0.2.0`（已完成）— 支援 C 語言與只編譯按鈕：**
  * 支援 `.c` 檔案，提供獨立的 `cCompiler`（預設 `gcc`）與 `cCompilerFlags`（預設 `-std=c11 -Wall`），並新增 **編譯檔案 (`Compile File`)** 與 **編譯資料夾 (`Compile Folder`)** 指令與可選狀態列按鈕。
* **`v0.3.0` — Folder 模式增量編譯快取（`.o` 目的檔）：**
  * 透過 GCC/Clang `-MMD -MP` 自動追蹤 Header 相依性，將 `.o` / `.d` 快取存於 VS Code 擴充專屬目錄（不弄髒專案資料夾），附帶清除快取指令並順勢支援 `.c` + `.cpp` 混編。
