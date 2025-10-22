import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    'angularImportOrganizer.sortImports',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showWarningMessage('No hay un archivo abierto.');
        return;
      }

      const document = editor.document;
      if (!document.fileName.endsWith('.ts')) {
        vscode.window.showWarningMessage('Este comando solo funciona con archivos TypeScript.');
        return;
      }

      const text = document.getText();
      const importRegex = /^import\s.+from\s.+;$/gm;
      const imports = text.match(importRegex);

      if (!imports) {
        vscode.window.showInformationMessage('No se encontraron imports en este archivo.');
        return;
      }

      // Clasificamos imports
      const angularImports = imports.filter(i => i.includes('@angular/'));
      const thirdPartyImports = imports.filter(
        i => !i.includes('@angular/') && i.includes('from \'@')
      );
      const relativeImports = imports.filter(i => i.includes('./') || i.includes('../'));

      // Ordenamos alfabéticamente cada grupo
      const sort = (arr: string[]) => arr.sort((a, b) => a.localeCompare(b));
      const sortedImports = [
        ...sort(angularImports),
        '',
        ...sort(thirdPartyImports),
        '',
        ...sort(relativeImports)
      ].join('\n');

      // Reemplazamos el bloque de imports en el texto original
      const newText = text.replace(importRegex, '').trimStart();
      const finalText = sortedImports + '\n\n' + newText;

      const fullRange = new vscode.Range(
        document.positionAt(0),
        document.positionAt(text.length)
      );

      await editor.edit(editBuilder => {
        editBuilder.replace(fullRange, finalText);
      });

      vscode.window.showInformationMessage('✨ Imports ordenados correctamente.');
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
