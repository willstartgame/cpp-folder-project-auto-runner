import * as vscode from 'vscode';
import * as path from 'path';

// 重用同一個 terminal，避免每次都開新的
let runnerTerminal: vscode.Terminal | undefined;

export function activate(context: vscode.ExtensionContext) {

    // ── 1. 狀態列按鈕 ──────────────────────────────────────────────
    const statusBarActiveFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 101);
    statusBarActiveFile.command = 'cpp-auto-runner.runActiveFile';
    statusBarActiveFile.text = '$(play) 編譯並執行當前檔案';
    statusBarActiveFile.tooltip = '點擊：自動存檔 → 編譯當前 .cpp 檔案 → 執行\n快捷鍵：Ctrl+F5';

    const statusBarFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarFolder.command = 'cpp-auto-runner.runFolder';
    statusBarFolder.text = '$(play-all) 編譯並執行整個資料夾';
    statusBarFolder.tooltip = '點擊：自動存檔 → 編譯資料夾所有 .cpp → 執行\n快捷鍵：Ctrl+Shift+F5';

    // 只有當前 active editor 是 C++ 時且根據設定顯示按鈕
    function updateStatusBar() {
        const editor = vscode.window.activeTextEditor;
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const showActiveFile = config.get<boolean>('showRunActiveFileButton', true);
        const showFolder = config.get<boolean>('showRunFolderButton', true);

        if (editor && editor.document.languageId === 'cpp') {
            if (showActiveFile) {
                statusBarActiveFile.show();
            } else {
                statusBarActiveFile.hide();
            }

            if (showFolder) {
                statusBarFolder.show();
            } else {
                statusBarFolder.hide();
            }
        } else {
            statusBarActiveFile.hide();
            statusBarFolder.hide();
        }
    }

    updateStatusBar();
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(updateStatusBar),
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('cpp-auto-runner')) {
                updateStatusBar();
            }
        }),
        statusBarActiveFile,
        statusBarFolder
    );

    // ── 2. 偵測 terminal 被使用者手動關閉 ──────────────────────────
    context.subscriptions.push(
        vscode.window.onDidCloseTerminal(closedTerminal => {
            if (closedTerminal === runnerTerminal) {
                runnerTerminal = undefined;
            }
        })
    );

    // ── 3. 主要共用執行核心邏輯 ────────────────────────────────────
    async function runCppProject(mode: 'activeFile' | 'allFiles') {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const saveAllBeforeRun = config.get<boolean>('saveAllBeforeRun', true);
        const clearTerminal = config.get<boolean>('clearTerminal', true);

        // 強制存檔所有未儲存的檔案
        if (saveAllBeforeRun) {
            await vscode.workspace.saveAll();
        }

        // 確認目前 active editor 是 C++ 檔
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('請先打開一個 C++ 檔案！');
            return;
        }
        if (editor.document.languageId !== 'cpp') {
            vscode.window.showErrorMessage('目前開啟的不是 C++ 檔案，請切換到 .cpp 檔後再試！');
            return;
        }

        // 取得資料夾路徑與檔案名稱
        const filePath = editor.document.uri.fsPath;
        const dirPath = path.dirname(filePath);
        const fileName = path.basename(filePath);

        // 讀取使用者設定
        const compiler = config.get<string>('compiler', 'g++').trim();
        const compilerFlags = config.get<string>('compilerFlags', '-std=c++17 -Wall').trim();
        
        let baseOutputName: string;
        if (mode === 'activeFile') {
            // 預設單一文件名稱是 .cpp 的主檔名
            const extName = path.extname(fileName);
            baseOutputName = path.basename(fileName, extName);
        } else {
            // 資料夾編譯模式下，使用設定的 outputName (預設 main)
            baseOutputName = config.get<string>('outputName', 'main').trim();
        }

        // 偵測 Shell 類型與平台
        const shellType = getShellType();
        const isWindowsPlatform = process.platform === 'win32';

        // Windows 平台編譯出來的執行檔（除 Bash 外）強制後綴 .exe
        const outputBinary = (isWindowsPlatform && shellType !== 'bash') ? `${baseOutputName}.exe` : baseOutputName;

        // 重用舊 terminal，若已關閉則建新的
        if (!runnerTerminal || runnerTerminal.exitStatus !== undefined) {
            runnerTerminal = vscode.window.createTerminal('C++ Auto Runner');
        }
        runnerTerminal.show(true); // true = 顯示但不搶走焦點

        // 清空終端機畫面
        if (clearTerminal) {
            runnerTerminal.sendText(shellType === 'powershell' ? 'Clear-Host' : 'clear');
        }

        // 1. 切換目錄指令
        const escapedDirPath = escapePath(dirPath, shellType);
        runnerTerminal.sendText(`cd ${escapedDirPath}`);

        // 2. 編譯目標來源檔名
        let targetFiles: string;
        if (mode === 'activeFile') {
            targetFiles = escapePath(fileName, shellType);
        } else {
            // allFiles 模式：編譯資料夾內所有的 *.cpp
            targetFiles = '*.cpp';
        }

        // 3. 組合編譯指令
        const flagsStr = compilerFlags ? ` ${compilerFlags}` : '';
        const compileCommand = `${compiler}${flagsStr} ${targetFiles} -o ${escapePath(outputBinary, shellType)}`;

        // 4. 組合執行指令
        let runCommand: string;
        if (shellType === 'powershell') {
            runCommand = `& ${escapePath(`.\\${outputBinary}`, 'powershell')}`;
        } else if (shellType === 'cmd') {
            runCommand = `"${outputBinary}"`;
        } else {
            // Bash / Zsh
            runCommand = `./${escapePath(outputBinary, 'bash')}`;
        }

        // 5. 依據 Shell 語法串接編譯與執行
        if (shellType === 'powershell') {
            runnerTerminal.sendText(`${compileCommand}; if ($LASTEXITCODE -eq 0) { ${runCommand} }`);
        } else {
            // CMD 與 Bash/Zsh 均使用 &&
            runnerTerminal.sendText(`${compileCommand} && ${runCommand}`);
        }
    }

    // ── 4. 註冊指令 ────────────────────────────────────────────────
    context.subscriptions.push(
        vscode.commands.registerCommand('cpp-auto-runner.runActiveFile', () => runCppProject('activeFile')),
        vscode.commands.registerCommand('cpp-auto-runner.runFolder', () => runCppProject('allFiles'))
    );
}

/**
 * 偵測當前 VS Code 的預設 Shell 類型
 */
function getShellType(): 'powershell' | 'cmd' | 'bash' | 'unknown' {
    const shell = vscode.env.shell || '';
    const shellLower = shell.toLowerCase();
    
    if (shellLower.includes('powershell') || shellLower.includes('pwsh')) {
        return 'powershell';
    }
    if (shellLower.includes('cmd.exe')) {
        return 'cmd';
    }
    if (shellLower.includes('bash') || shellLower.includes('zsh') || shellLower.includes('sh') || shellLower.includes('fish')) {
        return 'bash';
    }
    
    // 預設後備值
    return process.platform === 'win32' ? 'powershell' : 'bash';
}

/**
 * 依據 Terminal Shell 類型，安全地為路徑加上引號與逸出特殊字元
 */
function escapePath(filePath: string, shellType: 'powershell' | 'cmd' | 'bash' | 'unknown'): string {
    if (shellType === 'powershell') {
        // PowerShell: 使用單引號最安全，並將字串內的單引號重複兩次作為逸出
        return `'${filePath.replace(/'/g, "''")}'`;
    } else if (shellType === 'cmd') {
        // CMD: 使用雙引號
        return `"${filePath}"`;
    } else {
        // Bash / Zsh: 使用單引號，並利用 '\'' 來逸出字串內的單引號
        return `'${filePath.replace(/'/g, "'\\''")}'`;
    }
}

export function deactivate() {
    // 清理：關閉 extension 時一併關閉 terminal
    if (runnerTerminal) {
        runnerTerminal.dispose();
    }
}