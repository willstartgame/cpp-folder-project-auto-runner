import * as vscode from 'vscode';
import * as path from 'path';
import * as crypto from 'crypto';
import * as childProcess from 'child_process';
import { getMessages, ResolvedLanguage, resolveLanguage, UiMessages } from './i18n.js';
import { buildGuideWebviewHtml, GuideTab } from './guideWebview.js';
import {
    BreakpointDescriptor,
    buildDebugCompileArgs,
    buildDebugConfiguration,
    collectCompileTargets,
    hasRelevantBreakpoint,
    selectDebugAdapter,
} from './debugUtils.js';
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
    filePath: string;
    dirPath: string;
    fileName: string;
    baseOutputName: string;
    language: SupportedLanguage;
}

const KNOWN_DEBUG_EXTENSION_IDS = [
    'ms-vscode.cpptools',
    'vadimcn.vscode-lldb',
    'webfreak.debug',
] as const;

// Reuse the same terminal instance to avoid spawning a new one on every run.
let runnerTerminal: vscode.Terminal | undefined;
let guidePanel: vscode.WebviewPanel | undefined;
let guideActiveTab: GuideTab = 'setup';
let guideOverrideLang: ResolvedLanguage | undefined;

export function activate(context: vscode.ExtensionContext) {
    // ── 1. Status Bar Buttons & Output Channel ─────────────────────────
    const statusBarCompileRunFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 107);
    statusBarCompileRunFile.command = 'cpp-auto-runner.runActiveFile';

    const statusBarCompileOnlyFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 106);
    statusBarCompileOnlyFile.command = 'cpp-auto-runner.compileOnlyActiveFile';

    const statusBarRunOnlyFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 105);
    statusBarRunOnlyFile.command = 'cpp-auto-runner.runOnlyActiveFile';

    const statusBarDebugFile = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 104);
    statusBarDebugFile.command = 'cpp-auto-runner.debugActiveFile';

    const statusBarCompileRunFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 103);
    statusBarCompileRunFolder.command = 'cpp-auto-runner.runFolder';

    const statusBarCompileOnlyFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 102);
    statusBarCompileOnlyFolder.command = 'cpp-auto-runner.compileOnlyFolder';

    const statusBarRunOnlyFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 101);
    statusBarRunOnlyFolder.command = 'cpp-auto-runner.runOnlyFolder';

    const statusBarDebugFolder = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarDebugFolder.command = 'cpp-auto-runner.debugFolder';

    const debugOutputChannel = vscode.window.createOutputChannel('C++ Auto Runner (Debug Build)');

    function getResolvedLanguage(config = vscode.workspace.getConfiguration('cpp-auto-runner')) {
        const langSetting = config.get<string>('language', 'auto');
        return resolveLanguage(langSetting, vscode.env.language);
    }

    function getCurrentMessages(config = vscode.workspace.getConfiguration('cpp-auto-runner')): UiMessages {
        return getMessages(getResolvedLanguage(config));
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
            statusBarDebugFile.text = messages.debugFileText;
            statusBarDebugFile.tooltip = messages.debugFileTooltip(lang);
            statusBarCompileRunFolder.text = messages.compileRunFolderText;
            statusBarCompileRunFolder.tooltip = messages.compileRunFolderTooltip(lang);
            statusBarCompileOnlyFolder.text = messages.compileOnlyFolderText;
            statusBarCompileOnlyFolder.tooltip = messages.compileOnlyFolderTooltip(lang);
            statusBarRunOnlyFolder.text = messages.runOnlyFolderText;
            statusBarRunOnlyFolder.tooltip = messages.runOnlyFolderTooltip;
            statusBarDebugFolder.text = messages.debugFolderText;
            statusBarDebugFolder.tooltip = messages.debugFolderTooltip(lang);

            setButtonVisibility(statusBarCompileRunFile, config.get<boolean>('showRunActiveFileButton', true));
            setButtonVisibility(statusBarCompileOnlyFile, config.get<boolean>('showCompileOnlyActiveFileButton', false));
            setButtonVisibility(statusBarRunOnlyFile, config.get<boolean>('showRunOnlyActiveFileButton', true));
            setButtonVisibility(statusBarDebugFile, config.get<boolean>('showDebugActiveFileButton', false));
            setButtonVisibility(statusBarCompileRunFolder, config.get<boolean>('showRunFolderButton', true));
            setButtonVisibility(statusBarCompileOnlyFolder, config.get<boolean>('showCompileOnlyFolderButton', false));
            setButtonVisibility(statusBarRunOnlyFolder, config.get<boolean>('showRunOnlyFolderButton', true));
            setButtonVisibility(statusBarDebugFolder, config.get<boolean>('showDebugFolderButton', false));
        } else {
            statusBarCompileRunFile.hide();
            statusBarCompileOnlyFile.hide();
            statusBarRunOnlyFile.hide();
            statusBarDebugFile.hide();
            statusBarCompileRunFolder.hide();
            statusBarCompileOnlyFolder.hide();
            statusBarRunOnlyFolder.hide();
            statusBarDebugFolder.hide();
        }
    }

    function renderGuidePanel(tab: GuideTab, langOverride?: ResolvedLanguage) {
        if (!guidePanel) {
            return;
        }
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const resolvedLang = langOverride ?? getResolvedLanguage(config);
        const nonce = crypto.randomBytes(16).toString('hex');
        guidePanel.title = getMessages(resolvedLang).guidePanelTitle;
        guidePanel.webview.html = buildGuideWebviewHtml(resolvedLang, tab, nonce);
    }

    function openGuidePanel(tab: GuideTab) {
        guideActiveTab = tab;

        if (guidePanel) {
            renderGuidePanel(tab, guideOverrideLang);
            guidePanel.reveal(vscode.ViewColumn.Beside);
            return;
        }

        const initialLang = getResolvedLanguage();
        guidePanel = vscode.window.createWebviewPanel(
            'cppAutoRunnerGuide',
            getMessages(initialLang).guidePanelTitle,
            vscode.ViewColumn.Beside,
            { enableScripts: true }
        );
        renderGuidePanel(tab, guideOverrideLang);

        guidePanel.webview.onDidReceiveMessage(
            (message: { type?: string; lang?: string; tab?: string }) => {
                if (message?.type === 'openSettings') {
                    void vscode.commands.executeCommand('cpp-auto-runner.openSettings');
                } else if (message?.type === 'switchLang' && (message.lang === 'en' || message.lang === 'zh-TW')) {
                    guideOverrideLang = message.lang;
                    if (message.tab === 'setup' || message.tab === 'run' || message.tab === 'debug') {
                        guideActiveTab = message.tab;
                    }
                    renderGuidePanel(guideActiveTab, guideOverrideLang);
                }
            },
            undefined,
            context.subscriptions
        );

        guidePanel.onDidDispose(() => {
            guidePanel = undefined;
            guideOverrideLang = undefined;
        });
    }

    updateStatusBar();
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(updateStatusBar),
        vscode.workspace.onDidOpenTextDocument(updateStatusBar),
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('cpp-auto-runner')) {
                updateStatusBar();
                if (guidePanel) {
                    guideOverrideLang = undefined;
                    renderGuidePanel(guideActiveTab);
                }
            }
        }),
        debugOutputChannel,
        statusBarCompileRunFile,
        statusBarCompileOnlyFile,
        statusBarRunOnlyFile,
        statusBarDebugFile,
        statusBarCompileRunFolder,
        statusBarCompileOnlyFolder,
        statusBarRunOnlyFolder,
        statusBarDebugFolder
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

        return { filePath, dirPath, fileName, baseOutputName, language: editor.document.languageId };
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

    function compileForDebug(
        compiler: string,
        args: string[],
        dirPath: string,
        outputChannel: vscode.OutputChannel
    ): Promise<{ ok: boolean; notFound: boolean }> {
        outputChannel.clear();
        outputChannel.appendLine(`[C++ Auto Runner] Running: ${compiler} ${args.join(' ')}`);

        return new Promise(resolve => {
            let settled = false;
            const child = childProcess.spawn(compiler, args, {
                cwd: dirPath,
                windowsHide: true,
            });

            child.stdout.on('data', chunk => {
                outputChannel.append(chunk.toString());
            });
            child.stderr.on('data', chunk => {
                outputChannel.append(chunk.toString());
            });
            child.on('error', (err: NodeJS.ErrnoException) => {
                if (settled) {
                    return;
                }
                settled = true;
                outputChannel.appendLine(`[C++ Auto Runner] Failed to invoke compiler: ${err.message}`);
                resolve({ ok: false, notFound: err.code === 'ENOENT' });
            });
            child.on('close', code => {
                if (settled) {
                    return;
                }
                settled = true;
                resolve({ ok: code === 0, notFound: false });
            });
        });
    }

    function collectBreakpointDescriptors(): BreakpointDescriptor[] {
        const descriptors: BreakpointDescriptor[] = [];
        for (const bp of vscode.debug.breakpoints) {
            if (bp instanceof vscode.SourceBreakpoint) {
                descriptors.push({
                    enabled: bp.enabled,
                    filePath: bp.location.uri.fsPath,
                });
            } else if (bp instanceof vscode.FunctionBreakpoint) {
                descriptors.push({
                    enabled: bp.enabled,
                    isFunction: true,
                });
            }
        }
        return descriptors;
    }

    async function debugProject(mode: CompileMode) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);

        const ctx = getActiveSourceContext(mode, config, messages);
        if (!ctx) {
            return;
        }

        const backendPreference = config.get<string>('debuggerBackend', 'auto');
        const installedExtensions = KNOWN_DEBUG_EXTENSION_IDS.filter(
            id => vscode.extensions.getExtension(id) !== undefined
        );
        const adapter = selectDebugAdapter(backendPreference, installedExtensions, process.platform);
        if (!adapter) {
            const action = await vscode.window.showWarningMessage(
                messages.debugAdapterNotInstalled(backendPreference),
                messages.installCppToolsAction,
                messages.installCodeLldbAction
            );
            if (action === messages.installCppToolsAction) {
                await vscode.commands.executeCommand('workbench.extensions.search', 'ms-vscode.cpptools');
            } else if (action === messages.installCodeLldbAction) {
                await vscode.commands.executeCommand('workbench.extensions.search', 'vadimcn.vscode-lldb');
            }
            return;
        }

        const saveAllBeforeRun = config.get<boolean>('saveAllBeforeRun', true);
        if (saveAllBeforeRun) {
            await vscode.workspace.saveAll();
        }

        const targetFiles = collectCompileTargets(ctx.dirPath, mode, ctx.fileName, ctx.language);
        if (targetFiles.length === 0) {
            const ext = ctx.language === 'c' ? '.c' : '.cpp';
            vscode.window.showErrorMessage(messages.debugNoSourceFiles(ext));
            return;
        }

        const { compiler, compilerFlags } = getCompilerSettings(ctx.language, config);
        const debugFlags = config.get<string>('debugFlags', '-g -O0');
        const outputBinary = getCompileOutputBinary(ctx.baseOutputName, process.platform);
        const programPath = path.join(ctx.dirPath, outputBinary);
        const compileArgs = buildDebugCompileArgs(compilerFlags, debugFlags, targetFiles, outputBinary);
        const progressLabel = mode === 'activeFile'
            ? ctx.fileName
            : `${path.basename(ctx.dirPath)} (${targetFiles.length} ${ctx.language === 'c' ? '.c' : '.cpp'})`;

        const compileResult = await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: messages.debugCompilingProgress(progressLabel),
                cancellable: false,
            },
            () => compileForDebug(compiler, compileArgs, ctx.dirPath, debugOutputChannel)
        );

        if (!compileResult.ok) {
            debugOutputChannel.show(true);
            if (compileResult.notFound) {
                vscode.window.showErrorMessage(messages.debugCompilerNotFound(compiler));
            } else {
                vscode.window.showErrorMessage(messages.debugCompileFailed);
            }
            return;
        }

        const stopAtEntry = config.get<boolean>('debugStopAtEntry', false);
        const breakpoints = collectBreakpointDescriptors();
        if (!stopAtEntry && !hasRelevantBreakpoint(breakpoints, mode, ctx.filePath, ctx.dirPath, process.platform)) {
            void vscode.window
                .showInformationMessage(
                    messages.noBreakpointHint,
                    messages.openDebugGuideAction,
                    messages.enableStopAtEntryAction
                )
                .then(async choice => {
                    if (choice === messages.openDebugGuideAction) {
                        openGuidePanel('debug');
                    } else if (choice === messages.enableStopAtEntryAction) {
                        await vscode.workspace
                            .getConfiguration('cpp-auto-runner')
                            .update('debugStopAtEntry', true, vscode.ConfigurationTarget.Global);
                        void vscode.window.showInformationMessage(messages.stopAtEntryEnabledNotice);
                    }
                });
        }

        const configuredDebuggerPath = config.get<string>('debuggerPath', '');
        const sessionName = mode === 'activeFile'
            ? `C++ Auto Runner: Debug ${ctx.fileName}`
            : `C++ Auto Runner: Debug Folder (${outputBinary})`;
        const debugConfig = buildDebugConfiguration({
            adapter,
            sessionName,
            programPath,
            dirPath: ctx.dirPath,
            compiler,
            configuredDebuggerPath,
            stopAtEntry,
            platform: process.platform,
        });

        const workspaceFolder = vscode.workspace.getWorkspaceFolder(vscode.Uri.file(ctx.dirPath));
        const started = await vscode.debug.startDebugging(
            workspaceFolder,
            debugConfig as vscode.DebugConfiguration
        );
        if (!started) {
            vscode.window.showErrorMessage(messages.debugStartFailed);
        }
    }

    // ── 5. Register Commands ───────────────────────────────────────────
    context.subscriptions.push(
        vscode.commands.registerCommand('cpp-auto-runner.runActiveFile', () => compileProject('activeFile', true)),
        vscode.commands.registerCommand('cpp-auto-runner.compileOnlyActiveFile', () => compileProject('activeFile', false)),
        vscode.commands.registerCommand('cpp-auto-runner.runOnlyActiveFile', () => runExistingExecutable('activeFile')),
        vscode.commands.registerCommand('cpp-auto-runner.runFolder', () => compileProject('allFiles', true)),
        vscode.commands.registerCommand('cpp-auto-runner.compileOnlyFolder', () => compileProject('allFiles', false)),
        vscode.commands.registerCommand('cpp-auto-runner.runOnlyFolder', () => runExistingExecutable('allFiles')),
        vscode.commands.registerCommand('cpp-auto-runner.debugActiveFile', () => debugProject('activeFile')),
        vscode.commands.registerCommand('cpp-auto-runner.debugFolder', () => debugProject('allFiles')),
        vscode.commands.registerCommand('cpp-auto-runner.showDebugGuide', () => openGuidePanel('debug')),
        vscode.commands.registerCommand('cpp-auto-runner.showUsageGuide', () => openGuidePanel('setup')),
        vscode.commands.registerCommand('cpp-auto-runner.openSettings', () =>
            vscode.commands.executeCommand(
                'workbench.action.openSettings',
                '@ext:Willliu.cpp-folder-project-auto-runner'
            )
        )
    );
}

export function deactivate() {
    if (runnerTerminal) {
        runnerTerminal.dispose();
    }
    if (guidePanel) {
        guidePanel.dispose();
    }
}
