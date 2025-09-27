export class PerformanceAnalyzer {
  constructor(aiService) {
    this.aiService = aiService;
    this.performancePatterns = [
      {
        pattern: /for\s*\(\s*let\s+\w+\s*=\s*0\s*;\s*\w+\s*<\s*array\.length\s*;\s*\w+\+\+\s*\)/g,
        severity: 'warning',
        title: 'Inefficient array iteration',
        description: 'Accessing array.length in loop condition is inefficient',
        suggestion: 'Cache array.length or use for...of loop'
      },
      {
        pattern: /document\.getElementById\s*\(/g,
        severity: 'info',
        title: 'Repeated DOM queries',
        description: 'Repeated DOM queries can be expensive',
        suggestion: 'Cache DOM elements in variables'
      },
      {
        pattern: /innerHTML\s*\+=/g,
        severity: 'warning',
        title: 'String concatenation in innerHTML',
        description: 'String concatenation in innerHTML can cause reflows',
        suggestion: 'Use DocumentFragment or build string first'
      },
      {
        pattern: /setTimeout\s*\(\s*function\s*\(\s*\)\s*\{[^}]*\}\s*,\s*0\s*\)/g,
        severity: 'info',
        title: 'setTimeout with 0 delay',
        description: 'Consider using requestAnimationFrame for DOM updates',
        suggestion: 'Use requestAnimationFrame for better performance'
      },
      {
        pattern: /\.map\s*\(\s*[^)]*\s*\)\s*\.filter\s*\(\s*[^)]*\s*\)/g,
        severity: 'info',
        title: 'Chained array methods',
        description: 'Multiple array iterations can be optimized',
        suggestion: 'Consider using reduce() for single-pass operations'
      },
      {
        pattern: /JSON\.parse\s*\(\s*JSON\.stringify\s*\(/g,
        severity: 'warning',
        title: 'Deep clone using JSON methods',
        description: 'JSON methods for deep cloning are slow and limited',
        suggestion: 'Use structuredClone() or a proper deep clone library'
      },
      {
        pattern: /eval\s*\(/g,
        severity: 'critical',
        title: 'Use of eval()',
        description: 'eval() is extremely slow and dangerous',
        suggestion: 'Use Function constructor or avoid dynamic code execution'
      },
      {
        pattern: /with\s*\(/g,
        severity: 'warning',
        title: 'Use of with statement',
        description: 'with statement is slow and deprecated',
        suggestion: 'Use object destructuring or direct property access'
      }
    ];
  }

  async analyze(code, filePath) {
    const issues = [];
    const suggestions = [];
    const metrics = {
      performanceScore: 100,
      optimizations: 0,
      warnings: 0,
      complexity: 0
    };

    const lines = code.split('\n');

    // Check for performance patterns
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      for (const pattern of this.performancePatterns) {
        const matches = line.match(pattern.pattern);
        if (matches) {
          const issue = {
            type: 'performance',
            severity: pattern.severity,
            title: pattern.title,
            description: pattern.description,
            line: lineNumber,
            code: line.trim(),
            suggestion: pattern.suggestion,
            file: filePath,
            source: 'performance-analyzer',
            timestamp: new Date().toISOString()
          };

          issues.push(issue);

          // Update metrics
          if (pattern.severity === 'critical') {
            metrics.performanceScore -= 25;
          } else if (pattern.severity === 'warning') {
            metrics.warnings++;
            metrics.performanceScore -= 15;
          } else {
            metrics.optimizations++;
            metrics.performanceScore -= 5;
          }
        }
      }
    }

    const complexity = this.calculateComplexity(code);
    metrics.complexity = complexity;

    if (complexity > 10) {
      issues.push({
        type: 'performance',
        severity: 'warning',
        title: 'High cyclomatic complexity',
        description: `Function has complexity of ${complexity}, consider refactoring`,
        line: 1,
        code: '// High complexity detected',
        suggestion: 'Break down complex functions into smaller, focused functions',
        file: filePath,
        source: 'performance-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.performanceScore -= 20;
    }

    this.checkMemoryLeaks(code, filePath, lines, issues, metrics);

    this.checkAsyncPatterns(code, filePath, lines, issues, metrics);

    if (this.aiService) {
      try {
        const aiSuggestions = await this.generatePerformanceSuggestions(code, filePath);
        suggestions.push(...aiSuggestions);
      } catch (error) {
        console.warn('AI performance analysis failed:', error.message);
      }
    }

    return {
      issues,
      suggestions,
      metrics: {
        ...metrics,
        performanceScore: Math.max(0, metrics.performanceScore)
      }
    };
  }

  calculateComplexity(code) {
    let complexity = 1; // Base complexity
    
    // Count decision points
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
      /\?/g
    ];

    for (const pattern of decisionPatterns) {
      const matches = code.match(pattern);
      if (matches) {
        complexity += matches.length;
      }
    }

    return complexity;
  }

  checkMemoryLeaks(code, filePath, lines, issues, metrics) {
    // Check for event listeners without cleanup
    const hasAddEventListener = /addEventListener/.test(code);
    const hasRemoveEventListener = /removeEventListener/.test(code);
    
    if (hasAddEventListener && !hasRemoveEventListener) {
      issues.push({
        type: 'performance',
        severity: 'warning',
        title: 'Potential memory leak',
        description: 'Event listeners added but not removed',
        line: 1,
        code: '// Check for event listener cleanup',
        suggestion: 'Ensure event listeners are properly removed to prevent memory leaks',
        file: filePath,
        source: 'performance-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.warnings++;
      metrics.performanceScore -= 15;
    }

    // Check for intervals/timeouts without cleanup
    const hasSetInterval = /setInterval/.test(code);
    const hasClearInterval = /clearInterval/.test(code);
    const hasSetTimeout = /setTimeout/.test(code);
    const hasClearTimeout = /clearTimeout/.test(code);
    
    if ((hasSetInterval && !hasClearInterval) || (hasSetTimeout && !hasClearTimeout)) {
      issues.push({
        type: 'performance',
        severity: 'warning',
        title: 'Potential memory leak',
        description: 'Timers/intervals may not be properly cleared',
        line: 1,
        code: '// Check for timer cleanup',
        suggestion: 'Ensure all timers and intervals are properly cleared',
        file: filePath,
        source: 'performance-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.warnings++;
      metrics.performanceScore -= 15;
    }
  }

  checkAsyncPatterns(code, filePath, lines, issues, metrics) {
    // Check for Promise anti-patterns
    const hasPromiseAll = /Promise\.all/.test(code);
    const hasSequentialAwaits = /await.*await/.test(code);
    
    if (hasSequentialAwaits && !hasPromiseAll) {
      issues.push({
        type: 'performance',
        severity: 'info',
        title: 'Sequential async operations',
        description: 'Consider using Promise.all() for parallel async operations',
        line: 1,
        code: '// Check for parallel async operations',
        suggestion: 'Use Promise.all() to run async operations in parallel when possible',
        file: filePath,
        source: 'performance-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.performanceScore -= 10;
    }

    // Check for unnecessary async/await
    const hasUnnecessaryAwait = /await\s+[^a-zA-Z_$][^a-zA-Z0-9_$]*\s*[^a-zA-Z0-9_$]/g;
    const matches = code.match(hasUnnecessaryAwait);
    if (matches) {
      issues.push({
        type: 'performance',
        severity: 'info',
        title: 'Unnecessary await',
        description: 'await used on non-Promise value',
        line: 1,
        code: '// Check for unnecessary await',
        suggestion: 'Remove await for non-Promise values',
        file: filePath,
        source: 'performance-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.performanceScore -= 5;
    }
  }

  async generatePerformanceSuggestions(code, filePath) {
    if (!this.aiService.openai) {
      return [];
    }

    try {
      const response = await this.aiService.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a performance optimization expert. Analyze the provided code for performance bottlenecks and provide specific, actionable optimization recommendations. Focus on algorithmic efficiency, memory usage, DOM manipulation, and modern JavaScript performance best practices.'
          },
          {
            role: 'user',
            content: `Analyze this code for performance issues:\n\`\`\`\n${code}\n\`\`\``
          }
        ],
        temperature: 0.1,
        max_tokens: 1000
      });

      return this.parsePerformanceSuggestions(response.choices[0].message.content, filePath);

    } catch (error) {
      console.warn('AI performance analysis failed:', error.message);
      return [];
    }
  }

  parsePerformanceSuggestions(aiResponse, filePath) {
    const suggestions = [];
    const lines = aiResponse.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.includes('Performance Issue:') || line.includes('Optimization:') || line.includes('Bottleneck:')) {
        const nextLine = lines[i + 1]?.trim() || '';
        
        suggestions.push({
          type: 'performance',
          severity: line.includes('Critical') ? 'critical' : 'warning',
          title: line.replace(/^(Performance Issue|Optimization|Bottleneck):\s*/, ''),
          description: nextLine,
          suggestion: nextLine,
          file: filePath,
          source: 'ai-performance',
          timestamp: new Date().toISOString()
        });
      }
    }

    return suggestions;
  }
}
