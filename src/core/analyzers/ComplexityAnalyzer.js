export class ComplexityAnalyzer {
  constructor(aiService) {
    this.aiService = aiService;
  }

  async analyze(code, filePath) {
    const issues = [];
    const suggestions = [];
    const metrics = {
      complexityScore: 100,
      cyclomaticComplexity: 0,
      cognitiveComplexity: 0,
      maintainabilityIndex: 0,
      linesOfCode: 0,
      commentRatio: 0
    };

    const lines = code.split('\n');
    metrics.linesOfCode = lines.length;

    const cyclomaticComplexity = this.calculateCyclomaticComplexity(code);
    metrics.cyclomaticComplexity = cyclomaticComplexity;

    const cognitiveComplexity = this.calculateCognitiveComplexity(code);
    metrics.cognitiveComplexity = cognitiveComplexity;

    const maintainabilityIndex = this.calculateMaintainabilityIndex(code, cyclomaticComplexity);
    metrics.maintainabilityIndex = maintainabilityIndex;

    const commentRatio = this.calculateCommentRatio(code);
    metrics.commentRatio = commentRatio;

    this.generateComplexityIssues(code, filePath, lines, issues, metrics);

    if (this.aiService) {
      try {
        const aiSuggestions = await this.generateComplexitySuggestions(code, filePath);
        suggestions.push(...aiSuggestions);
      } catch (error) {
        console.warn('AI complexity analysis failed:', error.message);
      }
    }

    return {
      issues,
      suggestions,
      metrics: {
        ...metrics,
        complexityScore: Math.max(0, 100 - (cyclomaticComplexity * 5) - (cognitiveComplexity * 3))
      }
    };
  }

  calculateCyclomaticComplexity(code) {
    let complexity = 1; // Base complexity
    
    // Decision points that increase complexity
    const decisionPatterns = [
      /if\s*\(/g,
      /else\s+if\s*\(/g,
      /while\s*\(/g,
      /for\s*\(/g,
      /switch\s*\(/g,
      /case\s+/g,
      /catch\s*\(/g,
      /&&/g,
      /\|\|/g,
      /\?/g,
      /throw\s+/g
    ];

    for (const pattern of decisionPatterns) {
      const matches = code.match(pattern);
      if (matches) {
        complexity += matches.length;
      }
    }

    return complexity;
  }

  calculateCognitiveComplexity(code) {
    let complexity = 0;
    const lines = code.split('\n');
    let nestingLevel = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Increase complexity for control structures
      if (line.match(/if\s*\(/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/else\s+if\s*\(/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/else\s*\{/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/while\s*\(/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/for\s*\(/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/switch\s*\(/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/case\s+/)) {
        complexity += 1;
      } else if (line.match(/catch\s*\(/)) {
        complexity += 1 + nestingLevel;
        nestingLevel++;
      } else if (line.match(/\}/)) {
        nestingLevel = Math.max(0, nestingLevel - 1);
      }
    }

    return complexity;
  }

  calculateMaintainabilityIndex(code, cyclomaticComplexity) {
    const linesOfCode = code.split('\n').length;
    const commentLines = (code.match(/\/\/.*|\/\*[\s\S]*?\*\//g) || []).length;
    const commentRatio = commentLines / linesOfCode;
    
    // Simplified maintainability index calculation
    const halsteadVolume = this.calculateHalsteadVolume(code);
    const maintainabilityIndex = Math.max(0, 171 - 5.2 * Math.log(halsteadVolume) - 0.23 * cyclomaticComplexity - 16.2 * Math.log(linesOfCode) + 50 * Math.sin(Math.sqrt(2.4 * commentRatio)));
    
    return Math.round(maintainabilityIndex);
  }

  calculateHalsteadVolume(code) {
    // Simplified Halstead volume calculation
    const operators = (code.match(/[+\-*/=<>!&|?:,;{}()[\]]/g) || []).length;
    const operands = (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length;
    
    return (operators + operands) * Math.log2(operators + operands);
  }

  calculateCommentRatio(code) {
    const lines = code.split('\n');
    const totalLines = lines.length;
    const commentLines = lines.filter(line => {
      const trimmed = line.trim();
      return trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*');
    }).length;
    
    return totalLines > 0 ? (commentLines / totalLines) * 100 : 0;
  }

  generateComplexityIssues(code, filePath, lines, issues, metrics) {
    const { cyclomaticComplexity, cognitiveComplexity, maintainabilityIndex, commentRatio } = metrics;

    // Cyclomatic complexity issues
    if (cyclomaticComplexity > 10) {
      issues.push({
        type: 'complexity',
        severity: 'critical',
        title: 'High cyclomatic complexity',
        description: `Cyclomatic complexity is ${cyclomaticComplexity}, which is very high`,
        line: 1,
        code: '// High cyclomatic complexity detected',
        suggestion: 'Break down complex functions into smaller, focused functions',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    } else if (cyclomaticComplexity > 5) {
      issues.push({
        type: 'complexity',
        severity: 'warning',
        title: 'Moderate cyclomatic complexity',
        description: `Cyclomatic complexity is ${cyclomaticComplexity}, consider refactoring`,
        line: 1,
        code: '// Moderate cyclomatic complexity detected',
        suggestion: 'Consider breaking down this function into smaller parts',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    }

    // Cognitive complexity issues
    if (cognitiveComplexity > 15) {
      issues.push({
        type: 'complexity',
        severity: 'critical',
        title: 'High cognitive complexity',
        description: `Cognitive complexity is ${cognitiveComplexity}, which is very high`,
        line: 1,
        code: '// High cognitive complexity detected',
        suggestion: 'Simplify the logic flow and reduce nesting levels',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    } else if (cognitiveComplexity > 8) {
      issues.push({
        type: 'complexity',
        severity: 'warning',
        title: 'Moderate cognitive complexity',
        description: `Cognitive complexity is ${cognitiveComplexity}, consider simplification`,
        line: 1,
        code: '// Moderate cognitive complexity detected',
        suggestion: 'Consider simplifying the logic and reducing nesting',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    }

    // Maintainability index issues
    if (maintainabilityIndex < 20) {
      issues.push({
        type: 'complexity',
        severity: 'critical',
        title: 'Very low maintainability',
        description: `Maintainability index is ${maintainabilityIndex}, code is very difficult to maintain`,
        line: 1,
        code: '// Very low maintainability detected',
        suggestion: 'Refactor code to improve maintainability - break down large functions, add comments, reduce complexity',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    } else if (maintainabilityIndex < 50) {
      issues.push({
        type: 'complexity',
        severity: 'warning',
        title: 'Low maintainability',
        description: `Maintainability index is ${maintainabilityIndex}, consider improving code structure`,
        line: 1,
        code: '// Low maintainability detected',
        suggestion: 'Improve code structure and add documentation to increase maintainability',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    }

    // Comment ratio issues
    if (commentRatio < 10) {
      issues.push({
        type: 'complexity',
        severity: 'info',
        title: 'Low comment ratio',
        description: `Comment ratio is ${commentRatio.toFixed(1)}%, consider adding more documentation`,
        line: 1,
        code: '// Low comment ratio detected',
        suggestion: 'Add more comments to explain complex logic and improve code documentation',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    }

    // Function length issues
    const functionLength = this.calculateFunctionLength(code);
    if (functionLength > 50) {
      issues.push({
        type: 'complexity',
        severity: 'warning',
        title: 'Long function',
        description: `Function has ${functionLength} lines, consider breaking it down`,
        line: 1,
        code: '// Long function detected',
        suggestion: 'Break down long functions into smaller, focused functions',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    }

    // Deep nesting issues
    const maxNesting = this.calculateMaxNesting(code);
    if (maxNesting > 4) {
      issues.push({
        type: 'complexity',
        severity: 'warning',
        title: 'Deep nesting',
        description: `Maximum nesting level is ${maxNesting}, consider reducing`,
        line: 1,
        code: '// Deep nesting detected',
        suggestion: 'Reduce nesting levels by using early returns, guard clauses, or extracting functions',
        file: filePath,
        source: 'complexity-analyzer',
        timestamp: new Date().toISOString()
      });
    }
  }

  calculateFunctionLength(code) {
    const lines = code.split('\n');
    let maxLength = 0;
    let currentLength = 0;
    let inFunction = false;

    for (const line of lines) {
      if (line.trim().match(/function\s+\w+|const\s+\w+\s*=\s*\(|let\s+\w+\s*=\s*\(|var\s+\w+\s*=\s*\(/)) {
        inFunction = true;
        currentLength = 1;
      } else if (inFunction) {
        if (line.trim() === '}' || line.trim().match(/^\s*\}\s*$/)) {
          maxLength = Math.max(maxLength, currentLength);
          inFunction = false;
          currentLength = 0;
        } else {
          currentLength++;
        }
      }
    }

    return maxLength;
  }

  calculateMaxNesting(code) {
    const lines = code.split('\n');
    let maxNesting = 0;
    let currentNesting = 0;

    for (const line of lines) {
      if (line.includes('{')) {
        currentNesting++;
        maxNesting = Math.max(maxNesting, currentNesting);
      } else if (line.includes('}')) {
        currentNesting = Math.max(0, currentNesting - 1);
      }
    }

    return maxNesting;
  }

  async generateComplexitySuggestions(code, filePath) {
    if (!this.aiService.openai) {
      return [];
    }

    try {
      const response = await this.aiService.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a code complexity expert. Analyze the provided code for complexity issues and provide specific, actionable suggestions to reduce complexity, improve maintainability, and enhance code readability. Focus on refactoring opportunities, design patterns, and clean code principles.'
          },
          {
            role: 'user',
            content: `Analyze this code for complexity issues:\n\`\`\`\n${code}\n\`\`\``
          }
        ],
        temperature: 0.1,
        max_tokens: 1000
      });

      return this.parseComplexitySuggestions(response.choices[0].message.content, filePath);

    } catch (error) {
      console.warn('AI complexity analysis failed:', error.message);
      return [];
    }
  }

  parseComplexitySuggestions(aiResponse, filePath) {
    const suggestions = [];
    const lines = aiResponse.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.includes('Complexity Issue:') || line.includes('Refactoring:') || line.includes('Suggestion:')) {
        const nextLine = lines[i + 1]?.trim() || '';
        
        suggestions.push({
          type: 'complexity',
          severity: line.includes('Critical') ? 'critical' : 'warning',
          title: line.replace(/^(Complexity Issue|Refactoring|Suggestion):\s*/, ''),
          description: nextLine,
          suggestion: nextLine,
          file: filePath,
          source: 'ai-complexity',
          timestamp: new Date().toISOString()
        });
      }
    }

    return suggestions;
  }
}
