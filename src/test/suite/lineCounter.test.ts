import * as assert from 'assert';
import { LineCounterService } from '../../core/lineCounter';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

suite('LineCounterService Test Suite', () => {
    let lineCounter: LineCounterService;
    let tempDir: string;

    suiteSetup(() => {
        lineCounter = new LineCounterService();
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'codematrix-test-'));
    });

    suiteTeardown(() => {
        fs.rmSync(tempDir, { recursive: true, force: true });
    });

    test('should correctly count TypeScript file', async () => {
        const content = `
import * as vscode from 'vscode';

// This is a comment
export function activate(context: vscode.ExtensionContext) {
    console.log('Hello');
}
/* Block comment
   continued */
`;
        // Lines:
        // 1. (blank)
        // 2. import ...
        // 3. (blank)
        // 4. // ...
        // 5. export ...
        // 6. console ...
        // 7. }
        // 8. /* ...
        // 9. ... */
        // 10. (blank)
        const filePath = path.join(tempDir, 'test.ts');
        fs.writeFileSync(filePath, content);

        const stats = await lineCounter.countFile(filePath);
        assert.strictEqual(stats.language, 'TypeScript');
        assert.strictEqual(stats.lines, 10); 
        assert.strictEqual(stats.comments, 3); // //, /*, */
        assert.strictEqual(stats.blanks, 3); // 1, 3, 10
        assert.strictEqual(stats.code, 4); 
    });

    test('should correctly count Python file', async () => {
        const content = `
def hello():
    # This is a comment
    print("Hello")
    
    """
    Docstring
    """
    return True
`;
        // Lines:
        // 1. (blank)
        // 2. def ...
        // 3. # ...
        // 4. print ...
        // 5. (blank)
        // 6. """
        // 7. Docstring
        // 8. """
        // 9. return ...
        // 10. (blank)
        const filePath = path.join(tempDir, 'test.py');
        fs.writeFileSync(filePath, content);

        const stats = await lineCounter.countFile(filePath);
        assert.strictEqual(stats.language, 'Python');
        assert.strictEqual(stats.lines, 10);
        assert.strictEqual(stats.comments, 4); // #, """, Docstring, """
        assert.strictEqual(stats.blanks, 3); // 1, 5, 10
        assert.strictEqual(stats.code, 3); 
    });
});
