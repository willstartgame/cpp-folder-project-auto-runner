import type { LanguageSetting, ResolvedLanguage } from './i18n.js';
import type { DetectedTool, ToolchainScanResult } from './setupUtils.js';

export interface SetupWizardState {
    resolvedLang: ResolvedLanguage;
    languageSetting: LanguageSetting;
    compiler: string;
    cCompiler: string;
    cppStandard: string;
    cStandard: string;
    outputName: string;
    outputDirectory: string;
    runInExternalTerminal: boolean;
    toolchains: ToolchainScanResult;
    hasCppTools: boolean;
    hasCodeLldb: boolean;
    hasWebfreak: boolean;
}

/**
 * Escapes HTML special characters in user/system strings rendered inside Webviews.
 */
export function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

interface WizardStrings {
    htmlLang: string;
    title: string;
    subtitle: string;
    langAuto: string;
    langZh: string;
    langEn: string;
    overviewCards: Array<[string, string]>;
    compilerTitle: string;
    compilerDesc: string;
    rescanBtn: string;
    installGuideBtn: string;
    cppCompilerLabel: string;
    cCompilerLabel: string;
    customPathHint: string;
    noCompilerWarning: string;
    pathBadge: string;
    commonPathBadge: string;
    customOptionLabel: string;
    terminalTitle: string;
    terminalDesc: string;
    integratedTitle: string;
    integratedDesc: string;
    externalTitle: string;
    externalDesc: string;
    outputTitle: string;
    outputDesc: string;
    outputLocationLabel: string;
    outputSameDirTitle: string;
    outputSameDirDesc: string;
    outputSubfolderTitle: string;
    outputSubfolderDesc: string;
    outputSubfolderInputLabel: string;
    outputCwdHint: string;
    outputLabel: string;
    stdTitle: string;
    stdDesc: string;
    cppStdLabel: string;
    cStdLabel: string;
    debugTitle: string;
    debugDesc: string;
    compilerDbgReady: (summary: string) => string;
    compilerDbgMissing: string;
    extDbgReady: (summary: string) => string;
    extDbgMissing: string;
    installCppToolsBtn: string;
    installCodeLldbBtn: string;
    saveBtn: string;
    skipBtn: string;
    fullGuideBtn: string;
}

const WIZARD_STRINGS: Record<ResolvedLanguage, WizardStrings> = {
    en: {
        htmlLang: 'en',
        title: 'C/C++ Quick Run & Debug — Quick Setup Wizard',
        subtitle: 'Welcome! Let’s check your C/C++ compilers and pick the defaults that fit you best. You can change any of these anytime later.',
        langAuto: 'Auto',
        langZh: '繁體中文',
        langEn: 'English',
        overviewCards: [
            ['C + ▶ Run Menu (Top-Right)', 'Compile & Run, Compile Only, or Run without recompiling — for a single file or an entire folder.'],
            ['■ Stop Button (When Running)', 'Appears automatically when the terminal is open so you can abort infinite loops with one click (Ctrl+C).'],
            ['C + 🐞 Debug Menu (Top-Right)', 'Pause at red breakpoints and inspect variables with zero launch.json setup.'],
        ],
        compilerTitle: '1. C / C++ Compilers (Required)',
        compilerDesc: 'VS Code is an editor and needs a compiler like g++ / gcc to build your code. Below are compilers detected in PATH or common installation folders:',
        rescanBtn: '🔄 Re-scan Compilers',
        installGuideBtn: '📖 How to Install a Compiler',
        cppCompilerLabel: 'C++ Compiler (.cpp)',
        cCompilerLabel: 'C Compiler (.c)',
        customPathHint: 'Or enter a custom command / full executable path:',
        noCompilerWarning: 'No C/C++ compiler was found automatically yet. Please install MSYS2 MinGW-w64 (Windows), Xcode CLT (macOS), or build-essential (Linux) — click "How to Install a Compiler" for step-by-step instructions.',
        pathBadge: 'PATH',
        commonPathBadge: 'Auto-found',
        customOptionLabel: '-- Custom / Keep Current Value --',
        terminalTitle: '2. Where Should Your Program Run?',
        terminalDesc: 'Choose between VS Code’s built-in bottom terminal or a classic Dev-C++ style pop-out window:',
        integratedTitle: 'VS Code Bottom Terminal (Recommended)',
        integratedDesc: 'Runs cleanly inside VS Code, automatically focuses so you can type cin/scanf input right away, and shows a dynamic ■ Stop (Ctrl+C) button while active.',
        externalTitle: 'Dev-C++ Style Pop-Out Window',
        externalDesc: 'Compiles in VS Code first (showing syntax errors clearly), then pops out a separate console window that pauses before closing — click ✕ anytime to abort.',
        outputTitle: '3. Executable Output Location & Folder Output Name',
        outputDesc: 'Choose where compiled executables (.exe) are saved, and customize the binary name for Whole-Folder builds:',
        outputLocationLabel: 'Where should compiled executables be saved?',
        outputSameDirTitle: 'Same folder as .c / .cpp file (Default)',
        outputSameDirDesc: 'Places hello.exe right next to hello.cpp.',
        outputSubfolderTitle: 'Auto-create subfolder (Recommended for tidy folders)',
        outputSubfolderDesc: 'Creates an output/ (or build/bin) subfolder automatically so your source directory stays clean.',
        outputSubfolderInputLabel: 'Subfolder name or custom path:',
        outputCwdHint: 'Note: Working directory always stays in the source folder, so reading files like input.txt still works.',
        outputLabel: 'Whole-Folder Executable Name (.exe added automatically on Windows)',
        stdTitle: '4. Default C++ / C Language Standards',
        stdDesc: 'Pick the language standard version used when compiling:',
        cppStdLabel: 'C++ Standard',
        cStdLabel: 'C Standard',
        debugTitle: '5. Debugger Readiness Check (Optional)',
        debugDesc: 'Only needed if you want to use C + 🐞 breakpoint debugging:',
        compilerDbgReady: summary => `✅ System debugger detected: ${summary}`,
        compilerDbgMissing: '⚠️ No gdb or lldb found yet (needed for breakpoint debugging).',
        extDbgReady: summary => `✅ VS Code debug extension installed: ${summary}`,
        extDbgMissing: '⚠️ Install Microsoft C/C++ or CodeLLDB to enable red-dot breakpoint debugging:',
        installCppToolsBtn: 'Install Microsoft C/C++',
        installCodeLldbBtn: 'Install CodeLLDB',
        saveBtn: '✅ Save Settings & Start Coding',
        skipBtn: 'Skip (Use Defaults)',
        fullGuideBtn: '📚 Open Full Guide',
    },
    'zh-TW': {
        htmlLang: 'zh-TW',
        title: 'C/C++ Quick Run & Debug — 初始設定精靈',
        subtitle: '歡迎使用！花 30 秒確認編譯器與執行習慣，幫你一次綁定好環境。所有項目日後都能隨時在設定或選單裡修改。',
        langAuto: '自動偵測',
        langZh: '繁體中文',
        langEn: 'English',
        overviewCards: [
            ['C + ▶ 執行選單（右上角）', '支援單檔／整個資料夾的「編譯並執行」、「僅編譯」與「直接執行」。'],
            ['■ 停止程式（執行時自動浮現）', '忘記跳出無窮迴圈不用慌，一鍵送出 Ctrl+C 或強制關閉終端機。'],
            ['C + 🐞 除錯選單（右上角）', '完全免寫 launch.json，設紅點即可單步追蹤與查看變數值。'],
        ],
        compilerTitle: '1. C / C++ 編譯器偵測與綁定（必備）',
        compilerDesc: 'VS Code 本身沒有內建編譯器。以下是自動從系統 PATH 與常見安裝資料夾掃描到的編譯器（就算還沒設定 PATH，也能直接選取綁定完整路徑）：',
        rescanBtn: '🔄 重新掃描編譯器',
        installGuideBtn: '📖 找不到編譯器？看安裝教學',
        cppCompilerLabel: 'C++ 編譯器（用於 .cpp）',
        cCompilerLabel: 'C 語言編譯器（用於 .c）',
        customPathHint: '或直接輸入指令名稱 / 完整執行檔路徑：',
        noCompilerWarning: '目前尚未自動偵測到 C/C++ 編譯器！請先安裝 MSYS2 MinGW-w64（Windows）、Xcode CLT（macOS）或 build-essential（Linux）—— 可點右上角「看安裝教學」取得詳細步驟。',
        pathBadge: 'PATH',
        commonPathBadge: '自動找到',
        customOptionLabel: '-- 自訂路徑 / 維持目前設定 --',
        terminalTitle: '2. 程式要在哪裡執行？（終端機模式）',
        terminalDesc: '你可以選擇留在 VS Code 底下執行，或使用跟 Dev-C++ 一樣的獨立彈出黑框視窗：',
        integratedTitle: 'VS Code 底部內建終端機（預設推薦）',
        integratedDesc: '執行時會自動把游標切換到下方終端機讓你直接輸入 cin / scanf，並動態顯示醒目的「■ 停止程式 (Ctrl+C)」按鈕方便隨時中止無窮迴圈。',
        externalTitle: 'Dev-C++ 風格：獨立彈出黑框視窗',
        externalDesc: '先在 VS Code 編譯（有錯就直接看輸出訊息不彈窗），編譯成功才彈出獨立視窗執行並於結束後暫停，想強制中止直接點視窗右上角 ✕ 即可。',
        outputTitle: '3. 執行檔（.exe）輸出位置與資料夾專案主檔名',
        outputDesc: '選擇編譯產生的執行檔要放在哪裡，以及編譯整個資料夾時使用的執行檔名稱：',
        outputLocationLabel: '編譯後執行檔要存放在哪裡？',
        outputSameDirTitle: '與 .c / .cpp 原始碼同一個資料夾（預設）',
        outputSameDirDesc: '直接放在程式碼旁邊（例如 hello.cpp 旁產生 hello.exe）。',
        outputSubfolderTitle: '自動建立子資料夾存放（保持專案目錄整潔）',
        outputSubfolderDesc: '自動在原始碼資料夾內建立 output（或 build、bin）子資料夾放入執行檔。',
        outputSubfolderInputLabel: '子資料夾名稱或自訂路徑：',
        outputCwdHint: '小提醒：程式執行時的工作目錄仍維持在原始碼資料夾，同層讀檔（如 input.txt）完全不受影響。',
        outputLabel: '整個資料夾編譯的主檔名（Windows 會自動補 .exe）',
        stdTitle: '4. 預設 C++ / C 語言版本快選',
        stdDesc: '選擇平常編譯時要套用的語言標準版本：',
        cppStdLabel: 'C++ 標準版本',
        cStdLabel: 'C 語言標準版本',
        debugTitle: '5. 除錯環境檢查（使用 C + 🐞 除錯才需要）',
        debugDesc: '若想使用紅點中斷點與查看變數功能，可在此確認除錯器與擴充套件狀態：',
        compilerDbgReady: summary => `✅ 已偵測到系統除錯器：${summary}`,
        compilerDbgMissing: '⚠️ 尚未偵測到 gdb 或 lldb（除錯時需要）。',
        extDbgReady: summary => `✅ 已安裝 VS Code 除錯擴充：${summary}`,
        extDbgMissing: '⚠️ 需安裝 Microsoft C/C++ 或 CodeLLDB 才能使用紅點斷點除錯：',
        installCppToolsBtn: '安裝 Microsoft C/C++',
        installCodeLldbBtn: '安裝 CodeLLDB',
        saveBtn: '✅ 儲存設定並開始使用',
        skipBtn: '先略過，維持預設',
        fullGuideBtn: '📚 開啟完整教學中心',
    },
};

function renderCompilerOptions(
    tools: DetectedTool[],
    currentCommand: string,
    s: WizardStrings
): string {
    const hasExactMatch = tools.some(t => t.command === currentCommand);
    const options: string[] = [];

    if (!hasExactMatch) {
        options.push(`<option value="" selected>${escapeHtml(s.customOptionLabel)}</option>`);
    } else {
        options.push(`<option value="">${escapeHtml(s.customOptionLabel)}</option>`);
    }

    for (const tool of tools) {
        const selected = tool.command === currentCommand ? ' selected' : '';
        const badge = tool.source === 'PATH' ? s.pathBadge : s.commonPathBadge;
        const versionText = tool.version ? ` — ${tool.version}` : '';
        const label = `[${badge}] ${tool.command}${versionText}`;
        options.push(`<option value="${escapeHtml(tool.command)}"${selected}>${escapeHtml(label)}</option>`);
    }

    return options.join('\n');
}

function renderStandardOptions(choices: string[], currentValue: string): string {
    const allChoices = choices.includes(currentValue) ? choices : [currentValue, ...choices];
    return allChoices
        .map(std => {
            const selected = std === currentValue ? ' selected' : '';
            return `<option value="${escapeHtml(std)}"${selected}>-std=${escapeHtml(std)}</option>`;
        })
        .join('\n');
}

/**
 * Generates bilingual interactive HTML for the First-Time Setup Wizard Webview.
 */
export function buildSetupWizardHtml(state: SetupWizardState, nonce: string): string {
    const s = WIZARD_STRINGS[state.resolvedLang];
    const hasAnyCompiler = state.toolchains.cppCompilers.length > 0 || state.toolchains.cCompilers.length > 0;
    const trimmedOutputDir = state.outputDirectory.trim();
    const useSubfolder = Boolean(trimmedOutputDir && trimmedOutputDir !== '.' && trimmedOutputDir !== './' && trimmedOutputDir !== '.\\');
    const subfolderValue = useSubfolder ? trimmedOutputDir : 'output';

    const installedDebuggerNames: string[] = [];
    if (state.hasCppTools) {
        installedDebuggerNames.push('Microsoft C/C++');
    }
    if (state.hasCodeLldb) {
        installedDebuggerNames.push('CodeLLDB');
    }
    if (state.hasWebfreak) {
        installedDebuggerNames.push('Native Debug');
    }

    const systemDebuggersSummary = state.toolchains.debuggers
        .map(d => (d.version ? `${d.command} (${d.version})` : d.command))
        .join(', ');

    const overviewHtml = s.overviewCards
        .map(
            ([title, desc]) =>
                `<div class="feature-card"><div class="feature-title">${escapeHtml(title)}</div><div class="feature-desc">${escapeHtml(desc)}</div></div>`
        )
        .join('\n');

    return `<!DOCTYPE html>
<html lang="${s.htmlLang}">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(s.title)}</title>
<style>
    body {
        font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
        color: var(--vscode-editor-foreground);
        background-color: var(--vscode-editor-background);
        line-height: 1.6;
        padding: 22px 28px 40px;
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
        margin-bottom: 18px;
    }
    h1 {
        font-size: 1.55em;
        margin: 0 0 6px 0;
    }
    .subtitle {
        margin: 0;
        opacity: 0.9;
        max-width: 640px;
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
    .feature-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 10px;
        margin-bottom: 20px;
    }
    .feature-card {
        background-color: var(--vscode-textBlockQuote-background, rgba(128, 128, 128, 0.12));
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.3));
        border-radius: 6px;
        padding: 10px 12px;
    }
    .feature-title {
        font-weight: 600;
        margin-bottom: 4px;
    }
    .feature-desc {
        font-size: 0.9em;
        opacity: 0.9;
    }
    .card {
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
        border-radius: 8px;
        padding: 16px 18px;
        margin-bottom: 16px;
    }
    .card-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
    }
    .card h2 {
        font-size: 1.15em;
        margin: 0;
    }
    .card-desc {
        margin: 0 0 12px 0;
        opacity: 0.92;
    }
    .two-col {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 14px;
    }
    label.field-label {
        display: block;
        font-weight: 600;
        margin-bottom: 5px;
    }
    .hint {
        font-size: 0.85em;
        opacity: 0.85;
        margin: 6px 0 4px 0;
    }
    input[type="text"], select {
        width: 100%;
        box-sizing: border-box;
        padding: 7px 9px;
        border-radius: 4px;
        border: 1px solid var(--vscode-input-border, rgba(128, 128, 128, 0.45));
        background-color: var(--vscode-input-background, transparent);
        color: var(--vscode-input-foreground, var(--vscode-editor-foreground));
        font-family: inherit;
        font-size: 0.95em;
    }
    .warning-box {
        background-color: var(--vscode-inputValidation-warningBackground, rgba(200, 150, 0, 0.14));
        border-left: 3px solid var(--vscode-editorWarning-foreground, #cca700);
        padding: 10px 12px;
        border-radius: 4px;
        margin-bottom: 12px;
    }
    .radio-card {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
        border-radius: 6px;
        padding: 11px 12px;
        cursor: pointer;
    }
    .radio-card input {
        margin-top: 4px;
    }
    .radio-title {
        font-weight: 600;
        margin-bottom: 3px;
    }
    .radio-desc {
        font-size: 0.9em;
        opacity: 0.9;
    }
    .status-line {
        margin: 6px 0;
    }
    .btn-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
    }
    .primary-btn {
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        border: none;
        border-radius: 5px;
        padding: 8px 14px;
        cursor: pointer;
        font-weight: 600;
        font-size: 0.95em;
    }
    .secondary-btn {
        background-color: var(--vscode-button-secondaryBackground, rgba(128, 128, 128, 0.22));
        color: var(--vscode-button-secondaryForeground, var(--vscode-editor-foreground));
        border: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
        border-radius: 5px;
        padding: 6px 12px;
        cursor: pointer;
        font-size: 0.9em;
    }
    .footer-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 20px;
        padding-top: 14px;
        border-top: 1px solid var(--vscode-panel-border, rgba(128, 128, 128, 0.35));
    }
</style>
</head>
<body>
    <div class="header-row">
        <div>
            <h1>${escapeHtml(s.title)}</h1>
            <p class="subtitle">${escapeHtml(s.subtitle)}</p>
        </div>
        <div class="lang-group" role="group" aria-label="Language">
            <button type="button" class="lang-btn${state.languageSetting === 'auto' ? ' active' : ''}" data-lang-setting="auto">${escapeHtml(s.langAuto)}</button>
            <button type="button" class="lang-btn${state.languageSetting === 'zh-TW' ? ' active' : ''}" data-lang-setting="zh-TW">${escapeHtml(s.langZh)}</button>
            <button type="button" class="lang-btn${state.languageSetting === 'en' ? ' active' : ''}" data-lang-setting="en">${escapeHtml(s.langEn)}</button>
        </div>
    </div>

    <div class="feature-grid">
        ${overviewHtml}
    </div>

    <div class="card">
        <div class="card-header">
            <h2>${escapeHtml(s.compilerTitle)}</h2>
            <div class="btn-row">
                <button type="button" id="rescan-btn" class="secondary-btn">${escapeHtml(s.rescanBtn)}</button>
                <button type="button" id="open-install-guide-btn" class="secondary-btn">${escapeHtml(s.installGuideBtn)}</button>
            </div>
        </div>
        <p class="card-desc">${escapeHtml(s.compilerDesc)}</p>
        ${hasAnyCompiler ? '' : `<div class="warning-box">${escapeHtml(s.noCompilerWarning)}</div>`}
        <div class="two-col">
            <div>
                <label class="field-label" for="cpp-compiler-select">${escapeHtml(s.cppCompilerLabel)}</label>
                <select id="cpp-compiler-select">
                    ${renderCompilerOptions(state.toolchains.cppCompilers, state.compiler, s)}
                </select>
                <div class="hint">${escapeHtml(s.customPathHint)}</div>
                <input type="text" id="cpp-compiler-input" value="${escapeHtml(state.compiler)}" />
            </div>
            <div>
                <label class="field-label" for="c-compiler-select">${escapeHtml(s.cCompilerLabel)}</label>
                <select id="c-compiler-select">
                    ${renderCompilerOptions(state.toolchains.cCompilers, state.cCompiler, s)}
                </select>
                <div class="hint">${escapeHtml(s.customPathHint)}</div>
                <input type="text" id="c-compiler-input" value="${escapeHtml(state.cCompiler)}" />
            </div>
        </div>
    </div>

    <div class="card">
        <h2>${escapeHtml(s.terminalTitle)}</h2>
        <p class="card-desc">${escapeHtml(s.terminalDesc)}</p>
        <div class="two-col">
            <label class="radio-card">
                <input type="radio" name="terminalMode" value="integrated"${state.runInExternalTerminal ? '' : ' checked'} />
                <div>
                    <div class="radio-title">${escapeHtml(s.integratedTitle)}</div>
                    <div class="radio-desc">${escapeHtml(s.integratedDesc)}</div>
                </div>
            </label>
            <label class="radio-card">
                <input type="radio" name="terminalMode" value="external"${state.runInExternalTerminal ? ' checked' : ''} />
                <div>
                    <div class="radio-title">${escapeHtml(s.externalTitle)}</div>
                    <div class="radio-desc">${escapeHtml(s.externalDesc)}</div>
                </div>
            </label>
        </div>
    </div>

    <div class="card">
        <h2>${escapeHtml(s.outputTitle)}</h2>
        <p class="card-desc">${escapeHtml(s.outputDesc)}</p>
        <div class="two-col">
            <div>
                <label class="field-label">${escapeHtml(s.outputLocationLabel)}</label>
                <div class="btn-row" style="flex-direction: column; margin-top: 4px;">
                    <label class="radio-card">
                        <input type="radio" name="outputLocationMode" value="same"${useSubfolder ? '' : ' checked'} />
                        <div>
                            <div class="radio-title">${escapeHtml(s.outputSameDirTitle)}</div>
                            <div class="radio-desc">${escapeHtml(s.outputSameDirDesc)}</div>
                        </div>
                    </label>
                    <label class="radio-card">
                        <input type="radio" name="outputLocationMode" value="subfolder"${useSubfolder ? ' checked' : ''} />
                        <div style="width: 100%;">
                            <div class="radio-title">${escapeHtml(s.outputSubfolderTitle)}</div>
                            <div class="radio-desc">${escapeHtml(s.outputSubfolderDesc)}</div>
                            <div class="hint">${escapeHtml(s.outputSubfolderInputLabel)}</div>
                            <input type="text" id="output-dir-input" value="${escapeHtml(subfolderValue)}"${useSubfolder ? '' : ' disabled'} />
                        </div>
                    </label>
                </div>
            </div>
            <div>
                <label class="field-label" for="output-name-input">${escapeHtml(s.outputLabel)}</label>
                <input type="text" id="output-name-input" value="${escapeHtml(state.outputName)}" />
                <div class="hint" style="margin-top: 12px;">${escapeHtml(s.outputCwdHint)}</div>
            </div>
        </div>
    </div>

    <div class="card">
        <h2>${escapeHtml(s.stdTitle)}</h2>
        <p class="card-desc">${escapeHtml(s.stdDesc)}</p>
        <div class="two-col">
            <div>
                <label class="field-label" for="cpp-std-select">${escapeHtml(s.cppStdLabel)}</label>
                <select id="cpp-std-select">
                    ${renderStandardOptions(['c++17', 'c++20', 'c++23', 'c++14', 'c++11'], state.cppStandard)}
                </select>
            </div>
            <div>
                <label class="field-label" for="c-std-select">${escapeHtml(s.cStdLabel)}</label>
                <select id="c-std-select">
                    ${renderStandardOptions(['c11', 'c17', 'c23', 'c99'], state.cStandard)}
                </select>
            </div>
        </div>
    </div>

    <div class="card">
        <h2>${escapeHtml(s.debugTitle)}</h2>
        <p class="card-desc">${escapeHtml(s.debugDesc)}</p>
        <div class="status-line">${
            state.toolchains.debuggers.length > 0
                ? escapeHtml(s.compilerDbgReady(systemDebuggersSummary))
                : escapeHtml(s.compilerDbgMissing)
        }</div>
        <div class="status-line">${
            installedDebuggerNames.length > 0
                ? escapeHtml(s.extDbgReady(installedDebuggerNames.join(', ')))
                : escapeHtml(s.extDbgMissing)
        }</div>
        ${
            installedDebuggerNames.length === 0
                ? `<div class="btn-row">
                    <button type="button" id="install-cpptools-btn" class="secondary-btn">${escapeHtml(s.installCppToolsBtn)}</button>
                    <button type="button" id="install-codelldb-btn" class="secondary-btn">${escapeHtml(s.installCodeLldbBtn)}</button>
                   </div>`
                : ''
        }
    </div>

    <div class="footer-bar">
        <button type="button" id="save-setup-btn" class="primary-btn">${escapeHtml(s.saveBtn)}</button>
        <button type="button" id="skip-setup-btn" class="secondary-btn">${escapeHtml(s.skipBtn)}</button>
        <button type="button" id="open-full-guide-btn" class="secondary-btn">${escapeHtml(s.fullGuideBtn)}</button>
    </div>

    <script nonce="${nonce}">
        (function () {
            const vscode = acquireVsCodeApi();
            let currentLanguageSetting = ${JSON.stringify(state.languageSetting)};

            const cppSelect = document.getElementById('cpp-compiler-select');
            const cppInput = document.getElementById('cpp-compiler-input');
            const cSelect = document.getElementById('c-compiler-select');
            const cInput = document.getElementById('c-compiler-input');

            if (cppSelect && cppInput) {
                cppSelect.addEventListener('change', function () {
                    if (cppSelect.value) {
                        cppInput.value = cppSelect.value;
                    }
                });
            }

            if (cSelect && cInput) {
                cSelect.addEventListener('change', function () {
                    if (cSelect.value) {
                        cInput.value = cSelect.value;
                    }
                });
            }

            document.querySelectorAll('.lang-btn[data-lang-setting]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const setting = btn.getAttribute('data-lang-setting');
                    if (setting) {
                        currentLanguageSetting = setting;
                        vscode.postMessage({ type: 'previewLanguage', languageSetting: setting });
                    }
                });
            });

            const rescanBtn = document.getElementById('rescan-btn');
            if (rescanBtn) {
                rescanBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'rescan' });
                });
            }

            const installGuideBtn = document.getElementById('open-install-guide-btn');
            if (installGuideBtn) {
                installGuideBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'openGuide', tab: 'setup' });
                });
            }

            const fullGuideBtn = document.getElementById('open-full-guide-btn');
            if (fullGuideBtn) {
                fullGuideBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'openGuide', tab: 'run' });
                });
            }

            const installCppToolsBtn = document.getElementById('install-cpptools-btn');
            if (installCppToolsBtn) {
                installCppToolsBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'installDebugger', extensionId: 'ms-vscode.cpptools' });
                });
            }

            const installCodeLldbBtn = document.getElementById('install-codelldb-btn');
            if (installCodeLldbBtn) {
                installCodeLldbBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'installDebugger', extensionId: 'vadimcn.vscode-lldb' });
                });
            }

            const skipBtn = document.getElementById('skip-setup-btn');
            if (skipBtn) {
                skipBtn.addEventListener('click', function () {
                    vscode.postMessage({ type: 'skip' });
                });
            }

            const outputDirInput = document.getElementById('output-dir-input');
            document.querySelectorAll('input[name="outputLocationMode"]').forEach(function (radio) {
                radio.addEventListener('change', function () {
                    if (!outputDirInput) {
                        return;
                    }
                    const isSubfolder = radio.value === 'subfolder';
                    outputDirInput.disabled = !isSubfolder;
                    if (isSubfolder && !outputDirInput.value.trim()) {
                        outputDirInput.value = 'output';
                    }
                });
            });

            const saveBtn = document.getElementById('save-setup-btn');
            if (saveBtn) {
                saveBtn.addEventListener('click', function () {
                    const selectedTerminal = document.querySelector('input[name="terminalMode"]:checked');
                    const selectedOutputMode = document.querySelector('input[name="outputLocationMode"]:checked');
                    const outputInput = document.getElementById('output-name-input');
                    const cppStdSelect = document.getElementById('cpp-std-select');
                    const cStdSelect = document.getElementById('c-std-select');
                    const useSubfolderMode = selectedOutputMode ? selectedOutputMode.value === 'subfolder' : false;
                    const outputDirValue = useSubfolderMode
                        ? ((outputDirInput && outputDirInput.value ? outputDirInput.value.trim() : '') || 'output')
                        : '';

                    vscode.postMessage({
                        type: 'save',
                        payload: {
                            languageSetting: currentLanguageSetting,
                            compiler: cppInput ? cppInput.value : 'g++',
                            cCompiler: cInput ? cInput.value : 'gcc',
                            cppStandard: cppStdSelect ? cppStdSelect.value : 'c++17',
                            cStandard: cStdSelect ? cStdSelect.value : 'c11',
                            outputName: outputInput ? outputInput.value : 'main',
                            outputDirectory: outputDirValue,
                            runInExternalTerminal: selectedTerminal ? selectedTerminal.value === 'external' : false
                        }
                    });
                });
            }
        })();
    </script>
</body>
</html>`;
}
