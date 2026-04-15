import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Agent Companions V2 Test Suite', () => {
	vscode.window.showInformationMessage('Starting Agent Companions System Tests...');

	test('Extension Context Availability', () => {
		// Minimum system health check asserting VS Code API is exposed properly
		assert.strictEqual(typeof vscode.workspace, 'object', 'Workspace API should be available');
		assert.strictEqual(typeof vscode.window, 'object', 'Window API should be available');
	});
});
