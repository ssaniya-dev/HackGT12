import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';

export class UIManager {
  constructor() {
    this.colors = {
      critical: chalk.red.bold,
      warning: chalk.yellow.bold,
      info: chalk.blue.bold,
      success: chalk.green.bold,
      error: chalk.red,
      dim: chalk.dim,
      highlight: chalk.cyan.bold
    };
  }

  displayResults(results) {
    console.log('\n' + this.colors.highlight('🔍 Code Review Results'));
    console.log('═'.repeat(50));

    this.displaySummary(results.summary);

    this.displayFileResults(results.files);

    this.displaySuggestions(results);

    console.log('\n' + this.colors.success('✅ Review completed!'));
  }

  displaySummary(summary) {
    console.log('\n📊 Summary:');
    console.log(`  Files analyzed: ${this.colors.highlight(summary.totalFiles)}`);
    console.log(`  Total issues: ${this.colors.critical(summary.totalIssues)}`);
    console.log(`  Critical: ${this.colors.critical(summary.criticalIssues)}`);
    console.log(`  Warnings: ${this.colors.warning(summary.warnings)}`);
    console.log(`  Suggestions: ${this.colors.info(summary.suggestions)}`);
  }

  displayFileResults(files) {
    for (const [filePath, fileData] of Object.entries(files)) {
      if (fileData.issues.length === 0 && fileData.suggestions.length === 0) {
        continue;
      }

      console.log(`\n📁 ${this.colors.highlight(filePath)}`);
      console.log('─'.repeat(filePath.length + 3));

      // Display issues
      if (fileData.issues.length > 0) {
        console.log(`\n  ${this.colors.error('Issues:')}`);
        fileData.issues.forEach(issue => {
          this.displayIssue(issue, '    ');
        });
      }

      // Display suggestions
      if (fileData.suggestions.length > 0) {
        console.log(`\n  ${this.colors.info('Suggestions:')}`);
        fileData.suggestions.forEach(suggestion => {
          this.displaySuggestion(suggestion, '    ');
        });
      }

      // Display metrics
      if (Object.keys(fileData.metrics).length > 0) {
        console.log(`\n  ${this.colors.dim('Metrics:')}`);
        this.displayMetrics(fileData.metrics, '    ');
      }
    }
  }

  displayIssue(issue, indent = '') {
    const severityColor = this.colors[issue.severity] || this.colors.info;
    const lineInfo = issue.line ? ` (line ${issue.line})` : '';
    
    console.log(`${indent}${severityColor('●')} ${issue.title}${lineInfo}`);
    console.log(`${indent}  ${this.colors.dim(issue.description)}`);
    
    if (issue.code) {
      console.log(`${indent}  ${this.colors.dim('Code:')} ${this.colors.dim(issue.code)}`);
    }
    
    if (issue.suggestion) {
      console.log(`${indent}  ${this.colors.info('Fix:')} ${issue.suggestion}`);
    }
    
    console.log('');
  }

  displaySuggestion(suggestion, indent = '') {
    const severityColor = this.colors[suggestion.severity] || this.colors.info;
    const lineInfo = suggestion.line ? ` (line ${suggestion.line})` : '';
    
    console.log(`${indent}${severityColor('💡')} ${suggestion.title}${lineInfo}`);
    console.log(`${indent}  ${this.colors.dim(suggestion.description)}`);
    
    if (suggestion.suggestion) {
      console.log(`${indent}  ${this.colors.success('Suggestion:')} ${suggestion.suggestion}`);
    }
    
    console.log('');
  }

  displayMetrics(metrics, indent = '') {
    for (const [key, value] of Object.entries(metrics)) {
      let displayValue = value;
      let color = this.colors.dim;
      
      if (typeof value === 'number') {
        if (key.includes('Score')) {
          if (value >= 80) color = this.colors.success;
          else if (value >= 60) color = this.colors.warning;
          else color = this.colors.critical;
        } else if (key.includes('Complexity')) {
          if (value <= 5) color = this.colors.success;
          else if (value <= 10) color = this.colors.warning;
          else color = this.colors.critical;
        }
        displayValue = value.toFixed(1);
      }
      
      console.log(`${indent}${key}: ${color(displayValue)}`);
    }
  }

  displaySuggestions(results) {
    const allSuggestions = [];
    
    for (const fileData of Object.values(results.files)) {
      allSuggestions.push(...fileData.suggestions);
    }

    if (allSuggestions.length === 0) {
      return;
    }

    console.log('\n💡 AI-Powered Suggestions:');
    console.log('─'.repeat(30));

    allSuggestions.forEach((suggestion, index) => {
      console.log(`\n${index + 1}. ${this.colors.highlight(suggestion.title)}`);
      console.log(`   ${this.colors.dim(suggestion.description)}`);
      
      if (suggestion.suggestion) {
        console.log(`   ${this.colors.success('Recommendation:')} ${suggestion.suggestion}`);
      }
      
      if (suggestion.example) {
        console.log(`   ${this.colors.dim('Example:')} ${this.colors.dim(suggestion.example)}`);
      }
    });
  }

  displayFixPreview(results) {
    console.log('\n🔧 Fix Preview:');
    console.log('═'.repeat(20));

    let totalFixes = 0;
    for (const fileData of Object.values(results.files)) {
      if (fileData.fixes && fileData.fixes.length > 0) {
        totalFixes += fileData.fixes.length;
        console.log(`\n📁 ${fileData.path}:`);
        fileData.fixes.forEach((fix, index) => {
          console.log(`  ${index + 1}. ${this.colors.success(fix.description)}`);
          console.log(`     ${this.colors.dim('Type:')} ${fix.type}`);
          console.log(`     ${this.colors.dim('Line:')} ${fix.line}`);
        });
      }
    }

    if (totalFixes === 0) {
      console.log(this.colors.dim('No automatic fixes available.'));
    } else {
      console.log(`\n${this.colors.highlight(`Total fixes available: ${totalFixes}`)}`);
    }
  }

  async generateReport(results, outputPath) {
    const html = this.generateHTMLReport(results);
    await fs.writeFile(outputPath, html);
  }

  generateHTMLReport(results) {
    const timestamp = new Date().toISOString();
    const totalIssues = results.summary.totalIssues;
    const criticalIssues = results.summary.criticalIssues;
    const warnings = results.summary.warnings;
    const suggestions = results.summary.suggestions;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Code Review Report</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
        }
        .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .summary-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .summary-card h3 {
            margin: 0 0 10px 0;
            color: #333;
        }
        .summary-card .number {
            font-size: 2em;
            font-weight: bold;
            margin: 10px 0;
        }
        .critical { color: #e74c3c; }
        .warning { color: #f39c12; }
        .info { color: #3498db; }
        .success { color: #27ae60; }
        .files {
            padding: 30px;
        }
        .file {
            margin-bottom: 30px;
            border: 1px solid #e1e8ed;
            border-radius: 8px;
            overflow: hidden;
        }
        .file-header {
            background: #f8f9fa;
            padding: 15px 20px;
            border-bottom: 1px solid #e1e8ed;
            font-weight: 600;
            color: #333;
        }
        .file-content {
            padding: 20px;
        }
        .issue, .suggestion {
            margin-bottom: 15px;
            padding: 15px;
            border-radius: 6px;
            border-left: 4px solid;
        }
        .issue {
            background: #fdf2f2;
            border-left-color: #e74c3c;
        }
        .suggestion {
            background: #f0f8ff;
            border-left-color: #3498db;
        }
        .issue.critical {
            background: #fdf2f2;
            border-left-color: #e74c3c;
        }
        .issue.warning {
            background: #fef9e7;
            border-left-color: #f39c12;
        }
        .issue.info {
            background: #f0f8ff;
            border-left-color: #3498db;
        }
        .issue-title, .suggestion-title {
            font-weight: 600;
            margin: 0 0 8px 0;
            color: #333;
        }
        .issue-description, .suggestion-description {
            color: #666;
            margin: 0 0 8px 0;
        }
        .issue-code, .suggestion-code {
            background: #f8f9fa;
            padding: 8px 12px;
            border-radius: 4px;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 0.9em;
            color: #333;
            margin: 8px 0;
        }
        .issue-suggestion, .suggestion-suggestion {
            color: #27ae60;
            font-style: italic;
            margin: 8px 0 0 0;
        }
        .metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }
        .metric {
            background: #f8f9fa;
            padding: 10px;
            border-radius: 4px;
            text-align: center;
        }
        .metric-label {
            font-size: 0.9em;
            color: #666;
            margin-bottom: 5px;
        }
        .metric-value {
            font-size: 1.2em;
            font-weight: bold;
            color: #333;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #666;
            border-top: 1px solid #e1e8ed;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔍 Code Review Report</h1>
            <p>Generated on ${timestamp}</p>
        </div>
        
        <div class="summary">
            <div class="summary-card">
                <h3>Files Analyzed</h3>
                <div class="number success">${results.summary.totalFiles}</div>
            </div>
            <div class="summary-card">
                <h3>Total Issues</h3>
                <div class="number critical">${totalIssues}</div>
            </div>
            <div class="summary-card">
                <h3>Critical Issues</h3>
                <div class="number critical">${criticalIssues}</div>
            </div>
            <div class="summary-card">
                <h3>Warnings</h3>
                <div class="number warning">${warnings}</div>
            </div>
            <div class="summary-card">
                <h3>Suggestions</h3>
                <div class="number info">${suggestions}</div>
            </div>
        </div>
        
        <div class="files">
            ${this.generateFileSections(results.files)}
        </div>
        
        <div class="footer">
            <p>Generated by Warp Code Review Assistant | HackGT12</p>
        </div>
    </div>
</body>
</html>`;
  }

  generateFileSections(files) {
    let html = '';
    
    for (const [filePath, fileData] of Object.entries(files)) {
      if (fileData.issues.length === 0 && fileData.suggestions.length === 0) {
        continue;
      }

      html += `
        <div class="file">
            <div class="file-header">📁 ${filePath}</div>
            <div class="file-content">
                ${this.generateIssuesHTML(fileData.issues)}
                ${this.generateSuggestionsHTML(fileData.suggestions)}
                ${this.generateMetricsHTML(fileData.metrics)}
            </div>
        </div>
      `;
    }

    return html;
  }

  generateIssuesHTML(issues) {
    if (issues.length === 0) return '';

    let html = '<h3>Issues</h3>';
    
    issues.forEach(issue => {
      const severityClass = issue.severity || 'info';
      html += `
        <div class="issue ${severityClass}">
            <div class="issue-title">${issue.title} ${issue.line ? `(line ${issue.line})` : ''}</div>
            <div class="issue-description">${issue.description}</div>
            ${issue.code ? `<div class="issue-code">${issue.code}</div>` : ''}
            ${issue.suggestion ? `<div class="issue-suggestion">💡 ${issue.suggestion}</div>` : ''}
        </div>
      `;
    });

    return html;
  }

  generateSuggestionsHTML(suggestions) {
    if (suggestions.length === 0) return '';

    let html = '<h3>Suggestions</h3>';
    
    suggestions.forEach(suggestion => {
      html += `
        <div class="suggestion">
            <div class="suggestion-title">${suggestion.title} ${suggestion.line ? `(line ${suggestion.line})` : ''}</div>
            <div class="suggestion-description">${suggestion.description}</div>
            ${suggestion.suggestion ? `<div class="suggestion-suggestion">💡 ${suggestion.suggestion}</div>` : ''}
        </div>
      `;
    });

    return html;
  }

  generateMetricsHTML(metrics) {
    if (Object.keys(metrics).length === 0) return '';

    let html = '<div class="metrics">';
    
    for (const [key, value] of Object.entries(metrics)) {
      const displayValue = typeof value === 'number' ? value.toFixed(1) : value;
      html += `
        <div class="metric">
            <div class="metric-label">${key}</div>
            <div class="metric-value">${displayValue}</div>
        </div>
      `;
    }
    
    html += '</div>';
    return html;
  }

  displayProgress(message, current, total) {
    const percentage = Math.round((current / total) * 100);
    const barLength = 30;
    const filledLength = Math.round((current / total) * barLength);
    const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
    
    process.stdout.write(`\r${message} [${bar}] ${percentage}% (${current}/${total})`);
    
    if (current === total) {
      process.stdout.write('\n');
    }
  }

  displayError(error) {
    console.log('\n' + this.colors.error('❌ Error:'), error.message);
    if (error.stack) {
      console.log(this.colors.dim(error.stack));
    }
  }

  displaySuccess(message) {
    console.log('\n' + this.colors.success('✅'), message);
  }

  displayWarning(message) {
    console.log('\n' + this.colors.warning('⚠️'), message);
  }

  displayInfo(message) {
    console.log('\n' + this.colors.info('ℹ️'), message);
  }
}
