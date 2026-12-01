import * as vscode from 'vscode';
import * as path from 'path';
import { getMessages, resolveLanguage, UiMessages } from './i18n.js';
import {
    buildCdCommand,
    buildClearCommand,
    buildCompileAndRunCommand,
    buildRunCommand,
    detectShellType,
    escapePath,
    getCompileOutputBinary,
    resolveExistingExecutable,
    ShellType,
} from './shellUtils.js';

type RunMode = 'activeFile' | 'allFiles';

interface ActiveCppContext {
    dirPath: string;
    fileName: string;
    baseOutputName: string;
}

// Reuse the same terminal instance to avoid spawning a new one on every run.
let runnerTerminal: vscode.Terminal | undefined;

export function activate(context: vscode.ExtensionContext) {
    // ── 1. Status Bar Buttons ──────────────────────────────────────────
    const statusBarCompileRunFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 103);
    statusBarCompileRunFile.command = 'cpp-auto-runner.runActiveFile';

    const statusBarRunOnlyFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 102);
    statusBarRunOnlyFile.command = 'cpp-auto-runner.runOnlyActiveFile';

    const statusBarCompileRunFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 101);
    statusBarCompileRunFolder.command = 'cpp-auto-runner.runFolder';

    const statusBarRunOnlyFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarRunOnlyFolder.command = 'cpp-auto-runner.runOnlyFolder';

    function getCurrentMessages(config = vscode.workspace.getConfiguration('cpp-auto-runner')): UiMessages {
        const langSetting = config.get<string>('language', 'auto');
        return getMessages(resolveLanguage(langSetting, vscode.env.language));
    }

    function setButtonVisibility(item: vscode.StatusBarItem, visible: boolean) {
        if (visible) {
            item.show();
        } else {
            item.hide();
        }
    }

    function updateStatusBar() {
        const editor = vscode.window.activeTextEditor;
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);

        statusBarCompileRunFile.text = messages.compileRunFileText;
        statusBarCompileRunFile.tooltip = messages.compileRunFileTooltip;
        statusBarRunOnlyFile.text = messages.runOnlyFileText;
        statusBarRunOnlyFile.tooltip = messages.runOnlyFileTooltip;
        statusBarCompileRunFolder.text = messages.compileRunFolderText;
        statusBarCompileRunFolder.tooltip = messages.compileRunFolderTooltip;
        statusBarRunOnlyFolder.text = messages.runOnlyFolderText;
        statusBarRunOnlyFolder.tooltip = messages.runOnlyFolderTooltip;

        if (editor && editor.document.languageId === 'cpp') {
            setButtonVisibility(statusBarCompileRunFile, config.get<boolean>('showRunActiveFileButton', true));
            setButtonVisibility(statusBarRunOnlyFile, config.get<boolean>('showRunOnlyActiveFileButton', true));
            setButtonVisibility(statusBarCompileRunFolder, config.get<boolean>('showRunFolderButton', true));
            setButtonVisibility(statusBarRunOnlyFolder, config.get<boolean>('showRunOnlyFolderButton', true));
        } else {
            statusBarCompileRunFile.hide();
            statusBarRunOnlyFile.hide();
            statusBarCompileRunFolder.hide();
            statusBarRunOnlyFolder.hide();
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
        statusBarCompileRunFile,
        statusBarRunOnlyFile,
        statusBarCompileRunFolder,
        statusBarRunOnlyFolder
    );

    // ── 2. Track Terminal Disposal ─────────────────────────────────────
    context.subscriptions.push(
        vscode.window.onDidCloseTerminal(closedTerminal => {
            if (closedTerminal === runnerTerminal) {
                runnerTerminal = undefined;
            }
        })
    );

    // ── 3. Shared Helpers ──────────────────────────────────────────────
    function getActiveCppContext(
        mode: RunMode,
        config: vscode.WorkspaceConfiguration,
        messages: UiMessages
    ): ActiveCppContext | undefined {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage(messages.noActiveEditor);
            return undefined;
        }
        if (editor.document.languageId !== 'cpp') {
            vscode.window.showErrorMessage(messages.notCppFile);
            return undefined;
        }

        const filePath = editor.document.uri.fsPath;
        const dirPath = path.dirname(filePath);
        const fileName = path.basename(filePath);

        let baseOutputName: string;
        if (mode === 'activeFile') {
            const extName = path.extname(fileName);
            baseOutputName = path.basename(fileName, extName);
        } else {
            baseOutputName = config.get<string>('outputName', 'main').trim() || 'main';
        }

        return { dirPath, fileName, baseOutputName };
    }

    function prepareTerminal(dirPath: string, shellType: ShellType, clearTerminal: boolean): vscode.Terminal {
        if (!runnerTerminal || runnerTerminal.exitStatus !== undefined) {
            runnerTerminal = vscode.window.createTerminal('C++ Auto Runner');
        }
        runnerTerminal.show(true);

        if (clearTerminal) {
            runnerTerminal.sendText(buildClearCommand(shellType));
        }
        runnerTerminal.sendText(buildCdCommand(dirPath, shellType));
        return runnerTerminal;
    }

    // ── 4. Core Compile & Run / Run-Only Logic ─────────────────────────
    async function runCppProject(mode: RunMode) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);
        const saveAllBeforeRun = config.get<boolean>('saveAllBeforeRun', true);
        const clearTerminal = config.get<boolean>('clearTerminal', true);

        if (saveAllBeforeRun) {
            await vscode.workspace.saveAll();
        }

        const ctx = getActiveCppContext(mode, config, messages);
        if (!ctx) {
            return;
        }

        const compiler = config.get<string>('compiler', 'g++').trim() || 'g++';
        const compilerFlags = config.get<string>('compilerFlags', '-std=c++17 -Wall').trim();
        const shellType = detectShellType(vscode.env.shell || '', process.platform);
        const outputBinary = getCompileOutputBinary(ctx.baseOutputName, process.platform);

        const terminal = prepareTerminal(ctx.dirPath, shellType, clearTerminal);
        const targetFiles = mode === 'activeFile' ? escapePath(ctx.fileName, shellType) : '*.cpp';
        const flagsStr = compilerFlags ? ` ${compilerFlags}` : '';
        const compileCommand = `${compiler}${flagsStr} ${targetFiles} -o ${escapePath(outputBinary, shellType)}`;
        const runCommand = buildRunCommand(outputBinary, shellType);

        terminal.sendText(buildCompileAndRunCommand(compileCommand, runCommand, shellType));
    }

    async function runExistingExecutable(mode: RunMode) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);
        const clearTerminal = config.get<boolean>('clearTerminal', true);

        const ctx = getActiveCppContext(mode, config, messages);
        if (!ctx) {
            return;
        }

        const resolved = resolveExistingExecutable(ctx.dirPath, ctx.baseOutputName, process.platform);
        if (!resolved.found) {
            const choice = await vscode.window.showWarningMessage(
                messages.executableNotFound(resolved.expectedBinaryName),
                messages.compileAndRunAction
            );
            if (choice === messages.compileAndRunAction) {
                await runCppProject(mode);
            }
            return;
        }

        const shellType = detectShellType(vscode.env.shell || '', process.platform);
        const terminal = prepareTerminal(ctx.dirPath, shellType, clearTerminal);
        terminal.sendText(buildRunCommand(resolved.binaryName, shellType));
    }

    // ── 5. Register Commands ───────────────────────────────────────────
    context.subscriptions.push(
        vscode.commands.registerCommand('cpp-auto-runner.runActiveFile', () => runCppProject('activeFile')),
        vscode.commands.registerCommand('cpp-auto-runner.runOnlyActiveFile', () => runExistingExecutable('activeFile')),
        vscode.commands.registerCommand('cpp-auto-runner.runFolder', () => runCppProject('allFiles')),
        vscode.commands.registerCommand('cpp-auto-runner.runOnlyFolder', () => runExistingExecutable('allFiles'))
    );
}

export function deactivate() {
    if (runnerTerminal) {
        runnerTerminal.dispose();
    }
}
