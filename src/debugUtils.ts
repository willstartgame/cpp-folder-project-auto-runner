import * as fs from 'fs';
import * as path from 'path';
import type { CompileMode, SupportedLanguage } from './shellUtils.js';

export type DebuggerBackendSetting = 'auto' | 'cppdbg' | 'lldb';
export type ResolvedDebugAdapter = 'cppdbg' | 'codelldb' | 'webfreak-gdb' | 'webfreak-lldb';

export interface BreakpointDescriptor {
    enabled: boolean;
    filePath?: string;
    isFunction?: boolean;
}

export interface DebugConfigOptions {
    adapter: ResolvedDebugAdapter;
    sessionName: string;
    programPath: string;
    dirPath: string;
    compiler: string;
    configuredDebuggerPath: string;
    stopAtEntry: boolean;
    platform: NodeJS.Platform;
    fileExists?: (filePath: string) => boolean;
}

function defaultFileExists(filePath: string): boolean {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
}

/**
 * Splits a compiler flags string into CLI arguments while respecting single and double quotes.
 */
export function splitCompilerFlags(flags: string): string[] {
    const result: string[] = [];
    let current = '';
    let quote: '"' | "'" | null = null;
    let hasToken = false;

    for (let i = 0; i < flags.length; i++) {
        const ch = flags[i];

        if (quote) {
            if (quote === '"' && ch === '\\' && i + 1 < flags.length && flags[i + 1] === '"') {
                current += '"';
                i++;
                hasToken = true;
                continue;
            }
            if (ch === quote) {
                quote = null;
                continue;
            }
            current += ch;
            hasToken = true;
            continue;
        }

        if (ch === '"' || ch === "'") {
            quote = ch;
            hasToken = true;
            continue;
        }

        if (/\s/.test(ch)) {
            if (hasToken) {
                result.push(current);
                current = '';
                hasToken = false;
            }
            continue;
        }

        current += ch;
        hasToken = true;
    }

    if (hasToken) {
        result.push(current);
    }

    return result;
}

/**
 * Collects source filenames to compile for either single-file or folder mode.
 */
export function collectCompileTargets(
    dirPath: string,
    mode: CompileMode,
    fileName: string,
    language: SupportedLanguage
): string[] {
    if (mode === 'activeFile') {
        return [fileName];
    }

    const expectedExt = language === 'c' ? '.c' : '.cpp';
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    return entries
        .filter(entry => entry.isFile() && path.extname(entry.name).toLowerCase() === expectedExt)
        .map(entry => entry.name)
        .sort((a, b) => a.localeCompare(b));
}

/**
 * Builds compiler arguments for debug compilation, placing debug flags after compilerFlags
 * so `-g -O0` overrides release optimization flags such as `-O2`.
 */
export function buildDebugCompileArgs(
    compilerFlags: string,
    debugFlags: string,
    targetFiles: string[],
    outputBinary: string
): string[] {
    return [
        ...splitCompilerFlags(compilerFlags),
        ...splitCompilerFlags(debugFlags),
        ...targetFiles,
        '-o',
        outputBinary,
    ];
}

/**
 * Resolves the debugger executable path for `cppdbg` based on platform and compiler location.
 */
export function resolveDebuggerPath(
    compiler: string,
    configuredDebuggerPath: string,
    platform: NodeJS.Platform,
    fileExists: (filePath: string) => boolean = defaultFileExists
): string | undefined {
    const trimmedConfigured = configuredDebuggerPath.trim();
    if (trimmedConfigured) {
        return trimmedConfigured;
    }

    if (platform === 'darwin') {
        // Leave undefined on macOS so Microsoft C/C++ uses its bundled lldb-mi.
        return undefined;
    }

    const gdbName = platform === 'win32' ? 'gdb.exe' : 'gdb';
    if (compiler.includes('/') || compiler.includes('\\')) {
        const siblingGdb = path.join(path.dirname(compiler), gdbName);
        if (fileExists(siblingGdb)) {
            return siblingGdb;
        }
    }

    return gdbName;
}

/**
 * Selects an available C/C++ debug adapter extension based on user preference and platform.
 */
export function selectDebugAdapter(
    preference: string | undefined,
    installedExtensions: readonly string[],
    platform: NodeJS.Platform
): ResolvedDebugAdapter | undefined {
    const installed = new Set(installedExtensions.map(id => id.toLowerCase()));
    const hasCpptools = installed.has('ms-vscode.cpptools');
    const hasCodeLldb = installed.has('vadimcn.vscode-lldb');
    const hasWebfreak = installed.has('webfreak.debug');

    if (preference === 'cppdbg') {
        return hasCpptools ? 'cppdbg' : undefined;
    }
    if (preference === 'lldb') {
        return hasCodeLldb ? 'codelldb' : undefined;
    }

    if (platform === 'darwin') {
        if (hasCodeLldb) {
            return 'codelldb';
        }
        if (hasCpptools) {
            return 'cppdbg';
        }
        if (hasWebfreak) {
            return 'webfreak-lldb';
        }
        return undefined;
    }

    if (hasCpptools) {
        return 'cppdbg';
    }
    if (hasCodeLldb) {
        return 'codelldb';
    }
    if (hasWebfreak) {
        return 'webfreak-gdb';
    }
    return undefined;
}

/**
 * Builds a VS Code DebugConfiguration object for the selected native C/C++ debug adapter.
 */
export function buildDebugConfiguration(options: DebugConfigOptions): Record<string, unknown> {
    if (options.adapter === 'cppdbg') {
        const trimmedDebuggerPath = options.configuredDebuggerPath.trim();
        const isExplicitGdb = path.basename(trimmedDebuggerPath).toLowerCase().includes('gdb');
        const miMode = options.platform === 'darwin' && !isExplicitGdb ? 'lldb' : 'gdb';
        const miDebuggerPath = resolveDebuggerPath(
            options.compiler,
            options.configuredDebuggerPath,
            options.platform,
            options.fileExists
        );

        const config: Record<string, unknown> = {
            name: options.sessionName,
            type: 'cppdbg',
            request: 'launch',
            program: options.programPath,
            args: [],
            stopAtEntry: options.stopAtEntry,
            cwd: options.dirPath,
            environment: [],
            externalConsole: false,
            MIMode: miMode,
        };

        if (miDebuggerPath) {
            config.miDebuggerPath = miDebuggerPath;
        }
        if (miMode === 'gdb') {
            config.setupCommands = [
                {
                    description: 'Enable pretty-printing for gdb',
                    text: '-enable-pretty-printing',
                    ignoreFailures: true,
                },
            ];
        }
        return config;
    }

    if (options.adapter === 'codelldb') {
        return {
            name: options.sessionName,
            type: 'lldb',
            request: 'launch',
            program: options.programPath,
            args: [],
            cwd: options.dirPath,
            stopOnEntry: options.stopAtEntry,
            terminal: 'integrated',
        };
    }

    const webfreakConfig: Record<string, unknown> = {
        name: options.sessionName,
        type: options.adapter === 'webfreak-lldb' ? 'lldb-mi' : 'gdb',
        request: 'launch',
        target: options.programPath,
        cwd: options.dirPath,
        valuesFormatting: 'parseText',
    };
    const trimmedDebuggerPath = options.configuredDebuggerPath.trim();
    if (trimmedDebuggerPath) {
        if (options.adapter === 'webfreak-lldb') {
            webfreakConfig.lldbmipath = trimmedDebuggerPath;
        } else {
            webfreakConfig.gdbpath = trimmedDebuggerPath;
        }
    }
    return webfreakConfig;
}

function normalizePath(filePath: string, platform: NodeJS.Platform): string {
    const resolved = path.resolve(filePath);
    return platform === 'win32' ? resolved.toLowerCase() : resolved;
}

/**
 * Checks whether at least one enabled breakpoint targets the file or folder being debugged.
 */
export function hasRelevantBreakpoint(
    breakpoints: readonly BreakpointDescriptor[],
    mode: CompileMode,
    filePath: string,
    dirPath: string,
    platform: NodeJS.Platform
): boolean {
    const normalizedTargetFile = normalizePath(filePath, platform);
    const normalizedTargetDir = normalizePath(dirPath, platform);

    for (const bp of breakpoints) {
        if (!bp.enabled) {
            continue;
        }
        if (bp.isFunction) {
            return true;
        }
        if (!bp.filePath) {
            continue;
        }
        if (mode === 'activeFile') {
            if (normalizePath(bp.filePath, platform) === normalizedTargetFile) {
                return true;
            }
        } else {
            if (normalizePath(path.dirname(bp.filePath), platform) === normalizedTargetDir) {
                return true;
            }
        }
    }

    return false;
}
