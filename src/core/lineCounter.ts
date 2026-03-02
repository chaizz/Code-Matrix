import * as fs from 'fs';
import * as readline from 'readline';
import { FileStats } from './types';
import * as path from 'path';

interface LanguageConfig {
    lineComment?: string[];
    blockComment?: [string, string][];
}

export class LineCounterService {
    private languageConfigs: Map<string, LanguageConfig> = new Map([
        ['TypeScript', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['JavaScript', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['Python', { lineComment: ['#'], blockComment: [['"""', '"""'], ["'''", "'''"]] }],
        ['Java', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['C++', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['C', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['Go', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['Rust', { lineComment: ['//'], blockComment: [['/*', '*/']] }],
        ['HTML', { lineComment: ['<!--'], blockComment: [['<!--', '-->']] }],
        ['CSS', { lineComment: [], blockComment: [['/*', '*/']] }],
        ['JSON', { lineComment: [], blockComment: [] }],
        ['Markdown', { lineComment: [], blockComment: [['<!--', '-->']] }],
        ['Shell Script', { lineComment: ['#'], blockComment: [] }]
    ]);

    private extensionMap: Map<string, string> = new Map([
        ['.ts', 'TypeScript'],
        ['.tsx', 'TypeScript'],
        ['.js', 'JavaScript'],
        ['.jsx', 'JavaScript'],
        ['.py', 'Python'],
        ['.java', 'Java'],
        ['.cpp', 'C++'],
        ['.c', 'C'],
        ['.h', 'C++'],
        ['.go', 'Go'],
        ['.rs', 'Rust'],
        ['.html', 'HTML'],
        ['.css', 'CSS'],
        ['.json', 'JSON'],
        ['.md', 'Markdown'],
        ['.sh', 'Shell Script']
    ]);

    public getLanguage(filePath: string): string {
        const ext = path.extname(filePath).toLowerCase();
        return this.extensionMap.get(ext) || 'Unknown';
    }

    public countText(text: string, language: string): FileStats {
        const config = this.languageConfigs.get(language);
        const stats: FileStats = {
            path: '',
            language: language,
            lines: 0,
            code: 0,
            comments: 0,
            blanks: 0
        };

        const lines = text.split(/\r?\n/);
        stats.lines = lines.length;

        if (!config) {
            stats.blanks = lines.filter(line => line.trim().length === 0).length;
            stats.code = stats.lines - stats.blanks;
            return stats;
        }

        let inBlockComment = false;
        let currentBlockEnd: string | null = null;

        for (const line of lines) {
            this.processLine(line, config, stats, { inBlockComment, currentBlockEnd }, (newState) => {
                inBlockComment = newState.inBlockComment;
                currentBlockEnd = newState.currentBlockEnd;
            });
        }
        
        return stats;
    }

    public async countFile(filePath: string): Promise<FileStats> {
        const language = this.getLanguage(filePath);
        const config = this.languageConfigs.get(language);

        const stats: FileStats = {
            path: filePath,
            language: language,
            lines: 0,
            code: 0,
            comments: 0,
            blanks: 0
        };

        if (!config) {
            const content = fs.readFileSync(filePath, 'utf-8');
            const lines = content.split(/\r?\n/);
            stats.lines = lines.length;
            stats.blanks = lines.filter(line => line.trim().length === 0).length;
            stats.code = stats.lines - stats.blanks;
            return stats;
        }

        const fileStream = fs.createReadStream(filePath);
        const rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });

        let inBlockComment = false;
        let currentBlockEnd: string | null = null;

        for await (const line of rl) {
            stats.lines++;
            this.processLine(line, config, stats, { inBlockComment, currentBlockEnd }, (newState) => {
                inBlockComment = newState.inBlockComment;
                currentBlockEnd = newState.currentBlockEnd;
            });
        }

        return stats;
    }

    private processLine(
        line: string, 
        config: LanguageConfig, 
        stats: FileStats, 
        state: { inBlockComment: boolean; currentBlockEnd: string | null },
        updateState: (newState: { inBlockComment: boolean; currentBlockEnd: string | null }) => void
    ) {
        const trimmedLine = line.trim();

        if (trimmedLine.length === 0) {
            stats.blanks++;
            return;
        }

        if (state.inBlockComment) {
            stats.comments++;
            if (state.currentBlockEnd && trimmedLine.includes(state.currentBlockEnd)) {
                updateState({ inBlockComment: false, currentBlockEnd: null });
            }
            return;
        }

        // Check for line comments
        let isLineComment = false;
        if (config.lineComment) {
            for (const start of config.lineComment) {
                if (trimmedLine.startsWith(start)) {
                    stats.comments++;
                    isLineComment = true;
                    break;
                }
            }
        }
        if (isLineComment) return;

        // Check for block comment start
        let isBlockStart = false;
        if (config.blockComment) {
            for (const [start, end] of config.blockComment) {
                if (trimmedLine.startsWith(start)) {
                    stats.comments++;
                    isBlockStart = true;
                    const remaining = trimmedLine.substring(start.length);
                    if (!remaining.includes(end)) {
                        updateState({ inBlockComment: true, currentBlockEnd: end });
                    }
                    break;
                }
            }
        }
        if (isBlockStart) return;

        stats.code++;
    }
}
