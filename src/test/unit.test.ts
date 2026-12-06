import { describe, test } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { getMessages, resolveLanguage } from '../i18n.js';
import { buildGuideWebviewHtml } from '../guideWebview.js';
import {
    applyStandardFlag,
    extractStandardFlag,
    getCommonSearchDirs,
    scanToolchains,
} from '../setupUtils.js';
import { buildSetupWizardHtml } from '../setupWizard.js';
import {
    buildDebugCompileArgs,
    buildDebugConfiguration,
    collectCompileTargets,
    hasRelevantBreakpoint,
    resolveDebuggerPath,
    selectDebugAdapter,
    splitCompilerFlags,
} from '../debugUtils.js';
import {
    buildCdCommand,
    buildClearCommand,
    buildCompileAndRunCommand,
    buildCompileCommand,
    buildCompileOnlyCommand,
    buildExternalTerminalLaunchSpec,
    buildRunCommand,
    detectShellType,
    escapePath,
    getCompileOutputBinary,
    getFolderSourceGlob,
    isSupportedLanguage,
    resolveExistingExecutable,
    resolveOutputTarget,
} from '../shellUtils.js';

describe('i18n', () => {
    test('resolveLanguage handles auto mode with various locales', () => {
        assert.equal(resolveLanguage('auto', 'en'), 'en');
        assert.equal(resolveLanguage('auto', 'en-US'), 'en');
        assert.equal(resolveLanguage('auto', 'ja'), 'en');
        assert.equal(resolveLanguage('auto', 'zh-cn'), 'en');
        assert.equal(resolveLanguage('auto', 'zh-tw'), 'zh-TW');
        assert.equal(resolveLanguage('auto', 'zh-TW'), 'zh-TW');
        assert.equal(resolveLanguage('auto', 'zh-HK'), 'zh-TW');
        assert.equal(resolveLanguage('auto', 'zh-Hant'), 'zh-TW');
        assert.equal(resolveLanguage(undefined, 'zh-TW'), 'zh-TW');
        assert.equal(resolveLanguage(undefined, 'en'), 'en');
    });

    test('resolveLanguage respects explicit user overrides', () => {
        assert.equal(resolveLanguage('en', 'zh-TW'), 'en');
        assert.equal(resolveLanguage('zh-TW', 'en-US'), 'zh-TW');
    });

    test('getMessages returns complete non-empty strings and dynamic C/C++ tooltips for en and zh-TW', () => {
        for (const lang of ['en', 'zh-TW'] as const) {
            const msg = getMessages(lang);
            assert.ok(msg.compileRunFileText.length > 0);
            assert.ok(msg.compileOnlyFileText.length > 0);
            assert.ok(msg.runOnlyFileText.length > 0);
            assert.ok(msg.compileRunFolderText.length > 0);
            assert.ok(msg.compileOnlyFolderText.length > 0);
            assert.ok(msg.runOnlyFolderText.length > 0);
            assert.ok(msg.runOnlyFolderTooltip.length > 0);
            assert.ok(msg.debugFileText.length > 0);
            assert.ok(msg.debugFolderText.length > 0);
            assert.ok(msg.guidePanelTitle.length > 0);
            assert.ok(msg.debugCompilingProgress('main.cpp').includes('main.cpp'));
            assert.ok(msg.debugNoSourceFiles('.cpp').includes('.cpp'));
            assert.ok(msg.debugCompileFailed.length > 0);
            assert.ok(msg.debugCompilerNotFound('g++').includes('g++'));
            assert.ok(msg.debugAdapterNotInstalled('auto').length > 0);
            assert.ok(msg.debugAdapterNotInstalled('cppdbg').length > 0);
            assert.ok(msg.debugAdapterNotInstalled('lldb').length > 0);
            assert.ok(msg.installCppToolsAction.length > 0);
            assert.ok(msg.installCodeLldbAction.length > 0);
            assert.ok(msg.noBreakpointHint.length > 0);
            assert.ok(msg.openDebugGuideAction.length > 0);
            assert.ok(msg.enableStopAtEntryAction.length > 0);
            assert.ok(msg.stopAtEntryEnabledNotice.length > 0);
            assert.ok(msg.debugStartFailed.length > 0);
            assert.ok(msg.stopProgramText.length > 0);
            assert.ok(msg.stopProgramTooltip.length > 0);
            assert.ok(msg.stopSentNotice.length > 0);
            assert.ok(msg.forceCloseTerminalAction.length > 0);
            assert.ok(msg.noActiveTerminalToStop.length > 0);
            assert.ok(msg.firstTerminalRunTip.length > 0);
            assert.ok(msg.openRunGuideAction.length > 0);
            assert.ok(msg.switchToExternalTerminalAction.length > 0);
            assert.ok(msg.externalTerminalEnabledNotice.length > 0);
            assert.ok(msg.externalTerminalFallbackNotice.length > 0);
            assert.ok(msg.buildCompilingProgress('main.cpp').includes('main.cpp'));
            assert.ok(msg.buildCompileFailed.length > 0);
            assert.ok(msg.setupWizardTitle.length > 0);
            assert.ok(msg.setupSavedNotice.length > 0);
            assert.ok(msg.noActiveEditor.length > 0);
            assert.ok(msg.notSupportedFile.length > 0);
            assert.ok(msg.compileAndRunAction.length > 0);
            assert.ok(msg.executableNotFound('main.exe').includes('main.exe'));

            for (const srcLang of ['c', 'cpp'] as const) {
                const expectedExt = srcLang === 'c' ? '.c' : '.cpp';
                const otherExt = srcLang === 'c' ? '.cpp' : '.c';
                const tooltips = [
                    msg.compileRunFileTooltip(srcLang),
                    msg.compileOnlyFileTooltip(srcLang),
                    msg.runOnlyFileTooltip(srcLang),
                    msg.debugFileTooltip(srcLang),
                    msg.compileRunFolderTooltip(srcLang),
                    msg.compileOnlyFolderTooltip(srcLang),
                    msg.debugFolderTooltip(srcLang),
                ];
                for (const tip of tooltips) {
                    assert.ok(tip.includes(expectedExt), `Expected "${tip}" to include "${expectedExt}"`);
                    if (srcLang === 'c') {
                        assert.ok(!tip.includes(otherExt), `Expected "${tip}" not to include "${otherExt}"`);
                    }
                }
            }
        }
    });
});

describe('shellUtils', () => {
    test('detectShellType identifies shells and falls back by platform', () => {
        assert.equal(detectShellType('C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', 'win32'), 'powershell');
        assert.equal(detectShellType('C:\\Program Files\\PowerShell\\7\\pwsh.exe', 'win32'), 'powershell');
        assert.equal(detectShellType('C:\\Windows\\System32\\cmd.exe', 'win32'), 'cmd');
        assert.equal(detectShellType('C:\\Program Files\\Git\\bin\\bash.exe', 'win32'), 'bash');
        assert.equal(detectShellType('/bin/zsh', 'darwin'), 'bash');
        assert.equal(detectShellType('/usr/bin/fish', 'linux'), 'bash');
        assert.equal(detectShellType('/bin/sh', 'linux'), 'bash');
        assert.equal(detectShellType('', 'win32'), 'powershell');
        assert.equal(detectShellType('', 'linux'), 'bash');
    });

    test('escapePath handles spaces, quotes, and $ safely', () => {
        assert.equal(escapePath("C:\\My 'Dir'\\a$b.cpp", 'powershell'), "'C:\\My ''Dir''\\a$b.cpp'");
        assert.equal(escapePath('C:\\My Dir\\main.cpp', 'cmd'), '"C:\\My Dir\\main.cpp"');
        assert.equal(escapePath("/tmp/it's $dir/main.cpp", 'bash'), "'/tmp/it'\\''s $dir/main.cpp'");
    });

    test('getCompileOutputBinary handles .exe extension properly', () => {
        assert.equal(getCompileOutputBinary('main', 'win32'), 'main.exe');
        assert.equal(getCompileOutputBinary('main.exe', 'win32'), 'main.exe');
        assert.equal(getCompileOutputBinary('main.EXE', 'win32'), 'main.EXE');
        assert.equal(getCompileOutputBinary('main', 'linux'), 'main');
        assert.equal(getCompileOutputBinary('main', 'darwin'), 'main');
    });

    test('command builders produce expected shell-specific syntax', () => {
        assert.equal(buildClearCommand('powershell'), 'Clear-Host');
        assert.equal(buildClearCommand('cmd'), 'cls');
        assert.equal(buildClearCommand('bash'), 'clear');

        assert.equal(buildCdCommand('D:\\work\\cpp dir', 'cmd'), 'cd /d "D:\\work\\cpp dir"');
        assert.equal(buildCdCommand('D:\\work\\cpp dir', 'powershell'), "cd 'D:\\work\\cpp dir'");
        assert.equal(buildCdCommand('/home/user/cpp dir', 'bash'), "cd '/home/user/cpp dir'");

        assert.equal(buildRunCommand('main.exe', 'powershell'), "& '.\\main.exe'");
        assert.equal(buildRunCommand('main.exe', 'cmd'), '".\\main.exe"');
        assert.equal(buildRunCommand('main', 'bash'), "./'main'");
        assert.equal(buildRunCommand('output\\main.exe', 'powershell'), "& '.\\output\\main.exe'");
        assert.equal(buildRunCommand('output\\main.exe', 'cmd'), '".\\output\\main.exe"');
        assert.equal(buildRunCommand('output\\main.exe', 'bash'), "./'output/main.exe'");
        assert.equal(buildRunCommand('D:\\builds\\main.exe', 'powershell'), "& 'D:\\builds\\main.exe'");
        assert.equal(buildRunCommand('D:\\builds\\main.exe', 'cmd'), '"D:\\builds\\main.exe"');
        assert.equal(buildRunCommand('/tmp/builds/main', 'bash'), "'/tmp/builds/main'");

        assert.equal(
            buildCompileAndRunCommand('g++ main.cpp -o main.exe', "& '.\\main.exe'", 'powershell'),
            "g++ main.cpp -o main.exe; if ($LASTEXITCODE -eq 0) { & '.\\main.exe' }"
        );
        assert.equal(
            buildCompileAndRunCommand('g++ main.cpp -o main.exe', '".\\main.exe"', 'cmd'),
            'g++ main.cpp -o main.exe && ".\\main.exe"'
        );
        assert.equal(
            buildCompileAndRunCommand('g++ main.cpp -o main', "./'main'", 'bash'),
            "g++ main.cpp -o main && ./'main'"
        );
    });

    test('isSupportedLanguage and getFolderSourceGlob handle C and C++ properly', () => {
        assert.equal(isSupportedLanguage('c'), true);
        assert.equal(isSupportedLanguage('cpp'), true);
        assert.equal(isSupportedLanguage('python'), false);
        assert.equal(isSupportedLanguage(''), false);

        assert.equal(getFolderSourceGlob('c'), '*.c');
        assert.equal(getFolderSourceGlob('cpp'), '*.cpp');
    });

    test('buildCompileCommand and buildCompileOnlyCommand produce safe cross-shell syntax', () => {
        assert.equal(
            buildCompileCommand('gcc', '-std=c11 -Wall', 'activeFile', 'hello world.c', 'c', 'hello world.exe', 'powershell'),
            "gcc -std=c11 -Wall 'hello world.c' -o 'hello world.exe'"
        );
        assert.equal(
            buildCompileCommand('gcc', '   ', 'allFiles', 'main.c', 'c', 'main.exe', 'cmd'),
            'gcc *.c -o "main.exe"'
        );
        assert.equal(
            buildCompileCommand('g++', '-std=c++17 -Wall', 'allFiles', 'main.cpp', 'cpp', 'main', 'bash'),
            "g++ -std=c++17 -Wall *.cpp -o 'main'"
        );
        assert.equal(
            buildCompileCommand('g++', '-O2', 'activeFile', "it's.cpp", 'cpp', "it's", 'bash'),
            "g++ -O2 'it'\\''s.cpp' -o 'it'\\''s'"
        );

        assert.equal(
            buildCompileOnlyCommand("g++ -std=c++17 -Wall 'main.cpp' -o 'main.exe'", 'main.exe', 'powershell'),
            "g++ -std=c++17 -Wall 'main.cpp' -o 'main.exe'; if ($LASTEXITCODE -eq 0) { Write-Host 'Build succeeded: main.exe' }"
        );
        assert.equal(
            buildCompileOnlyCommand("gcc 'it'\\''s.c' -o 'it'\\''s'", "it's.exe", 'powershell'),
            "gcc 'it'\\''s.c' -o 'it'\\''s'; if ($LASTEXITCODE -eq 0) { Write-Host 'Build succeeded: it''s.exe' }"
        );
        assert.equal(
            buildCompileOnlyCommand('gcc "main.c" -o "main.exe"', 'main.exe', 'cmd'),
            'gcc "main.c" -o "main.exe" && echo Build succeeded: main.exe'
        );
        assert.equal(
            buildCompileOnlyCommand('gcc "a&b(1).c" -o "a&b(1).exe"', 'a&b(1).exe', 'cmd'),
            'gcc "a&b(1).c" -o "a&b(1).exe" && echo Build succeeded: a^&b^(1^).exe'
        );
        assert.equal(
            buildCompileOnlyCommand("gcc 'main.c' -o 'main'", 'main', 'bash'),
            "gcc 'main.c' -o 'main' && echo 'Build succeeded: main'"
        );
        assert.equal(
            buildCompileOnlyCommand("gcc 'it'\\''s.c' -o 'it'\\''s'", "it's", 'bash'),
            "gcc 'it'\\''s.c' -o 'it'\\''s' && echo 'Build succeeded: it'\\''s'"
        );
    });

    test('resolveExistingExecutable finds files, ignores directories, and checks permissions on POSIX', () => {
        const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cpp-auto-runner-test-'));
        try {
            // Missing file on Windows
            const missingWin = resolveExistingExecutable(tempDir, 'app', 'win32');
            assert.deepEqual(missingWin, { found: false, expectedBinaryName: 'app.exe' });

            // Directory with the same name must not count as executable
            fs.mkdirSync(path.join(tempDir, 'dir_only.exe'));
            const dirOnlyWin = resolveExistingExecutable(tempDir, 'dir_only', 'win32');
            assert.deepEqual(dirOnlyWin, { found: false, expectedBinaryName: 'dir_only.exe' });

            // .exe present on Windows
            const exePath = path.join(tempDir, 'hello.exe');
            fs.writeFileSync(exePath, 'stub');
            const foundWinExe = resolveExistingExecutable(tempDir, 'hello', 'win32');
            assert.deepEqual(foundWinExe, { found: true, binaryName: 'hello.exe', fullPath: exePath });

            // Bare binary fallback on Windows (e.g., produced without .exe)
            const barePath = path.join(tempDir, 'bare');
            fs.writeFileSync(barePath, 'stub');
            const foundWinBare = resolveExistingExecutable(tempDir, 'bare', 'win32');
            assert.deepEqual(foundWinBare, { found: true, binaryName: 'bare', fullPath: barePath });

            // Non-Windows executable check
            const posixExe = resolveExistingExecutable(tempDir, 'bare', 'linux', () => true);
            assert.deepEqual(posixExe, { found: true, binaryName: 'bare', fullPath: barePath });

            const posixNonExe = resolveExistingExecutable(tempDir, 'bare', 'linux', () => false);
            assert.deepEqual(posixNonExe, { found: false, expectedBinaryName: 'bare' });

            // Directory on POSIX must be ignored even if checkExecutable would return true
            fs.mkdirSync(path.join(tempDir, 'posix_dir'));
            const posixDir = resolveExistingExecutable(tempDir, 'posix_dir', 'linux', () => true);
            assert.deepEqual(posixDir, { found: false, expectedBinaryName: 'posix_dir' });
        } finally {
            fs.rmSync(tempDir, { recursive: true, force: true });
        }
    });

    test('resolveOutputTarget handles same directory, subfolders, nested paths, and absolute paths', () => {
        const sameWin = resolveOutputTarget('D:\\work\\proj', 'main', '', 'win32');
        assert.equal(sameWin.outputDir, 'D:\\work\\proj');
        assert.equal(sameWin.binaryName, 'main.exe');
        assert.equal(sameWin.commandPath, 'main.exe');
        assert.equal(sameWin.needsDirectoryCreation, false);

        const dotLinux = resolveOutputTarget('/home/user/proj', 'app', '.', 'linux');
        assert.equal(dotLinux.outputDir, '/home/user/proj');
        assert.equal(dotLinux.commandPath, 'app');
        assert.equal(dotLinux.needsDirectoryCreation, false);

        const subWin = resolveOutputTarget('D:\\work\\proj', 'main', 'output', 'win32');
        assert.equal(subWin.outputDir, 'D:\\work\\proj\\output');
        assert.equal(subWin.fullPath, 'D:\\work\\proj\\output\\main.exe');
        assert.equal(subWin.commandPath, 'output\\main.exe');
        assert.equal(subWin.needsDirectoryCreation, true);

        const nestedLinux = resolveOutputTarget('/home/user/proj', 'main', 'build/bin', 'linux');
        assert.equal(nestedLinux.outputDir, '/home/user/proj/build/bin');
        assert.equal(nestedLinux.fullPath, '/home/user/proj/build/bin/main');
        assert.equal(nestedLinux.commandPath, 'build/bin/main');
        assert.equal(nestedLinux.needsDirectoryCreation, true);

        const absWin = resolveOutputTarget('D:\\work\\proj', 'main', 'C:\\cpp-out', 'win32');
        assert.equal(absWin.outputDir, 'C:\\cpp-out');
        assert.equal(absWin.fullPath, 'C:\\cpp-out\\main.exe');
        assert.equal(absWin.commandPath, 'C:\\cpp-out\\main.exe');
        assert.equal(absWin.needsDirectoryCreation, true);
    });

    test('buildExternalTerminalLaunchSpec produces cross-platform launch commands', () => {
        const winSpec = buildExternalTerminalLaunchSpec('D:\\work\\proj', 'my "app".exe', 'win32');
        assert.ok(winSpec);
        assert.equal(winSpec.command, 'cmd.exe');
        assert.equal(winSpec.windowsVerbatimArguments, true);
        assert.ok(winSpec.args.some(a => a.includes('pause')));

        const winSubSpec = buildExternalTerminalLaunchSpec('D:\\work\\proj', 'output\\main.exe', 'win32');
        assert.ok(winSubSpec);
        assert.ok(winSubSpec.args.some(a => a.includes('".\\output\\main.exe"')));

        const winAbsSpec = buildExternalTerminalLaunchSpec('D:\\work\\proj', 'C:\\out\\main.exe', 'win32');
        assert.ok(winAbsSpec);
        assert.ok(winAbsSpec.args.some(a => a.includes('"C:\\out\\main.exe"')));

        const macSpec = buildExternalTerminalLaunchSpec('/tmp/my dir', 'output/app', 'darwin');
        assert.ok(macSpec);
        assert.equal(macSpec.command, 'osascript');
        assert.ok(macSpec.args.some(a => a.includes("./'output/app'")));

        const gnomeSpec = buildExternalTerminalLaunchSpec('/tmp/my dir', '/opt/bin/app', 'linux', 'gnome-terminal');
        assert.ok(gnomeSpec);
        assert.equal(gnomeSpec.command, 'gnome-terminal');
        assert.deepEqual(gnomeSpec.args.slice(0, 3), ['--', 'sh', '-c']);
        assert.ok(gnomeSpec.args[3].includes("'/opt/bin/app'"));

        const xtermSpec = buildExternalTerminalLaunchSpec('/tmp/my dir', 'app', 'linux', 'xterm');
        assert.ok(xtermSpec);
        assert.equal(xtermSpec.command, 'xterm');
        assert.deepEqual(xtermSpec.args.slice(0, 2), ['-e', 'sh']);

        assert.equal(buildExternalTerminalLaunchSpec('/tmp/my dir', 'app', 'linux', undefined), undefined);
    });
});

describe('debugUtils', () => {
    test('splitCompilerFlags splits spaces and preserves quoted arguments', () => {
        assert.deepEqual(splitCompilerFlags('  -std=c++17   -Wall -O2 '), ['-std=c++17', '-Wall', '-O2']);
        assert.deepEqual(
            splitCompilerFlags('-I"C:\\My Headers\\include" \'-DMSG=hello world\' -g'),
            ['-IC:\\My Headers\\include', '-DMSG=hello world', '-g']
        );
        assert.deepEqual(splitCompilerFlags('   '), []);
    });

    test('collectCompileTargets collects single file or sorted matching folder sources', () => {
        const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cpp-auto-runner-debug-'));
        try {
            fs.writeFileSync(path.join(tempDir, 'b.cpp'), '');
            fs.writeFileSync(path.join(tempDir, 'a.cpp'), '');
            fs.writeFileSync(path.join(tempDir, 'helper.c'), '');
            fs.writeFileSync(path.join(tempDir, 'main.h'), '');
            fs.mkdirSync(path.join(tempDir, 'sub.cpp'));

            assert.deepEqual(collectCompileTargets(tempDir, 'activeFile', 'b.cpp', 'cpp'), ['b.cpp']);
            assert.deepEqual(collectCompileTargets(tempDir, 'allFiles', 'b.cpp', 'cpp'), ['a.cpp', 'b.cpp']);
            assert.deepEqual(collectCompileTargets(tempDir, 'allFiles', 'helper.c', 'c'), ['helper.c']);
        } finally {
            fs.rmSync(tempDir, { recursive: true, force: true });
        }
    });

    test('buildDebugCompileArgs places debug flags after compilerFlags', () => {
        assert.deepEqual(
            buildDebugCompileArgs('-std=c++17 -O2 -Wall', '-g -O0', ['a.cpp', 'b.cpp'], 'main.exe'),
            ['-std=c++17', '-O2', '-Wall', '-g', '-O0', 'a.cpp', 'b.cpp', '-o', 'main.exe']
        );
    });

    test('resolveDebuggerPath handles explicit override, sibling gdb, fallback, and macOS', () => {
        assert.equal(
            resolveDebuggerPath('g++', '  /custom/gdb  ', 'linux'),
            '/custom/gdb'
        );
        assert.equal(resolveDebuggerPath('clang++', '', 'darwin'), undefined);

        const winSibling = path.join('C:\\msys64\\ucrt64\\bin', 'gdb.exe');
        assert.equal(
            resolveDebuggerPath('C:\\msys64\\ucrt64\\bin\\g++.exe', '', 'win32', p => p === winSibling),
            winSibling
        );
        assert.equal(
            resolveDebuggerPath('C:\\msys64\\ucrt64\\bin\\g++.exe', '', 'win32', () => false),
            'gdb.exe'
        );
        assert.equal(resolveDebuggerPath('g++', '', 'linux'), 'gdb');
    });

    test('selectDebugAdapter picks preferred or platform-default installed extension', () => {
        assert.equal(selectDebugAdapter('auto', ['ms-vscode.cpptools', 'vadimcn.vscode-lldb'], 'win32'), 'cppdbg');
        assert.equal(selectDebugAdapter('auto', ['ms-vscode.cpptools', 'vadimcn.vscode-lldb'], 'darwin'), 'codelldb');
        assert.equal(selectDebugAdapter('auto', ['webfreak.debug'], 'linux'), 'webfreak-gdb');
        assert.equal(selectDebugAdapter('auto', ['webfreak.debug'], 'darwin'), 'webfreak-lldb');
        assert.equal(selectDebugAdapter('lldb', ['ms-vscode.cpptools', 'vadimcn.vscode-lldb'], 'win32'), 'codelldb');
        assert.equal(selectDebugAdapter('cppdbg', ['vadimcn.vscode-lldb'], 'win32'), undefined);
        assert.equal(selectDebugAdapter('auto', [], 'win32'), undefined);
    });

    test('buildDebugConfiguration builds valid configs for cppdbg, codelldb, and webfreak', () => {
        const winCppdbg = buildDebugConfiguration({
            adapter: 'cppdbg',
            sessionName: 'Debug main.cpp',
            programPath: 'D:\\proj\\main.exe',
            dirPath: 'D:\\proj',
            compiler: 'g++',
            configuredDebuggerPath: '',
            stopAtEntry: false,
            platform: 'win32',
        });
        assert.equal(winCppdbg.type, 'cppdbg');
        assert.equal(winCppdbg.MIMode, 'gdb');
        assert.equal(winCppdbg.miDebuggerPath, 'gdb.exe');
        assert.equal(winCppdbg.stopAtEntry, false);
        assert.ok(Array.isArray(winCppdbg.setupCommands));

        const macCppdbg = buildDebugConfiguration({
            adapter: 'cppdbg',
            sessionName: 'Debug main.cpp',
            programPath: '/tmp/main',
            dirPath: '/tmp',
            compiler: 'clang++',
            configuredDebuggerPath: '',
            stopAtEntry: true,
            platform: 'darwin',
        });
        assert.equal(macCppdbg.MIMode, 'lldb');
        assert.equal(macCppdbg.miDebuggerPath, undefined);
        assert.equal(macCppdbg.stopAtEntry, true);

        const lldbConfig = buildDebugConfiguration({
            adapter: 'codelldb',
            sessionName: 'Debug main.cpp',
            programPath: '/tmp/main',
            dirPath: '/tmp',
            compiler: 'g++',
            configuredDebuggerPath: '',
            stopAtEntry: true,
            platform: 'linux',
        });
        assert.equal(lldbConfig.type, 'lldb');
        assert.equal(lldbConfig.stopOnEntry, true);
        assert.equal(lldbConfig.terminal, 'integrated');

        const webfreakConfig = buildDebugConfiguration({
            adapter: 'webfreak-gdb',
            sessionName: 'Debug main.cpp',
            programPath: '/tmp/main',
            dirPath: '/tmp',
            compiler: 'g++',
            configuredDebuggerPath: '/usr/bin/gdb',
            stopAtEntry: false,
            platform: 'linux',
        });
        assert.equal(webfreakConfig.type, 'gdb');
        assert.equal(webfreakConfig.target, '/tmp/main');
        assert.equal(webfreakConfig.gdbpath, '/usr/bin/gdb');
    });

    test('hasRelevantBreakpoint filters by enabled state, function breakpoints, and active/folder scope', () => {
        const winDir = 'D:\\Work\\Project';
        const winMain = path.join(winDir, 'main.cpp');
        const winHelper = path.join(winDir, 'helper.cpp');
        const otherDirFile = 'D:\\Other\\main.cpp';

        assert.equal(
            hasRelevantBreakpoint([{ enabled: false, filePath: winMain }], 'activeFile', winMain, winDir, 'win32'),
            false
        );
        assert.equal(
            hasRelevantBreakpoint([{ enabled: true, isFunction: true }], 'activeFile', winMain, winDir, 'win32'),
            true
        );
        assert.equal(
            hasRelevantBreakpoint(
                [{ enabled: true, filePath: 'd:\\work\\project\\MAIN.cpp' }],
                'activeFile',
                winMain,
                winDir,
                'win32'
            ),
            true
        );
        assert.equal(
            hasRelevantBreakpoint([{ enabled: true, filePath: winHelper }], 'activeFile', winMain, winDir, 'win32'),
            false
        );
        assert.equal(
            hasRelevantBreakpoint([{ enabled: true, filePath: winHelper }], 'allFiles', winMain, winDir, 'win32'),
            true
        );
        assert.equal(
            hasRelevantBreakpoint([{ enabled: true, filePath: otherDirFile }], 'allFiles', winMain, winDir, 'win32'),
            false
        );
    });
});

describe('guideWebview', () => {
    test('buildGuideWebviewHtml produces bilingual 3-tab guides with nonce CSP, setup/PATH, flags, and debug shortcuts', () => {
        const nonce = 'testnonce123';
        for (const lang of ['en', 'zh-TW'] as const) {
            for (const initialTab of ['setup', 'run', 'debug'] as const) {
                const html = buildGuideWebviewHtml(lang, initialTab, nonce);
                assert.ok(html.includes(`script-src 'nonce-${nonce}'`));
                assert.ok(!html.includes('onclick='));
                assert.ok(html.includes('data-tab="setup"'));
                assert.ok(html.includes('data-tab="run"'));
                assert.ok(html.includes('data-tab="debug"'));
                assert.ok(html.includes('data-lang="zh-TW"'));
                assert.ok(html.includes('data-lang="en"'));
                assert.ok(html.includes('id="open-settings-btn"'));
                assert.ok(html.includes(`class="tab-panel active" data-panel="${initialTab}"`));
            }

            const html = buildGuideWebviewHtml(lang, 'setup', nonce);
            for (const token of [
                'MSYS2',
                'PATH',
                'xcode-select',
                'build-essential',
                '-std=c++20',
                '-std=c11',
                '-O2',
                '-Wall',
                '-lm',
                '-fexec-charset=UTF-8',
                '-g -O0',
                'Ctrl+C',
                'runInExternalTerminal',
                'F5',
                'F10',
                'F11',
                'Shift+F11',
                'Ctrl+Shift+F5',
                'Shift+F5',
            ]) {
                assert.ok(html.includes(token), `Expected ${lang} guide webview to include ${token}`);
            }
        }

        assert.ok(buildGuideWebviewHtml('zh-TW', 'debug', nonce).includes('中斷點'));
        assert.ok(buildGuideWebviewHtml('en', 'debug', nonce).includes('Breakpoint'));
    });
});

describe('setupUtils & setupWizard', () => {
    test('getCommonSearchDirs returns expected platform paths', () => {
        const winDirs = getCommonSearchDirs('win32', {
            ProgramFiles: 'C:\\Program Files',
            'ProgramFiles(x86)': 'C:\\Program Files (x86)',
        });
        assert.ok(winDirs.includes('C:\\msys64\\ucrt64\\bin'));
        assert.ok(winDirs.includes('C:\\Program Files (x86)\\Dev-Cpp\\MinGW64\\bin'));

        assert.ok(getCommonSearchDirs('darwin').includes('/opt/homebrew/bin'));
        assert.ok(getCommonSearchDirs('linux').includes('/usr/bin'));
    });

    test('scanToolchains detects PATH vs common-path tools, deduplicates, and captures versions', () => {
        const pathGxx = path.join('C:\\msys64\\ucrt64\\bin', 'g++.exe');
        const commonGcc = path.join('C:\\msys64\\ucrt64\\bin', 'gcc.exe');
        const commonGdb = path.join('C:\\msys64\\ucrt64\\bin', 'gdb.exe');
        const existing = new Set([pathGxx.toLowerCase(), commonGcc.toLowerCase(), commonGdb.toLowerCase()]);

        const result = scanToolchains('win32', {
            pathEnv: 'C:\\msys64\\ucrt64\\bin;C:\\Windows\\System32',
            fileExists: p => existing.has(p.toLowerCase()),
            getVersion: p => `${path.basename(p)} 14.2.0`,
        });

        assert.equal(result.cppCompilers.length, 1);
        assert.equal(result.cppCompilers[0].command, 'g++');
        assert.equal(result.cppCompilers[0].source, 'PATH');
        assert.equal(result.cppCompilers[0].version, 'g++.exe 14.2.0');

        assert.equal(result.cCompilers.length, 1);
        assert.equal(result.cCompilers[0].command, 'gcc');
        assert.equal(result.cCompilers[0].source, 'PATH');

        // Also test common-path discovery when PATH is empty
        const noPathResult = scanToolchains('win32', {
            pathEnv: '',
            fileExists: p => existing.has(p.toLowerCase()),
            getVersion: () => '14.2.0',
        });
        assert.equal(noPathResult.cppCompilers[0].source, 'common-path');
        assert.equal(noPathResult.cppCompilers[0].command, pathGxx);
    });

    test('extractStandardFlag and applyStandardFlag update standards cleanly', () => {
        assert.equal(extractStandardFlag('-std=c++20 -Wall -O2', 'cpp'), 'c++20');
        assert.equal(extractStandardFlag('-Wall -O2', 'cpp'), 'c++17');
        assert.equal(extractStandardFlag('-Wall', 'c'), 'c11');

        assert.equal(applyStandardFlag('-std=c++17 -Wall -O2', 'c++20', 'cpp'), '-std=c++20 -Wall -O2');
        assert.equal(applyStandardFlag('-Wall -O2', 'c++23', 'cpp'), '-std=c++23 -Wall -O2');
        assert.equal(applyStandardFlag('   ', 'c17', 'c'), '-std=c17 -Wall');
    });

    test('buildSetupWizardHtml renders bilingual setup UI with nonce CSP and escaped inputs', () => {
        const nonce = 'wizardnonce456';
        for (const lang of ['en', 'zh-TW'] as const) {
            const html = buildSetupWizardHtml(
                {
                    resolvedLang: lang,
                    languageSetting: 'auto',
                    compiler: 'C:\\tools\\"g++".exe',
                    cCompiler: 'gcc',
                    cppStandard: 'c++20',
                    cStandard: 'c17',
                    outputName: 'my<app>',
                    outputDirectory: 'output',
                    runInExternalTerminal: true,
                    toolchains: {
                        cppCompilers: [{ command: 'g++', resolvedPath: '/usr/bin/g++', source: 'PATH', version: '14.1' }],
                        cCompilers: [],
                        debuggers: [],
                    },
                    hasCppTools: false,
                    hasCodeLldb: true,
                    hasWebfreak: false,
                },
                nonce
            );
            assert.ok(html.includes(`script-src 'nonce-${nonce}'`));
            assert.ok(!html.includes('onclick='));
            assert.ok(!html.includes('onchange='));
            assert.ok(html.includes('my&lt;app&gt;'));
            assert.ok(html.includes('C:\\tools\\&quot;g++&quot;.exe'));
            assert.ok(html.includes('name="outputLocationMode"'));
            assert.ok(html.includes('id="output-dir-input"'));
            assert.ok(html.includes('value="output"'));
            assert.ok(html.includes('id="save-setup-btn"'));
            assert.ok(html.includes('id="skip-setup-btn"'));
            assert.ok(html.includes('CodeLLDB'));
        }
    });
});

describe('manifest & localization', () => {
    const repoRoot = path.resolve(__dirname, '..', '..');
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
    const nlsEn = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.nls.json'), 'utf8')) as Record<string, unknown>;
    const nlsZhTw = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.nls.zh-tw.json'), 'utf8')) as Record<string, unknown>;

    function collectPlaceholderKeys(value: unknown, keys: Set<string>): void {
        if (typeof value === 'string') {
            const match = /^%([^%]+)%$/.exec(value);
            if (match) {
                keys.add(match[1]);
            }
            return;
        }
        if (Array.isArray(value)) {
            for (const item of value) {
                collectPlaceholderKeys(item, keys);
            }
            return;
        }
        if (value && typeof value === 'object') {
            for (const propValue of Object.values(value)) {
                collectPlaceholderKeys(propValue, keys);
            }
        }
    }

    test('defines editor/title Stop, Run, and Debug items with nested moreMenu and command categories', () => {
        const commands = pkg.contributes.commands as Array<{ command: string; category?: string }>;
        assert.equal(commands.length, 13);
        for (const cmd of commands) {
            assert.equal(cmd.category, '%cmd.category%');
        }

        const submenus = pkg.contributes.submenus as Array<{
            id: string;
            label: string;
            icon: string | { light: string; dark: string };
        }>;
        assert.deepEqual(submenus, [
            {
                id: 'cpp-auto-runner.runMenu',
                label: '%submenu.runMenu.label%',
                icon: {
                    light: './images/run-menu-light.svg',
                    dark: './images/run-menu-dark.svg',
                },
            },
            {
                id: 'cpp-auto-runner.debugMenu',
                label: '%submenu.debugMenu.label%',
                icon: {
                    light: './images/debug-menu-light.svg',
                    dark: './images/debug-menu-dark.svg',
                },
            },
            {
                id: 'cpp-auto-runner.moreMenu',
                label: '%submenu.moreMenu.label%',
                icon: '$(gear)',
            },
        ]);
        for (const submenu of submenus) {
            if (typeof submenu.icon === 'object') {
                assert.ok(fs.existsSync(path.join(repoRoot, submenu.icon.light)));
                assert.ok(fs.existsSync(path.join(repoRoot, submenu.icon.dark)));
            }
        }

        const editorTitleMenus = pkg.contributes.menus['editor/title'];
        assert.deepEqual(editorTitleMenus, [
            {
                command: 'cpp-auto-runner.stopProgram',
                when: 'cpp-auto-runner.hasActiveTerminal && (editorLangId == cpp || editorLangId == c)',
                group: 'navigation@0',
            },
            {
                submenu: 'cpp-auto-runner.runMenu',
                when: 'config.cpp-auto-runner.showEditorTitleMenu && (editorLangId == cpp || editorLangId == c)',
                group: 'navigation@1',
            },
            {
                submenu: 'cpp-auto-runner.debugMenu',
                when: 'config.cpp-auto-runner.showDebugEditorTitleMenu && (editorLangId == cpp || editorLangId == c)',
                group: 'navigation@2',
            },
        ]);

        const runMenuItems = pkg.contributes.menus['cpp-auto-runner.runMenu'];
        assert.deepEqual(runMenuItems, [
            { command: 'cpp-auto-runner.runActiveFile', group: '1_file@1' },
            { command: 'cpp-auto-runner.compileOnlyActiveFile', group: '1_file@2' },
            { command: 'cpp-auto-runner.runOnlyActiveFile', group: '1_file@3' },
            { command: 'cpp-auto-runner.runFolder', group: '2_folder@1' },
            { command: 'cpp-auto-runner.compileOnlyFolder', group: '2_folder@2' },
            { command: 'cpp-auto-runner.runOnlyFolder', group: '2_folder@3' },
            { submenu: 'cpp-auto-runner.moreMenu', group: '3_tools@1' },
        ]);

        const moreMenuItems = pkg.contributes.menus['cpp-auto-runner.moreMenu'];
        assert.deepEqual(moreMenuItems, [
            { command: 'cpp-auto-runner.openSetupWizard', group: '1_settings@0' },
            { command: 'cpp-auto-runner.openSettings', group: '1_settings@1' },
            { command: 'cpp-auto-runner.showUsageGuide', group: '1_settings@2' },
        ]);

        const debugMenuItems = pkg.contributes.menus['cpp-auto-runner.debugMenu'];
        assert.deepEqual(debugMenuItems, [
            { command: 'cpp-auto-runner.debugActiveFile', group: '1_file@1' },
            { command: 'cpp-auto-runner.debugFolder', group: '2_folder@1' },
            { command: 'cpp-auto-runner.showDebugGuide', group: '3_help@1' },
        ]);

        assert.deepEqual(pkg.contributes.taskDefinitions, [{ type: 'cpp-auto-runner' }]);
    });

    test('includes clickable guide command links in compiler and flag markdownDescriptions', () => {
        const props = pkg.contributes.configuration.properties as Record<string, { markdownDescription?: string }>;
        const usageLinkedSettings = [
            'cpp-auto-runner.compiler',
            'cpp-auto-runner.compilerFlags',
            'cpp-auto-runner.cCompiler',
            'cpp-auto-runner.cCompilerFlags',
        ];
        for (const key of usageLinkedSettings) {
            const placeholder = props[key].markdownDescription;
            assert.ok(placeholder, `Expected markdownDescription on ${key}`);
            const nlsKey = placeholder.slice(1, -1);
            assert.ok(String(nlsEn[nlsKey]).includes('command:cpp-auto-runner.showUsageGuide'));
            assert.ok(String(nlsZhTw[nlsKey]).includes('command:cpp-auto-runner.showUsageGuide'));
        }

        const debugPlaceholder = props['cpp-auto-runner.debugFlags'].markdownDescription;
        assert.ok(debugPlaceholder);
        const debugNlsKey = debugPlaceholder.slice(1, -1);
        assert.ok(String(nlsEn[debugNlsKey]).includes('command:cpp-auto-runner.showDebugGuide'));
        assert.ok(String(nlsZhTw[debugNlsKey]).includes('command:cpp-auto-runner.showDebugGuide'));
    });

    test('sets expected defaults for title menus, status bar buttons, and debug settings', () => {
        assert.equal(pkg.name, 'cpp-folder-project-auto-runner');
        assert.equal(pkg.displayName, 'C/C++ Quick Run & Debug');

        const props = pkg.contributes.configuration.properties;
        assert.equal(props['cpp-auto-runner.outputDirectory'].type, 'string');
        assert.equal(props['cpp-auto-runner.outputDirectory'].default, '');
        assert.equal(props['cpp-auto-runner.showEditorTitleMenu'].type, 'boolean');
        assert.equal(props['cpp-auto-runner.showEditorTitleMenu'].default, true);
        assert.equal(props['cpp-auto-runner.showDebugEditorTitleMenu'].type, 'boolean');
        assert.equal(props['cpp-auto-runner.showDebugEditorTitleMenu'].default, true);
        assert.equal(props['cpp-auto-runner.showStatusBarButtons'].type, 'boolean');
        assert.equal(props['cpp-auto-runner.showStatusBarButtons'].default, false);
        assert.equal(props['cpp-auto-runner.showDebugActiveFileButton'].default, false);
        assert.equal(props['cpp-auto-runner.showDebugFolderButton'].default, false);
        assert.equal(props['cpp-auto-runner.debugFlags'].default, '-g -O0');
        assert.equal(props['cpp-auto-runner.debugStopAtEntry'].default, false);
        assert.equal(props['cpp-auto-runner.debuggerBackend'].default, 'auto');
        assert.equal(props['cpp-auto-runner.debuggerPath'].default, '');
        assert.equal(props['cpp-auto-runner.focusTerminalOnRun'].type, 'boolean');
        assert.equal(props['cpp-auto-runner.focusTerminalOnRun'].default, true);
        assert.equal(props['cpp-auto-runner.runInExternalTerminal'].type, 'boolean');
        assert.equal(props['cpp-auto-runner.runInExternalTerminal'].default, false);
    });

    test('resolves every package.json localization placeholder in package.nls.json and package.nls.zh-tw.json', () => {
        const keys = new Set<string>();
        collectPlaceholderKeys(pkg, keys);
        assert.ok(keys.size > 0);

        for (const key of keys) {
            const enVal = nlsEn[key];
            const zhVal = nlsZhTw[key];
            assert.ok(typeof enVal === 'string' && enVal.trim().length > 0, `Missing or empty en NLS key: ${key}`);
            assert.ok(typeof zhVal === 'string' && zhVal.trim().length > 0, `Missing or empty zh-TW NLS key: ${key}`);
        }
    });
});
