import OpenAI from 'openai';
import { ConfigManager } from '../config/ConfigManager.js';

export class AIService {
  constructor(configManager) {
    this.configManager = configManager;
    this.openai = null;
    this.initializeOpenAI();
  }

  async initializeOpenAI() {
    try {
      const apiKey = await this.configManager.get('OPENAI_API_KEY');
      if (apiKey && apiKey !== 'your_openai_api_key_here') {
        this.openai = new OpenAI({
          apiKey: apiKey
        });
      }
    } catch (error) {
      console.warn('⚠️  OpenAI API key not configured. AI features will be limited.');
    }
  }

  async generateSuggestions(code, filePath, analysisTypes = []) {
    if (!this.openai) {
      return this.generateBasicSuggestions(code, filePath);
    }

    try {
      const fileExtension = filePath.split('.').pop();
      const language = this.getLanguageFromExtension(fileExtension);
      
      const prompt = this.buildAnalysisPrompt(code, language, analysisTypes);
      
      const response = await this.openai.chat.completions.create({
        model: await this.configManager.get('AI_MODEL') || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert code reviewer and developer productivity assistant. Analyze the provided code and suggest improvements focusing on: ${analysisTypes.join(', ')}. Provide actionable, specific suggestions with code examples when helpful.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: parseFloat(await this.configManager.get('AI_TEMPERATURE')) || 0.1,
        max_tokens: parseInt(await this.configManager.get('AI_MAX_TOKENS')) || 2000
      });

      return this.parseAISuggestions(response.choices[0].message.content, filePath);

    } catch (error) {
      console.warn('⚠️  AI analysis failed, falling back to basic suggestions:', error.message);
      return this.generateBasicSuggestions(code, filePath);
    }
  }

  buildAnalysisPrompt(code, language, analysisTypes) {
    const focusAreas = analysisTypes.map(type => {
      switch (type) {
        case 'security': return 'security vulnerabilities, input validation, authentication, authorization';
        case 'performance': return 'performance bottlenecks, memory usage, algorithm efficiency, optimization opportunities';
        case 'style': return 'code style, naming conventions, formatting, best practices';
        case 'complexity': return 'code complexity, maintainability, readability, refactoring opportunities';
        default: return type;
      }
    }).join(', ');

    return `
Analyze this ${language} code and provide suggestions focusing on: ${focusAreas}

Code:
\`\`\`${language}
${code}
\`\`\`

Please provide:
1. Critical issues that need immediate attention
2. Performance improvements
3. Code style and best practice suggestions
4. Refactoring opportunities
5. Security considerations

Format your response as JSON with the following structure:
{
  "suggestions": [
    {
      "type": "issue|improvement|refactor|security",
      "severity": "critical|warning|info",
      "title": "Brief title",
      "description": "Detailed description",
      "line": line_number,
      "code": "affected code snippet",
      "suggestion": "specific improvement suggestion",
      "example": "code example if applicable"
    }
  ]
}
`;
  }

  parseAISuggestions(aiResponse, filePath) {
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.suggestions.map(suggestion => ({
          ...suggestion,
          file: filePath,
          source: 'ai',
          timestamp: new Date().toISOString()
        }));
      }
    } catch (error) {
      console.warn('⚠️  Could not parse AI response as JSON');
    }

    return this.parseTextSuggestions(aiResponse, filePath);
  }

  parseTextSuggestions(text, filePath) {
    const suggestions = [];
    const lines = text.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.includes('Critical:') || line.includes('Issue:') || line.includes('Suggestion:')) {
        suggestions.push({
          type: 'improvement',
          severity: line.includes('Critical:') ? 'critical' : 'warning',
          title: line.replace(/^(Critical|Issue|Suggestion):\s*/, ''),
          description: lines[i + 1]?.trim() || '',
          file: filePath,
          source: 'ai',
          timestamp: new Date().toISOString()
        });
      }
    }

    return suggestions;
  }

  generateBasicSuggestions(code, filePath) {
    const suggestions = [];
    const lines = code.split('\n');
    
    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      if (line.includes('console.log') && !line.includes('//')) {
        suggestions.push({
          type: 'improvement',
          severity: 'info',
          title: 'Remove debug console.log',
          description: 'Consider removing or commenting out console.log statements in production code',
          line: lineNumber,
          code: line.trim(),
          suggestion: 'Remove or comment out this console.log statement',
          file: filePath,
          source: 'basic',
          timestamp: new Date().toISOString()
        });
      }

      if (line.includes('TODO') || line.includes('FIXME')) {
        suggestions.push({
          type: 'improvement',
          severity: 'warning',
          title: 'Address TODO/FIXME',
          description: 'This code contains a TODO or FIXME comment that should be addressed',
          line: lineNumber,
          code: line.trim(),
          suggestion: 'Complete the TODO or FIXME item',
          file: filePath,
          source: 'basic',
          timestamp: new Date().toISOString()
        });
      }

      if (line.length > 120) {
        suggestions.push({
          type: 'style',
          severity: 'info',
          title: 'Line too long',
          description: 'Consider breaking this long line for better readability',
          line: lineNumber,
          code: line.trim(),
          suggestion: 'Break this line into multiple lines',
          file: filePath,
          source: 'basic',
          timestamp: new Date().toISOString()
        });
      }
    });

    return suggestions;
  }

  getLanguageFromExtension(extension) {
    const languageMap = {
      'js': 'javascript',
      'ts': 'typescript',
      'jsx': 'javascript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'go': 'go',
      'rs': 'rust',
      'php': 'php',
      'rb': 'ruby',
      'swift': 'swift',
      'kt': 'kotlin',
      'scala': 'scala'
    };
    
    return languageMap[extension] || 'text';
  }

  async generateDocumentation(code, filePath) {
    if (!this.openai) {
      return 'AI documentation generation requires OpenAI API key';
    }

    try {
      const fileExtension = filePath.split('.').pop();
      const language = this.getLanguageFromExtension(fileExtension);
      
      const response = await this.openai.chat.completions.create({
        model: await this.configManager.get('AI_MODEL') || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert technical writer. Generate comprehensive documentation for the provided ${language} code, including function descriptions, parameters, return values, and usage examples.`
          },
          {
            role: 'user',
            content: `Generate documentation for this ${language} code:\n\`\`\`${language}\n${code}\n\`\`\``
          }
        ],
        temperature: 0.3,
        max_tokens: 1500
      });

      return response.choices[0].message.content;

    } catch (error) {
      return `Documentation generation failed: ${error.message}`;
    }
  }

  async generateTests(code, filePath) {
    if (!this.openai) {
      return 'AI test generation requires OpenAI API key';
    }

    try {
      const fileExtension = filePath.split('.').pop();
      const language = this.getLanguageFromExtension(fileExtension);
      
      const response = await this.openai.chat.completions.create({
        model: await this.configManager.get('AI_MODEL') || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert in writing unit tests. Generate comprehensive test cases for the provided ${language} code, including edge cases and error scenarios. Use appropriate testing frameworks for the language.`
          },
          {
            role: 'user',
            content: `Generate test cases for this ${language} code:\n\`\`\`${language}\n${code}\n\`\`\``
          }
        ],
        temperature: 0.2,
        max_tokens: 2000
      });

      return response.choices[0].message.content;

    } catch (error) {
      return `Test generation failed: ${error.message}`;
    }
  }
}
