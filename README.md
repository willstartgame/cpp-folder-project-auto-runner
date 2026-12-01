# C++ Folder Project Auto Runner

[English](#english) | [繁體中文](#繁體中文)

---

## English

A VS Code extension designed for C++ developers and students. It automatically saves files, detects your OS and terminal shell (**PowerShell**, **CMD**, or **Bash/Zsh/Fish**), and gives you dedicated status bar buttons to **Compile & Run** or **Run without recompiling** for both single files and whole folders!

### ✨ Key Features
* **💾 Auto-Save Before Compile (Optional):** Automatically saves all unsaved documents before compiling, preventing you from running outdated builds.
* **🛠️ Compile & Run + Run-Only Modes:**
  * **Compile & Run File (`Ctrl+F5`):** Compiles and runs only the currently active `.cpp` file, naming the output binary after the file itself (avoiding multiple `main()` conflicts across practice files).
  * **Run File (No Compile):** Directly runs the already-compiled executable for the active `.cpp` file without recompiling. If no executable exists, it prompts you to use **Compile & Run** with a one-click button.
  * **Compile & Run Folder (`Ctrl+Shift+F5`):** Compiles all `.cpp` files in the current directory into a single executable (default: `main`) and runs it.
  * **Run Folder (No Compile):** Directly runs the already-compiled folder executable without recompiling, or prompts you to compile first if missing.
* **🌐 Cross-Platform & Multi-Shell Support:**
  * Works on Windows, macOS, and Linux.
  * Dynamically detects **PowerShell**, **Command Prompt (CMD)**, and **Bash/Zsh/Fish**, using safe path escaping (spaces, single quotes, `$`), `cd /d` & `cls` on CMD, and `.exe` resolution on Windows.
* **🗣️ Multi-Language UI (English Default / Auto-Detect / 繁體中文):**
  * Defaults to `auto`: automatically uses Traditional Chinese in `zh-TW`/`zh-HK` VS Code environments and English everywhere else.
  * Switchable anytime via `cpp-auto-runner.language` (`auto`, `en`, `zh-TW`) without reloading VS Code.
* **⚙️ Customizable Status Bar:**
  * Individually show or hide any of the 4 status bar buttons, customize compiler (`g++`, `clang++`), flags, output binary name, and terminal clearing.

### 📦 Installation (from GitHub Releases `.vsix`)

1. Download the latest `.vsix` file (e.g. `cpp-folder-project-auto-runner-0.1.0.vsix`) from the [GitHub Releases](https://github.com/willstartgame/cpp-folder-project-auto-runner/releases/latest) page.
2. **Option A — VS Code UI:**
   * Open the **Extensions** view (`Ctrl + Shift + X`).
   * Click the **`...`** menu in the top-right corner of the Extensions sidebar → **Install from VSIX...**.
   * Select the downloaded `.vsix` file.
3. **Option B — Terminal CLI:**
   ```bash
   code --install-extension cpp-folder-project-auto-runner-0.1.0.vsix
   ```

### 🚀 How to Use & Shortcuts
1. Open a folder containing C++ files and open a `.cpp` file in VS Code.
2. Use the status bar buttons (bottom-left) or shortcuts:
   * **`▶ Compile & Run File`** (`Ctrl + F5`): Save, compile active `.cpp`, and run.
   * **`▶ Run File`**: Run existing executable for active `.cpp` without compiling.
   * **`▶ Compile & Run Folder`** (`Ctrl + Shift + F5`): Save, compile all `*.cpp` in the folder, and run.
   * **`▶ Run Folder`**: Run existing folder executable (`outputName`) without compiling.

### ⚙️ Settings
Search for `C++ Auto Runner` in VS Code **Settings** to customize the behavior:

| Setting Name | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `cpp-auto-runner.compiler` | string | `"g++"` | C++ compiler command (e.g. `g++`, `clang++`). |
| `cpp-auto-runner.compilerFlags` | string | `"-std=c++17 -Wall"` | Additional compiler flags (e.g. `-std=c++20 -O2`). |
| `cpp-auto-runner.outputName` | string | `"main"` | Output executable name for folder compilation (`.exe` is appended automatically on Windows). |
| `cpp-auto-runner.showRunActiveFileButton` | boolean | `true` | Show `Compile & Run File` button on the status bar. |
| `cpp-auto-runner.showRunOnlyActiveFileButton` | boolean | `true` | Show `Run File` (no compile) button on the status bar. |
| `cpp-auto-runner.showRunFolderButton` | boolean | `true` | Show `Compile & Run Folder` button on the status bar. |
| `cpp-auto-runner.showRunOnlyFolderButton` | boolean | `true` | Show `Run Folder` (no compile) button on the status bar. |
| `cpp-auto-runner.saveAllBeforeRun` | boolean | `true` | Save all open files before compiling and running. |
| `cpp-auto-runner.clearTerminal` | boolean | `true` | Clear terminal screen before compiling/running. |
| `cpp-auto-runner.language` | string | `"auto"` | UI language (`"auto"`, `"en"`, `"zh-TW"`). |

### 🔍 Troubleshooting & FAQ
* **Q: Why does it say `g++ is not recognized` or `command not found`?**
  * A: Make sure a C++ compiler (GCC/Clang) is installed and added to your system `PATH`.
* **Q: I have multiple files with their own `main()` in one folder, and compiling the whole folder fails.**
  * A: Use **`Compile & Run File`** (`Ctrl + F5`) to compile only the active file. You can also hide the folder buttons in Settings.
* **Q: I clicked `Run File` / `Run Folder` and got a warning that the executable was not found.**
  * A: Click the **`Compile & Run`** button right inside the warning notification to compile it first; after that, `Run File` / `Run Folder` will execute it directly without recompiling.

---

## 繁體中文

這是一個專為 C++ 開發者與學生設計的 VS Code 擴充功能。它可以自動存檔、偵測作業系統與終端機環境（**PowerShell**、**CMD** 或 **Bash/Zsh/Fish**），並在狀態列提供「**編譯並執行**」與「**不編譯直接執行**」按鈕，同時支援單一檔案與整個資料夾專案！

### ✨ 核心功能
* **💾 編譯前自動存檔（可選）：** 編譯時自動儲存所有未存檔的檔案，避免執行到舊程式碼。
* **🛠️ 編譯並執行 + 純執行雙組按鈕：**
  * **編譯並執行檔案 (`Ctrl+F5`)：** 僅編譯並執行目前開啟的 `.cpp` 檔案，輸出執行檔自動與該 `.cpp` 同名，解決練習題多個 `main()` 衝突。
  * **執行檔案（不編譯）：** 直接執行該 `.cpp` 對應的既有執行檔（不重新編譯）；若找不到執行檔，會跳出警告提示並附帶一鍵「立即編譯並執行」按鈕。
  * **編譯並執行資料夾 (`Ctrl+Shift+F5`)：** 一次編譯資料夾內所有 `.cpp` 檔案並輸出為自訂主檔名（預設 `main`）。
  * **執行資料夾（不編譯）：** 直接執行整個資料夾對應的既有執行檔，若找不到一樣會提示改用編譯並執行。
* **🌐 跨平台與多終端機相容：**
  * 支援 Windows、macOS 與 Linux。
  * 自動偵測 **PowerShell**、**CMD**、**Bash/Zsh/Fish**，支援路徑空白/單引號/`$` 安全逸出、CMD 跨磁碟切換 (`cd /d`) 與清空畫面 (`cls`)，以及 Windows `.exe` 執行檔自動對應。
* **🗣️ 多語系介面（預設英文 / 自動偵測 / 繁體中文）：**
  * 預設 `auto`：偵測到 VS Code 為繁體中文環境時顯示中文，其餘環境一律顯示英文。
  * 可於設定 `cpp-auto-runner.language` 隨時切換 `auto` / `en` / `zh-TW`，免重開立即生效。
* **⚙️ 高度可自訂：**
  * 狀態列 4 個按鈕皆可獨立開啟或隱藏，並支援自訂編譯器、編譯參數、輸出檔名與是否清空終端機。

### 📦 安裝方式（從 GitHub Releases 下載 `.vsix`）

1. 前往 [GitHub Releases](https://github.com/willstartgame/cpp-folder-project-auto-runner/releases/latest) 下載最新版的 `.vsix` 安裝檔（例如 `cpp-folder-project-auto-runner-0.1.0.vsix`）。
2. **方法 A — VS Code 介面安裝：**
   * 打開左側 **延伸模組 (Extensions)** 面板（`Ctrl + Shift + X`）。
   * 點擊面板右上角的 **`...`** → 選擇 **「從 VSIX 安裝... (Install from VSIX...)」**。
   * 選取剛才下載的 `.vsix` 檔案即可完成安裝。
3. **方法 B — 終端機指令安裝：**
   ```bash
   code --install-extension cpp-folder-project-auto-runner-0.1.0.vsix
   ```

### 🚀 如何使用與快速鍵
1. 用 VS Code 開啟包含 C++ 檔案的資料夾並打開一個 `.cpp` 檔案。
2. 點擊左下角狀態列按鈕或使用快捷鍵：
   * **`▶ 編譯並執行檔案`**（`Ctrl + F5`）：存檔 → 編譯當前 `.cpp` → 執行。
   * **`▶ 執行檔案`**：不編譯，直接執行當前 `.cpp` 對應的既有執行檔。
   * **`▶ 編譯並執行資料夾`**（`Ctrl + Shift + F5`）：存檔 → 編譯資料夾所有 `*.cpp` → 執行。
   * **`▶ 執行資料夾`**：不編譯，直接執行資料夾既有執行檔（預設 `main`）。

### ⚙️ 設定選項
到 VS Code **設定 (Settings)** 搜尋 `C++ Auto Runner` 即可調整：

| 設定項目 | 型態 | 預設值 | 說明 |
| :--- | :--- | :--- | :--- |
| `cpp-auto-runner.compiler` | 字串 | `"g++"` | C++ 編譯器指令（例如 `g++`、`clang++`）。 |
| `cpp-auto-runner.compilerFlags` | 字串 | `"-std=c++17 -Wall"` | 編譯參數（例如 `-std=c++20 -O2`）。 |
| `cpp-auto-runner.outputName` | 字串 | `"main"` | 編譯整個資料夾時的執行檔主檔名（Windows 會自動補 `.exe`）。 |
| `cpp-auto-runner.showRunActiveFileButton` | 布林值 | `true` | 是否顯示「編譯並執行檔案」按鈕。 |
| `cpp-auto-runner.showRunOnlyActiveFileButton` | 布林值 | `true` | 是否顯示「執行檔案（不編譯）」按鈕。 |
| `cpp-auto-runner.showRunFolderButton` | 布林值 | `true` | 是否顯示「編譯並執行資料夾」按鈕。 |
| `cpp-auto-runner.showRunOnlyFolderButton` | 布林值 | `true` | 是否顯示「執行資料夾（不編譯）」按鈕。 |
| `cpp-auto-runner.saveAllBeforeRun` | 布林值 | `true` | 編譯並執行前是否自動儲存所有未儲存檔案。 |
| `cpp-auto-runner.clearTerminal` | 布林值 | `true` | 執行前是否先清空終端機畫面。 |
| `cpp-auto-runner.language` | 字串 | `"auto"` | 介面語言（`"auto"` 自動偵測 / `"en"` 英文 / `"zh-TW"` 繁體中文）。 |
