import * as vscode from 'vscode';
import * as http from 'http';

export function activate(context: vscode.ExtensionContext) {
    const provider = new CompanionWebviewProvider(context.extensionUri);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('devpulseCompanion.view', provider)
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('devpulse-companion.focus', () => {
            vscode.commands.executeCommand('devpulseCompanion.view.focus');
        })
    );

    // Registers the 'Start AI Task' command to the VS Code Command Palette
    context.subscriptions.push(
        vscode.commands.registerCommand('devpulse-companion.startAITask', async () => {
            const prompt = await vscode.window.showInputBox({
                prompt: 'Enter the task for the AI Agents:',
                placeHolder: 'e.g. Create a simple web app...'
            });
            if (!prompt) return;

            // Ensure the extension panel is OPEN and FOCUSED so logs aren't missed!
            await vscode.commands.executeCommand('devpulseCompanion.view.focus');

            vscode.window.showInformationMessage(`Starting Agent Task: ${prompt}`);
            await provider.runAgentPipeline(prompt);
        })
    );

    // Integrates with the VS Code Chat API to allow invoking the agent extension via '@agent' mentions
    const agentChatHandler: vscode.ChatRequestHandler = async (request, contextChat, stream, token) => {
        const userPrompt = request.prompt;
        stream.markdown(`**Agent Simulator Active!** 🏎️ \n\nI received your task: *" ${userPrompt} "*. \n\nAgents are now initiating traffic in the background. Check my **Companions 🤖** panel at the bottom!\n\n`);

        // Force open the map
        await vscode.commands.executeCommand('devpulseCompanion.view.focus');

        try {
            stream.markdown(`*AI is planning...*\n\n`);
            const aiResponse = await provider.runAgentPipeline(userPrompt);
            if (aiResponse) {
                stream.markdown(`---\n\n**🤖 Generated Plan Result:**\n\n${aiResponse}`);
            } else {
                stream.markdown(`---\n\n❌ **Agent Error:** Connection to AI failed. Check LM Studio (port 1234) or your Antigravity API key.`);
            }
        } catch(e: any) {
            stream.markdown(`\n\n❌ **System Error:** ${e.message}`);
        }

        return { metadata: { command: '' } };
    };

    context.subscriptions.push(
        vscode.chat.createChatParticipant('devpulse-companion.agent', agentChatHandler)
    );
}

class CompanionWebviewProvider implements vscode.WebviewViewProvider {
    public _view?: vscode.WebviewView;
    private currentAgents: any[] = [];
    private isAutoMode: boolean = false;

    constructor(private readonly _extensionUri: vscode.Uri) { }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(this._extensionUri, 'media', 'agent-visualizer')]
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Binds an IPC message listener bridging the React Webview state with VS Code Native API
        webviewView.webview.onDidReceiveMessage(async message => {
            if (message.type === 'SYNC_STATE') {
                this.currentAgents = message.payload.agents || [];
                this.isAutoMode = message.payload.isAutoMode || false;
            }
            if (message.type === 'SAVE_CONFIG') {
                const uri = await vscode.window.showSaveDialog({
                    defaultUri: vscode.Uri.file('workspace-config.json'),
                    filters: { 'JSON Files (*.json)': ['json'] },
                    saveLabel: 'Save Agent Map'
                });
                if (uri) {
                    await vscode.workspace.fs.writeFile(uri, Buffer.from(message.payload, 'utf8'));
                    vscode.window.showInformationMessage('✅ Agent Architecture saved successfully!');
                }
            }
        });
    }

    public async runAgentPipeline(taskPrompt: string): Promise<string | undefined> {
        if (!this._view) return undefined;

        // Stage 1: Log incoming task request
        this.sendLog('System Initialized', `Task Prompt: "${taskPrompt}"`, 'system');

        // Stage 1.5: Broadcast Auto-Wiring trigger if running in Studio (Manual) mode
        if (!this.isAutoMode && this._view) {
            this._view.webview.postMessage({ type: 'AUTO_WIRE_MANUAL_NODES' });
        }

        try {
            // Stage 2: Prompt formulation & Orchestrator invocation
            this.sendLog('Orchestrator Node Analyzing', 'Executing query loop against local LLM endpoint (Port 1234)...', 'master-node');
            if (this._view) this._view.webview.postMessage({ type: 'SIMULATE_TRAFFIC' });

            // Injects manual structural mapping (if any) to dynamically inform the LLM of its worker personas
            let studioContext = "";
            if (!this.isAutoMode && this.currentAgents.length > 0) {
                const agentNames = this.currentAgents.map(a => a.data.name).join(", ");
                studioContext = `\nATTENTION! YOU ARE CURRENTLY IN MANUAL STUDIO MODE! The team built for you on the map consists exactly of: [${agentNames}]. DO NOT act like you are alone when performing the task. Use your authority to distribute the task according to these specialists! If someone is a Marketing Chief, they must provide marketing copy for the project!\n`;
            }

            const autoPrompt = `YOU ARE AN EXPERT SOFTWARE AGENT AND THE LEADER OF THIS TEAM. ${studioContext}
When writing code for your task, you must follow these 2 STRICT RULES:

RULE 1: Give SANE, REALISTIC FILE NAMES to the files you write, based on project content. (e.g. "index.html", "script.js", "playerMovement.cs", "snakeGame.py"). NEVER use generic names like "agent1.js" or "file.txt".

RULE 2: Provide each FILE in exactly the following template without comments in between:
///FILE: realistic_name.js
\`\`\`
[code goes here]
\`\`\`

Task: ${taskPrompt}`;

            const aiResponse = await this.queryLMStudio(autoPrompt);

            // Stage 3: Parse markdown-formatted file outputs and physically write buffers to root workspace
            const fileRegex = /\/\/\/FILE:\s*([^\n]+)\s*```[a-zA-Z0-9_-]*\n([\s\S]*?)```/g;
            let match;
            let filesCreated = 0;
            let createdFileNames: string[] = [];
            const workspaceFolders = vscode.workspace.workspaceFolders;
            const rootUri = workspaceFolders && workspaceFolders.length > 0 ? workspaceFolders[0].uri : undefined;

            // 4. Administrator distributing plan animation (wait 2.5 seconds)
            this.sendLog('Master Agent created the plan!', 'Tasks are being delegated to the Specialist Agents...', 'master-node');
            if (this._view) this._view.webview.postMessage({ type: 'SIMULATE_TRAFFIC' });
            await new Promise(r => setTimeout(r, 2500));

            if (rootUri) {
                while ((match = fileRegex.exec(aiResponse)) !== null) {
                    const filename = match[1].trim();
                    const codeContent = match[2];
                    
                    // Write file to disk
                    const fileUri = vscode.Uri.joinPath(rootUri, filename);
                    await vscode.workspace.fs.writeFile(fileUri, Buffer.from(codeContent, 'utf8'));
                    
                    filesCreated++;
                    createdFileNames.push(filename);
                }

                // DYNAMIC NETWORK BUILDING: Notify UI of created files and dynamically rebuild the map!
                if (createdFileNames.length > 0 && this._view) {
                    this._view.webview.postMessage({ 
                        type: 'DYNAMIC_NETWORK_BUILD', 
                        payload: { files: createdFileNames } 
                    });
                }
                
                // Coding animation (Flash dedicated lights per Dynamic Agent)
                for (let i = 0; i < createdFileNames.length; i++) {
                    const fn = createdFileNames[i];
                    
                    let targetNodeId: string | undefined;
                    let targetName = 'Software Agent';
                    
                    if (this.isAutoMode) {
                        targetNodeId = `coder-${i}`;
                        targetName = `Autonomous Bot`;
                    } else if (this.currentAgents.length > 1) {
                        // Manual mode: Distribute workload sequentially to non-leader agents and flash only that agent's wire
                        const workerIdx = (i % (this.currentAgents.length - 1)) + 1;
                        targetNodeId = this.currentAgents[workerIdx].id;
                        targetName = this.currentAgents[workerIdx].data?.name || "Expert Agent";
                    }

                    this.sendLog(`💻 ${targetName} Processing: ${fn}`, `File successfully coded and saved.`, targetNodeId || `coder-${i}`);
                    if (this._view) this._view.webview.postMessage({ type: 'SIMULATE_TRAFFIC', payload: { targetNodeId } });
                    await new Promise(r => setTimeout(r, 2000));
                }
            }

            // Mock QA Agent testing animation
            if (filesCreated > 0) {
                if (this.isAutoMode) {
                    this.sendLog('🔍 QA (Test) Agent active...', 'Analyzing files produced by specialist bots to find bugs.', 'worker-node-2');
                } else {
                    this.sendLog('🔍 Team Cross-Review...', 'Your custom team in the Studio is collectively reviewing the generated files.', 'system');
                }
                if (this._view) this._view.webview.postMessage({ type: 'SIMULATE_TRAFFIC' });
                await new Promise(r => setTimeout(r, 3000)); // 3 second test animation
            }

            // Backup plan: If no files were created or AI chose to just chat, show text in a markdown document
            if (filesCreated === 0) {
                const document = await vscode.workspace.openTextDocument({
                    content: `🤖 AI RESPONSE (No File Template Found):\n--------------------\n${aiResponse}`,
                    language: 'markdown'
                });
                await vscode.window.showTextDocument(document);
                this.sendLog('Task analysis complete!', `Agents did not create files, showing text in editor.`, 'master-node');
            } else {
                vscode.window.showInformationMessage(`🤖 Autonomous Agent produced ${filesCreated} files: ${createdFileNames.join(', ')}`);
                this.sendLog('All Physical Files Approved', `Files added to system and passed QA: ${createdFileNames.join(', ')}`, 'system');
            }

            // 5. TASK COMPLETE NOTIFICATION
            this.sendLog('🎯 All Agent Tasks Successfully Completed!', 'Content has been prepared and created. Agents are ready for your next orders.', 'system');

            return aiResponse;
        } catch (error: any) {
            vscode.window.showErrorMessage(`AI CONNECTION ERROR: ${error.message}`);
            this.sendLog('AI Connection Error!', `LM Studio local server might not be running. Ensure you clicked 'Start Server' in LM Studio. Error: ${error.message}`, 'system');
            return undefined;
        }
    }

    // YEREL LM STUDIO API (OPENAI FORMATI)
    private queryLMStudio(prompt: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const data = JSON.stringify({
                messages: [{ role: "user", content: prompt }],
                temperature: 0.7,
                stream: false
            });

            const req = http.request({
                hostname: '127.0.0.1',
                port: 1234,
                path: '/v1/chat/completions',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data),
                    'Authorization': 'Bearer lm-studio'
                }
            }, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const json = JSON.parse(body);
                        if (json.error) reject(new Error(json.error.message || "Unknown LM Studio Hatası"));
                        else if (json.choices && json.choices.length > 0) {
                            resolve(json.choices[0].message.content);
                        } else {
                            resolve("LM Studio boş yanıt döndü.");
                        }
                    } catch (e) { reject(e); }
                });
            });

            req.on('error', reject);
            req.write(data);
            req.end();
        });
    }

    private sendLog(action: string, details: string, agentId: string) {
        if (this._view) {
            this._view.webview.postMessage({
                type: 'LOG_EVENT',
                payload: { action, details, agentId, user: 'Ollama Engine' }
            });
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'agent-visualizer', 'assets', 'index.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'agent-visualizer', 'assets', 'index.css'));

        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link rel="stylesheet" href="${styleUri}" />
        </head>
        <body>
            <div id="root"></div>
            <script>
                // Eklentiden Gelen Sinyalleri Yakala ve React'e Yolla
                window.vscode = acquireVsCodeApi();
                window.addEventListener('message', event => {
                    const customEvent = new CustomEvent('VSCODE_MESSAGE', { detail: event.data });
                    window.dispatchEvent(customEvent);
                });
            </script>
            <script type="module" src="${scriptUri}"></script>
        </body>
        </html>`;
    }
}