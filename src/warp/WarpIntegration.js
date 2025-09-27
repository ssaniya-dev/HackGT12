import fs from 'fs-extra';
import path from 'path';
import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class WarpIntegration {
  constructor() {
    this.warpConfigPath = this.getWarpConfigPath();
    this.commandsPath = path.join(this.warpConfigPath, 'commands');
  }

  getWarpConfigPath() {
    const homeDir = os.homedir();
    const possiblePaths = [
      path.join(homeDir, '.warp'),
      path.join(homeDir, 'Library', 'Application Support', 'Warp'),
      path.join(homeDir, '.config', 'warp')
    ];

    for (const configPath of possiblePaths) {
      if (fs.existsSync(configPath)) {
        return configPath;
      }
    }

    return path.join(homeDir, '.warp');
  }

  async setup() {
    try {
      await fs.ensureDir(this.commandsPath);

      await this.createWarpCommand();

      await this.createWarpConfig();

      await this.testIntegration();

      console.log('✅ Warp integration setup complete!');
      return true;

    } catch (error) {
      console.error('❌ Failed to setup Warp integration:', error.message);
      throw error;
    }
  }

  async createWarpCommand() {
    const commandConfig = {
      "warp-review": {
        "command": "warp-review",
        "description": "AI-powered code review assistant",
        "args": [
          {
            "name": "target",
            "description": "File or directory to review",
            "required": false
          },
          {
            "name": "--focus",
            "description": "Focus on specific analysis types",
            "required": false,
            "options": ["security", "performance", "style", "complexity"]
          },
          {
            "name": "--watch",
            "description": "Watch mode for continuous analysis",
            "required": false
          },
          {
            "name": "--fix",
            "description": "Automatically fix issues",
            "required": false
          },
          {
            "name": "--report",
            "description": "Generate detailed HTML report",
            "required": false
          }
        ],
        "examples": [
          "warp-review",
          "warp-review src/components/Button.jsx",
          "warp-review --focus security,performance",
          "warp-review --watch --fix",
          "warp-review --report --output report.html"
        ],
        "aliases": ["review", "code-review", "analyze"]
      }
    };

    const commandFile = path.join(this.commandsPath, 'warp-review.json');
    await fs.writeFile(commandFile, JSON.stringify(commandConfig, null, 2));
  }

  async createWarpConfig() {
    const config = {
      "warp-review": {
        "theme": "auto",
        "notifications": true,
        "autoComplete": true,
        "suggestions": {
          "enabled": true,
          "maxSuggestions": 5,
          "includeAI": true
        },
        "keybindings": {
          "review-current-file": "Cmd+Shift+R",
          "review-directory": "Cmd+Shift+D",
          "quick-fix": "Cmd+Shift+F"
        }
      }
    };

    const configFile = path.join(this.warpConfigPath, 'warp-review-config.json');
    await fs.writeFile(configFile, JSON.stringify(config, null, 2));
  }

  async testIntegration() {
    try {
      // Test if warp-review command is available
      const { stdout } = await execAsync('which warp-review');
      if (!stdout.trim()) {
        throw new Error('warp-review command not found in PATH');
      }

      // Test basic functionality
      const { stdout: version } = await execAsync('warp-review --version');
      if (!version.includes('1.0.0')) {
        throw new Error('warp-review version mismatch');
      }

      return true;
    } catch (error) {
      throw new Error(`Integration test failed: ${error.message}`);
    }
  }

  async registerCommand(commandName, commandConfig) {
    try {
      const commandFile = path.join(this.commandsPath, `${commandName}.json`);
      await fs.writeFile(commandFile, JSON.stringify(commandConfig, null, 2));
      return true;
    } catch (error) {
      console.error(`Failed to register command ${commandName}:`, error.message);
      return false;
    }
  }

  async unregisterCommand(commandName) {
    try {
      const commandFile = path.join(this.commandsPath, `${commandName}.json`);
      if (await fs.pathExists(commandFile)) {
        await fs.remove(commandFile);
        return true;
      }
      return false;
    } catch (error) {
      console.error(`Failed to unregister command ${commandName}:`, error.message);
      return false;
    }
  }

  async getRegisteredCommands() {
    try {
      const files = await fs.readdir(this.commandsPath);
      const commands = [];

      for (const file of files) {
        if (file.endsWith('.json')) {
          const commandFile = path.join(this.commandsPath, file);
          const commandData = await fs.readFile(commandFile, 'utf8');
          const command = JSON.parse(commandData);
          commands.push(command);
        }
      }

      return commands;
    } catch (error) {
      console.error('Failed to get registered commands:', error.message);
      return [];
    }
  }

  async updateCommand(commandName, updates) {
    try {
      const commandFile = path.join(this.commandsPath, `${commandName}.json`);
      
      if (await fs.pathExists(commandFile)) {
        const existingConfig = await fs.readFile(commandFile, 'utf8');
        const command = JSON.parse(existingConfig);
        const updatedCommand = { ...command, ...updates };
        await fs.writeFile(commandFile, JSON.stringify(updatedCommand, null, 2));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error(`Failed to update command ${commandName}:`, error.message);
      return false;
    }
  }

  async createCustomKeybindings() {
    const keybindings = {
      "warp-review": {
        "review-current-file": {
          "key": "Cmd+Shift+R",
          "command": "warp-review --file {current_file}",
          "description": "Review current file"
        },
        "review-directory": {
          "key": "Cmd+Shift+D",
          "command": "warp-review --dir {current_dir}",
          "description": "Review current directory"
        },
        "quick-fix": {
          "key": "Cmd+Shift+F",
          "command": "warp-review --fix --file {current_file}",
          "description": "Quick fix current file"
        },
        "watch-mode": {
          "key": "Cmd+Shift+W",
          "command": "warp-review --watch --dir {current_dir}",
          "description": "Start watch mode"
        }
      }
    };

    const keybindingsFile = path.join(this.warpConfigPath, 'keybindings.json');
    await fs.writeFile(keybindingsFile, JSON.stringify(keybindings, null, 2));
  }

  async createThemes() {
    const themes = {
      "warp-review-dark": {
        "name": "Warp Review Dark",
        "colors": {
          "critical": "#ff6b6b",
          "warning": "#ffd93d",
          "info": "#6bcf7f",
          "success": "#4ecdc4",
          "background": "#1a1a1a",
          "foreground": "#ffffff"
        }
      },
      "warp-review-light": {
        "name": "Warp Review Light",
        "colors": {
          "critical": "#e74c3c",
          "warning": "#f39c12",
          "info": "#27ae60",
          "success": "#2ecc71",
          "background": "#ffffff",
          "foreground": "#2c3e50"
        }
      }
    };

    const themesFile = path.join(this.warpConfigPath, 'themes.json');
    await fs.writeFile(themesFile, JSON.stringify(themes, null, 2));
  }

  async setupAutoComplete() {
    const autoCompleteConfig = {
      "warp-review": {
        "commands": [
          "review",
          "fix",
          "setup",
          "config"
        ],
        "options": [
          "--file",
          "--dir",
          "--focus",
          "--watch",
          "--fix",
          "--report",
          "--output",
          "--extensions",
          "--dry-run"
        ],
        "focus-options": [
          "security",
          "performance",
          "style",
          "complexity"
        ],
        "extensions": [
          "js",
          "ts",
          "jsx",
          "tsx",
          "py",
          "java",
          "cpp",
          "c",
          "go",
          "rs"
        ]
      }
    };

    const autoCompleteFile = path.join(this.warpConfigPath, 'autocomplete.json');
    await fs.writeFile(autoCompleteFile, JSON.stringify(autoCompleteConfig, null, 2));
  }

  async createWorkflowTemplates() {
    const workflows = {
      "pre-commit-review": {
        "name": "Pre-commit Code Review",
        "description": "Run code review before committing",
        "command": "warp-review --focus security,style --fix",
        "trigger": "pre-commit"
      },
      "daily-review": {
        "name": "Daily Code Review",
        "description": "Comprehensive daily code review",
        "command": "warp-review --focus security,performance,style,complexity --report",
        "trigger": "manual"
      },
      "security-scan": {
        "name": "Security Scan",
        "description": "Focus on security vulnerabilities",
        "command": "warp-review --focus security --report --output security-report.html",
        "trigger": "manual"
      }
    };

    const workflowsFile = path.join(this.warpConfigPath, 'workflows.json');
    await fs.writeFile(workflowsFile, JSON.stringify(workflows, null, 2));
  }

  async getIntegrationStatus() {
    try {
      const status = {
        commandsPath: this.commandsPath,
        configPath: this.warpConfigPath,
        commandsRegistered: await this.getRegisteredCommands().then(commands => commands.length),
        configExists: await fs.pathExists(path.join(this.warpConfigPath, 'warp-review-config.json')),
        keybindingsExist: await fs.pathExists(path.join(this.warpConfigPath, 'keybindings.json')),
        themesExist: await fs.pathExists(path.join(this.warpConfigPath, 'themes.json')),
        autoCompleteExists: await fs.pathExists(path.join(this.warpConfigPath, 'autocomplete.json'))
      };

      return status;
    } catch (error) {
      return {
        error: error.message,
        commandsPath: this.commandsPath,
        configPath: this.warpConfigPath
      };
    }
  }

  async cleanup() {
    try {
      const filesToRemove = [
        path.join(this.commandsPath, 'warp-review.json'),
        path.join(this.warpConfigPath, 'warp-review-config.json'),
        path.join(this.warpConfigPath, 'keybindings.json'),
        path.join(this.warpConfigPath, 'themes.json'),
        path.join(this.warpConfigPath, 'autocomplete.json'),
        path.join(this.warpConfigPath, 'workflows.json')
      ];

      for (const file of filesToRemove) {
        if (await fs.pathExists(file)) {
          await fs.remove(file);
        }
      }

      return true;
    } catch (error) {
      console.error('Failed to cleanup Warp integration:', error.message);
      return false;
    }
  }
}
