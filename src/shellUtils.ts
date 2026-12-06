import * as fs from 'fs';
import * as path from 'path';

export type ShellType = 'powershell' | 'cmd' | 'bash' | 'unknown';
export type SupportedLanguage = 'c' | 'cpp';
export type CompileMode = 'activeFile' | 'allFiles';

export type ExecutableResolution =
    | { found: true; binaryName: string; fullPath: string }
    | { found: false; expectedBinaryName: string };

/**
 * Checks whether the VS Code language ID is supported by the runner.
 */
export function isSupportedLanguage(languageId: string): languageId is SupportedLanguage {
    return languageId === 'cpp' || languageId === 'c';
}

/**
 * Returns the folder source wildcard pattern for the given language.
 */
export function getFolderSourceGlob(language: SupportedLanguage): string {
    return language === 'c' ? '*.c' : '*.cpp';
}

/**
 * Detects the active VS Code terminal shell type, falling back to OS defaults.
 */
export function detectShellType(envShell: string, platform: NodeJS.Platform): ShellType {
    const shellLower = (envShell || '').toLowerCase();
    const baseName = path.basename(shellLower);

    if (shellLower.includes('powershell') || shellLower.includes('pwsh')) {
        return 'powershell';
    }
    if (shellLower.includes('cmd.exe') || baseName === 'cmd') {
        return 'cmd';
    }
    if (
        shellLower.includes('bash') ||
        shellLower.includes('zsh') ||
        shellLower.includes('fish') ||
        baseName === 'sh' ||
        shellLower.endsWith('/sh') ||
        shellLower.endsWith('\\sh')
    ) {
        return 'bash';
    }

    return platform === 'win32' ? 'powershell' : 'bash';
}

/**
 * Safely quotes and escapes a path or filename for the target shell.
 */
export function escapePath(filePath: string, shellType: ShellType): string {
    if (shellType === 'powershell') {
        return `'${filePath.replace(/'/g, "''")}'`;
    }
    if (shellType === 'cmd') {
        return `"${filePath.replace(/"/g, '""')}"`;
    }
    return `'${filePath.replace(/'/g, "'\\''")}'`;
}

/**
 * Returns the compiler output binary name for the target platform.
 */
export function getCompileOutputBinary(baseOutputName: string, platform: NodeJS.Platform): string {
    if (platform === 'win32') {
        return baseOutputName.toLowerCase().endsWith('.exe') ? baseOutputName : `${baseOutputName}.exe`;
    }
    return baseOutputName;
}

export interface OutputTarget {
    outputDir: string;
    binaryName: string;
    fullPath: string;
    commandPath: string;
    needsDirectoryCreation: boolean;
}

/**
 * Resolves the target directory, binary filename, full path, and compiler/runner path
 * for a configured output directory setting (same folder, relative subfolder, or absolute path).
 */
export function resolveOutputTarget(
    dirPath: string,
    baseOutputName: string,
    outputDirectory: string,
    platform: NodeJS.Platform
): OutputTarget {
    const pathMod = platform === 'win32' ? path.win32 : path.posix;
    const binaryName = getCompileOutputBinary(baseOutputName, platform);
    const trimmedDir = (outputDirectory || '').trim();

    if (!trimmedDir || trimmedDir === '.' || trimmedDir === './' || trimmedDir === '.\\') {
        return {
            outputDir: dirPath,
            binaryName,
            fullPath: pathMod.join(dirPath, binaryName),
            commandPath: binaryName,
            needsDirectoryCreation: false,
        };
    }

    const normalizedSourceDir = pathMod.resolve(dirPath);
    const outputDir = pathMod.isAbsolute(trimmedDir)
        ? pathMod.normalize(trimmedDir)
        : pathMod.resolve(normalizedSourceDir, trimmedDir);
    const fullPath = pathMod.join(outputDir, binaryName);

    const isSameDir = platform === 'win32'
        ? outputDir.toLowerCase() === normalizedSourceDir.toLowerCase()
        : outputDir === normalizedSourceDir;
    if (isSameDir) {
        return {
            outputDir,
            binaryName,
            fullPath,
            commandPath: binaryName,
            needsDirectoryCreation: false,
        };
    }

    const rel = pathMod.relative(normalizedSourceDir, fullPath);
    const commandPath = rel && !rel.startsWith('..') && !pathMod.isAbsolute(rel) ? rel : fullPath;

    return {
        outputDir,
        binaryName,
        fullPath,
        commandPath,
        needsDirectoryCreation: true,
    };
}

/**
 * Returns candidate executable filenames in lookup priority order.
 */
export function getCandidateExecutableNames(baseOutputName: string, platform: NodeJS.Platform): string[] {
    if (platform === 'win32') {
        if (baseOutputName.toLowerCase().endsWith('.exe')) {
            return [baseOutputName];
        }
        return [`${baseOutputName}.exe`, baseOutputName];
    }
    return [baseOutputName];
}

function defaultCheckExecutable(fullPath: string): boolean {
    try {
        fs.accessSync(fullPath, fs.constants.X_OK);
        return true;
    } catch {
        return false;
    }
}

/**
 * Checks whether a compiled executable already exists in the target directory.
 */
export function resolveExistingExecutable(
    dirPath: string,
    baseOutputName: string,
    platform: NodeJS.Platform,
    checkExecutable: (fullPath: string) => boolean = defaultCheckExecutable
): ExecutableResolution {
    const candidates = getCandidateExecutableNames(baseOutputName, platform);

    for (const candidate of candidates) {
        const fullPath = path.join(dirPath, candidate);
        try {
            const stat = fs.statSync(fullPath);
            if (!stat.isFile()) {
                continue;
            }
            if (platform !== 'win32' && !checkExecutable(fullPath)) {
                continue;
            }
            return { found: true, binaryName: candidate, fullPath };
        } catch {
            // File does not exist or cannot be accessed; try next candidate.
        }
    }

    return { found: false, expectedBinaryName: candidates[0] };
}

/**
 * Builds the terminal clear-screen command for the target shell.
 */
export function buildClearCommand(shellType: ShellType): string {
    if (shellType === 'powershell') {
        return 'Clear-Host';
    }
    if (shellType === 'cmd') {
        return 'cls';
    }
    return 'clear';
}

/**
 * Builds the directory-change command (including `/d` on CMD for cross-drive paths).
 */
export function buildCdCommand(dirPath: string, shellType: ShellType): string {
    if (shellType === 'cmd') {
        return `cd /d ${escapePath(dirPath, 'cmd')}`;
    }
    return `cd ${escapePath(dirPath, shellType)}`;
}

function isAbsoluteAnyPlatform(targetPath: string): boolean {
    return path.win32.isAbsolute(targetPath) || path.posix.isAbsolute(targetPath);
}

/**
 * Builds the command to execute a compiled binary from the source working directory.
 */
export function buildRunCommand(outputPath: string, shellType: ShellType): string {
    if (isAbsoluteAnyPlatform(outputPath)) {
        if (shellType === 'powershell') {
            return `& ${escapePath(outputPath, 'powershell')}`;
        }
        return escapePath(outputPath, shellType);
    }

    if (shellType === 'powershell') {
        const rel =
            outputPath.startsWith('.\\') ||
            outputPath.startsWith('..\\') ||
            outputPath.startsWith('./') ||
            outputPath.startsWith('../')
                ? outputPath
                : `.\\${outputPath}`;
        return `& ${escapePath(rel, 'powershell')}`;
    }
    if (shellType === 'cmd') {
        const rel = outputPath.startsWith('.\\') || outputPath.startsWith('..\\') ? outputPath : `.\\${outputPath}`;
        return escapePath(rel, 'cmd');
    }

    const posixPath = outputPath.replace(/\\/g, '/');
    if (posixPath.startsWith('./') || posixPath.startsWith('../')) {
        return escapePath(posixPath, 'bash');
    }
    return `./${escapePath(posixPath, 'bash')}`;
}

/**
 * Builds the compiler invocation command for either a single file or all matching files in a folder.
 */
export function buildCompileCommand(
    compiler: string,
    compilerFlags: string,
    mode: CompileMode,
    fileName: string,
    language: SupportedLanguage,
    outputBinary: string,
    shellType: ShellType
): string {
    const targetFiles = mode === 'activeFile'
        ? escapePath(fileName, shellType)
        : getFolderSourceGlob(language);
    const trimmedFlags = compilerFlags.trim();
    const flagsStr = trimmedFlags ? ` ${trimmedFlags}` : '';
    const formattedOutput =
        shellType === 'bash' && !path.win32.isAbsolute(outputBinary)
            ? outputBinary.replace(/\\/g, '/')
            : outputBinary;
    return `${compiler}${flagsStr} ${targetFiles} -o ${escapePath(formattedOutput, shellType)}`;
}

function escapeCmdEchoText(text: string): string {
    return text.replace(/([&|<>^()])/g, '^$1');
}

/**
 * Combines compile and run commands so execution only proceeds when compilation succeeds.
 */
export function buildCompileAndRunCommand(compileCommand: string, runCommand: string, shellType: ShellType): string {
    if (shellType === 'powershell') {
        return `${compileCommand}; if ($LASTEXITCODE -eq 0) { ${runCommand} }`;
    }
    return `${compileCommand} && ${runCommand}`;
}

export interface ExternalTerminalLaunchSpec {
    command: string;
    args: string[];
    cwd: string;
    windowsVerbatimArguments?: boolean;
}

export const LINUX_EXTERNAL_TERMINALS = [
    'x-terminal-emulator',
    'gnome-terminal',
    'konsole',
    'xfce4-terminal',
    'xterm',
] as const;

/**
 * Wraps a compile-only command with a cross-shell build success confirmation message.
 */
export function buildCompileOnlyCommand(compileCommand: string, outputBinary: string, shellType: ShellType): string {
    const successMessage = `Build succeeded: ${outputBinary}`;
    if (shellType === 'powershell') {
        return `${compileCommand}; if ($LASTEXITCODE -eq 0) { Write-Host ${escapePath(successMessage, 'powershell')} }`;
    }
    if (shellType === 'cmd') {
        return `${compileCommand} && echo ${escapeCmdEchoText(successMessage)}`;
    }
    return `${compileCommand} && echo ${escapePath(successMessage, 'bash')}`;
}

/**
 * Builds an OS-specific launch specification to run a compiled binary in a pop-out external console window
 * that pauses before closing (similar to Dev-C++).
 */
export function buildExternalTerminalLaunchSpec(
    dirPath: string,
    executablePath: string,
    platform: NodeJS.Platform,
    linuxTerminal?: string
): ExternalTerminalLaunchSpec | undefined {
    if (platform === 'win32') {
        const safeTarget = executablePath.replace(/"/g, '""');
        const runExpr =
            path.win32.isAbsolute(executablePath) ||
            executablePath.startsWith('.\\') ||
            executablePath.startsWith('..\\')
                ? `"${safeTarget}"`
                : `".\\${safeTarget}"`;
        return {
            command: 'cmd.exe',
            args: ['/d', '/c', 'start', '"C/C++ Quick Run & Debug"', 'cmd', '/d', '/c', `"${runExpr} & echo. & pause"`],
            cwd: dirPath,
            windowsVerbatimArguments: true,
        };
    }

    const posixTarget = executablePath.replace(/\\/g, '/');
    const runExpr =
        path.posix.isAbsolute(posixTarget) || posixTarget.startsWith('./') || posixTarget.startsWith('../')
            ? escapePath(posixTarget, 'bash')
            : `./${escapePath(posixTarget, 'bash')}`;

    if (platform === 'darwin') {
        const bashScript = `cd ${escapePath(dirPath, 'bash')} && ${runExpr}; echo ""; read -n 1 -s -r -p "Press any key to continue..."`;
        const appleScriptCmd = bashScript.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        return {
            command: 'osascript',
            args: [
                '-e',
                'tell application "Terminal"',
                '-e',
                'activate',
                '-e',
                `do script "${appleScriptCmd}"`,
                '-e',
                'end tell',
            ],
            cwd: dirPath,
        };
    }

    if (!linuxTerminal) {
        return undefined;
    }

    const innerCmd = `cd ${escapePath(dirPath, 'bash')} && ${runExpr}; printf '\\nPress Enter to close...'; read _`;
    let args: string[];
    if (linuxTerminal === 'gnome-terminal') {
        args = ['--', 'sh', '-c', innerCmd];
    } else if (linuxTerminal === 'xfce4-terminal') {
        args = ['-x', 'sh', '-c', innerCmd];
    } else {
        args = ['-e', 'sh', '-c', innerCmd];
    }

    return {
        command: linuxTerminal,
        args,
        cwd: dirPath,
    };
}
