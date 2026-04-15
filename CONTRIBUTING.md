# 🛠️ Contributing to DevPulse Companion

First off, thanks for taking the time to contribute! This project aims to make multi-agent development a visual and seamless experience.

## 🏗️ Project Structure

The project is split into two main parts:
1.  **Extension Logic (`/src`):** The VS Code extension backend, handling file system access, LLM communications, and command registration.
2.  **Webview Visualization (`/agent-visualizer`):** A React-based frontend built with **React Flow** that renders the agent graph and handles user interaction.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [Visual Studio Code](https://code.visualstudio.com/)

### Setup Instructions
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/devfatih/devpulse-companion.git
    cd devpulse-companion
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    cd agent-visualizer
    npm install
    cd ..
    ```

3.  **Run in Development Mode:**
    - Open the project in VS Code.
    - Press `F5` to start a new VS Code window with the extension loaded.
    - To see changes in the webview, ensure you rebuild it:
      ```bash
      cd agent-visualizer
      npm run build
      ```

## 🗺️ Future Roadmap (Ideas for Contributors)

If you're looking for ways to improve DevPulse Companion, here are some high-priority ideas:

- [ ] **Custom LLM Config:** Allow users to set their own API keys and endpoints via VS Code settings (currently hardcoded to local).
- [ ] **Agent Persistence:** Save and load your Studio Mode agent configurations as `.json` files.
- [ ] **Custom Avatars:** Allow users to upload or select custom icons for specific agent roles.
- [ ] **Multi-File Context:** Improve the LLM's ability to "see" existing files in the workspace more effectively.
- [ ] **Real-time Logs:** Add a dedicated "Log View" within the webview to see raw LLM stream data.
- [ ] **Performance:** Optimize React Flow rendering for extremely large agent networks (50+ agents).

## 🛠️ Testing
Currently, we use the standard VS Code test runner. You can run tests via the "Run and Debug" side bar or by running:
```bash
npm test
```

## 📜 License
By contributing, you agree that your contributions will be licensed under its [MIT License](./LICENSE).
