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

/**
 * Builds the command to execute a binary located in the current working directory.
 */
export function buildRunCommand(outputBinary: string, shellType: ShellType): string {
    if (shellType === 'powershell') {
        return `& ${escapePath(`.\\${outputBinary}`, 'powershell')}`;
    }
    if (shellType === 'cmd') {
        return escapePath(`.\\${outputBinary}`, 'cmd');
    }
    return `./${escapePath(outputBinary, 'bash')}`;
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
    return `${compiler}${flagsStr} ${targetFiles} -o ${escapePath(outputBinary, shellType)}`;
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
