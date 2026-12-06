import * as vscode from 'vscode';
import * as path from 'path';
import { getMessages, resolveLanguage, UiMessages } from './i18n.js';
import {
    buildCdCommand,
    buildClearCommand,
    buildCompileAndRunCommand,
    buildCompileCommand,
    buildCompileOnlyCommand,
    buildRunCommand,
    CompileMode,
    detectShellType,
    getCompileOutputBinary,
    isSupportedLanguage,
    resolveExistingExecutable,
    ShellType,
    SupportedLanguage,
} from './shellUtils.js';

interface ActiveSourceContext {
    dirPath: string;
    fileName: string;
    baseOutputName: string;
    language: SupportedLanguage;
}

// Reuse the same terminal instance to avoid spawning a new one on every run.
let runnerTerminal: vscode.Terminal | undefined;

export function activate(context: vscode.ExtensionContext) {
    // ── 1. Status Bar Buttons ──────────────────────────────────────────
    const statusBarCompileRunFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 105);
    statusBarCompileRunFile.command = 'cpp-auto-runner.runActiveFile';

    const statusBarCompileOnlyFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 104);
    statusBarCompileOnlyFile.command = 'cpp-auto-runner.compileOnlyActiveFile';

    const statusBarRunOnlyFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 103);
    statusBarRunOnlyFile.command = 'cpp-auto-runner.runOnlyActiveFile';

    const statusBarCompileRunFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 102);
    statusBarCompileRunFolder.command = 'cpp-auto-runner.runFolder';

    const statusBarCompileOnlyFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 101);
    statusBarCompileOnlyFolder.command = 'cpp-auto-runner.compileOnlyFolder';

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
        const showStatusBarButtons = config.get<boolean>('showStatusBarButtons', false);

        if (showStatusBarButtons && editor && isSupportedLanguage(editor.document.languageId)) {
            const lang = editor.document.languageId;

            statusBarCompileRunFile.text = messages.compileRunFileText;
            statusBarCompileRunFile.tooltip = messages.compileRunFileTooltip(lang);
            statusBarCompileOnlyFile.text = messages.compileOnlyFileText;
            statusBarCompileOnlyFile.tooltip = messages.compileOnlyFileTooltip(lang);
            statusBarRunOnlyFile.text = messages.runOnlyFileText;
            statusBarRunOnlyFile.tooltip = messages.runOnlyFileTooltip(lang);
            statusBarCompileRunFolder.text = messages.compileRunFolderText;
            statusBarCompileRunFolder.tooltip = messages.compileRunFolderTooltip(lang);
            statusBarCompileOnlyFolder.text = messages.compileOnlyFolderText;
            statusBarCompileOnlyFolder.tooltip = messages.compileOnlyFolderTooltip(lang);
            statusBarRunOnlyFolder.text = messages.runOnlyFolderText;
            statusBarRunOnlyFolder.tooltip = messages.runOnlyFolderTooltip;

            setButtonVisibility(statusBarCompileRunFile, config.get<boolean>('showRunActiveFileButton', true));
            setButtonVisibility(statusBarCompileOnlyFile, config.get<boolean>('showCompileOnlyActiveFileButton', false));
            setButtonVisibility(statusBarRunOnlyFile, config.get<boolean>('showRunOnlyActiveFileButton', true));
            setButtonVisibility(statusBarCompileRunFolder, config.get<boolean>('showRunFolderButton', true));
            setButtonVisibility(statusBarCompileOnlyFolder, config.get<boolean>('showCompileOnlyFolderButton', false));
            setButtonVisibility(statusBarRunOnlyFolder, config.get<boolean>('showRunOnlyFolderButton', true));
        } else {
            statusBarCompileRunFile.hide();
            statusBarCompileOnlyFile.hide();
            statusBarRunOnlyFile.hide();
            statusBarCompileRunFolder.hide();
            statusBarCompileOnlyFolder.hide();
            statusBarRunOnlyFolder.hide();
        }
    }

    updateStatusBar();
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(updateStatusBar),
        vscode.workspace.onDidOpenTextDocument(updateStatusBar),
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('cpp-auto-runner')) {
                updateStatusBar();
            }
        }),
        statusBarCompileRunFile,
        statusBarCompileOnlyFile,
        statusBarRunOnlyFile,
        statusBarCompileRunFolder,
        statusBarCompileOnlyFolder,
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
    function getActiveSourceContext(
        mode: CompileMode,
        config: vscode.WorkspaceConfiguration,
        messages: UiMessages
    ): ActiveSourceContext | undefined {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage(messages.noActiveEditor);
            return undefined;
        }
        if (!isSupportedLanguage(editor.document.languageId)) {
            vscode.window.showErrorMessage(messages.notSupportedFile);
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

        return { dirPath, fileName, baseOutputName, language: editor.document.languageId };
    }

    function getCompilerSettings(
        language: SupportedLanguage,
        config: vscode.WorkspaceConfiguration
    ): { compiler: string; compilerFlags: string } {
        if (language === 'c') {
            return {
                compiler: config.get<string>('cCompiler', 'gcc').trim() || 'gcc',
                compilerFlags: config.get<string>('cCompilerFlags', '-std=c11 -Wall').trim(),
            };
        }
        return {
            compiler: config.get<string>('compiler', 'g++').trim() || 'g++',
            compilerFlags: config.get<string>('compilerFlags', '-std=c++17 -Wall').trim(),
        };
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

    // ── 4. Core Compile / Compile & Run / Run-Only Logic ───────────────
    async function compileProject(mode: CompileMode, runAfterCompile: boolean) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);

        const ctx = getActiveSourceContext(mode, config, messages);
        if (!ctx) {
            return;
        }

        const saveAllBeforeRun = config.get<boolean>('saveAllBeforeRun', true);
        const clearTerminal = config.get<boolean>('clearTerminal', true);

        if (saveAllBeforeRun) {
            await vscode.workspace.saveAll();
        }

        const { compiler, compilerFlags } = getCompilerSettings(ctx.language, config);
        const shellType = detectShellType(vscode.env.shell || '', process.platform);
        const outputBinary = getCompileOutputBinary(ctx.baseOutputName, process.platform);

        const terminal = prepareTerminal(ctx.dirPath, shellType, clearTerminal);
        const compileCommand = buildCompileCommand(
            compiler,
            compilerFlags,
            mode,
            ctx.fileName,
            ctx.language,
            outputBinary,
            shellType
        );

        if (runAfterCompile) {
            const runCommand = buildRunCommand(outputBinary, shellType);
            terminal.sendText(buildCompileAndRunCommand(compileCommand, runCommand, shellType));
        } else {
            terminal.sendText(buildCompileOnlyCommand(compileCommand, outputBinary, shellType));
        }
    }

    async function runExistingExecutable(mode: CompileMode) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);
        const clearTerminal = config.get<boolean>('clearTerminal', true);

        const ctx = getActiveSourceContext(mode, config, messages);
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
                await compileProject(mode, true);
            }
            return;
        }

        const shellType = detectShellType(vscode.env.shell || '', process.platform);
        const terminal = prepareTerminal(ctx.dirPath, shellType, clearTerminal);
        terminal.sendText(buildRunCommand(resolved.binaryName, shellType));
    }

    // ── 5. Register Commands ───────────────────────────────────────────
    context.subscriptions.push(
        vscode.commands.registerCommand('cpp-auto-runner.runActiveFile', () => compileProject('activeFile', true)),
        vscode.commands.registerCommand('cpp-auto-runner.compileOnlyActiveFile', () => compileProject('activeFile', false)),
        vscode.commands.registerCommand('cpp-auto-runner.runOnlyActiveFile', () => runExistingExecutable('activeFile')),
        vscode.commands.registerCommand('cpp-auto-runner.runFolder', () => compileProject('allFiles', true)),
        vscode.commands.registerCommand('cpp-auto-runner.compileOnlyFolder', () => compileProject('allFiles', false)),
        vscode.commands.registerCommand('cpp-auto-runner.runOnlyFolder', () => runExistingExecutable('allFiles'))
    );
}

export function deactivate() {
    if (runnerTerminal) {
        runnerTerminal.dispose();
    }
}
