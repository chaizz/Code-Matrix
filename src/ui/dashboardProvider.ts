import * as vscode from 'vscode';
import { FileWalker } from '../core/fileWalker';
import { LineCounterService } from '../core/lineCounter';
import { CodeStats, LanguageStats } from '../core/types';

export class DashboardProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'codeMatrix.dashboard';

    private _view?: vscode.WebviewView;

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly _fileWalker: FileWalker,
        private readonly _lineCounter: LineCounterService
    ) {}

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                this._extensionUri
            ]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'refresh':
                    await this.refreshStats();
                    break;
                case 'exportMarkdown':
                    await this.exportMarkdown(data.data);
                    break;
                case 'exportCSV':
                    await this.exportCSV(data.data);
                    break;
            }
        });
    }

    private async exportMarkdown(data: any) {
        if (!data) return;
        const content = `# Code Matrix Report

**Date**: ${new Date().toLocaleString()}

## Summary
- **Files**: ${data.files}
- **Lines**: ${data.lines}
- **Code**: ${data.code}
- **Comments**: ${data.comments}
- **Blanks**: ${data.blanks}

## Language Breakdown
| Language | Files | Code | Comments | Blanks | Total |
| :--- | :---: | :---: | :---: | :---: | :---: |
${data.languages.sort((a: any, b: any) => b.code - a.code).map((l: any) => `| ${l.name} | ${l.files} | ${l.code} | ${l.comments} | ${l.blanks} | ${l.lines} |`).join('\n')}
`;

        const uri = await vscode.window.showSaveDialog({
            filters: { 'Markdown': ['md'] },
            defaultUri: vscode.Uri.file('code-matrix-report.md')
        });

        if (uri) {
            await vscode.workspace.fs.writeFile(uri, Buffer.from(content));
            vscode.window.showInformationMessage(`Report exported to ${uri.fsPath}`);
        }
    }

    private async exportCSV(data: any) {
        if (!data) return;
        let content = 'Language,Files,Code,Comments,Blanks,Total\n';
        content += data.languages.sort((a: any, b: any) => b.code - a.code).map((l: any) => 
            `${l.name},${l.files},${l.code},${l.comments},${l.blanks},${l.lines}`
        ).join('\n');
        
        // Append summary row
        content += `\nSummary,${data.files},${data.code},${data.comments},${data.blanks},${data.lines}`;

        const uri = await vscode.window.showSaveDialog({
            filters: { 'CSV': ['csv'] },
            defaultUri: vscode.Uri.file('code-matrix-report.csv')
        });

        if (uri) {
            await vscode.workspace.fs.writeFile(uri, Buffer.from(content));
            vscode.window.showInformationMessage(`Report exported to ${uri.fsPath}`);
        }
    }

    public async refreshStats() {
        if (!this._view) {
            return;
        }

        const folders = vscode.workspace.workspaceFolders;
        if (!folders) {
            this._view.webview.postMessage({ type: 'error', message: 'No workspace open' });
            return;
        }

        this._view.webview.postMessage({ type: 'loading' });

        const stats: CodeStats = {
            files: 0,
            lines: 0,
            code: 0,
            comments: 0,
            blanks: 0,
            languages: new Map<string, LanguageStats>()
        };

        try {
            const allFiles: string[] = [];
            for (const folder of folders) {
                const files = await this._fileWalker.walk(folder.uri.fsPath);
                allFiles.push(...files);
            }

            for (const file of allFiles) {
                const fileStats = await this._lineCounter.countFile(file);
                
                stats.files++;
                stats.lines += fileStats.lines;
                stats.code += fileStats.code;
                stats.comments += fileStats.comments;
                stats.blanks += fileStats.blanks;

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
            }

            // Convert Map to array for JSON serialization
            const languagesArray = Array.from(stats.languages.entries()).map(([name, s]) => ({
                name,
                ...s
            }));

            this._view.webview.postMessage({ 
                type: 'stats', 
                data: {
                    ...stats,
                    languages: languagesArray
                } 
            });

        } catch (error: any) {
            this._view.webview.postMessage({ type: 'error', message: error.message });
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'dist', 'style.css')); // Optional if we extract css

        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Code Matrix Dashboard</title>
                <style>
                    body { padding: 0; margin: 0; }
                </style>
            </head>
            <body>
                <div id="root"></div>
                <script src="${scriptUri}"></script>
            </body>
            </html>`;
    }
}
