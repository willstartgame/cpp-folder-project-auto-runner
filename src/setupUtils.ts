import * as childProcess from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface DetectedTool {
    command: string;
    resolvedPath: string;
    source: 'PATH' | 'common-path';
    version?: string;
}

export interface ToolchainScanResult {
    cppCompilers: DetectedTool[];
    cCompilers: DetectedTool[];
    debuggers: DetectedTool[];
}

export interface ScanToolchainsOptions {
    pathEnv?: string;
    env?: NodeJS.ProcessEnv;
    fileExists?: (filePath: string) => boolean;
    getVersion?: (executablePath: string) => string | undefined;
}

function defaultFileExists(filePath: string): boolean {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
}

/**
 * Queries `--version` for a detected compiler or debugger executable.
 */
export function defaultGetToolVersion(executablePath: string): string | undefined {
    try {
        const output = childProcess.execFileSync(executablePath, ['--version'], {
            encoding: 'utf8',
            timeout: 1500,
            windowsHide: true,
        });
        const firstLine = output
            .split(/\r?\n/)
            .map(line => line.trim())
            .find(line => line.length > 0);
        if (!firstLine) {
            return undefined;
        }
        return firstLine.length > 80 ? `${firstLine.slice(0, 77)}...` : firstLine;
    } catch {
        return undefined;
    }
}

/**
 * Returns common toolchain bin directories to scan when tools are not yet added to PATH.
 */
export function getCommonSearchDirs(
    platform: NodeJS.Platform,
    env: NodeJS.ProcessEnv = process.env
): string[] {
    if (platform === 'win32') {
        const programFiles = env['ProgramFiles'] || 'C:\\Program Files';
        const programFilesX86 = env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
        const candidates = [
            'C:\\msys64\\ucrt64\\bin',
            'C:\\msys64\\mingw64\\bin',
            'C:\\msys64\\clang64\\bin',
            'C:\\MinGW\\bin',
            'C:\\TDM-GCC-64\\bin',
            path.join(programFilesX86, 'Dev-Cpp', 'MinGW64', 'bin'),
            path.join(programFiles, 'LLVM', 'bin'),
        ];
        return Array.from(new Set(candidates));
    }

    if (platform === 'darwin') {
        return ['/opt/homebrew/bin', '/usr/local/bin', '/usr/bin'];
    }

    return ['/usr/bin', '/usr/local/bin'];
}

function normalizeCandidatePath(filePath: string, platform: NodeJS.Platform): string {
    const resolved = path.resolve(filePath);
    return platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function scanCategory(
    names: readonly string[],
    pathDirs: readonly string[],
    commonDirs: readonly string[],
    platform: NodeJS.Platform,
    fileExists: (filePath: string) => boolean,
    getVersion: (executablePath: string) => string | undefined
): DetectedTool[] {
    const results: DetectedTool[] = [];
    const seen = new Set<string>();
    const exeSuffix = platform === 'win32' ? '.exe' : '';

    const searchGroups: Array<{ dirs: readonly string[]; source: 'PATH' | 'common-path' }> = [
        { dirs: pathDirs, source: 'PATH' },
        { dirs: commonDirs, source: 'common-path' },
    ];

    for (const group of searchGroups) {
        for (const dir of group.dirs) {
            if (!dir) {
                continue;
            }
            for (const name of names) {
                const exeName = `${name}${exeSuffix}`;
                const candidatePath = path.join(dir, exeName);
                const key = normalizeCandidatePath(candidatePath, platform);
                if (seen.has(key) || !fileExists(candidatePath)) {
                    continue;
                }
                seen.add(key);
                results.push({
                    command: group.source === 'PATH' ? name : candidatePath,
                    resolvedPath: candidatePath,
                    source: group.source,
                    version: getVersion(candidatePath),
                });
            }
        }
    }

    return results;
}

/**
 * Scans PATH and common OS installation folders for C/C++ compilers and debuggers.
 */
export function scanToolchains(
    platform: NodeJS.Platform,
    options: ScanToolchainsOptions = {}
): ToolchainScanResult {
    const env = options.env ?? process.env;
    const pathEnv = options.pathEnv ?? env.PATH ?? env.Path ?? '';
    const delimiter = platform === 'win32' ? ';' : ':';
    const pathDirs = pathEnv
        .split(delimiter)
        .map(dir => dir.trim())
        .filter(dir => dir.length > 0);
    const commonDirs = getCommonSearchDirs(platform, env);
    const fileExists = options.fileExists ?? defaultFileExists;
    const getVersion = options.getVersion ?? defaultGetToolVersion;

    return {
        cppCompilers: scanCategory(['g++', 'clang++'], pathDirs, commonDirs, platform, fileExists, getVersion),
        cCompilers: scanCategory(['gcc', 'clang'], pathDirs, commonDirs, platform, fileExists, getVersion),
        debuggers: scanCategory(['gdb', 'lldb'], pathDirs, commonDirs, platform, fileExists, getVersion),
    };
}

/**
 * Extracts the `-std=...` value from compiler flags, falling back to the language default.
 */
export function extractStandardFlag(flags: string, language: 'cpp' | 'c'): string {
    const match = /(?:^|\s)-std=([^\s]+)/.exec(flags);
    if (match && match[1]) {
        return match[1];
    }
    return language === 'c' ? 'c11' : 'c++17';
}

/**
 * Replaces or prepends `-std=<newStd>` in a compiler flags string while preserving other flags.
 */
export function applyStandardFlag(existingFlags: string, newStd: string, language: 'cpp' | 'c'): string {
    const trimmedStd = newStd.trim() || (language === 'c' ? 'c11' : 'c++17');
    const tokens = existingFlags
        .trim()
        .split(/\s+/)
        .filter(token => token.length > 0);

    if (tokens.length === 0) {
        return `-std=${trimmedStd} -Wall`;
    }

    let replaced = false;
    const updated = tokens.map(token => {
        if (!replaced && token.startsWith('-std=')) {
            replaced = true;
            return `-std=${trimmedStd}`;
        }
        return token;
    });

    if (!replaced) {
        updated.unshift(`-std=${trimmedStd}`);
    }

    return updated.join(' ');
}
