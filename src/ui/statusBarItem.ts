import * as vscode from 'vscode';
import { LineCounterService } from '../core/lineCounter';
import { FileStats } from '../core/types';

export class CodeMatrixStatusBar {
    private statusBarItem: vscode.StatusBarItem;
    private lineCounter: LineCounterService;
    private disposables: vscode.Disposable[] = [];

    constructor(lineCounter: LineCounterService) {
        this.lineCounter = lineCounter;
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.command = 'codeMatrix.countActiveFile';
        this.disposables.push(this.statusBarItem);

        // Register event listeners
        this.disposables.push(vscode.window.onDidChangeActiveTextEditor(() => this.updateStatusBar()));
        this.disposables.push(vscode.workspace.onDidSaveTextDocument(() => this.updateStatusBar()));
        this.disposables.push(vscode.workspace.onDidChangeTextDocument(e => {
             if (e.document === vscode.window.activeTextEditor?.document) {
                 // Optional: debounce this if performance is an issue
                 this.updateStatusBar();
             }
        }));

        this.updateStatusBar();
    }

    public async updateStatusBar() {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            this.statusBarItem.hide();
            return;
        }

        const doc = editor.document;
        // Allow untitled files to be counted too
        if (doc.uri.scheme !== 'file' && doc.uri.scheme !== 'untitled') {
            this.statusBarItem.hide();
            return;
        }

        try {
            const text = doc.getText();
            // Use languageId from document, but map it to our internal language names if needed
            // Or let LineCounterService handle mapping from ext or ID.
            // Our LineCounterService currently uses file extension. 
            // We should improve getLanguage to accept languageId or fallback to ext.
            // For now, let's just pass the filename (mock one for untitled) or use languageId mapping.
            
            // Hack: LineCounterService relies on extension. 
            // Let's rely on extension for now.
            
            const stats = this.lineCounter.countText(text, this.lineCounter.getLanguage(doc.fileName));
            
            this.statusBarItem.text = `$(file-code) ${stats.lines} lines`;
            this.statusBarItem.tooltip = `Code Matrix:\nCode: ${stats.code}\nComments: ${stats.comments}\nBlanks: ${stats.blanks}\nTotal: ${stats.lines}`;
            this.statusBarItem.show();

        } catch (error) {
            console.error(error);
            this.statusBarItem.hide();
        }
    }

    public dispose() {
        this.disposables.forEach(d => d.dispose());
    }
}
