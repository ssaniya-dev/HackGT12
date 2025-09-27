import fs from 'fs-extra';

export class FixEngine {
  constructor(aiService) {
    this.aiService = aiService;
    this.fixers = {
      'style': this.fixStyleIssues.bind(this),
      'performance': this.fixPerformanceIssues.bind(this),
      'security': this.fixSecurityIssues.bind(this),
      'complexity': this.fixComplexityIssues.bind(this)
    };
  }

  async generateFixes(content, issues, filePath) {
    const fixes = [];
    const issuesByType = this.groupIssuesByType(issues);

    for (const [type, typeIssues] of Object.entries(issuesByType)) {
      if (this.fixers[type]) {
        try {
          const typeFixes = await this.fixers[type](content, typeIssues, filePath);
          fixes.push(...typeFixes);
        } catch (error) {
          console.warn(`Failed to generate fixes for ${type}:`, error.message);
        }
      }
    }

    return fixes;
  }

  groupIssuesByType(issues) {
    return issues.reduce((groups, issue) => {
      const type = issue.type || 'general';
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(issue);
      return groups;
    }, {});
  }

  async fixStyleIssues(content, issues, filePath) {
    const fixes = [];
    let modifiedContent = content;

    for (const issue of issues) {
      if (issue.severity === 'critical' || issue.severity === 'warning') {
        const fix = await this.applyStyleFix(issue, modifiedContent);
        if (fix) {
          fixes.push(fix);
          modifiedContent = fix.content;
        }
      }
    }

    return fixes;
  }

  async applyStyleFix(issue, content) {
    const lines = content.split('\n');
    const lineIndex = issue.line - 1;
    
    if (lineIndex < 0 || lineIndex >= lines.length) {
      return null;
    }

    let fixedLine = lines[lineIndex];
    let description = '';

    if (issue.title.includes('Use of == instead of ===')) {
      fixedLine = fixedLine.replace(/==/g, '===');
      description = 'Replaced == with === for strict equality';
    } else if (issue.title.includes('Use of var instead of let/const')) {
      if (fixedLine.includes('var ')) {
        fixedLine = fixedLine.replace(/var\s+/, 'const ');
        description = 'Replaced var with const';
      }
    } else if (issue.title.includes('Console.log statements')) {
      fixedLine = '// ' + fixedLine;
      description = 'Commented out console.log statement';
    } else if (issue.title.includes('Line too long')) {
      if (fixedLine.length > 120) {
        const breakPoint = this.findBreakPoint(fixedLine, 100);
        if (breakPoint > 0) {
          const beforeBreak = fixedLine.substring(0, breakPoint);
          const afterBreak = fixedLine.substring(breakPoint);
          fixedLine = beforeBreak + '\n  ' + afterBreak.trim();
          description = 'Broke long line for better readability';
        }
      }
    } else {
      return null;
    }

    if (fixedLine !== lines[lineIndex]) {
      lines[lineIndex] = fixedLine;
      return {
        type: 'style',
        issue: issue,
        originalContent: content,
        content: lines.join('\n'),
        description: description,
        line: issue.line,
        file: issue.file,
        timestamp: new Date().toISOString()
      };
    }

    return null;
  }

  findBreakPoint(line, maxLength) {
    const breakChars = [',', ';', ' ', '(', ')', '{', '}'];
    let bestBreak = -1;
    
    for (let i = maxLength; i >= 0; i--) {
      if (breakChars.includes(line[i])) {
        bestBreak = i;
        break;
      }
    }
    
    return bestBreak;
  }

  async fixPerformanceIssues(content, issues, filePath) {
    const fixes = [];
    let modifiedContent = content;

    for (const issue of issues) {
      if (issue.severity === 'critical' || issue.severity === 'warning') {
        const fix = await this.applyPerformanceFix(issue, modifiedContent);
        if (fix) {
          fixes.push(fix);
          modifiedContent = fix.content;
        }
      }
    }

    return fixes;
  }

  async applyPerformanceFix(issue, content) {
    const lines = content.split('\n');
    const lineIndex = issue.line - 1;
    
    if (lineIndex < 0 || lineIndex >= lines.length) {
      return null;
    }

    let fixedLine = lines[lineIndex];
    let description = '';

    if (issue.title.includes('Inefficient array iteration')) {
      const forLoopMatch = fixedLine.match(/for\s*\(\s*let\s+(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\w+)\.length\s*;\s*\1\+\+\s*\)/);
      if (forLoopMatch) {
        const [, varName, arrayName] = forLoopMatch;
        fixedLine = fixedLine.replace(/for\s*\(\s*let\s+\w+\s*=\s*0\s*;\s*\w+\s*<\s*\w+\.length\s*;\s*\w+\+\+\s*\)/, `for (const ${varName} of ${arrayName})`);
        description = 'Converted for loop to for...of for better performance';
      }
    } else if (issue.title.includes('String concatenation in innerHTML')) {
      return null;
    } else if (issue.title.includes('Deep clone using JSON methods')) {
      fixedLine = fixedLine.replace(/JSON\.parse\s*\(\s*JSON\.stringify\s*\(/g, 'structuredClone(');
      description = 'Replaced JSON deep clone with structuredClone for better performance';
    }

    if (fixedLine !== lines[lineIndex]) {
      lines[lineIndex] = fixedLine;
      return {
        type: 'performance',
        issue: issue,
        originalContent: content,
        content: lines.join('\n'),
        description: description,
        line: issue.line,
        file: issue.file,
        timestamp: new Date().toISOString()
      };
    }

    return null;
  }

  async fixSecurityIssues(content, issues, filePath) {
    const fixes = [];
    let modifiedContent = content;

    for (const issue of issues) {
      if (issue.severity === 'critical') {
        const fix = await this.applySecurityFix(issue, modifiedContent);
        if (fix) {
          fixes.push(fix);
          modifiedContent = fix.content;
        }
      }
    }

    return fixes;
  }

  async applySecurityFix(issue, content) {
    const lines = content.split('\n');
    const lineIndex = issue.line - 1;
    
    if (lineIndex < 0 || lineIndex >= lines.length) {
      return null;
    }

    let fixedLine = lines[lineIndex];
    let description = '';

    if (issue.title.includes('Use of eval() function')) {
      fixedLine = '// SECURITY WARNING: ' + fixedLine + ' // Consider safer alternatives';
      description = 'Commented out eval() usage with security warning';
    } else if (issue.title.includes('Hardcoded password') || issue.title.includes('Hardcoded API key')) {
      const envVarName = issue.title.includes('password') ? 'PASSWORD' : 'API_KEY';
      fixedLine = fixedLine.replace(/['"][^'"]*['"]/, `process.env.${envVarName}`);
      description = `Replaced hardcoded value with environment variable ${envVarName}`;
    } else if (issue.title.includes('Insecure HTTP protocol')) {
      fixedLine = fixedLine.replace(/http:\/\//g, 'https://');
      description = 'Replaced HTTP with HTTPS for secure communication';
    }

    if (fixedLine !== lines[lineIndex]) {
      lines[lineIndex] = fixedLine;
      return {
        type: 'security',
        issue: issue,
        originalContent: content,
        content: lines.join('\n'),
        description: description,
        line: issue.line,
        file: issue.file,
        timestamp: new Date().toISOString()
      };
    }

    return null;
  }

  async fixComplexityIssues(content, issues, filePath) {
    const fixes = [];
    
    for (const issue of issues) {
      if (issue.severity === 'critical' && this.aiService) {
        try {
          const aiFix = await this.generateAIComplexityFix(issue, content, filePath);
          if (aiFix) {
            fixes.push(aiFix);
          }
        } catch (error) {
          console.warn('AI complexity fix failed:', error.message);
        }
      }
    }

    return fixes;
  }

  async generateAIComplexityFix(issue, content, filePath) {
    if (!this.aiService.openai) {
      return null;
    }

    try {
      const response = await this.aiService.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a code refactoring expert. Provide a refactored version of the code that reduces complexity while maintaining the same functionality. Focus on breaking down complex functions, reducing nesting, and improving readability.'
          },
          {
            role: 'user',
            content: `Refactor this code to reduce complexity:\n\nIssue: ${issue.title}\nDescription: ${issue.description}\n\nCode:\n\`\`\`\n${content}\n\`\`\`\n\nProvide only the refactored code with brief explanations of changes.`
          }
        ],
        temperature: 0.1,
        max_tokens: 2000
      });

      const refactoredCode = response.choices[0].message.content;
      
      return {
        type: 'complexity',
        issue: issue,
        originalContent: content,
        content: refactoredCode,
        description: 'AI-generated refactoring to reduce complexity',
        line: issue.line,
        file: issue.file,
        timestamp: new Date().toISOString(),
        aiGenerated: true
      };

    } catch (error) {
      console.warn('AI complexity fix generation failed:', error.message);
      return null;
    }
  }

  async applyFixes(fixes, filePath) {
    if (fixes.length === 0) {
      return { applied: 0, failed: 0 };
    }

    let applied = 0;
    let failed = 0;

    for (const fix of fixes) {
      try {
        await fs.writeFile(filePath, fix.content, 'utf8');
        applied++;
        console.log(`✅ Applied fix: ${fix.description}`);
      } catch (error) {
        failed++;
        console.error(`❌ Failed to apply fix: ${error.message}`);
      }
    }

    return { applied, failed };
  }
}
