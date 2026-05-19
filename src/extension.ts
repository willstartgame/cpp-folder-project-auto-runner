import * as vscode from 'vscode';
import * as path from 'path';

// 重用同一個 terminal，避免每次都開新的
let runnerTerminal: vscode.Terminal | undefined;

export function activate(context: vscode.ExtensionContext) {

    // ── 1. 狀態列按鈕 ──────────────────────────────────────────────
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarItem.command = 'cpp-auto-runner.run';
    statusBarItem.text = '$(play) 編譯並執行 C++';
    statusBarItem.tooltip = '點擊：自動存檔 → 編譯資料夾所有 .cpp → 執行\n快捷鍵：Ctrl+F5';

    // 只有當前 active editor 是 C++ 時才顯示按鈕
    function updateStatusBar() {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document.languageId === 'cpp') {
            statusBarItem.show();
        } else {
            statusBarItem.hide();
        }
    }

    updateStatusBar();
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(updateStatusBar),
        statusBarItem
    );

    // ── 2. 偵測 terminal 被使用者手動關閉 ──────────────────────────
    context.subscriptions.push(
        vscode.window.onDidCloseTerminal(closedTerminal => {
            if (closedTerminal === runnerTerminal) {
                runnerTerminal = undefined;
            }
        })
    );

    // ── 3. 主要指令 ────────────────────────────────────────────────
    const disposable = vscode.commands.registerCommand('cpp-auto-runner.run', async () => {

        // 強制存檔所有未儲存的檔案
        await vscode.workspace.saveAll();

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

        // 取得資料夾路徑
        const filePath = editor.document.uri.fsPath;
        const dirPath = path.dirname(filePath);

        // 重用舊 terminal，若已關閉則建新的
        if (!runnerTerminal || runnerTerminal.exitStatus !== undefined) {
            runnerTerminal = vscode.window.createTerminal('C++ Auto Runner');
        }
        runnerTerminal.show(true); // true = 顯示但不搶走焦點

        // 判斷 OS：Windows 用 .exe，其他用 ./main
        const isWindows = process.platform === 'win32';
        const runCommand = isWindows ? '.\\main.exe' : './main';

        // 切換目錄 → 編譯所有 .cpp → 執行
        // 用引號包住路徑避免空白問題
        runnerTerminal.sendText(`cd "${dirPath}"`);

        // Windows PowerShell 5.x 不支援 &&，改用 $LASTEXITCODE 判斷
        // Mac/Linux (bash/zsh) 繼續用 &&
        if (isWindows) {
            runnerTerminal.sendText(`g++ *.cpp -o main; if ($LASTEXITCODE -eq 0) { ${runCommand} }`);
        } else {
            runnerTerminal.sendText(`g++ *.cpp -o main && ${runCommand}`);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {
    // 清理：關閉 extension 時一併關閉 terminal
    if (runnerTerminal) {
        runnerTerminal.dispose();
    }
}