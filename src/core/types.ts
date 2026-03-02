export interface CodeStats {
    files: number;
    lines: number;
    code: number;
    comments: number;
    blanks: number;
    languages: Map<string, LanguageStats>;
}

export interface LanguageStats {
    files: number;
    lines: number;
    code: number;
    comments: number;
    blanks: number;
}

export interface FileStats {
    path: string;
    language: string;
    lines: number;
    code: number;
    comments: number;
    blanks: number;
}
