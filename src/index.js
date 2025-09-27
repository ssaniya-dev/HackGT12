#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { CodeReviewEngine } from './core/CodeReviewEngine.js';
import { WarpIntegration } from './warp/WarpIntegration.js';
import { AIService } from './ai/AIService.js';
import { ConfigManager } from './config/ConfigManager.js';
import { UIManager } from './ui/UIManager.js';

const program = new Command();

const configManager = new ConfigManager();
const aiService = new AIService(configManager);
const codeReviewEngine = new CodeReviewEngine(aiService);
const warpIntegration = new WarpIntegration();
const uiManager = new UIManager();

program
  .name('warp-review')
  .description('AI-powered code review assistant for Warp terminal')
  .version('1.0.0');

program
  .command('review')
  .description('Review code for issues and improvements')
  .option('-f, --file <file>', 'Review specific file')
  .option('-d, --dir <directory>', 'Review directory (default: current)')
  .option('--focus <types>', 'Focus on specific analysis types (security,performance,style,complexity)')
  .option('--fix', 'Automatically fix issues where possible')
  .option('--report', 'Generate detailed HTML report')
  .option('-o, --output <file>', 'Output file for report')
  .option('--watch', 'Watch mode for continuous analysis')
  .option('--extensions <exts>', 'File extensions to analyze (comma-separated)')
  .action(async (options) => {
    try {
      const spinner = ora('Initializing code review...').start();
      
      const analysisTypes = options.focus ? options.focus.split(',') : ['security', 'performance', 'style', 'complexity'];
      
      const target = options.file || options.dir || process.cwd();
      
      spinner.text = 'Analyzing code...';
      
      const results = await codeReviewEngine.analyze(target, {
        analysisTypes,
        autoFix: options.fix,
        watch: options.watch,
        extensions: options.extensions ? options.extensions.split(',') : undefined
      });
      
      spinner.succeed('Code review completed!');
      
      uiManager.displayResults(results);
      
      if (options.report) {
        const reportPath = options.output || 'code-review-report.html';
        await uiManager.generateReport(results, reportPath);
        console.log(chalk.green(`\n📊 Detailed report generated: ${reportPath}`));
      }
      
      if (options.watch) {
        console.log(chalk.blue('\n👀 Watching for changes... Press Ctrl+C to stop'));
        codeReviewEngine.watch(target, (newResults) => {
          uiManager.displayResults(newResults);
        });
      }
      
    } catch (error) {
      console.error(chalk.red('❌ Error during code review:'), error.message);
      process.exit(1);
    }
  });

program
  .command('fix')
  .description('Automatically fix common code issues')
  .option('-f, --file <file>', 'Fix specific file')
  .option('-d, --dir <directory>', 'Fix directory (default: current)')
  .option('--dry-run', 'Show what would be fixed without making changes')
  .action(async (options) => {
    try {
      const spinner = ora('Analyzing code for fixes...').start();
      
      const target = options.file || options.dir || process.cwd();
      const results = await codeReviewEngine.analyze(target, {
        analysisTypes: ['style', 'performance'],
        autoFix: !options.dryRun
      });
      
      if (options.dryRun) {
        spinner.succeed('Analysis completed (dry run)');
        uiManager.displayFixPreview(results);
      } else {
        spinner.succeed('Code fixes applied!');
        uiManager.displayResults(results);
      }
      
    } catch (error) {
      console.error(chalk.red('❌ Error during code fixing:'), error.message);
      process.exit(1);
    }
  });

program
  .command('setup')
  .description('Set up Warp terminal integration')
  .action(async () => {
    try {
      const spinner = ora('Setting up Warp integration...').start();
      
      await warpIntegration.setup();
      
      spinner.succeed('Warp integration setup complete!');
      console.log(chalk.green('\n🎉 You can now use warp-review commands directly in Warp!'));
      
    } catch (error) {
      console.error(chalk.red('❌ Error setting up Warp integration:'), error.message);
      process.exit(1);
    }
  });

program
  .command('config')
  .description('Manage configuration settings')
  .option('--set <key=value>', 'Set configuration value')
  .option('--get <key>', 'Get configuration value')
  .option('--list', 'List all configuration values')
  .action(async (options) => {
    try {
      if (options.set) {
        const [key, value] = options.set.split('=');
        await configManager.set(key, value);
        console.log(chalk.green(`✅ Set ${key} = ${value}`));
      } else if (options.get) {
        const value = await configManager.get(options.get);
        console.log(chalk.blue(`${options.get}: ${value}`));
      } else if (options.list) {
        const config = await configManager.getAll();
        console.log(chalk.blue('\n📋 Current Configuration:'));
        Object.entries(config).forEach(([key, value]) => {
          console.log(`  ${key}: ${value}`);
        });
      }
    } catch (error) {
      console.error(chalk.red('❌ Error managing configuration:'), error.message);
      process.exit(1);
    }
  });

program.parse();

process.on('uncaughtException', (error) => {
  console.error(chalk.red('❌ Uncaught Exception:'), error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red('❌ Unhandled Rejection at:'), promise, 'reason:', reason);
  process.exit(1);
});
