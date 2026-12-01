import { describe, test } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { getMessages, resolveLanguage } from '../i18n.js';
import {
    buildCdCommand,
    buildClearCommand,
    buildCompileAndRunCommand,
    buildCompileCommand,
    buildCompileOnlyCommand,
    buildRunCommand,
    detectShellType,
    escapePath,
    getCompileOutputBinary,
    getFolderSourceGlob,
    isSupportedLanguage,
    resolveExistingExecutable,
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
                    msg.compileRunFolderTooltip(srcLang),
                    msg.compileOnlyFolderTooltip(srcLang),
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
});
