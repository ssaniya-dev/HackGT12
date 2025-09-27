export class SecurityAnalyzer {
  constructor(aiService) {
    this.aiService = aiService;
    this.securityPatterns = [
      {
        pattern: /eval\s*\(/g,
        severity: 'critical',
        title: 'Use of eval() function',
        description: 'eval() can execute arbitrary code and is a security risk',
        suggestion: 'Use safer alternatives like JSON.parse() or Function constructor'
      },
      {
        pattern: /innerHTML\s*=/g,
        severity: 'warning',
        title: 'Direct innerHTML assignment',
        description: 'Direct innerHTML assignment can lead to XSS vulnerabilities',
        suggestion: 'Use textContent or sanitize HTML before assignment'
      },
      {
        pattern: /document\.write\s*\(/g,
        severity: 'warning',
        title: 'Use of document.write()',
        description: 'document.write() can be dangerous and is deprecated',
        suggestion: 'Use DOM manipulation methods instead'
      },
      {
        pattern: /password\s*=\s*['"][^'"]*['"]/gi,
        severity: 'critical',
        title: 'Hardcoded password',
        description: 'Passwords should never be hardcoded in source code',
        suggestion: 'Use environment variables or secure configuration management'
      },
      {
        pattern: /api[_-]?key\s*=\s*['"][^'"]*['"]/gi,
        severity: 'critical',
        title: 'Hardcoded API key',
        description: 'API keys should not be hardcoded in source code',
        suggestion: 'Use environment variables or secure key management'
      },
      {
        pattern: /sql\s*=\s*['"][^'"]*['"]\s*\+/gi,
        severity: 'critical',
        title: 'SQL injection vulnerability',
        description: 'String concatenation in SQL queries can lead to SQL injection',
        suggestion: 'Use parameterized queries or prepared statements'
      },
      {
        pattern: /localStorage\.setItem\s*\(\s*['"]token['"]/gi,
        severity: 'warning',
        title: 'Sensitive data in localStorage',
        description: 'Storing sensitive tokens in localStorage is not secure',
        suggestion: 'Use httpOnly cookies or secure session storage'
      },
      {
        pattern: /http:\/\//g,
        severity: 'warning',
        title: 'Insecure HTTP protocol',
        description: 'Using HTTP instead of HTTPS can expose data in transit',
        suggestion: 'Use HTTPS for all external requests'
      },
      {
        pattern: /crypto\.randomBytes\s*\(\s*[0-9]+\s*\)/g,
        severity: 'info',
        title: 'Weak random number generation',
        description: 'Consider using crypto.randomUUID() or crypto.getRandomValues() for better randomness',
        suggestion: 'Use crypto.randomUUID() for UUIDs or crypto.getRandomValues() for random bytes'
      }
    ];
  }

  async analyze(code, filePath) {
    const issues = [];
    const suggestions = [];
    const metrics = {
      securityScore: 100,
      vulnerabilities: 0,
      warnings: 0
    };

    const lines = code.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      for (const pattern of this.securityPatterns) {
        const matches = line.match(pattern.pattern);
        if (matches) {
          const issue = {
            type: 'security',
            severity: pattern.severity,
            title: pattern.title,
            description: pattern.description,
            line: lineNumber,
            code: line.trim(),
            suggestion: pattern.suggestion,
            file: filePath,
            source: 'security-analyzer',
            timestamp: new Date().toISOString()
          };

          issues.push(issue);

          if (pattern.severity === 'critical') {
            metrics.vulnerabilities++;
            metrics.securityScore -= 20;
          } else if (pattern.severity === 'warning') {
            metrics.warnings++;
            metrics.securityScore -= 10;
          } else {
            metrics.securityScore -= 5;
          }
        }
      }
    }

    this.checkSecurityAntiPatterns(code, filePath, lines, issues, metrics);

    if (this.aiService) {
      try {
        const aiSuggestions = await this.generateSecuritySuggestions(code, filePath);
        suggestions.push(...aiSuggestions);
      } catch (error) {
        console.warn('AI security analysis failed:', error.message);
      }
    }

    return {
      issues,
      suggestions,
      metrics: {
        ...metrics,
        securityScore: Math.max(0, metrics.securityScore)
      }
    };
  }

  checkSecurityAntiPatterns(code, filePath, lines, issues, metrics) {
    const hasInputValidation = /validate|sanitize|escape|trim/.test(code);
    const hasUserInput = /input|form|query|param|body/.test(code);
    
    if (hasUserInput && !hasInputValidation) {
      issues.push({
        type: 'security',
        severity: 'warning',
        title: 'Missing input validation',
        description: 'User input should be validated and sanitized',
        line: 1,
        code: '// Check for input validation patterns',
        suggestion: 'Add input validation and sanitization for all user inputs',
        file: filePath,
        source: 'security-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.warnings++;
      metrics.securityScore -= 15;
    }

    const hasCors = /cors|Access-Control-Allow-Origin/.test(code);
    const hasApiEndpoints = /app\.(get|post|put|delete)|router\.(get|post|put|delete)/.test(code);
    
    if (hasApiEndpoints && !hasCors) {
      issues.push({
        type: 'security',
        severity: 'info',
        title: 'Consider CORS configuration',
        description: 'API endpoints should have proper CORS configuration',
        line: 1,
        code: '// Check for CORS configuration',
        suggestion: 'Configure CORS headers for API endpoints',
        file: filePath,
        source: 'security-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.securityScore -= 5;
    }

    const hasAuth = /auth|login|jwt|token|session/.test(code);
    const hasProtectedRoutes = /middleware|protect|requireAuth/.test(code);
    
    if (hasAuth && !hasProtectedRoutes) {
      issues.push({
        type: 'security',
        severity: 'warning',
        title: 'Missing route protection',
        description: 'Authenticated routes should be properly protected',
        line: 1,
        code: '// Check for route protection',
        suggestion: 'Add authentication middleware to protect sensitive routes',
        file: filePath,
        source: 'security-analyzer',
        timestamp: new Date().toISOString()
      });
      metrics.warnings++;
      metrics.securityScore -= 10;
    }
  }

  async generateSecuritySuggestions(code, filePath) {
    if (!this.aiService.openai) {
      return [];
    }

    try {
      const response = await this.aiService.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a cybersecurity expert. Analyze the provided code for security vulnerabilities and provide specific, actionable security recommendations. Focus on OWASP Top 10 vulnerabilities, secure coding practices, and modern security best practices.'
          },
          {
            role: 'user',
            content: `Analyze this code for security issues:\n\`\`\`\n${code}\n\`\`\``
          }
        ],
        temperature: 0.1,
        max_tokens: 1000
      });

      return this.parseSecuritySuggestions(response.choices[0].message.content, filePath);

    } catch (error) {
      console.warn('AI security analysis failed:', error.message);
      return [];
    }
  }

  parseSecuritySuggestions(aiResponse, filePath) {
    const suggestions = [];
    const lines = aiResponse.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.includes('Security Issue:') || line.includes('Vulnerability:') || line.includes('Recommendation:')) {
        const nextLine = lines[i + 1]?.trim() || '';
        
        suggestions.push({
          type: 'security',
          severity: line.includes('Critical') ? 'critical' : 'warning',
          title: line.replace(/^(Security Issue|Vulnerability|Recommendation):\s*/, ''),
          description: nextLine,
          suggestion: nextLine,
          file: filePath,
          source: 'ai-security',
          timestamp: new Date().toISOString()
        });
      }
    }

    return suggestions;
  }
}
