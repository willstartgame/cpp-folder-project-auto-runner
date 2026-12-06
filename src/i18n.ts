import type { SupportedLanguage } from './shellUtils.js';

export type LanguageSetting = 'auto' | 'en' | 'zh-TW';
export type ResolvedLanguage = 'en' | 'zh-TW';

export interface UiMessages {
    compileRunFileText: string;
    compileRunFileTooltip: (lang: SupportedLanguage) => string;
    compileOnlyFileText: string;
    compileOnlyFileTooltip: (lang: SupportedLanguage) => string;
    runOnlyFileText: string;
    runOnlyFileTooltip: (lang: SupportedLanguage) => string;
    compileRunFolderText: string;
    compileRunFolderTooltip: (lang: SupportedLanguage) => string;
    compileOnlyFolderText: string;
    compileOnlyFolderTooltip: (lang: SupportedLanguage) => string;
    runOnlyFolderText: string;
    runOnlyFolderTooltip: string;
    debugFileText: string;
    debugFileTooltip: (lang: SupportedLanguage) => string;
    debugFolderText: string;
    debugFolderTooltip: (lang: SupportedLanguage) => string;
    guidePanelTitle: string;
    debugCompilingProgress: (target: string) => string;
    debugNoSourceFiles: (ext: string) => string;
    debugCompileFailed: string;
    debugCompilerNotFound: (compiler: string) => string;
    debugAdapterNotInstalled: (preference: string) => string;
    installCppToolsAction: string;
    installCodeLldbAction: string;
    noBreakpointHint: string;
    openDebugGuideAction: string;
    enableStopAtEntryAction: string;
    stopAtEntryEnabledNotice: string;
    debugStartFailed: string;
    noActiveEditor: string;
    notSupportedFile: string;
    executableNotFound: (binaryName: string) => string;
    compileAndRunAction: string;
    stopProgramText: string;
    stopProgramTooltip: string;
    stopSentNotice: string;
    forceCloseTerminalAction: string;
    noActiveTerminalToStop: string;
    firstTerminalRunTip: string;
    openRunGuideAction: string;
    switchToExternalTerminalAction: string;
    externalTerminalEnabledNotice: string;
    externalTerminalFallbackNotice: string;
    buildCompilingProgress: (target: string) => string;
    buildCompileFailed: string;
    setupWizardTitle: string;
    setupSavedNotice: string;
}

function sourceExtension(lang: SupportedLanguage): string {
    return lang === 'c' ? '.c' : '.cpp';
}

const TRADITIONAL_CHINESE_LOCALE_REGEX = /^zh-(tw|hk|mo|hant)\b/;

/**
 * Resolves the effective UI language from user setting and VS Code's display language.
 */
export function resolveLanguage(setting: string | undefined, vscodeLanguage: string): ResolvedLanguage {
    if (setting === 'en') {
        return 'en';
    }
    if (setting === 'zh-TW') {
        return 'zh-TW';
    }

    const normalized = (vscodeLanguage || '').trim().toLowerCase();
    if (TRADITIONAL_CHINESE_LOCALE_REGEX.test(normalized)) {
        return 'zh-TW';
    }
    return 'en';
}

const MESSAGES: Record<ResolvedLanguage, UiMessages> = {
    en: {
        compileRunFileText: '$(play) Compile & Run File',
        compileRunFileTooltip: (lang: SupportedLanguage) =>
            `Auto-save, compile active ${sourceExtension(lang)} file, and run\nShortcut: Ctrl+F5`,
        compileOnlyFileText: '$(tools) Compile File',
        compileOnlyFileTooltip: (lang: SupportedLanguage) =>
            `Auto-save and compile active ${sourceExtension(lang)} file without running`,
        runOnlyFileText: '$(debug-start) Run File',
        runOnlyFileTooltip: (lang: SupportedLanguage) =>
            `Run existing executable for active ${sourceExtension(lang)} file without recompiling`,
        compileRunFolderText: '$(play-all) Compile & Run Folder',
        compileRunFolderTooltip: (lang: SupportedLanguage) =>
            `Auto-save, compile all ${sourceExtension(lang)} files in folder, and run\nShortcut: Ctrl+Shift+F5`,
        compileOnlyFolderText: '$(package) Compile Folder',
        compileOnlyFolderTooltip: (lang: SupportedLanguage) =>
            `Auto-save and compile all ${sourceExtension(lang)} files in folder without running`,
        runOnlyFolderText: '$(run-all) Run Folder',
        runOnlyFolderTooltip: 'Run existing folder executable without recompiling',
        debugFileText: '$(debug-alt) Debug File',
        debugFileTooltip: (lang: SupportedLanguage) =>
            `Auto-save, compile active ${sourceExtension(lang)} file with debug symbols (-g), and start debugging with breakpoints`,
        debugFolderText: '$(debug-alt) Debug Folder',
        debugFolderTooltip: (lang: SupportedLanguage) =>
            `Auto-save, compile all ${sourceExtension(lang)} files in folder with debug symbols (-g), and start debugging with breakpoints`,
        guidePanelTitle: 'C/C++ Quick Run & Debug — Setup, Run & Debug Guide',
        debugCompilingProgress: (target: string) =>
            `Compiling ${target} with debug symbols (-g)...`,
        debugNoSourceFiles: (ext: string) =>
            `No ${ext} source files were found in this folder to debug.`,
        debugCompileFailed:
            'Compilation failed, so debugging could not start. Computers need to translate (compile) C/C++ code before running it — please check the "C/C++ Quick Run & Debug (Build)" output panel for syntax or linker errors.',
        debugCompilerNotFound: (compiler: string) =>
            `Compiler "${compiler}" was not found. Please install GCC or Clang (e.g. MinGW-w64 / MSYS2 on Windows, Xcode CLT on macOS) and make sure it is in your system PATH, or update the compiler setting.`,
        debugAdapterNotInstalled: (preference: string) =>
            preference === 'lldb'
                ? 'Debugging requires the CodeLLDB extension (or switch cpp-auto-runner.debuggerBackend back to "auto"). Click below to install it so VS Code can pause at red breakpoints and inspect variables.'
                : preference === 'cppdbg'
                    ? 'Debugging requires the Microsoft C/C++ extension (or switch cpp-auto-runner.debuggerBackend back to "auto"). Click below to install it so VS Code can pause at red breakpoints and inspect variables.'
                    : 'VS Code needs a C/C++ debugger extension (such as Microsoft C/C++ or CodeLLDB) to pause at red breakpoints and inspect variables. Click below to install one — no launch.json needed.',
        installCppToolsAction: 'Install C/C++ (Microsoft)',
        installCodeLldbAction: 'Install CodeLLDB',
        noBreakpointHint:
            'No red breakpoint is set in this code, so the program may finish immediately without pausing. Click to the left of a line number to add a red dot, or check the Beginner Debug Guide to learn how each debug button works.',
        openDebugGuideAction: 'Open Debug Guide',
        enableStopAtEntryAction: 'Stop at main() Next Time',
        stopAtEntryEnabledNotice:
            'Enabled "Stop at main()": future debug sessions will automatically pause at the first line of main().',
        debugStartFailed:
            'Could not start the debugger session. Please check that your debugger (gdb or lldb) is installed and inspect the "C/C++ Quick Run & Debug (Build)" output panel.',
        noActiveEditor: 'Please open a C or C++ file first.',
        notSupportedFile: 'The active file is not a C or C++ file. Please switch to a .c or .cpp file and try again.',
        executableNotFound: (binaryName: string) =>
            `Executable "${binaryName}" was not found. Please use Compile & Run first.`,
        compileAndRunAction: 'Compile & Run',
        stopProgramText: '$(debug-stop) Stop (Ctrl+C)',
        stopProgramTooltip:
            'Send Ctrl+C to stop the running program in the terminal (great for infinite loops)',
        stopSentNotice:
            'Sent Ctrl+C to the C/C++ Quick Run & Debug terminal. If the program is still stuck, click "Force Close Terminal".',
        forceCloseTerminalAction: 'Force Close Terminal',
        noActiveTerminalToStop: 'No running C/C++ Quick Run & Debug terminal is currently open.',
        firstTerminalRunTip:
            'Tip: Your program runs in the bottom Terminal panel (focused automatically for cin/scanf input). To stop an infinite loop anytime, click the ■ Stop button or press Ctrl+C — or switch to Dev-C++ style pop-out windows.',
        openRunGuideAction: 'View Terminal Guide',
        switchToExternalTerminalAction: 'Switch to Pop-out Window Mode',
        externalTerminalEnabledNotice:
            'Enabled Pop-out Window Mode (runInExternalTerminal): compiled programs will now launch in a separate console window like Dev-C++.',
        externalTerminalFallbackNotice:
            'No supported external terminal emulator was found on PATH; running in the VS Code bottom terminal instead.',
        buildCompilingProgress: (target: string) => `Compiling ${target}...`,
        buildCompileFailed:
            'Compilation failed. Please check the "C/C++ Quick Run & Debug (Build)" output panel for syntax or linker errors.',
        setupWizardTitle: 'C/C++ Quick Run & Debug — Quick Setup',
        setupSavedNotice:
            'Setup saved! Use the top-right C+▶ button to run and C+🐞 to debug.',
    },
    'zh-TW': {
        compileRunFileText: '$(play) 編譯並執行檔案',
        compileRunFileTooltip: (lang: SupportedLanguage) =>
            `點擊：自動存檔 → 編譯當前 ${sourceExtension(lang)} 檔案 → 執行\n快捷鍵：Ctrl+F5`,
        compileOnlyFileText: '$(tools) 編譯檔案',
        compileOnlyFileTooltip: (lang: SupportedLanguage) =>
            `點擊：自動存檔 → 僅編譯當前 ${sourceExtension(lang)} 檔案（不執行）`,
        runOnlyFileText: '$(debug-start) 執行檔案',
        runOnlyFileTooltip: (lang: SupportedLanguage) =>
            `點擊：不重新編譯，直接執行當前 ${sourceExtension(lang)} 對應的既有執行檔`,
        compileRunFolderText: '$(play-all) 編譯並執行資料夾',
        compileRunFolderTooltip: (lang: SupportedLanguage) =>
            `點擊：自動存檔 → 編譯資料夾所有 ${sourceExtension(lang)} → 執行\n快捷鍵：Ctrl+Shift+F5`,
        compileOnlyFolderText: '$(package) 編譯資料夾',
        compileOnlyFolderTooltip: (lang: SupportedLanguage) =>
            `點擊：自動存檔 → 僅編譯資料夾所有 ${sourceExtension(lang)}（不執行）`,
        runOnlyFolderText: '$(run-all) 執行資料夾',
        runOnlyFolderTooltip: '點擊：不重新編譯，直接執行整個資料夾對應的既有執行檔',
        debugFileText: '$(debug-alt) 除錯檔案',
        debugFileTooltip: (lang: SupportedLanguage) =>
            `點擊：自動存檔 → 加入除錯資訊 (-g) 編譯當前 ${sourceExtension(lang)} 檔案 → 啟動斷點除錯（免設定 launch.json）`,
        debugFolderText: '$(debug-alt) 除錯資料夾',
        debugFolderTooltip: (lang: SupportedLanguage) =>
            `點擊：自動存檔 → 加入除錯資訊 (-g) 編譯資料夾所有 ${sourceExtension(lang)} → 啟動斷點除錯（免設定 launch.json）`,
        guidePanelTitle: 'C/C++ Quick Run & Debug — 完整教學中心',
        debugCompilingProgress: (target: string) =>
            `正在編譯 ${target}（加入除錯資訊 -g，電腦需要先編譯才能執行與除錯）...`,
        debugNoSourceFiles: (ext: string) =>
            `此資料夾中找不到任何 ${ext} 原始碼檔案可供除錯。`,
        debugCompileFailed:
            '編譯失敗，因此無法啟動除錯！電腦必須先把 C/C++ 程式碼翻譯（編譯）成執行檔才能執行與暫停檢查，請查看下方「C/C++ Quick Run & Debug (Build)」輸出視窗中的錯誤行號與訊息。',
        debugCompilerNotFound: (compiler: string) =>
            `找不到編譯器「${compiler}」。請確認已安裝 GCC / Clang（例如 Windows 的 MinGW-w64 / MSYS2，或 macOS 的 Xcode Command Line Tools）並加入系統 PATH，或在設定中指定正確路徑。`,
        debugAdapterNotInstalled: (preference: string) =>
            preference === 'lldb'
                ? '目前設定指定使用 CodeLLDB，但尚未安裝該擴充功能（或可將 debuggerBackend 設回 "auto"）。請點擊下方按鈕安裝，即可使用紅點中斷點與變數檢視功能。'
                : preference === 'cppdbg'
                    ? '目前設定指定使用 Microsoft C/C++，但尚未安裝該擴充功能（或可將 debuggerBackend 設回 "auto"）。請點擊下方按鈕安裝，即可使用紅點中斷點與變數檢視功能。'
                    : 'VS Code 需要安裝 C/C++ 除錯擴充功能（例如 Microsoft C/C++ 或 CodeLLDB）才能在紅點處暫停並查看變數值。點擊下方按鈕即可安裝，安裝後完全免寫 launch.json！',
        installCppToolsAction: '安裝 C/C++ (Microsoft)',
        installCodeLldbAction: '安裝 CodeLLDB',
        noBreakpointHint:
            '偵測到目前還沒設定「紅點中斷點」，程式可能會直接跑完而不會停下來喔！你可以在行號左邊空白處點一下設紅點，或開啟「新手除錯指南」看每顆按鈕怎麼用。',
        openDebugGuideAction: '開啟除錯指南',
        enableStopAtEntryAction: '下次自動停在 main()',
        stopAtEntryEnabledNotice:
            '已開啟「自動停在 main() 第一行」：下次按除錯時，程式會自動停在 main() 開頭方便你一步一步追蹤。',
        debugStartFailed:
            '無法啟動除錯器，請確認電腦已安裝對應的 gdb 或 lldb 除錯器，並檢查「C/C++ Quick Run & Debug (Build)」輸出視窗。',
        noActiveEditor: '請先打開一個 C 或 C++ 檔案！',
        notSupportedFile: '目前開啟的不是 C 或 C++ 檔案，請切換到 .c 或 .cpp 檔後再試！',
        executableNotFound: (binaryName: string) =>
            `找不到執行檔「${binaryName}」，請先使用「編譯並執行 (Compile & Run)」。`,
        compileAndRunAction: '立即編譯並執行',
        stopProgramText: '$(debug-stop) 停止程式 (Ctrl+C)',
        stopProgramTooltip: '對終端機送出 Ctrl+C 來中止執行中的程式（適合卡在無窮迴圈時使用）',
        stopSentNotice:
            '已對終端機送出 Ctrl+C 中斷程式。若程式仍卡在無窮迴圈，可點擊「強制關閉終端機」。',
        forceCloseTerminalAction: '強制關閉終端機',
        noActiveTerminalToStop: '目前沒有開啟中的 C/C++ Quick Run & Debug 終端機。',
        firstTerminalRunTip:
            '小提示：程式在下方「終端機 (Terminal)」執行（已自動聚焦可直接輸入 cin / scanf）。若遇無窮迴圈想中途停止，請點「■ 停止程式」按鈕或按 Ctrl+C，也可改用 Dev-C++ 風格彈出視窗。',
        openRunGuideAction: '查看終端機說明',
        switchToExternalTerminalAction: '改用獨立彈出視窗模式',
        externalTerminalEnabledNotice:
            '已開啟「Dev-C++ 風格獨立彈出視窗模式 (runInExternalTerminal)」：編譯成功後將彈出獨立視窗執行，按右上角 ✕ 即可關閉。',
        externalTerminalFallbackNotice:
            '找不到可用的系統外部終端機，已自動改回使用 VS Code 底部終端機執行。',
        buildCompilingProgress: (target: string) => `正在編譯 ${target}...`,
        buildCompileFailed:
            '編譯失敗，請查看下方「C/C++ Quick Run & Debug (Build)」輸出視窗中的錯誤行號與訊息。',
        setupWizardTitle: 'C/C++ Quick Run & Debug — 初始設定精靈',
        setupSavedNotice:
            '初始設定已儲存！點擊右上角 C+▶ 即可編譯執行，點擊 C+🐞 即可除錯。',
    },
};

/**
 * Returns localized UI messages for the given resolved language.
 */
export function getMessages(lang: ResolvedLanguage): UiMessages {
    return MESSAGES[lang];
}
