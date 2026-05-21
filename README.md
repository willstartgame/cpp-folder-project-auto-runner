# C++ Folder Project Auto Runner

[繁體中文](#繁體中文) | [English](#english)

---

## 繁體中文

這是一個專為 C++ 開發者設計的 VS Code 擴充功能。它可以自動儲存檔案、偵測您的作業系統與終端機環境（不論是 PowerShell、CMD 還是 Bash/Zsh），並提供獨立的**單一檔案**與**整個資料夾**編譯執行按鈕！非常適合學生做練習題或小型專案開發。

### ✨ 核心功能
* **💾 自動存檔 (可選)：** 執行時會自動儲存所有未存檔的檔案，再也不怕忘記存檔導致執行舊程式。
* **🛠️ 獨立雙編譯模式：** 
  * **編譯當前檔案：** 僅編譯並執行目前開啟編輯的 `.cpp` 檔案，預設輸出執行檔名稱**自動與該 .cpp 檔案同名**，完美解決練習題中多個 `main()` 衝突的問題。
  * **編譯整個資料夾：** 一次編譯資料夾內所有的 `.cpp` 檔案，輸出為自訂主檔名（預設為 `main`），適合多檔案組合的小型專案。
* **🌐 極致的跨平台與 Shell 相容性：** 
  * 支援 Windows, macOS 與 Linux。
  * 自動偵測當前終端機類型：**PowerShell**、**Command Prompt (CMD)** 或 **Bash/Zsh/Fish**，並使用該 Shell 最安全的語法及路徑逸出。
  * 完美解決**資料夾路徑包含空白、單引號或特殊字元 (如 `$`)** 時造成的指令崩潰問題。
* **⚙️ 高度可自訂性：** 
  * 可自由**開啟/關閉狀態列上的各個按鈕**（例如隱藏資料夾編譯按鈕，僅保留單一檔案編譯）。
  * 支援自訂編譯器（如 `g++`、`clang++`）與編譯參數（如 `-std=c++17 -Wall -O2`）。
  * 可設定執行前是否自動清空終端機 (Clear Terminal)。

### 🚀 如何使用與快速鍵
1. 用 VS Code **開啟包含 C++ 檔案的資料夾**並打開一個 `.cpp` 檔案。
2. **編譯當前單一檔案：**
   * 點擊狀態列右下角的 `▶ 編譯並執行當前檔案` 按鈕。
   * **或** 按下快速鍵 `Ctrl + F5`。
3. **編譯整個資料夾：**
   * 點擊狀態列右下角的 `▶ 編譯並執行整個資料夾` 按鈕。
   * **或** 按下快速鍵 `Ctrl + Shift + F5`。

### ⚙️ 設定選項
您可以到 VS Code **設定 (Settings)** 搜尋 `C++ Auto Runner` 來調整以下設定：

| 設定項目 | 型態 | 預設值 | 說明 |
| :--- | :--- | :--- | :--- |
| `cpp-auto-runner.compiler` | 字串 | `"g++"` | C++ 編譯器指令 (例如 `g++`、`clang++`)。 |
| `cpp-auto-runner.compilerFlags` | 字串 | `"-std=c++17 -Wall"` | 編譯時附帶的旗標與參數 (例如 `-std=c++20 -O2`)。 |
| `cpp-auto-runner.outputName` | 字串 | `"main"` | 編譯整個資料夾時產生的執行檔主檔名 (在 Windows 會自動補上 `.exe`)。 |
| `cpp-auto-runner.showRunActiveFileButton` | 布林值 | `true` | 是否在狀態列顯示「編譯並執行當前檔案」按鈕。 |
| `cpp-auto-runner.showRunFolderButton` | 布林值 | `true` | 是否在狀態列顯示「編譯並執行整個資料夾」按鈕。 |
| `cpp-auto-runner.saveAllBeforeRun` | 布林值 | `true` | 執行前是否自動儲存所有未儲存的檔案。 |
| `cpp-auto-runner.clearTerminal` | 布林值 | `true` | 執行前是否先清空終端機內容。 |

### 🔍 常見問題與疑難排解 (FAQ)
* **Q: 為什麼點擊後顯示「找不到 g++」？**
  * A: 請確保您的系統已經安裝了 C++ 編譯器（如 GCC/Clang），並已將其路徑加入至系統環境變數 (PATH) 中。
* **Q: 每個練習檔案都有 `main()`，編譯整個資料夾報 link 重複定義錯誤怎麼辦？**
  * A: 請直接使用 `▶ 編譯並執行當前檔案` (Ctrl+F5) 按鈕，這會為您單獨編譯當前檔案，並將輸出執行檔命名為與該 C++ 檔案相同的名字！您亦可前往設定將 `Show Run Folder Button` 取消勾選以隱藏資料夾編譯按鈕。

---

## English

A VS Code extension designed specifically for C++ developers. It automatically saves files, detects your operating system and active terminal shell (whether it is PowerShell, CMD, or Bash/Zsh), and provides independent buttons to **Compile and Run Active File** or **Compile and Run Whole Folder**! Perfect for C++ exercises and small multi-file projects.

### ✨ Key Features
* **💾 Auto-Save Before Run (Optional):** Automatically saves all unsaved documents, preventing you from running outdated builds.
* **🛠️ Dedicated Dual-Mode Buttons:**
  * **Compile Active File:** Compiles and runs only the currently active `.cpp` file. By default, the output binary is **named after the `.cpp` file itself** (no more output name conflicts)!
  * **Compile Whole Folder:** Compiles all `.cpp` files in the directory together and names the output executable as specified (default: `main`).
* **🌐 Complete Cross-Platform & Shell Compatibility:**
  * Supports Windows, macOS, and Linux.
  * Dynamically detects the terminal shell in use: **PowerShell**, **Command Prompt (CMD)**, or **Bash/Zsh/Fish**, generating the safest command syntax for each.
  * Smart path escaping to prevent command-line execution errors when paths contain spaces, single quotes, or special characters (like `$`).
* **⚙️ Highly Configurable:**
  * Toggle **status bar button visibilities** individually (e.g. hide the folder button if you only do single-file practice).
  * Customize compiler command (e.g. `g++`, `clang++`) and flags (e.g. `-std=c++17 -O2 -Wall`).
  * Choose whether to clear the terminal screen before each execution (Clear Terminal).

### 🚀 How to Use & Shortcuts
1. Open a folder containing C++ files and open a `.cpp` file in VS Code.
2. **Compile Active File:**
   * Click the `▶ 編譯並執行當前檔案` button on the status bar (bottom right).
   * **Or** press `Ctrl + F5`.
3. **Compile Whole Folder:**
   * Click the `▶ 編譯並執行整個資料夾` button on the status bar (bottom right).
   * **Or** press `Ctrl + Shift + F5`.

### ⚙️ Settings
Search for `C++ Auto Runner` in VS Code **Settings** to customize the behavior:

| Setting Name | Type | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `cpp-auto-runner.compiler` | string | `"g++"` | C++ compiler command (e.g. `g++`, `clang++`). |
| `cpp-auto-runner.compilerFlags` | string | `"-std=c++17 -Wall"` | Additional flags used during compilation (e.g. `-std=c++20 -O2`). |
| `cpp-auto-runner.outputName` | string | `"main"` | Output executable name for folder compilation (Windows shells automatically append `.exe`). |
| `cpp-auto-runner.showRunActiveFileButton` | boolean | `true` | Show 'Compile & Run Active File' button on the status bar. |
| `cpp-auto-runner.showRunFolderButton` | boolean | `true` | Show 'Compile & Run Whole Folder' button on the status bar. |
| `cpp-auto-runner.saveAllBeforeRun` | boolean | `true` | Save all open files before compiling and running. |
| `cpp-auto-runner.clearTerminal` | boolean | `true` | Clear terminal screen before compilation and running. |

### 🔍 Troubleshooting & FAQ
* **Q: Why does it say "g++ is not recognized..." or command not found?**
  * A: Make sure you have installed a C++ compiler (like GCC/Clang) and added its installation path to your system's Environment Variables (PATH).
* **Q: I have multiple files with their own `main()` function in the same folder, and compiling the whole folder fails. What should I do?**
  * A: Simply click `▶ 編譯並執行當前檔案` (Ctrl+F5). It compiles only the active document and names the output binary using the same filename. You can also uncheck `Show Run Folder Button` in settings to hide the directory compile button.
