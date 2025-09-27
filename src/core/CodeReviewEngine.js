 import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';
import { AIService } from '../ai/AIService.js';
import { SecurityAnalyzer } from './analyzers/SecurityAnalyzer.js';
import { PerformanceAnalyzer } from './analyzers/PerformanceAnalyzer.js';
import { StyleAnalyzer } from './analyzers/StyleAnalyzer.js';
import { ComplexityAnalyzer } from './analyzers/ComplexityAnalyzer.js';
import { FixEngine } from './FixEngine.js';

export class CodeReviewEngine {
  constructor(aiService) {
    this.aiService = aiService;
    this.analyzers = {
      security: new SecurityAnalyzer(aiService),
      performance: new PerformanceAnalyzer(aiService),
      style: new StyleAnalyzer(aiService),
      complexity: new ComplexityAnalyzer(aiService)
    };
    this.fixEngine = new FixEngine(aiService);
    this.watchHandlers = new Map();
  }

  async analyze(target, options = {}) {
    const {
      analysisTypes = ['security', 'performance', 'style', 'complexity'],
      autoFix = false,
      watch = false,
      extensions = ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'go', 'rs']
    } = options;

    try {
      const stats = await fs.stat(target);
      const isFile = stats.isFile();
      
      let files = [];
      if (isFile) {
        files = [target];
      } else {
        const pattern = `**/*.{${extensions.join(',')}}`;
        files = await glob(pattern, { 
          cwd: target, 
          absolute: true,
          ignore: [
            '**/node_modules/**',
            '**/.git/**',
            '**/dist/**',
            '**/build/**',
            '**/coverage/**',
            '**/.next/**',
            '**/out/**',
            '**/*.min.js',
            '**/*.bundle.js'
          ]
        });
      }

      console.log(`🔍 Analyzing ${files.length} file(s)...`);

      const results = {
        summary: {
          totalFiles: files.length,
          totalIssues: 0,
          criticalIssues: 0,
          warnings: 0,
          suggestions: 0
        },
        files: {},
        analysisTypes,
        timestamp: new Date().toISOString()
      };

      for (const filePath of files) {
        try {
          const content = await fs.readFile(filePath, 'utf8');
          const relativePath = path.relative(process.cwd(), filePath);
          
          results.files[relativePath] = {
            path: relativePath,
            absolutePath: filePath,
            issues: [],
            suggestions: [],
            metrics: {},
            fixes: []
          };

          for (const analysisType of analysisTypes) {
            if (this.analyzers[analysisType]) {
              const analysisResult = await this.analyzers[analysisType].analyze(content, filePath);
              
              results.files[relativePath].issues.push(...analysisResult.issues);
              results.files[relativePath].suggestions.push(...analysisResult.suggestions);
              results.files[relativePath].metrics = {
                ...results.files[relativePath].metrics,
                ...analysisResult.metrics
              };
            }
          }

          const aiSuggestions = await this.aiService.generateSuggestions(content, filePath, analysisTypes);
          results.files[relativePath].suggestions.push(...aiSuggestions);

          if (autoFix) {
            const fixes = await this.fixEngine.generateFixes(
              content, 
              results.files[relativePath].issues, 
              filePath
            );
            results.files[relativePath].fixes = fixes;
          }

          results.summary.totalIssues += results.files[relativePath].issues.length;
          results.summary.criticalIssues += results.files[relativePath].issues.filter(i => i.severity === 'critical').length;
          results.summary.warnings += results.files[relativePath].issues.filter(i => i.severity === 'warning').length;
          results.summary.suggestions += results.files[relativePath].suggestions.length;

        } catch (error) {
          console.warn(`⚠️  Could not analyze ${filePath}: ${error.message}`);
        }
      }

      return results;

    } catch (error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  async watch(target, callback) {
    const chokidar = await import('chokidar');
    
    const watcher = chokidar.watch(target, {
      ignored: /(^|[\/\\])\../,
      persistent: true,
      ignoreInitial: true
    });

    watcher.on('change', async (filePath) => {
      console.log(`\n🔄 File changed: ${filePath}`);
      try {
        const results = await this.analyze(filePath);
        callback(results);
      } catch (error) {
        console.error(`❌ Error analyzing changed file: ${error.message}`);
      }
    });

    watcher.on('error', (error) => {
      console.error(`❌ Watcher error: ${error.message}`);
    });

    this.watchHandlers.set(target, watcher);
  }

  stopWatching(target) {
    const watcher = this.watchHandlers.get(target);
    if (watcher) {
      watcher.close();
      this.watchHandlers.delete(target);
    }
  }

  stopAllWatching() {
    for (const [target, watcher] of this.watchHandlers) {
      watcher.close();
    }
    this.watchHandlers.clear();
  }
}