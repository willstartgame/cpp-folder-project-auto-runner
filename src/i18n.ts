export type LanguageSetting = 'auto' | 'en' | 'zh-TW';
export type ResolvedLanguage = 'en' | 'zh-TW';

export interface UiMessages {
    compileRunFileText: string;
    compileRunFileTooltip: string;
    runOnlyFileText: string;
    runOnlyFileTooltip: string;
    compileRunFolderText: string;
    compileRunFolderTooltip: string;
    runOnlyFolderText: string;
    runOnlyFolderTooltip: string;
    noActiveEditor: string;
    notCppFile: string;
    executableNotFound: (binaryName: string) => string;
    compileAndRunAction: string;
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
        compileRunFileTooltip: 'Auto-save, compile active .cpp file, and run\nShortcut: Ctrl+F5',
        runOnlyFileText: '$(debug-start) Run File',
        runOnlyFileTooltip: 'Run existing executable for active .cpp file without recompiling',
        compileRunFolderText: '$(play-all) Compile & Run Folder',
        compileRunFolderTooltip: 'Auto-save, compile all .cpp files in folder, and run\nShortcut: Ctrl+Shift+F5',
        runOnlyFolderText: '$(run-all) Run Folder',
        runOnlyFolderTooltip: 'Run existing folder executable without recompiling',
        noActiveEditor: 'Please open a C++ file first.',
        notCppFile: 'The active file is not a C++ file. Please switch to a .cpp file and try again.',
        executableNotFound: (binaryName: string) =>
            `Executable "${binaryName}" was not found. Please use Compile & Run first.`,
        compileAndRunAction: 'Compile & Run',
    },
    'zh-TW': {
        compileRunFileText: '$(play) 編譯並執行檔案',
        compileRunFileTooltip: '點擊：自動存檔 → 編譯當前 .cpp 檔案 → 執行\n快捷鍵：Ctrl+F5',
        runOnlyFileText: '$(debug-start) 執行檔案',
        runOnlyFileTooltip: '點擊：不重新編譯，直接執行當前 .cpp 對應的既有執行檔',
        compileRunFolderText: '$(play-all) 編譯並執行資料夾',
        compileRunFolderTooltip: '點擊：自動存檔 → 編譯資料夾所有 .cpp → 執行\n快捷鍵：Ctrl+Shift+F5',
        runOnlyFolderText: '$(run-all) 執行資料夾',
        runOnlyFolderTooltip: '點擊：不重新編譯，直接執行整個資料夾對應的既有執行檔',
        noActiveEditor: '請先打開一個 C++ 檔案！',
        notCppFile: '目前開啟的不是 C++ 檔案，請切換到 .cpp 檔後再試！',
        executableNotFound: (binaryName: string) =>
            `找不到執行檔「${binaryName}」，請先使用「編譯並執行 (Compile & Run)」。`,
        compileAndRunAction: '立即編譯並執行',
    },
};

/**
 * Returns localized UI messages for the given resolved language.
 */
export function getMessages(lang: ResolvedLanguage): UiMessages {
    return MESSAGES[lang];
}
