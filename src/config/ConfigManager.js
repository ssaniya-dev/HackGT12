import fs from 'fs-extra';
import path from 'path';
import os from 'os';

export class ConfigManager {
  constructor() {
    this.configPath = path.join(os.homedir(), '.warp-review.json');
    this.config = null;
    this.loadConfig();
  }

  async loadConfig() {
    try {
      if (await fs.pathExists(this.configPath)) {
        const configData = await fs.readFile(this.configPath, 'utf8');
        this.config = JSON.parse(configData);
      } else {
        this.config = this.getDefaultConfig();
        await this.saveConfig();
      }
    } catch (error) {
      console.warn('Failed to load config, using defaults:', error.message);
      this.config = this.getDefaultConfig();
    }
  }

  getDefaultConfig() {
    return {
      ai: {
        provider: 'openai',
        model: 'gpt-4',
        temperature: 0.1,
        maxTokens: 2000,
        enabled: true
      },
      analysis: {
        security: true,
        performance: true,
        style: true,
        complexity: true
      },
      warp: {
        theme: 'auto',
        notifications: true,
        autoFix: false
      },
      ui: {
        showProgress: true,
        colorOutput: true,
        detailedReports: true
      },
      files: {
        ignorePatterns: [
          'node_modules/**',
          '.git/**',
          'dist/**',
          'build/**',
          '*.min.js',
          '*.bundle.js'
        ],
        maxFileSize: 1024 * 1024,
        extensions: ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'go', 'rs']
      }
    };
  }

  async saveConfig() {
    try {
      await fs.ensureDir(path.dirname(this.configPath));
      await fs.writeFile(this.configPath, JSON.stringify(this.config, null, 2));
    } catch (error) {
      console.error('Failed to save config:', error.message);
    }
  }

  async get(key) {
    if (!this.config) {
      await this.loadConfig();
    }

    const keys = key.split('.');
    let value = this.config;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return null;
      }
    }

    return value;
  }

  async set(key, value) {
    if (!this.config) {
      await this.loadConfig();
    }

    const keys = key.split('.');
    let current = this.config;

    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!(k in current) || typeof current[k] !== 'object') {
        current[k] = {};
      }
      current = current[k];
    }

    current[keys[keys.length - 1]] = value;
    await this.saveConfig();
  }

  async getAll() {
    if (!this.config) {
      await this.loadConfig();
    }
    return this.config;
  }

  async reset() {
    this.config = this.getDefaultConfig();
    await this.saveConfig();
  }

  async update(newConfig) {
    this.config = { ...this.config, ...newConfig };
    await this.saveConfig();
  }

  async getWithEnvOverride(key) {
    const configValue = await this.get(key);
    const envKey = key.toUpperCase().replace(/\./g, '_');
    const envValue = process.env[envKey];
    
    if (envValue !== undefined) {
      try {
        return JSON.parse(envValue);
      } catch {
        return envValue;
      }
    }
    
    return configValue;
  }

  validateConfig(config) {
    const errors = [];

    if (config.ai && config.ai.model && !['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'].includes(config.ai.model)) {
      errors.push('Invalid AI model. Must be gpt-3.5-turbo, gpt-4, or gpt-4-turbo');
    }

    if (config.ai && config.ai.temperature && (config.ai.temperature < 0 || config.ai.temperature > 2)) {
      errors.push('AI temperature must be between 0 and 2');
    }

    if (config.files && config.files.maxFileSize && config.files.maxFileSize < 1024) {
      errors.push('Max file size must be at least 1KB');
    }

    return errors;
  }

  async migrateConfig() {
    if (!this.config) {
      return;
    }

    const version = this.config.version || '1.0.0';
    
    if (version === '1.0.0') {
      if (!this.config.ui) {
        this.config.ui = this.getDefaultConfig().ui;
      }
      this.config.version = '1.1.0';
      await this.saveConfig();
    }
  }
}
