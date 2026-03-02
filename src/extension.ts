import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "code-matrix" is now active!');

	let disposableWorkspace = vscode.commands.registerCommand('codeMatrix.countWorkspace', () => {
		vscode.window.showInformationMessage('Code Matrix: Workspace counting not implemented yet.');
	});

	let disposableFile = vscode.commands.registerCommand('codeMatrix.countActiveFile', () => {
		vscode.window.showInformationMessage('Code Matrix: File counting not implemented yet.');
	});

	context.subscriptions.push(disposableWorkspace);
	context.subscriptions.push(disposableFile);
}

export function deactivate() {}
