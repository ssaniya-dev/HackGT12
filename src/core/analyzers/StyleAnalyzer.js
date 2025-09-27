export class StyleAnalyzer {
  constructor(aiService) {
    this.aiService = aiService;
    this.stylePatterns = [
      {
        pattern: /var\s+/g,
        severity: 'info',
        title: 'Use of var instead of let/const',
        description: 'var has function scope and can lead to confusion',
        suggestion: 'Use let for variables that change, const for constants'
      },
      {
        pattern: /==\s*[^=]/g,
        severity: 'warning',
        title: 'Use of == instead of ===',
        description: '== performs type coercion which can lead to unexpected results',
        suggestion: 'Use === for strict equality comparison'
      },
      {
        pattern: /function\s+\w+\s*\(/g,
        severity: 'info',
        title: 'Function declaration instead of arrow function',
        description: 'Consider using arrow functions for consistency',
        suggestion: 'Use arrow functions for better consistency and lexical this binding'
      },
      {
        pattern: /console\.log\s*\(/g,
        severity: 'info',
        title: 'Console.log statements',
        description: 'Remove or comment out console.log statements in production',
        suggestion: 'Remove console.log statements or use a proper logging library'
      },
      {
        pattern: /\/\*[\s\S]*?\*\//g,
        severity: 'info',
        title: 'Block comments instead of line comments',
        description: 'Consider using // for single-line comments',
        suggestion: 'Use // for single-line comments and /* */ for multi-line comments'
      },
      {
        pattern: /^\s*$/g,
        severity: 'info',
        title: 'Empty lines',
        description: 'Consider consistent spacing between logical sections',
        suggestion: 'Add consistent spacing between functions and logical blocks'
      },
      {
        pattern: /[a-zA-Z_$][a-zA-Z0-9_$]*\s*=\s*function/g,
        severity: 'info',
        title: 'Function expression instead of arrow function',
        description: 'Consider using arrow functions for consistency',
        suggestion: 'Use arrow functions for better consistency'
      },
      {
        pattern: /if\s*\(\s*[^)]*\s*\)\s*\{[^}]*\}\s*else\s*if/g,
        severity: 'info',
        title: 'Multiple else-if statements',
        description: 'Consider using switch statement or early returns',
        suggestion: 'Consider using switch statement or early returns for better readability'
      }
    ];
  }

  async analyze(code, filePath) {
    const issues = [];
    const suggestions = [];
    const metrics = {
      styleScore: 100,
      violations: 0,
      warnings: 0,
      lineLength: 0,
      maxLineLength: 0
    };

    const lines = code.split('\n');

    // Check line length
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;
      const lineLength = line.length;

      metrics.lineLength += lineLength;
      metrics.maxLineLength = Math.max(metrics.maxLineLength, lineLength);

      if (lineLength > 120) {
        issues.push({
          type: 'style',
          severity: 'warning',
          title: 'Line too long',
          description: `Line ${lineNumber} is ${lineLength} characters long`,
          line: lineNumber,
          code: line.trim(),
          suggestion: 'Break long lines for better readability (recommended max: 120 characters)',
          file: filePath,
          source: 'style-analyzer',
          timestamp: new Date().toISOString()
        });
        metrics.violations++;
        metrics.styleScore -= 5;
      }
    }

    // Check for style patterns
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      for (const pattern of this.stylePatterns) {
        const matches = line.match(pattern.pattern);
        if (matches) {
          const issue = {
            type: 'style',
            severity: pattern.severity,
            title: pattern.title,
            description: pattern.description,
            line: lineNumber,
            code: line.trim(),
            suggestion: pattern.suggestion,
            file: filePath,
            source: 'style-analyzer',
            timestamp: new Date().toISOString()
          };

          issues.push(issue);

          // Update metrics
          if (pattern.severity === 'warning') {
            metrics.warnings++;
            metrics.styleScore -= 10;
          } else {
            metrics.violations++;
            metrics.styleScore -= 5;
          }
        }
      }
    }

    // Check for naming conventions
    this.checkNamingConventions(code, filePath, lines, issues, metrics);

    // Check for code organization
    this.checkCodeOrganization(code, filePath, lines, issues, metrics);

    // Check for modern JavaScript features
    this.checkModernJavaScript(code, filePath, lines, issues, metrics);

    // Generate AI-powered style suggestions
    if (this.aiService) {
      try {
        const aiSuggestions = await this.generateStyleSuggestions(code, filePath);
        suggestions.push(...aiSuggestions);
      } catch (error) {
        console.warn('AI style analysis failed:', error.message);
      }
    }

    return {
      issues,
      suggestions,
      metrics: {
        ...metrics,
        styleScore: Math.max(0, metrics.styleScore),
        averageLineLength: Math.round(metrics.lineLength / lines.length)
      }
    };
  }

  checkNamingConventions(code, filePath, lines, issues, metrics) {
    // Check for camelCase variables
    const variablePattern = /(?:let|const|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
    let match;
    
    while ((match = variablePattern.exec(code)) !== null) {
      const variableName = match[1];
      
      // Check if variable name follows camelCase
      if (variableName.includes('_') && !variableName.startsWith('_')) {
        const lineNumber = code.substring(0, match.index).split('\n').length;
        
        issues.push({
          type: 'style',
          severity: 'info',
          title: 'Variable naming convention',
          description: `Variable '${variableName}' uses snake_case instead of camelCase`,
          line: lineNumber,
          code: lines[lineNumber - 1]?.trim() || '',
          suggestion: 'Use camelCase for variable names (e.g., myVariable instead of my_variable)',
          file: filePath,
          source: 'style-analyzer',
          timestamp: new Date().toISOString()
        });
        metrics.violations++;
        metrics.styleScore -= 2;
      }
    }

    // Check for function naming
    const functionPattern = /function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
    
    while ((match = functionPattern.exec(code)) !== null) {
      const functionName = match[1];
      
      if (!functionName.match(/^[a-z][a-zA-Z0-9]*$/)) {
        const lineNumber = code.substring(0, match.index).split('\n').length;
        
        issues.push({
          type: 'style',
          severity: 'info',
          title: 'Function naming convention',
          description: `Function '${functionName}' should start with lowercase letter`,
          line: lineNumber,
          code: lines[lineNumber - 1]?.trim() || '',
          suggestion: 'Use camelCase for function names starting with lowercase letter',
          file: filePath,
          source: 'style-analyzer',
          timestamp: new Date().toISOString()
        });
        metrics.violations++;
        metrics.styleScore -= 2;
      }
    }
  }

  checkCodeOrganization(code, filePath, lines, issues, metrics) {
    // Check for consistent indentation
    const indentationIssues = this.checkIndentation(lines);
    issues.push(...indentationIssues);
    metrics.violations += indentationIssues.length;
    metrics.styleScore -= indentationIssues.length * 3;

    // Check for consistent spacing
    const spacingIssues = this.checkSpacing(code, filePath, lines);
    issues.push(...spacingIssues);
    metrics.violations += spacingIssues.length;
    metrics.styleScore -= spacingIssues.length * 2;

    // Check for import organization
    const importIssues = this.checkImportOrganization(code, filePath, lines);
    issues.push(...importIssues);
    metrics.violations += importIssues.length;
    metrics.styleScore -= importIssues.length * 2;
  }

  checkIndentation(lines) {
    const issues = [];
    let expectedIndent = 0;
    const indentSize = 2; // Assume 2 spaces per indent level

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;
      
      if (line.trim() === '') continue; // Skip empty lines
      
      const currentIndent = line.match(/^(\s*)/)[1].length;
      const expectedIndentSpaces = expectedIndent * indentSize;
      
      if (currentIndent !== expectedIndentSpaces) {
        issues.push({
          type: 'style',
          severity: 'warning',
          title: 'Inconsistent indentation',
          description: `Line ${lineNumber} has ${currentIndent} spaces, expected ${expectedIndentSpaces}`,
          line: lineNumber,
          code: line.trim(),
          suggestion: 'Use consistent indentation (2 or 4 spaces)',
          file: 'unknown',
          source: 'style-analyzer',
          timestamp: new Date().toISOString()
        });
      }
      
      // Update expected indent for next line
      if (line.includes('{')) expectedIndent++;
      if (line.includes('}')) expectedIndent = Math.max(0, expectedIndent - 1);
    }

    return issues;
  }

  checkSpacing(code, filePath, lines) {
    const issues = [];
    
    // Check for spacing around operators
    const operatorPattern = /[a-zA-Z0-9_$]\s*[+\-*/=<>!&|]\s*[a-zA-Z0-9_$]/g;
    let match;
    
    while ((match = operatorPattern.exec(code)) !== null) {
      const matched = match[0];
      if (!matched.includes(' ') || matched.includes('  ')) {
        const lineNumber = code.substring(0, match.index).split('\n').length;
        
        issues.push({
          type: 'style',
          severity: 'info',
          title: 'Inconsistent spacing around operators',
          description: 'Add consistent spacing around operators',
          line: lineNumber,
          code: lines[lineNumber - 1]?.trim() || '',
          suggestion: 'Use single space around operators (e.g., a + b instead of a+b)',
          file: filePath,
          source: 'style-analyzer',
          timestamp: new Date().toISOString()
        });
      }
    }

    return issues;
  }

  checkImportOrganization(code, filePath, lines) {
    const issues = [];
    const importLines = [];
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().startsWith('import ')) {
        importLines.push({ line: i + 1, content: lines[i] });
      }
    }

    if (importLines.length > 1) {
      // Check if imports are grouped and sorted
      const hasGrouping = this.checkImportGrouping(importLines);
      if (!hasGrouping) {
        issues.push({
          type: 'style',
          severity: 'info',
          title: 'Import organization',
          description: 'Imports should be grouped and sorted',
          line: importLines[0].line,
          code: '// Check import organization',
          suggestion: 'Group imports: external libraries first, then internal modules, sorted alphabetically',
          file: filePath,
          source: 'style-analyzer',
          timestamp: new Date().toISOString()
        });
      }
    }

    return issues;
  }

  checkImportGrouping(importLines) {
    // Simple check for import grouping
    let externalImports = 0;
    let internalImports = 0;
    
    for (const importLine of importLines) {
      if (importLine.content.includes('from \'') && !importLine.content.includes('./')) {
        externalImports++;
      } else {
        internalImports++;
      }
    }
    
    // Check if external imports come before internal imports
    return externalImports === 0 || internalImports === 0 || 
           importLines.findIndex(imp => imp.content.includes('./')) > 
           importLines.findIndex(imp => !imp.content.includes('./'));
  }

  checkModernJavaScript(code, filePath, lines, issues, metrics) {
    // Check for modern JavaScript features that could be used
    const hasVar = /var\s+/.test(code);
    const hasFunction = /function\s+\w+/.test(code);
    const hasOldArrayMethods = /\.forEach\s*\(/.test(code);
    
    if (hasVar) {
      issues.push({
        type: 'style',
        severity: 'info',
        title: 'Consider modern variable declarations',
        description: 'Use let/const instead of var for better scoping',
        line: 1,
        code: '// Check for var usage',
        suggestion: 'Replace var with let/const for better variable scoping',
        file: filePath,
        source: 'style-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.violations++;
      metrics.styleScore -= 5;
    }

    if (hasFunction && !hasOldArrayMethods) {
      issues.push({
        type: 'style',
        severity: 'info',
        title: 'Consider arrow functions',
        description: 'Arrow functions provide better lexical this binding',
        line: 1,
        code: '// Check for function declarations',
        suggestion: 'Consider using arrow functions for better consistency',
        file: filePath,
        source: 'style-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.violations++;
      metrics.styleScore -= 3;
    }
  }

  async generateStyleSuggestions(code, filePath) {
    if (!this.aiService.openai) {
      return [];
    }

    try {
      const response = await this.aiService.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a code style expert. Analyze the provided code for style issues and provide specific, actionable style recommendations. Focus on consistency, readability, modern JavaScript best practices, and clean code principles.'
          },
          {
            role: 'user',
            content: `Analyze this code for style issues:\n\`\`\`\n${code}\n\`\`\``
          }
        ],
        temperature: 0.1,
        max_tokens: 1000
      });

      return this.parseStyleSuggestions(response.choices[0].message.content, filePath);

    } catch (error) {
      console.warn('AI style analysis failed:', error.message);
      return [];
    }
  }

  parseStyleSuggestions(aiResponse, filePath) {
    const suggestions = [];
    const lines = aiResponse.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.includes('Style Issue:') || line.includes('Improvement:') || line.includes('Suggestion:')) {
        const nextLine = lines[i + 1]?.trim() || '';
        
        suggestions.push({
          type: 'style',
          severity: line.includes('Critical') ? 'critical' : 'info',
          title: line.replace(/^(Style Issue|Improvement|Suggestion):\s*/, ''),
          description: nextLine,
          suggestion: nextLine,
          file: filePath,
          source: 'ai-style',
          timestamp: new Date().toISOString()
        });
      }
    }

    return suggestions;
  }
}
