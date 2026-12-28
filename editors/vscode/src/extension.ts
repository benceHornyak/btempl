import * as cp from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  TransportKind,
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;

function getConfig() {
  const config = vscode.workspace.getConfiguration('btempl');
  return {
    btemplPath: config.get<string>('path', 'btempl'),
    bloodCmd: config.get<string>('bloodCmd', 'blood'),
    lspEnable: config.get<boolean>('lsp.enable', true),
  };
}

function formatWithBtempl(
  btemplPath: string,
  document: vscode.TextDocument
): Promise<string> {
  return new Promise((resolve, reject) => {
    let targetPath = document.fileName;
    let tempFilePath: string | undefined;

    if (document.isUntitled || document.isDirty) {
      const tmpDir = os.tmpdir();
      const baseName = document.isUntitled
        ? 'untitled.btempl'
        : path.basename(document.fileName);
      tempFilePath = path.join(
        tmpDir,
        `btempl-fmt-${process.pid}-${Date.now()}-${baseName}`
      );
      try {
        fs.writeFileSync(tempFilePath, document.getText(), 'utf8');
        targetPath = tempFilePath;
      } catch (err) {
        reject(err);
        return;
      }
    }

    const cleanup = () => {
      if (tempFilePath) {
        try {
          fs.unlinkSync(tempFilePath);
        } catch {
          // Ignore temporary file cleanup errors.
        }
      }
    };

    const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
    const cwd = workspaceFolder
      ? workspaceFolder.uri.fsPath
      : document.isUntitled
        ? undefined
        : path.dirname(document.fileName);

    cp.execFile(
      btemplPath,
      ['fmt', '--stdout', targetPath],
      { cwd, maxBuffer: 10 * 1024 * 1024 },
      (error, stdout, stderr) => {
        cleanup();
        if (error) {
          const message = stderr.trim() || error.message;
          reject(new Error(`btempl fmt failed: ${message}`));
          return;
        }
        resolve(stdout);
      }
    );
  });
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const { btemplPath, bloodCmd, lspEnable } = getConfig();

  const formatter = vscode.languages.registerDocumentFormattingEditProvider(
    { language: 'btempl' },
    {
      async provideDocumentFormattingEdits(
        document: vscode.TextDocument
      ): Promise<vscode.TextEdit[]> {
        const currentConfig = getConfig();
        try {
          const formatted = await formatWithBtempl(
            currentConfig.btemplPath,
            document
          );
          if (formatted === document.getText()) {
            return [];
          }
          const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(document.getText().length)
          );
          return [vscode.TextEdit.replace(fullRange, formatted)];
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(msg);
          return [];
        }
      },
    }
  );
  context.subscriptions.push(formatter);

  if (!lspEnable) {
    return;
  }

  const serverOptions: ServerOptions = {
    command: btemplPath,
    args: ['lsp', `--blood-cmd=${bloodCmd}`],
    transport: TransportKind.stdio,
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: 'file', language: 'btempl' }],
  };

  client = new LanguageClient(
    'btempl',
    'btempl Language Server',
    serverOptions,
    clientOptions
  );

  await client.start();
}

export async function deactivate(): Promise<void> {
  if (client) {
    const activeClient = client;
    client = undefined;
    await activeClient.stop();
  }
}
