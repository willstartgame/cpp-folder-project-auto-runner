import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import * as childProcess from 'child_process';
import { getMessages, LanguageSetting, ResolvedLanguage, resolveLanguage, UiMessages } from './i18n.js';
import { buildGuideWebviewHtml, GuideTab } from './guideWebview.js';
import {
    applyStandardFlag,
    extractStandardFlag,
    scanToolchains,
    ToolchainScanResult,
} from './setupUtils.js';
import { buildSetupWizardHtml } from './setupWizard.js';
import {
    BreakpointDescriptor,
    buildDebugCompileArgs,
    buildDebugConfiguration,
    collectCompileTargets,
    hasRelevantBreakpoint,
    selectDebugAdapter,
    splitCompilerFlags,
} from './debugUtils.js';
import {
    buildCdCommand,
    buildClearCommand,
    buildCompileAndRunCommand,
    buildCompileCommand,
    buildCompileOnlyCommand,
    buildExternalTerminalLaunchSpec,
    buildRunCommand,
    CompileMode,
    detectShellType,
    getCompileOutputBinary,
    isSupportedLanguage,
    LINUX_EXTERNAL_TERMINALS,
    OutputTarget,
    resolveExistingExecutable,
    resolveOutputTarget,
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

const SETUP_COMPLETED_STATE_KEY = 'cpp-auto-runner.hasCompletedSetup';
const TERMINAL_TIP_SHOWN_STATE_KEY = 'cpp-auto-runner.hasShownTerminalRunTip';

// Reuse the same terminal instance to avoid spawning a new one on every fallback run.
let runnerTerminal: vscode.Terminal | undefined;
let activeTaskExecution: vscode.TaskExecution | undefined;
let taskEndResolvers: Array<() => void> = [];
let guidePanel: vscode.WebviewPanel | undefined;
let guideActiveTab: GuideTab = 'setup';
let guideOverrideLang: ResolvedLanguage | undefined;
let setupWizardPanel: vscode.WebviewPanel | undefined;
let setupWizardPreviewLangSetting: LanguageSetting | undefined;
let setupWizardCachedToolchains: ToolchainScanResult | undefined;

export function activate(context: vscode.ExtensionContext) {
    // ── 1. Status Bar Buttons & Output Channel ─────────────────────────
    const statusBarStopProgram = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 108);
    statusBarStopProgram.command = 'cpp-auto-runner.stopProgram';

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

    const buildOutputChannel = vscode.window.createOutputChannel('C/C++ Quick Run & Debug (Build)');

    function normalizeLanguageSetting(value: string | undefined): LanguageSetting {
        if (value === 'en' || value === 'zh-TW') {
            return value;
        }
        return 'auto';
    }

    function getResolvedLanguage(config = vscode.workspace.getConfiguration('cpp-auto-runner')): ResolvedLanguage {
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

    function isRunnerTerminalActive(): boolean {
        return Boolean(activeTaskExecution) || Boolean(runnerTerminal && runnerTerminal.exitStatus === undefined);
    }

    function syncStopButtonState(
        editor = vscode.window.activeTextEditor,
        messages = getCurrentMessages()
    ) {
        const active = isRunnerTerminalActive();
        void vscode.commands.executeCommand('setContext', 'cpp-auto-runner.hasActiveTerminal', active);

        statusBarStopProgram.text = messages.stopProgramText;
        statusBarStopProgram.tooltip = messages.stopProgramTooltip;
        const showStop = active && Boolean(editor && isSupportedLanguage(editor.document.languageId));
        setButtonVisibility(statusBarStopProgram, showStop);
    }

    function updateStatusBar() {
        const editor = vscode.window.activeTextEditor;
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);
        const showStatusBarButtons = config.get<boolean>('showStatusBarButtons', false);

        syncStopButtonState(editor, messages);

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

    function renderSetupWizardPanel(rescan: boolean) {
        if (!setupWizardPanel) {
            return;
        }
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const effectiveLangSetting = setupWizardPreviewLangSetting ?? normalizeLanguageSetting(config.get<string>('language', 'auto'));
        const resolvedLang = resolveLanguage(effectiveLangSetting, vscode.env.language);
        if (!setupWizardCachedToolchains || rescan) {
            setupWizardCachedToolchains = scanToolchains(process.platform);
        }

        const compilerFlags = config.get<string>('compilerFlags', '-std=c++17 -Wall');
        const cCompilerFlags = config.get<string>('cCompilerFlags', '-std=c11 -Wall');
        const nonce = crypto.randomBytes(16).toString('hex');

        setupWizardPanel.title = getMessages(resolvedLang).setupWizardTitle;
        setupWizardPanel.webview.html = buildSetupWizardHtml(
            {
                resolvedLang,
                languageSetting: effectiveLangSetting,
                compiler: config.get<string>('compiler', 'g++'),
                cCompiler: config.get<string>('cCompiler', 'gcc'),
                cppStandard: extractStandardFlag(compilerFlags, 'cpp'),
                cStandard: extractStandardFlag(cCompilerFlags, 'c'),
                outputName: config.get<string>('outputName', 'main'),
                outputDirectory: config.get<string>('outputDirectory', ''),
                runInExternalTerminal: config.get<boolean>('runInExternalTerminal', false),
                toolchains: setupWizardCachedToolchains,
                hasCppTools: vscode.extensions.getExtension('ms-vscode.cpptools') !== undefined,
                hasCodeLldb: vscode.extensions.getExtension('vadimcn.vscode-lldb') !== undefined,
                hasWebfreak: vscode.extensions.getExtension('webfreak.debug') !== undefined,
            },
            nonce
        );
    }

    function openSetupWizardPanel() {
        if (setupWizardPanel) {
            renderSetupWizardPanel(true);
            setupWizardPanel.reveal(vscode.ViewColumn.Active);
            return;
        }

        const initialLang = getResolvedLanguage();
        setupWizardPanel = vscode.window.createWebviewPanel(
            'cppAutoRunnerSetupWizard',
            getMessages(initialLang).setupWizardTitle,
            vscode.ViewColumn.Active,
            { enableScripts: true }
        );
        renderSetupWizardPanel(true);

        setupWizardPanel.webview.onDidReceiveMessage(
            async (message: {
                type?: string;
                languageSetting?: string;
                tab?: string;
                extensionId?: string;
                payload?: {
                    languageSetting?: string;
                    compiler?: string;
                    cCompiler?: string;
                    cppStandard?: string;
                    cStandard?: string;
                    outputName?: string;
                    outputDirectory?: string;
                    runInExternalTerminal?: boolean;
                };
            }) => {
                if (message?.type === 'previewLanguage') {
                    setupWizardPreviewLangSetting = normalizeLanguageSetting(message.languageSetting);
                    renderSetupWizardPanel(false);
                    return;
                }
                if (message?.type === 'rescan') {
                    renderSetupWizardPanel(true);
                    return;
                }
                if (message?.type === 'openGuide') {
                    const tab: GuideTab = message.tab === 'run' || message.tab === 'debug' ? message.tab : 'setup';
                    openGuidePanel(tab);
                    return;
                }
                if (message?.type === 'installDebugger' && message.extensionId) {
                    await vscode.commands.executeCommand('workbench.extensions.search', message.extensionId);
                    return;
                }
                if (message?.type === 'skip') {
                    await context.globalState.update(SETUP_COMPLETED_STATE_KEY, true);
                    setupWizardPanel?.dispose();
                    return;
                }
                if (message?.type === 'save' && message.payload) {
                    const cfg = vscode.workspace.getConfiguration('cpp-auto-runner');
                    const langSetting = normalizeLanguageSetting(message.payload.languageSetting);
                    const nextCompiler = (message.payload.compiler || '').trim() || 'g++';
                    const nextCCompiler = (message.payload.cCompiler || '').trim() || 'gcc';
                    const nextOutputName = (message.payload.outputName || '').trim() || 'main';
                    const nextOutputDir = (message.payload.outputDirectory || '').trim();
                    const nextCppFlags = applyStandardFlag(
                        cfg.get<string>('compilerFlags', '-std=c++17 -Wall'),
                        message.payload.cppStandard || 'c++17',
                        'cpp'
                    );
                    const nextCFlags = applyStandardFlag(
                        cfg.get<string>('cCompilerFlags', '-std=c11 -Wall'),
                        message.payload.cStandard || 'c11',
                        'c'
                    );
                    const nextExternal = Boolean(message.payload.runInExternalTerminal);

                    await cfg.update('language', langSetting, vscode.ConfigurationTarget.Global);
                    await cfg.update('compiler', nextCompiler, vscode.ConfigurationTarget.Global);
                    await cfg.update('cCompiler', nextCCompiler, vscode.ConfigurationTarget.Global);
                    await cfg.update('compilerFlags', nextCppFlags, vscode.ConfigurationTarget.Global);
                    await cfg.update('cCompilerFlags', nextCFlags, vscode.ConfigurationTarget.Global);
                    await cfg.update('outputName', nextOutputName, vscode.ConfigurationTarget.Global);
                    await cfg.update('outputDirectory', nextOutputDir, vscode.ConfigurationTarget.Global);
                    await cfg.update('runInExternalTerminal', nextExternal, vscode.ConfigurationTarget.Global);
                    await context.globalState.update(SETUP_COMPLETED_STATE_KEY, true);

                    const savedMessages = getMessages(resolveLanguage(langSetting, vscode.env.language));
                    setupWizardPanel?.dispose();
                    void vscode.window.showInformationMessage(savedMessages.setupSavedNotice);
                }
            },
            undefined,
            context.subscriptions
        );

        setupWizardPanel.onDidDispose(() => {
            setupWizardPanel = undefined;
            setupWizardPreviewLangSetting = undefined;
            void context.globalState.update(SETUP_COMPLETED_STATE_KEY, true);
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
                if (setupWizardPanel) {
                    renderSetupWizardPanel(false);
                }
            }
        }),
        buildOutputChannel,
        statusBarStopProgram,
        statusBarCompileRunFile,
        statusBarCompileOnlyFile,
        statusBarRunOnlyFile,
        statusBarDebugFile,
        statusBarCompileRunFolder,
        statusBarCompileOnlyFolder,
        statusBarRunOnlyFolder,
        statusBarDebugFolder
    );

    function handleTaskEnded(execution: vscode.TaskExecution) {
        if (!activeTaskExecution || execution !== activeTaskExecution) {
            return;
        }
        activeTaskExecution = undefined;
        const resolvers = taskEndResolvers;
        taskEndResolvers = [];
        for (const resolve of resolvers) {
            resolve();
        }
        syncStopButtonState();
    }

    // ── 2. Track Terminal & Task Disposal ──────────────────────────────
    context.subscriptions.push(
        vscode.window.onDidCloseTerminal(closedTerminal => {
            if (closedTerminal === runnerTerminal) {
                runnerTerminal = undefined;
                syncStopButtonState();
            }
        }),
        vscode.tasks.onDidEndTaskProcess(e => {
            handleTaskEnded(e.execution);
        }),
        vscode.tasks.onDidEndTask(e => {
            handleTaskEnded(e.execution);
        }),
        vscode.tasks.registerTaskProvider('cpp-auto-runner', {
            provideTasks: () => [],
            resolveTask: () => undefined,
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

    function prepareTerminal(
        dirPath: string,
        shellType: ShellType,
        clearTerminal: boolean,
        focusTerminal: boolean
    ): vscode.Terminal {
        if (!runnerTerminal || runnerTerminal.exitStatus !== undefined) {
            runnerTerminal = vscode.window.createTerminal('C/C++ Quick Run & Debug');
        }
        runnerTerminal.show(!focusTerminal);
        syncStopButtonState();

        if (clearTerminal) {
            runnerTerminal.sendText(buildClearCommand(shellType));
        }
        runnerTerminal.sendText(buildCdCommand(dirPath, shellType));
        return runnerTerminal;
    }

    function maybeShowFirstTerminalRunTip(messages: UiMessages) {
        if (context.globalState.get<boolean>(TERMINAL_TIP_SHOWN_STATE_KEY, false)) {
            return;
        }
        void context.globalState.update(TERMINAL_TIP_SHOWN_STATE_KEY, true);
        void vscode.window
            .showInformationMessage(
                messages.firstTerminalRunTip,
                messages.openRunGuideAction,
                messages.switchToExternalTerminalAction
            )
            .then(async choice => {
                if (choice === messages.openRunGuideAction) {
                    openGuidePanel('run');
                } else if (choice === messages.switchToExternalTerminalAction) {
                    await vscode.workspace
                        .getConfiguration('cpp-auto-runner')
                        .update('runInExternalTerminal', true, vscode.ConfigurationTarget.Global);
                    void vscode.window.showInformationMessage(messages.externalTerminalEnabledNotice);
                }
            });
    }

    function findLinuxExternalTerminal(): string | undefined {
        const pathEnv = process.env.PATH || '';
        const pathDirs = pathEnv.split(':').filter(dir => dir.length > 0);
        for (const term of LINUX_EXTERNAL_TERMINALS) {
            for (const dir of pathDirs) {
                const candidate = path.join(dir, term);
                try {
                    const stat = fs.statSync(candidate);
                    if (!stat.isFile()) {
                        continue;
                    }
                    fs.accessSync(candidate, fs.constants.X_OK);
                    return term;
                } catch {
                    // Try next PATH entry.
                }
            }
        }
        return undefined;
    }

    function terminateActiveTaskAndWait(): Promise<void> {
        if (!activeTaskExecution) {
            return Promise.resolve();
        }
        const pendingExecution = activeTaskExecution;
        return new Promise(resolve => {
            let settled = false;
            const finish = () => {
                if (settled) {
                    return;
                }
                settled = true;
                clearTimeout(timer);
                resolve();
            };
            const timer = setTimeout(() => {
                if (activeTaskExecution === pendingExecution) {
                    activeTaskExecution = undefined;
                    syncStopButtonState();
                }
                finish();
            }, 1500);
            taskEndResolvers.push(finish);
            pendingExecution.terminate();
        });
    }

    async function runCommandInIntegratedTerminal(
        dirPath: string,
        commandLine: string,
        shellType: ShellType,
        clearTerminal: boolean,
        focusTerminal: boolean
    ) {
        await terminateActiveTaskAndWait();

        try {
            const workspaceFolder = vscode.workspace.getWorkspaceFolder(vscode.Uri.file(dirPath));
            const scope: vscode.WorkspaceFolder | vscode.TaskScope.Workspace =
                workspaceFolder ?? vscode.TaskScope.Workspace;
            const task = new vscode.Task(
                { type: 'cpp-auto-runner' },
                scope,
                'C/C++ Quick Run & Debug',
                'C/C++ Quick Run & Debug',
                new vscode.ShellExecution(commandLine, { cwd: dirPath }),
                []
            );
            task.presentationOptions = {
                reveal: vscode.TaskRevealKind.Always,
                panel: vscode.TaskPanelKind.Dedicated,
                clear: clearTerminal,
                focus: focusTerminal,
                echo: true,
                showReuseMessage: false,
            };

            const execution = await vscode.tasks.executeTask(task);
            activeTaskExecution = execution;
            syncStopButtonState();
        } catch {
            const terminal = prepareTerminal(dirPath, shellType, clearTerminal, focusTerminal);
            terminal.sendText(commandLine);
        }
    }

    async function launchInExternalOrFallback(
        dirPath: string,
        binaryName: string,
        clearTerminal: boolean,
        focusTerminal: boolean,
        messages: UiMessages
    ) {
        const linuxTerm = process.platform !== 'win32' && process.platform !== 'darwin'
            ? findLinuxExternalTerminal()
            : undefined;
        const spec = buildExternalTerminalLaunchSpec(dirPath, binaryName, process.platform, linuxTerm);
        if (!spec) {
            void vscode.window.showWarningMessage(messages.externalTerminalFallbackNotice);
            const shellType = detectShellType(vscode.env.shell || '', process.platform);
            await runCommandInIntegratedTerminal(
                dirPath,
                buildRunCommand(binaryName, shellType),
                shellType,
                clearTerminal,
                focusTerminal
            );
            return;
        }

        const child = childProcess.spawn(spec.command, spec.args, {
            cwd: spec.cwd,
            detached: true,
            stdio: 'ignore',
            windowsVerbatimArguments: spec.windowsVerbatimArguments,
        });
        child.unref();
    }

    function compileWithOutputChannel(
        compiler: string,
        args: string[],
        dirPath: string,
        outputChannel: vscode.OutputChannel
    ): Promise<{ ok: boolean; notFound: boolean }> {
        outputChannel.clear();
        outputChannel.appendLine(`[C/C++ Quick Run & Debug] Running: ${compiler} ${args.join(' ')}`);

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
                outputChannel.appendLine(`[C/C++ Quick Run & Debug] Failed to invoke compiler: ${err.message}`);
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

    function ensureOutputDirectory(outputTarget: OutputTarget) {
        if (outputTarget.needsDirectoryCreation) {
            fs.mkdirSync(outputTarget.outputDir, { recursive: true });
        }
    }

    // ── 4. Core Compile / Compile & Run / Run-Only / Stop Logic ────────
    async function compileProject(mode: CompileMode, runAfterCompile: boolean) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);

        const ctx = getActiveSourceContext(mode, config, messages);
        if (!ctx) {
            return;
        }

        const saveAllBeforeRun = config.get<boolean>('saveAllBeforeRun', true);
        const clearTerminal = config.get<boolean>('clearTerminal', true);
        const focusTerminal = config.get<boolean>('focusTerminalOnRun', true);
        const runInExternalTerminal = config.get<boolean>('runInExternalTerminal', false);
        const outputDirectory = config.get<string>('outputDirectory', '');

        if (saveAllBeforeRun) {
            await vscode.workspace.saveAll();
        }

        const { compiler, compilerFlags } = getCompilerSettings(ctx.language, config);
        const outputTarget = resolveOutputTarget(ctx.dirPath, ctx.baseOutputName, outputDirectory, process.platform);
        ensureOutputDirectory(outputTarget);

        if (runAfterCompile && runInExternalTerminal) {
            const targetFiles = collectCompileTargets(ctx.dirPath, mode, ctx.fileName, ctx.language);
            if (targetFiles.length === 0) {
                const ext = ctx.language === 'c' ? '.c' : '.cpp';
                vscode.window.showErrorMessage(messages.debugNoSourceFiles(ext));
                return;
            }

            const compileArgs = [
                ...splitCompilerFlags(compilerFlags),
                ...targetFiles,
                '-o',
                outputTarget.commandPath,
            ];
            const progressLabel = mode === 'activeFile'
                ? ctx.fileName
                : `${path.basename(ctx.dirPath)} (${targetFiles.length} ${ctx.language === 'c' ? '.c' : '.cpp'})`;

            const compileResult = await vscode.window.withProgress(
                {
                    location: vscode.ProgressLocation.Notification,
                    title: messages.buildCompilingProgress(progressLabel),
                    cancellable: false,
                },
                () => compileWithOutputChannel(compiler, compileArgs, ctx.dirPath, buildOutputChannel)
            );

            if (!compileResult.ok) {
                buildOutputChannel.show(true);
                if (compileResult.notFound) {
                    vscode.window.showErrorMessage(messages.debugCompilerNotFound(compiler));
                } else {
                    vscode.window.showErrorMessage(messages.buildCompileFailed);
                }
                return;
            }

            await launchInExternalOrFallback(ctx.dirPath, outputTarget.commandPath, clearTerminal, focusTerminal, messages);
            return;
        }

        const shellType = detectShellType(vscode.env.shell || '', process.platform);
        const compileCommand = buildCompileCommand(
            compiler,
            compilerFlags,
            mode,
            ctx.fileName,
            ctx.language,
            outputTarget.commandPath,
            shellType
        );

        if (runAfterCompile) {
            const runCommand = buildRunCommand(outputTarget.commandPath, shellType);
            await runCommandInIntegratedTerminal(
                ctx.dirPath,
                buildCompileAndRunCommand(compileCommand, runCommand, shellType),
                shellType,
                clearTerminal,
                focusTerminal
            );
            maybeShowFirstTerminalRunTip(messages);
        } else {
            await runCommandInIntegratedTerminal(
                ctx.dirPath,
                buildCompileOnlyCommand(compileCommand, outputTarget.commandPath, shellType),
                shellType,
                clearTerminal,
                focusTerminal
            );
        }
    }

    async function runExistingExecutable(mode: CompileMode) {
        const config = vscode.workspace.getConfiguration('cpp-auto-runner');
        const messages = getCurrentMessages(config);
        const clearTerminal = config.get<boolean>('clearTerminal', true);
        const focusTerminal = config.get<boolean>('focusTerminalOnRun', true);
        const runInExternalTerminal = config.get<boolean>('runInExternalTerminal', false);
        const outputDirectory = config.get<string>('outputDirectory', '');

        const ctx = getActiveSourceContext(mode, config, messages);
        if (!ctx) {
            return;
        }

        const outputTarget = resolveOutputTarget(ctx.dirPath, ctx.baseOutputName, outputDirectory, process.platform);
        const resolved = resolveExistingExecutable(outputTarget.outputDir, ctx.baseOutputName, process.platform);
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

        let runTargetPath = resolved.binaryName;
        if (outputTarget.needsDirectoryCreation) {
            const rel = path.relative(path.resolve(ctx.dirPath), resolved.fullPath);
            runTargetPath = rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? rel : resolved.fullPath;
        }

        if (runInExternalTerminal) {
            await launchInExternalOrFallback(ctx.dirPath, runTargetPath, clearTerminal, focusTerminal, messages);
            return;
        }

        const shellType = detectShellType(vscode.env.shell || '', process.platform);
        await runCommandInIntegratedTerminal(
            ctx.dirPath,
            buildRunCommand(runTargetPath, shellType),
            shellType,
            clearTerminal,
            focusTerminal
        );
        maybeShowFirstTerminalRunTip(messages);
    }

    function stopRunningProgram() {
        const messages = getCurrentMessages();
        if (activeTaskExecution) {
            const execution = activeTaskExecution;
            activeTaskExecution = undefined;
            execution.terminate();
            syncStopButtonState();
            return;
        }

        if (!runnerTerminal || runnerTerminal.exitStatus !== undefined) {
            syncStopButtonState();
            void vscode.window.showInformationMessage(messages.noActiveTerminalToStop);
            return;
        }

        runnerTerminal.show(false);
        runnerTerminal.sendText('\u0003', false);

        void vscode.window
            .showInformationMessage(messages.stopSentNotice, messages.forceCloseTerminalAction)
            .then(choice => {
                if (choice === messages.forceCloseTerminalAction && runnerTerminal) {
                    runnerTerminal.dispose();
                    runnerTerminal = undefined;
                    syncStopButtonState();
                }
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
        const outputDirectory = config.get<string>('outputDirectory', '');
        const outputTarget = resolveOutputTarget(ctx.dirPath, ctx.baseOutputName, outputDirectory, process.platform);
        ensureOutputDirectory(outputTarget);

        const programPath = outputTarget.fullPath;
        const compileArgs = buildDebugCompileArgs(compilerFlags, debugFlags, targetFiles, outputTarget.commandPath);
        const progressLabel = mode === 'activeFile'
            ? ctx.fileName
            : `${path.basename(ctx.dirPath)} (${targetFiles.length} ${ctx.language === 'c' ? '.c' : '.cpp'})`;

        const compileResult = await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: messages.debugCompilingProgress(progressLabel),
                cancellable: false,
            },
            () => compileWithOutputChannel(compiler, compileArgs, ctx.dirPath, buildOutputChannel)
        );

        if (!compileResult.ok) {
            buildOutputChannel.show(true);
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
            ? `C/C++ Quick Run & Debug: Debug ${ctx.fileName}`
            : `C/C++ Quick Run & Debug: Debug Folder (${outputTarget.binaryName})`;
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
        vscode.commands.registerCommand('cpp-auto-runner.stopProgram', () => stopRunningProgram()),
        vscode.commands.registerCommand('cpp-auto-runner.openSetupWizard', () => openSetupWizardPanel()),
        vscode.commands.registerCommand('cpp-auto-runner.openSettings', () =>
            vscode.commands.executeCommand(
                'workbench.action.openSettings',
                '@ext:Willliu.cpp-folder-project-auto-runner'
            )
        )
    );

    if (!context.globalState.get<boolean>(SETUP_COMPLETED_STATE_KEY, false)) {
        openSetupWizardPanel();
    }
}

export function deactivate() {
    if (activeTaskExecution) {
        activeTaskExecution.terminate();
        activeTaskExecution = undefined;
    }
    if (runnerTerminal) {
        runnerTerminal.dispose();
    }
    if (guidePanel) {
        guidePanel.dispose();
    }
    if (setupWizardPanel) {
        setupWizardPanel.dispose();
    }
}
