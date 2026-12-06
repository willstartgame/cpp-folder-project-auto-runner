import type { ResolvedLanguage } from './i18n.js';

export type GuideTab = 'setup' | 'run' | 'debug';

interface SetupSection {
    whyTitle: string;
    whyBody: string;
    winTitle: string;
    winSteps: string[];
    winAltTip: string;
    macTitle: string;
    macBody: string;
    linuxTitle: string;
    linuxBody: string;
    debugPrereqTitle: string;
    debugPrereqBody: string;
}

interface RunSection {
    cmdFormatTitle: string;
    cmdFormatItems: string[];
    actionsTitle: string;
    actionsHeaders: [string, string, string];
    actionsRows: Array<[string, string, string]>;
    flagsTitle: string;
    flagsIntro: string;
    flagsHeaders: [string, string, string];
    flagsRows: Array<[string, string, string]>;
    presetsTitle: string;
    presetsItems: string[];
    devCppTitle: string;
    devCppItems: string[];
}

interface DebugSection {
    compileTitle: string;
    compileBody: string;
    compileTip: string;
    breakpointTitle: string;
    breakpointSteps: string[];
    toolbarTitle: string;
    toolbarIntro: string;
    toolbarHeaders: [string, string, string, string];
    toolbarRows: Array<[string, string, string, string]>;
    inspectTitle: string;
    inspectItems: string[];
    modeTitle: string;
    modeItems: string[];
}

interface GuideLocaleContent {
    htmlLang: string;
    pageTitle: string;
    subtitle: string;
    openSettingsBtn: string;
    tabs: Record<GuideTab, string>;
    setup: SetupSection;
    run: RunSection;
    debug: DebugSection;
}

const GUIDE_CONTENT: Record<ResolvedLanguage, GuideLocaleContent> = {
    en: {
        htmlLang: 'en',
        pageTitle: 'C/C++ Quick Run & Debug — Complete Setup, Run & Debug Guide',
        subtitle: 'Everything a C/C++ beginner needs in one place: installing a compiler & setting PATH, customizing Run/compiler flags, and debugging with red breakpoints.',
        openSettingsBtn: '⚙ Open Extension Settings',
        tabs: {
            setup: '① Compiler Setup & PATH',
            run: '② Run & Compiler Flags',
            debug: '③ Beginner Debug Guide',
        },
        setup: {
            whyTitle: 'Why do you need to install a Compiler first?',
            whyBody: '<strong>VS Code is a code editor, not a compiler.</strong> Computers cannot directly run <code>.c</code> or <code>.cpp</code> text files — a compiler (<code>gcc</code>, <code>g++</code>, or <code>clang</code>) translates your code into an executable program first. If you see <code>g++ is not recognized</code> or <code>command not found</code>, follow the steps below for your OS.',
            winTitle: 'Windows (Recommended: MSYS2 MinGW-w64 UCRT64)',
            winSteps: [
                'Download and install <strong>MSYS2</strong> from <code>https://www.msys2.org/</code> (keep the default folder <code>C:\\msys64</code>).',
                'Open the <strong>MSYS2 UCRT64</strong> terminal from the Start Menu and run:<br><code>pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain</code><br>(Press Enter to install all packages — this includes <code>gcc</code>, <code>g++</code>, and <code>gdb</code>.)',
                'Add the compiler folder to Windows <strong>PATH</strong>:<br>Press <strong>Win</strong> key → search <strong>"Edit the system environment variables"</strong> → click <strong>Environment Variables...</strong> → under <em>System variables</em> (or <em>User variables</em>), select <strong>Path</strong> → <strong>Edit</strong> → <strong>New</strong> → paste <code>C:\\msys64\\ucrt64\\bin</code> → click <strong>OK</strong> on every dialog.',
                '<strong>Completely close and reopen VS Code</strong> so the terminal reloads the updated <code>PATH</code>.',
                'Open the VS Code Terminal (<kbd>Ctrl+`</kbd>) and verify:<br><code>g++ --version</code>, <code>gcc --version</code>, and <code>gdb --version</code>.',
            ],
            winAltTip: 'Alternative (without editing PATH): Open <strong>Extension Settings</strong> and set <code>cpp-auto-runner.compiler</code> directly to the full path <code>C:\\msys64\\ucrt64\\bin\\g++.exe</code> (and <code>cpp-auto-runner.cCompiler</code> to <code>C:\\msys64\\ucrt64\\bin\\gcc.exe</code>).',
            macTitle: 'macOS (Xcode Command Line Tools)',
            macBody: 'Open the macOS <strong>Terminal</strong> app and run <code>xcode-select --install</code>. Once finished, verify with <code>clang++ --version</code> or <code>g++ --version</code>.',
            linuxTitle: 'Linux (Ubuntu / Debian)',
            linuxBody: 'Run <code>sudo apt update &amp;&amp; sudo apt install build-essential gdb</code> in your terminal, then verify with <code>g++ --version</code> and <code>gdb --version</code>.',
            debugPrereqTitle: 'Prerequisite for Debugging (Zero launch.json)',
            debugPrereqBody: 'To pause at red breakpoints and inspect variables, install either <strong>Microsoft C/C++</strong> (<code>ms-vscode.cpptools</code>) or <strong>CodeLLDB</strong> (<code>vadimcn.vscode-lldb</code>) from the VS Code Extensions marketplace. No <code>launch.json</code> configuration is needed.',
        },
        run: {
            cmdFormatTitle: 'How This Extension Runs Your Code',
            cmdFormatItems: [
                '<strong>Single-File Mode:</strong> Runs <code>&lt;compiler&gt; &lt;compilerFlags&gt; &lt;activeFile&gt; -o &lt;filename&gt;</code> — each file produces its own executable so multiple practice files with <code>main()</code> never conflict.',
                '<strong>Whole-Folder Mode:</strong> Runs <code>&lt;compiler&gt; &lt;compilerFlags&gt; *.cpp -o &lt;outputName&gt;</code> (or <code>*.c</code> for C files) — ideal for small multi-file OOP projects in one folder.',
                '<strong>Custom Output Folder (<code>cpp-auto-runner.outputDirectory</code>):</strong> Leave empty for the same folder, or enter e.g. <code>output</code> / <code>build</code> to auto-create a subfolder for <code>.exe</code> files while keeping the working directory (<code>cwd</code>) in your source folder for <code>input.txt</code>.',
            ],
            actionsTitle: 'All 6 Run & Compile Actions',
            actionsHeaders: ['Action', 'Shortcut', 'When to use'],
            actionsRows: [
                ['Compile & Run File', 'Ctrl+F5', 'Everyday single-file practice & homework: auto-save, compile active file, and run.'],
                ['Compile File', '—', 'Check for syntax/compiler errors on the active file without running it.'],
                ['Run File', '—', 'Re-run the already-compiled executable for the active file with new inputs (skips recompiling).'],
                ['Compile & Run Folder', 'Ctrl+Shift+F5', 'Multi-file project in one folder: compile all matching .c/.cpp files together and run.'],
                ['Compile Folder', '—', 'Build the whole folder into one executable without running it yet.'],
                ['Run Folder', '—', 'Re-run the existing folder executable (<code>outputName</code>) without recompiling.'],
            ],
            flagsTitle: 'Compiler Flags & Settings Cheat Sheet',
            flagsIntro: 'Click <strong>⚙ Open Extension Settings</strong> above and paste any of these into <code>cpp-auto-runner.compilerFlags</code> (C++), <code>cpp-auto-runner.cCompilerFlags</code> (C), or <code>cpp-auto-runner.compiler</code>:',
            flagsHeaders: ['Goal', 'Setting & Value', 'Notes'],
            flagsRows: [
                ['Change C++ standard', '<code>-std=c++11</code> / <code>-std=c++17</code> / <code>-std=c++20</code> / <code>-std=c++23</code>', 'Put in <code>compilerFlags</code> (default is <code>-std=c++17 -Wall</code>).'],
                ['Change C standard', '<code>-std=c99</code> / <code>-std=c11</code> / <code>-std=c17</code> / <code>-std=c23</code>', 'Put in <code>cCompilerFlags</code> (default is <code>-std=c11 -Wall</code>).'],
                ['Show beginner warnings', '<code>-Wall -Wextra</code>', 'Helps catch uninitialized variables, missing returns, and common bugs early.'],
                ['Enable optimization', '<code>-O2</code>', 'Speeds up heavy loops/algorithms. Safe to keep: Debug mode automatically appends <code>-g -O0</code> to override it.'],
                ['Link math / thread libs', '<code>-lm</code> or <code>-lpthread</code>', 'Needed on Linux when using <code>&lt;math.h&gt;</code> or POSIX threads.'],
                ['Extra header folder', '<code>-I./include</code>', 'Lets <code>#include "foo.h"</code> find headers inside an <code>include/</code> subfolder.'],
                ['Windows UTF-8 console text', '<code>-finput-charset=UTF-8 -fexec-charset=UTF-8</code>', 'Helps prevent garbled Chinese/Unicode output in Windows terminals.'],
                ['Switch compiler or full path', '<code>clang++</code> or <code>C:\\msys64\\ucrt64\\bin\\g++.exe</code>', 'Set in <code>cpp-auto-runner.compiler</code> (or <code>gcc</code> / <code>clang</code> in <code>cCompiler</code>).'],
            ],
            presetsTitle: 'Ready-to-Use Presets',
            presetsItems: [
                '<strong>Modern C++20 Learning:</strong> <code>-std=c++20 -Wall -Wextra</code>',
                '<strong>Competitive Programming:</strong> <code>-std=c++17 -O2 -Wall</code>',
                '<strong>Strict C17 Practice:</strong> <code>-std=c17 -Wall -Wextra</code>',
            ],
            devCppTitle: 'Coming from Dev-C++? Entering Input & Stopping Infinite Loops',
            devCppItems: [
                '<strong>Where is the console?</strong> By default, programs run inside VS Code’s bottom <strong>Terminal</strong> panel (automatically focused on Run so you can type <code>cin</code> / <code>scanf</code> input right away).',
                '<strong>How to stop a stuck program / infinite loop:</strong> Click the dynamic <strong><code>■ Stop (Ctrl+C)</code></strong> button (appears in the top-right Editor Title Bar and bottom-left Status Bar whenever the terminal is open) or press <kbd>Ctrl+C</kbd> inside the terminal.',
                '<strong>Prefer a Dev-C++ pop-out window?</strong> Enable <code>cpp-auto-runner.runInExternalTerminal</code> in Settings (or choose <em>Dev-C++ Style Pop-Out Window</em> in the Setup Wizard) so a standalone console pops out on success and can be closed directly with <code>✕</code>.',
            ],
        },
        debug: {
            compileTitle: '1. Why does Debug compile your code first?',
            compileBody: 'C and C++ are compiled languages: computers cannot directly run <code>.c</code> or <code>.cpp</code> text files until a compiler (<code>gcc</code> / <code>g++</code>) translates them into an executable binary (like <code>main.exe</code>). When you click Debug, this extension automatically adds <code>-g -O0</code> debug symbols so VS Code knows which machine instructions belong to each line and variable in your code.',
            compileTip: 'Tip: You do not need to write any <code>launch.json</code> or <code>tasks.json</code>. Just make sure a C/C++ compiler and either <strong>Microsoft C/C++</strong> or <strong>CodeLLDB</strong> is installed.',
            breakpointTitle: '2. Step 1: Set a Red Breakpoint (Where to Pause)',
            breakpointSteps: [
                'Click in the empty margin just to the <strong>left of a line number</strong> in your editor (for example, inside <code>main()</code> or a loop).',
                'A <strong>red dot</strong> will appear — that is a <em>breakpoint</em>. When debugging starts, the program pauses right before executing that line.',
                'If you start debugging with no red dot, the program runs straight to the end without pausing (unless you enable <code>cpp-auto-runner.debugStopAtEntry</code> in Settings).',
            ],
            toolbarTitle: '3. What Each Debug Toolbar Button Does',
            toolbarIntro: 'Once paused at a red breakpoint, a floating control bar appears at the top of VS Code:',
            toolbarHeaders: ['Button', 'Name', 'Shortcut', 'What it does'],
            toolbarRows: [
                ['▶', 'Continue', 'F5', 'Resume running at full speed until the next red breakpoint (or the end of the program).'],
                ['↷', 'Step Over', 'F10', 'Run the current line and pause on the next line. If the line calls a function, execute that function in one step without jumping inside it.'],
                ['↓', 'Step Into', 'F11', 'Step inside the function being called on the current line so you can trace it line by line.'],
                ['↑', 'Step Out', 'Shift+F11', 'Finish the rest of the current function and pause right where it returns to the caller.'],
                ['↻', 'Restart', 'Ctrl+Shift+F5', 'Restart the debug session from the beginning without editing code.'],
                ['■', 'Stop', 'Shift+F5', 'Immediately stop debugging and exit the running program.'],
            ],
            inspectTitle: '4. Inspecting Variables & Entering Input (cin / scanf)',
            inspectItems: [
                '<strong>Variables panel (left sidebar):</strong> Shows live values of local variables at the paused line.',
                '<strong>Hover in editor:</strong> Move your mouse cursor over any variable in your code to peek at its current value.',
                '<strong>Watch panel:</strong> Add expressions like <code>arr[i]</code> or <code>a + b</code> to track them automatically as you step.',
                '<strong>Program input:</strong> If your program waits for <code>cin</code> or <code>scanf</code>, click inside the bottom <strong>Terminal</strong> panel and type your input as usual.',
            ],
            modeTitle: '5. Debug Active File vs. Debug Whole Folder',
            modeItems: [
                '<strong>Debug Active File:</strong> Compiles and debugs only the currently open <code>.c</code> or <code>.cpp</code> file. Best when a homework folder has multiple files that each define <code>main()</code>.',
                '<strong>Debug Whole Folder:</strong> Compiles and debugs all <code>.c</code> (or all <code>.cpp</code>) files in the current folder together. Best for multi-file projects (e.g., <code>main.cpp</code> + <code>Player.cpp</code>).',
            ],
        },
    },
    'zh-TW': {
        htmlLang: 'zh-TW',
        pageTitle: 'C/C++ Quick Run & Debug — 完整安裝、執行與除錯教學中心',
        subtitle: '專為 C/C++ 新手整理的一站式指南：為什麼要先裝編譯器與設定 PATH、如何調整編譯版本與常用參數，以及免寫 launch.json 的紅點除錯教學。',
        openSettingsBtn: '⚙ 開啟擴充設定',
        tabs: {
            setup: '① 編譯器安裝與 PATH',
            run: '② 執行與編譯參數',
            debug: '③ 新手除錯指南',
        },
        setup: {
            whyTitle: '為什麼一定要先安裝「編譯器 (Compiler)」？',
            whyBody: '<strong>VS Code 只是一個寫程式的編輯器，本身並沒有內建 C/C++ 編譯器。</strong> 電腦看不懂 <code>.c</code> 或 <code>.cpp</code> 文字檔，必須先交給編譯器（例如 <code>gcc</code>、<code>g++</code>、<code>clang</code>）翻譯成可執行的程式才能跑。如果執行時看到 <code>g++ 不是內部或外部命令</code>、<code>is not recognized</code> 或 <code>command not found</code>，請依作業系統完成下方步驟。',
            winTitle: 'Windows 安裝教學（推薦：MSYS2 MinGW-w64 UCRT64）',
            winSteps: [
                '前往 <code>https://www.msys2.org/</code> 下載並安裝 <strong>MSYS2</strong>（建議維持預設安裝路徑 <code>C:\\msys64</code>）。',
                '從「開始」功能表打開 <strong>MSYS2 UCRT64</strong> 終端機，輸入並執行：<br><code>pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain</code><br>（過程中按 Enter 全部安裝即可，會一次裝好 <code>gcc</code>、<code>g++</code> 與除錯器 <code>gdb</code>。）',
                '設定 Windows 環境變數 <strong>PATH</strong>（讓 VS Code 找得到 <code>g++</code>）：<br>按 <strong>Win</strong> 鍵 → 搜尋<strong>「編輯系統環境變數」</strong> → 點擊右下角<strong>「環境變數」</strong> → 在「系統變數」或「使用者變數」找到 <strong>Path</strong> → 按<strong>「編輯」</strong> → <strong>「新增」</strong> → 貼上 <code>C:\\msys64\\ucrt64\\bin</code> → 全部按「確定」關閉。',
                '<strong>完全關閉並重新開啟 VS Code</strong>（非常關鍵！沒重開會讀不到新的 PATH）。',
                '打開 VS Code 終端機（<kbd>Ctrl+`</kbd>）驗證是否成功：<br>輸入 <code>g++ --version</code>、<code>gcc --version</code> 與 <code>gdb --version</code>，有看到版本號即完成！',
            ],
            winAltTip: '不想改系統 PATH 的替代方案：點上方<strong>「⚙ 開啟擴充設定」</strong>，直接把 <code>cpp-auto-runner.compiler</code> 設成完整路徑 <code>C:\\msys64\\ucrt64\\bin\\g++.exe</code>（C 語言則把 <code>cCompiler</code> 設成 <code>C:\\msys64\\ucrt64\\bin\\gcc.exe</code>）。',
            macTitle: 'macOS 安裝教學（Xcode Command Line Tools）',
            macBody: '打開 macOS 內建的「終端機 (Terminal)」執行 <code>xcode-select --install</code> 並完成安裝。完成後輸入 <code>clang++ --version</code> 或 <code>g++ --version</code> 確認有版本號即可。',
            linuxTitle: 'Linux 安裝教學（Ubuntu / Debian）',
            linuxBody: '在終端機執行 <code>sudo apt update &amp;&amp; sudo apt install build-essential gdb</code>，接著用 <code>g++ --version</code> 與 <code>gdb --version</code> 驗證。',
            debugPrereqTitle: '使用 Debug 除錯功能的前置需求（免寫 launch.json）',
            debugPrereqBody: '若要使用紅點中斷點與變數檢視功能，請在 VS Code 擴充功能市集安裝 <strong>Microsoft C/C++</strong>（<code>ms-vscode.cpptools</code>）或 <strong>CodeLLDB</strong>（<code>vadimcn.vscode-lldb</code>）。裝好後完全不需寫 <code>launch.json</code> 即可直接除錯。',
        },
        run: {
            cmdFormatTitle: '按下 Run 時，擴充功能實際幫你執行的指令',
            cmdFormatItems: [
                '<strong>單檔模式（Active File）：</strong> 執行 <code>&lt;compiler&gt; &lt;compilerFlags&gt; &lt;當前檔案&gt; -o &lt;同名執行檔&gt;</code> —— 每個檔案各自編譯成獨立執行檔，最適合資料夾裡有多題作業、每題都有 <code>main()</code> 的情況。',
                '<strong>資料夾模式（Whole Folder）：</strong> 執行 <code>&lt;compiler&gt; &lt;compilerFlags&gt; *.cpp -o &lt;outputName&gt;</code>（開啟 <code>.c</code> 則為 <code>*.c</code>）—— 適合分成多個 <code>.cpp</code> / <code>.h</code> 的小型專案。',
                '<strong>自訂輸出資料夾（<code>cpp-auto-runner.outputDirectory</code>）：</strong> 預設留空放在原始碼同層，也可填寫 <code>output</code> 或 <code>build</code> 自動建立子資料夾集中存放執行檔（工作目錄仍維持原程式碼資料夾，讀寫 <code>input.txt</code> 不受影響）。',
            ],
            actionsTitle: 'Run 下拉選單 6 種動作介紹',
            actionsHeaders: ['動作名稱', '快捷鍵', '適用情境'],
            actionsRows: [
                ['編譯並執行檔案 (Compile & Run File)', 'Ctrl+F5', '最常用：自動存檔 → 編譯目前這個檔案 → 在終端機執行。'],
                ['編譯檔案 (Compile File)', '—', '只編譯檢查語法與警告，不執行程式。'],
                ['執行檔案 (Run File)', '—', '不重新編譯，直接再跑一次上次編譯好的單檔執行檔（方便快速測多筆輸入）。'],
                ['編譯並執行資料夾 (Compile & Run Folder)', 'Ctrl+Shift+F5', '把同資料夾的所有 .cpp（或 .c）一次全部編譯並執行。'],
                ['編譯資料夾 (Compile Folder)', '—', '只編譯整個資料夾並產生執行檔，暫不執行。'],
                ['執行資料夾 (Run Folder)', '—', '不重新編譯，直接執行整個資料夾產生的既有執行檔（預設 <code>main</code>）。'],
            ],
            flagsTitle: '常用編譯參數與更改語言版本速查表',
            flagsIntro: '點擊上方<strong>「⚙ 開啟擴充設定」</strong>後，可將下表常用參數貼進 <code>cpp-auto-runner.compilerFlags</code>（C++）、<code>cpp-auto-runner.cCompilerFlags</code>（C）或 <code>cpp-auto-runner.compiler</code>：',
            flagsHeaders: ['需求', '可套用的參數 / 設定值', '說明'],
            flagsRows: [
                ['切換 C++ 標準版本', '<code>-std=c++11</code> / <code>-std=c++17</code> / <code>-std=c++20</code> / <code>-std=c++23</code>', '填在 <code>compilerFlags</code>（預設為 <code>-std=c++17 -Wall</code>）。'],
                ['切換 C 語言版本', '<code>-std=c99</code> / <code>-std=c11</code> / <code>-std=c17</code> / <code>-std=c23</code>', '填在 <code>cCompilerFlags</code>（預設為 <code>-std=c11 -Wall</code>）。'],
                ['顯示詳細新手警告', '<code>-Wall -Wextra</code>', '提醒未初始化變數、忘記 return 或型別隱含轉換等常見失誤。'],
                ['開啟編譯最佳化', '<code>-O2</code>', '讓程式跑更快（刷題常用）。放心保留：Debug 模式會自動在後面補上 <code>-g -O0</code> 覆蓋它，不影響除錯。'],
                ['連結數學或執行緒函式庫', '<code>-lm</code> 或 <code>-lpthread</code>', 'Linux 下使用 <code>&lt;math.h&gt;</code> 或多執行緒時常用。'],
                ['指定額外 Header 資料夾', '<code>-I./include</code>', '讓 <code>#include "foo.h"</code> 能找到 <code>include/</code> 子資料夾裡的標頭檔。'],
                ['修正 Windows 終端機中文亂碼', '<code>-finput-charset=UTF-8 -fexec-charset=UTF-8</code>', '搭配 UTF-8 程式碼與支援 UTF-8 的終端機可避免中文輸出變亂碼。'],
                ['更換編譯器或指定完整路徑', '<code>clang++</code> 或 <code>C:\\msys64\\ucrt64\\bin\\g++.exe</code>', '改在 <code>cpp-auto-runner.compiler</code>（C 語言改在 <code>cCompiler</code>）。'],
            ],
            presetsTitle: '常用組合範例（可直接複製貼上）',
            presetsItems: [
                '<strong>現代 C++20 學習推薦：</strong> <code>-std=c++20 -Wall -Wextra</code>',
                '<strong>競程 / 刷題常用：</strong> <code>-std=c++17 -O2 -Wall</code>',
                '<strong>C17 嚴謹檢查：</strong> <code>-std=c17 -Wall -Wextra</code>',
            ],
            devCppTitle: '從 Dev-C++ 轉過來必看：如何輸入測資與中止無窮迴圈',
            devCppItems: [
                '<strong>程式跑在哪裡？</strong> 預設會在 VS Code 下方的<strong>終端機 (Terminal)</strong> 執行（按下 Run 會自動幫你把游標切過去，可直接輸入 <code>cin</code> 或 <code>scanf</code> 測資，不會誤打進程式碼）。',
                '<strong>遇到無窮迴圈怎麼強制停止？</strong> 執行期間編輯器右上角與左下角都會自動浮出醒目的 <strong><code>■ 停止程式 (Ctrl+C)</code></strong> 按鈕，點一下就會幫你中斷（或直接在終端機內按 <kbd>Ctrl+C</kbd>）。',
                '<strong>習慣像 Dev-C++ 一樣獨立彈出視窗？</strong> 可到設定開啟 <code>cpp-auto-runner.runInExternalTerminal</code>（或從初始設定精靈切換），編譯成功後就會額外彈出黑框視窗，想停直接點視窗右上角 <code>✕</code> 即可！',
            ],
        },
        debug: {
            compileTitle: '1. 為什麼除錯前要先「編譯 (Compile)」？',
            compileBody: '電腦看不懂我們寫的 <code>.c</code> 或 <code>.cpp</code> 文字程式碼，必須先透過編譯器（<code>gcc</code> / <code>g++</code>）翻譯成電腦能執行的檔案（例如 <code>main.exe</code>），這個翻譯過程就叫「編譯」。點擊 Debug 時，本套件會自動在編譯參數加上 <code>-g -O0</code>，把「行號與變數名稱的對照資訊」寫進執行檔裡，VS Code 才有辦法幫你一行一行暫停檢查。',
            compileTip: '小提醒：你不需要自己設定 <code>launch.json</code> 或 <code>tasks.json</code>。只要電腦有裝好編譯器，且 VS Code 已安裝 <strong>Microsoft C/C++</strong> 或 <strong>CodeLLDB</strong> 擴充功能即可直接除錯。',
            breakpointTitle: '2. 第一步：設定紅點中斷點（讓程式停下來讓你看）',
            breakpointSteps: [
                '在編輯器<strong>行號左側的空白處點一下滑鼠左鍵</strong>（例如 <code>main()</code> 裡面或迴圈某一行）。',
                '出現一顆<strong>紅色圓點</strong>，就是「中斷點 (Breakpoint)」。啟動除錯後，程式跑到這一行之前就會自動暫停。',
                '如果完全沒設紅點就直接按 Debug，程式通常會一口氣跑到結束（除非你到設定開啟「自動停在 main() 第一行」<code>cpp-auto-runner.debugStopAtEntry</code>）。',
            ],
            toolbarTitle: '3. 除錯工具列每顆按鈕的用處',
            toolbarIntro: '當程式在紅點暫停時，VS Code 上方會出現一排除錯控制按鈕：',
            toolbarHeaders: ['圖示', '名稱', '快捷鍵', '用處說明'],
            toolbarRows: [
                ['▶', '繼續 (Continue)', 'F5', '全速繼續執行，直到碰到下一個紅點中斷點或程式結束為止。'],
                ['↷', '單步跳過 (Step Over)', 'F10', '執行完目前這一行，停在下一行。如果這行有呼叫函式，會把整個函式一次跑完，不會跳進去。'],
                ['↓', '單步進入 (Step Into)', 'F11', '如果這一行有呼叫你自己寫的函式，會直接跳進該函式內部一行一行追蹤。'],
                ['↑', '單步跳出 (Step Out)', 'Shift+F11', '一口氣跑完目前所在函式的剩餘部分，並停在回到呼叫處的那一行。'],
                ['↻', '重新開始 (Restart)', 'Ctrl+Shift+F5', '不用改程式碼，直接從頭重新啟動一次除錯流程。'],
                ['■', '停止 (Stop)', 'Shift+F5', '立刻中止並結束本次除錯。'],
            ],
            inspectTitle: '4. 怎麼看變數數值與輸入測資（cin / scanf）？',
            inspectItems: [
                '<strong>左側「變數 (Variables)」面板：</strong> 程式暫停時，左邊側邊欄會自動列出目前所有區域變數的即時數值。',
                '<strong>滑鼠懸停偷看：</strong> 暫停時把滑鼠移到程式碼裡的任何變數名稱上，就會直接浮出它當下的值。',
                '<strong>監看式 (Watch)：</strong> 可以手動加入像 <code>arr[i]</code> 或 <code>a + b</code> 的運算式，單步執行時隨時觀察變化。',
                '<strong>輸入資料：</strong> 如果程式停在 <code>cin</code> 或 <code>scanf</code> 等待輸入，請點一下下方<strong>終端機 (Terminal)</strong> 畫面，直接打字按 Enter 即可。',
            ],
            modeTitle: '5. 「除錯當前檔案」vs.「除錯整個資料夾」的差別',
            modeItems: [
                '<strong>除錯當前檔案：</strong> 只編譯並除錯你目前正在看的那一個 <code>.c</code> 或 <code>.cpp</code> 檔。適合練習題／作業資料夾裡每個檔案都有各自 <code>main()</code> 的情境。',
                '<strong>除錯整個資料夾：</strong> 把目前資料夾內所有 <code>.c</code>（或所有 <code>.cpp</code>）一起編譯並除錯。適合分成多檔（例如 <code>main.cpp</code> + <code>Player.cpp</code>）的小型專案。',
            ],
        },
    },
};

function renderListItems(items: string[]): string {
    return items.map(item => `<li>${item}</li>`).join('\n');
}

function renderThreeColRows(rows: Array<[string, string, string]>): string {
    return rows
        .map(([col1, col2, col3]) => `<tr><td><strong>${col1}</strong></td><td>${col2}</td><td>${col3}</td></tr>`)
        .join('\n');
}

function renderToolbarRows(rows: Array<[string, string, string, string]>): string {
    return rows
        .map(
            ([icon, name, shortcut, desc]) =>
                `<tr><td class="icon-cell">${icon}</td><td><strong>${name}</strong></td><td><kbd>${shortcut}</kbd></td><td>${desc}</td></tr>`
        )
        .join('\n');
}

/**
 * Generates bilingual interactive HTML for the unified Setup, Run & Debug Guide Center Webview.
 */
export function buildGuideWebviewHtml(lang: ResolvedLanguage, initialTab: GuideTab, nonce: string): string {
    const c = GUIDE_CONTENT[lang];
    const tabIds: GuideTab[] = ['setup', 'run', 'debug'];

    const tabButtons = tabIds
        .map(tabId => {
            const isActive = tabId === initialTab;
            return `<button type="button" class="tab-btn${isActive ? ' active' : ''}" role="tab" aria-selected="${isActive}" data-tab="${tabId}">${c.tabs[tabId]}</button>`;
        })
        .join('\n');

    return `<!DOCTYPE html>
<html lang="${c.htmlLang}">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${c.pageTitle}</title>
<style>
    body {
        font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
        color: var(--vscode-editor-foreground);
        background-color: var(--vscode-editor-background);
        line-height: 1.65;
        padding: 22px 28px 36px;
        max-width: 920px;
        margin: 0 auto;
    }
    .header-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        border-bottom: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
        padding-bottom: 14px;
        margin-bottom: 16px;
    }
    h1 {
        font-size: 1.55em;
        margin: 0 0 6px 0;
    }
    .subtitle {
        opacity: 0.9;
        margin: 0;
        max-width: 640px;
    }
    .action-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
    }
    .lang-group {
        display: inline-flex;
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.4));
        border-radius: 5px;
        overflow: hidden;
    }
    .lang-btn {
        background: transparent;
        color: var(--vscode-editor-foreground);
        border: none;
        padding: 5px 10px;
        cursor: pointer;
        font-size: 0.9em;
    }
    .lang-btn.active {
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        font-weight: 600;
    }
    .primary-btn {
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        border: none;
        border-radius: 5px;
        padding: 6px 12px;
        cursor: pointer;
        font-size: 0.9em;
        font-weight: 500;
    }
    .primary-btn:hover {
        background-color: var(--vscode-button-hoverBackground, var(--vscode-button-background));
    }
    .tab-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 20px;
        border-bottom: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.3));
        padding-bottom: 10px;
    }
    .tab-btn {
        background-color: var(--vscode-textBlockQuote-background, rgba(128, 128, 128, 0.14));
        color: var(--vscode-editor-foreground);
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
        border-radius: 6px;
        padding: 7px 14px;
        cursor: pointer;
        font-size: 0.95em;
    }
    .tab-btn.active {
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        border-color: var(--vscode-button-background);
        font-weight: 600;
    }
    .tab-panel {
        display: none;
    }
    .tab-panel.active {
        display: block;
    }
    section {
        margin-bottom: 24px;
    }
    h2 {
        font-size: 1.18em;
        margin-bottom: 10px;
    }
    .tip {
        background-color: var(--vscode-textBlockQuote-background, rgba(128, 128, 128, 0.12));
        border-left: 3px solid var(--vscode-textLink-foreground, #3794ff);
        padding: 10px 14px;
        border-radius: 4px;
        margin-top: 10px;
    }
    code, kbd {
        font-family: var(--vscode-editor-font-family, Consolas, monospace);
        background-color: var(--vscode-textCodeBlock-background, rgba(128, 128, 128, 0.18));
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 0.91em;
    }
    kbd {
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.4));
        white-space: nowrap;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 10px;
    }
    th, td {
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
        padding: 9px 12px;
        text-align: left;
        vertical-align: top;
    }
    th {
        background-color: var(--vscode-textBlockQuote-background, rgba(128, 128, 128, 0.15));
    }
    .icon-cell {
        text-align: center;
        font-size: 1.15em;
        width: 48px;
    }
    ul, ol {
        padding-left: 22px;
    }
    li {
        margin-bottom: 8px;
    }
</style>
</head>
<body>
    <div class="header-row">
        <div>
            <h1>${c.pageTitle}</h1>
            <p class="subtitle">${c.subtitle}</p>
        </div>
        <div class="action-bar">
            <div class="lang-group" role="group" aria-label="Language">
                <button type="button" class="lang-btn${lang === 'zh-TW' ? ' active' : ''}" data-lang="zh-TW">繁體中文</button>
                <button type="button" class="lang-btn${lang === 'en' ? ' active' : ''}" data-lang="en">English</button>
            </div>
            <button type="button" id="open-settings-btn" class="primary-btn">${c.openSettingsBtn}</button>
        </div>
    </div>

    <div class="tab-bar" role="tablist">
        ${tabButtons}
    </div>

    <div class="tab-panel${initialTab === 'setup' ? ' active' : ''}" data-panel="setup" role="tabpanel">
        <section>
            <h2>${c.setup.whyTitle}</h2>
            <p>${c.setup.whyBody}</p>
        </section>
        <section>
            <h2>${c.setup.winTitle}</h2>
            <ol>${renderListItems(c.setup.winSteps)}</ol>
            <div class="tip">${c.setup.winAltTip}</div>
        </section>
        <section>
            <h2>${c.setup.macTitle}</h2>
            <p>${c.setup.macBody}</p>
        </section>
        <section>
            <h2>${c.setup.linuxTitle}</h2>
            <p>${c.setup.linuxBody}</p>
        </section>
        <section>
            <h2>${c.setup.debugPrereqTitle}</h2>
            <p>${c.setup.debugPrereqBody}</p>
        </section>
    </div>

    <div class="tab-panel${initialTab === 'run' ? ' active' : ''}" data-panel="run" role="tabpanel">
        <section>
            <h2>${c.run.cmdFormatTitle}</h2>
            <ul>${renderListItems(c.run.cmdFormatItems)}</ul>
        </section>
        <section>
            <h2>${c.run.actionsTitle}</h2>
            <table>
                <thead>
                    <tr>
                        <th>${c.run.actionsHeaders[0]}</th>
                        <th>${c.run.actionsHeaders[1]}</th>
                        <th>${c.run.actionsHeaders[2]}</th>
                    </tr>
                </thead>
                <tbody>${renderThreeColRows(c.run.actionsRows)}</tbody>
            </table>
        </section>
        <section>
            <h2>${c.run.flagsTitle}</h2>
            <p>${c.run.flagsIntro}</p>
            <table>
                <thead>
                    <tr>
                        <th>${c.run.flagsHeaders[0]}</th>
                        <th>${c.run.flagsHeaders[1]}</th>
                        <th>${c.run.flagsHeaders[2]}</th>
                    </tr>
                </thead>
                <tbody>${renderThreeColRows(c.run.flagsRows)}</tbody>
            </table>
        </section>
        <section>
            <h2>${c.run.presetsTitle}</h2>
            <ul>${renderListItems(c.run.presetsItems)}</ul>
        </section>
        <section>
            <h2>${c.run.devCppTitle}</h2>
            <ul>${renderListItems(c.run.devCppItems)}</ul>
        </section>
    </div>

    <div class="tab-panel${initialTab === 'debug' ? ' active' : ''}" data-panel="debug" role="tabpanel">
        <section>
            <h2>${c.debug.compileTitle}</h2>
            <p>${c.debug.compileBody}</p>
            <div class="tip">${c.debug.compileTip}</div>
        </section>
        <section>
            <h2>${c.debug.breakpointTitle}</h2>
            <ol>${renderListItems(c.debug.breakpointSteps)}</ol>
        </section>
        <section>
            <h2>${c.debug.toolbarTitle}</h2>
            <p>${c.debug.toolbarIntro}</p>
            <table>
                <thead>
                    <tr>
                        <th>${c.debug.toolbarHeaders[0]}</th>
                        <th>${c.debug.toolbarHeaders[1]}</th>
                        <th>${c.debug.toolbarHeaders[2]}</th>
                        <th>${c.debug.toolbarHeaders[3]}</th>
                    </tr>
                </thead>
                <tbody>${renderToolbarRows(c.debug.toolbarRows)}</tbody>
            </table>
        </section>
        <section>
            <h2>${c.debug.inspectTitle}</h2>
            <ul>${renderListItems(c.debug.inspectItems)}</ul>
        </section>
        <section>
            <h2>${c.debug.modeTitle}</h2>
            <ul>${renderListItems(c.debug.modeItems)}</ul>
        </section>
    </div>

    <script nonce="${nonce}">
        (function () {
            const vscode = acquireVsCodeApi();
            let currentTab = ${JSON.stringify(initialTab)};

            const tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
            const tabPanels = document.querySelectorAll('.tab-panel[data-panel]');

            function activateTab(tabId) {
                currentTab = tabId;
                tabButtons.forEach(function (btn) {
                    const active = btn.getAttribute('data-tab') === tabId;
                    btn.classList.toggle('active', active);
                    btn.setAttribute('aria-selected', active ? 'true' : 'false');
                });
                tabPanels.forEach(function (panel) {
                    const active = panel.getAttribute('data-panel') === tabId;
                    panel.classList.toggle('active', active);
                });
            }

            tabButtons.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const tabId = btn.getAttribute('data-tab');
                    if (tabId) {
                        activateTab(tabId);
                    }
                });
            });

            document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const lang = btn.getAttribute('data-lang');
                    if (lang) {
                        vscode.postMessage({ type: 'switchLang', lang: lang, tab: currentTab });
                    }
                });
            });

            const openSettingsBtn = document.getElementById('open-settings-btn');
            if (openSettingsBtn) {
                openSettingsBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'openSettings' });
                });
            }
        })();
    </script>
</body>
</html>`;
}
