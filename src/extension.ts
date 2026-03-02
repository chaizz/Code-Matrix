import * as vscode from 'vscode';
import { LineCounterService } from './core/lineCounter';
import { FileWalker } from './core/fileWalker';
import { CodeMatrixStatusBar } from './ui/statusBarItem';
import { DashboardProvider } from './ui/dashboardProvider';
import { CodeStats, LanguageStats, FileStats } from './core/types';
import * as path from 'path';

let outputChannel: vscode.OutputChannel;

export function activate(context: vscode.ExtensionContext) {
    console.log('Code Matrix is now active!');

    outputChannel = vscode.window.createOutputChannel('Code Matrix');
    context.subscriptions.push(outputChannel);

    const lineCounter = new LineCounterService();
    const fileWalker = new FileWalker();
    const statusBar = new CodeMatrixStatusBar(lineCounter);
    context.subscriptions.push(statusBar);

    const dashboardProvider = new DashboardProvider(context.extensionUri, fileWalker, lineCounter);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(DashboardProvider.viewType, dashboardProvider)
    );

    let disposableWorkspace = vscode.commands.registerCommand('codeMatrix.countWorkspace', async () => {
        const folders = vscode.workspace.workspaceFolders;
        if (!folders) {
            vscode.window.showInformationMessage('No workspace open.');
            return;
        }

        outputChannel.show();
        outputChannel.clear();
        outputChannel.appendLine('Code Matrix: Starting workspace scan...');

        const stats: CodeStats = {
            files: 0,
            lines: 0,
            code: 0,
            comments: 0,
            blanks: 0,
            languages: new Map<string, LanguageStats>()
        };

        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Code Matrix: Counting lines...",
            cancellable: true
        }, async (progress, token) => {
            const allFiles: string[] = [];
            for (const folder of folders) {
                const files = await fileWalker.walk(folder.uri.fsPath);
                allFiles.push(...files);
            }

            // Parallel processing with limit (e.g., 50 files at a time)
            const CONCURRENCY_LIMIT = 50;
            const totalFiles = allFiles.length;
            let processed = 0;
            const increment = 100 / totalFiles;

            for (let i = 0; i < allFiles.length; i += CONCURRENCY_LIMIT) {
                if (token.isCancellationRequested) {
                    outputChannel.appendLine('Scan cancelled.');
                    break;
                }

                const chunk = allFiles.slice(i, i + CONCURRENCY_LIMIT);
                await Promise.all(chunk.map(async (file) => {
                    try {
                        const fileStats = await lineCounter.countFile(file);
                        
                        // Aggregate stats (thread safe in JS event loop)
                        stats.files++;
                        stats.lines += fileStats.lines;
                        stats.code += fileStats.code;
                        stats.comments += fileStats.comments;
                        stats.blanks += fileStats.blanks;

                        // Language stats
                        let langStats = stats.languages.get(fileStats.language);
                        if (!langStats) {
                            langStats = { files: 0, lines: 0, code: 0, comments: 0, blanks: 0 };
                            stats.languages.set(fileStats.language, langStats);
                        }
                        langStats.files++;
                        langStats.lines += fileStats.lines;
                        langStats.code += fileStats.code;
                        langStats.comments += fileStats.comments;
                        langStats.blanks += fileStats.blanks;

                    } catch (err) {
                        console.error(`Error counting file ${file}:`, err);
                    }
                    processed++;
                }));
                
                progress.report({ message: `${processed}/${totalFiles}`, increment: increment * chunk.length });
            }
        });

        printReport(stats);
        
        // Refresh dashboard if visible
        dashboardProvider.refreshStats();
    });

    let disposableFile = vscode.commands.registerCommand('codeMatrix.countActiveFile', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showInformationMessage('No active file.');
            return;
        }

        const doc = editor.document;
        const text = doc.getText();
        const language = lineCounter.getLanguage(doc.fileName); // Or use doc.languageId logic if implemented
        const stats = lineCounter.countText(text, language);

        const message = `File: ${path.basename(doc.fileName)} (${stats.language})\n` +
                        `Lines: ${stats.lines}\n` +
                        `Code: ${stats.code}\n` +
                        `Comments: ${stats.comments}\n` +
                        `Blanks: ${stats.blanks}`;
        
        vscode.window.showInformationMessage(message, { modal: true });
        outputChannel.show();
        outputChannel.clear();
        outputChannel.appendLine('Code Matrix: Active File Stats');
        outputChannel.appendLine('--------------------------------');
        outputChannel.appendLine(message);
    });

    context.subscriptions.push(disposableWorkspace);
    context.subscriptions.push(disposableFile);
}

function printReport(stats: CodeStats) {
    outputChannel.appendLine('');
    outputChannel.appendLine('Code Matrix Report');
    outputChannel.appendLine('==================');
    outputChannel.appendLine(`Total Files:    ${stats.files}`);
    outputChannel.appendLine(`Total Lines:    ${stats.lines}`);
    outputChannel.appendLine(`Code Lines:     ${stats.code}`);
    outputChannel.appendLine(`Comment Lines:  ${stats.comments}`);
    outputChannel.appendLine(`Blank Lines:    ${stats.blanks}`);
    outputChannel.appendLine('');
    outputChannel.appendLine('Language Breakdown:');
    outputChannel.appendLine('-------------------');
    
    // Sort by code lines descending
    const sortedLangs = Array.from(stats.languages.entries()).sort((a, b) => b[1].code - a[1].code);

    // Calculate padding
    const maxLangLen = Math.max(...sortedLangs.map(([l]) => l.length), 8);
    
    const header = `${'Language'.padEnd(maxLangLen)} | ${'Files'.padStart(6)} | ${'Code'.padStart(8)} | ${'Comment'.padStart(8)} | ${'Blank'.padStart(8)} | ${'Total'.padStart(8)}`;
    outputChannel.appendLine(header);
    outputChannel.appendLine('-'.repeat(header.length));

    for (const [lang, s] of sortedLangs) {
        const line = `${lang.padEnd(maxLangLen)} | ${s.files.toString().padStart(6)} | ${s.code.toString().padStart(8)} | ${s.comments.toString().padStart(8)} | ${s.blanks.toString().padStart(8)} | ${s.lines.toString().padStart(8)}`;
        outputChannel.appendLine(line);
    }
}

export function deactivate() {}
