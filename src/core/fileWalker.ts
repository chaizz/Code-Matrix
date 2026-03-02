import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import ignore from 'ignore';
import { glob } from 'glob';

export class FileWalker {
    private excludePatterns: string[];
    private includePatterns: string;
    private useGitignore: boolean;

    constructor() {
        const config = vscode.workspace.getConfiguration('codeMatrix');
        this.excludePatterns = config.get<string[]>('excludes', []);
        this.includePatterns = config.get<string>('includes', '**/*');
        this.useGitignore = config.get<boolean>('useGitignore', true);
    }

    public async walk(workspaceFolder: string): Promise<string[]> {
        const ig = ignore();
        
        if (this.useGitignore) {
            const gitignorePath = path.join(workspaceFolder, '.gitignore');
            if (fs.existsSync(gitignorePath)) {
                ig.add(fs.readFileSync(gitignorePath).toString());
            }
        }

        // Add user configured excludes to ignore instance
        ig.add(this.excludePatterns);

        // Glob options
        const options = {
            cwd: workspaceFolder,
            ignore: this.excludePatterns, // Glob also needs basic excludes to avoid traversing deep node_modules
            nodir: true,
            absolute: true,
            dot: true
        };

        try {
            const files = await glob(this.includePatterns, options);
            
            // Filter files using 'ignore' library for .gitignore support
            // We need to pass relative paths to 'ignore'
            return files.filter(file => {
                const relativePath = path.relative(workspaceFolder, file);
                return !ig.ignores(relativePath);
            });
        } catch (error) {
            console.error('Error walking files:', error);
            return [];
        }
    }
}
