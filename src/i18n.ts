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
    noActiveEditor: string;
    notSupportedFile: string;
    executableNotFound: (binaryName: string) => string;
    compileAndRunAction: string;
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
        noActiveEditor: 'Please open a C or C++ file first.',
        notSupportedFile: 'The active file is not a C or C++ file. Please switch to a .c or .cpp file and try again.',
        executableNotFound: (binaryName: string) =>
            `Executable "${binaryName}" was not found. Please use Compile & Run first.`,
        compileAndRunAction: 'Compile & Run',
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
        noActiveEditor: '請先打開一個 C 或 C++ 檔案！',
        notSupportedFile: '目前開啟的不是 C 或 C++ 檔案，請切換到 .c 或 .cpp 檔後再試！',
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
