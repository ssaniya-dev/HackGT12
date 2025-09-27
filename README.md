# 🚀 Warp Code Review Assistant

> **AI-Powered Developer Experience Enhancement for Warp Terminal**

A revolutionary code review assistant that integrates seamlessly with Warp terminal to provide real-time, intelligent code analysis, suggestions, and automated improvements. Built for HackGT12 to enhance the developer experience throughout the entire development lifecycle.

## ✨ Features

### 🧠 Intelligent Code Analysis
- **Real-time code quality assessment** with AI-powered analysis
- **Security vulnerability detection** and prevention
- **Performance optimization suggestions** 
- **Code style and best practices enforcement**
- **Automated bug detection** before compilation

### 🔄 Seamless Warp Integration
- **Native Warp terminal integration** with custom commands
- **Real-time feedback** as you type
- **Interactive code suggestions** with one-click fixes
- **Customizable themes** matching your Warp setup
- **Background processing** without interrupting workflow

### 🛠️ Developer Experience Enhancements
- **One-command code review** with detailed reports
- **Automated refactoring suggestions** with explanations
- **Dependency analysis** and update recommendations
- **Code complexity metrics** and maintainability scores
- **Team collaboration features** with shared insights

### 🎯 Smart Suggestions
- **Context-aware recommendations** based on your codebase
- **Learning from your coding patterns** for personalized suggestions
- **Integration with popular frameworks** (React, Node.js, Python, etc.)
- **Documentation generation** for complex functions
- **Test case suggestions** for better coverage

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Warp Terminal
- OpenAI API key (optional, for advanced AI features)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd warp-code-review-assistant

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your OpenAI API key

# Start the assistant
npm start
```

### Warp Integration

1. **Add to Warp Commands**: The assistant automatically registers custom commands in Warp
2. **Enable Real-time Mode**: Use `warp-review --watch` for continuous analysis
3. **Review Current File**: Use `warp-review --file <filename>` for instant feedback

## 🎮 Usage Examples

### Basic Code Review
```bash
# Review current directory
warp-review

# Review specific file
warp-review --file src/components/Button.jsx

# Review with specific focus
warp-review --focus security,performance
```

### Real-time Analysis
```bash
# Watch mode for continuous feedback
warp-review --watch

# Watch specific file types
warp-review --watch --extensions js,ts,jsx,tsx
```

### Advanced Features
```bash
# Generate detailed report
warp-review --report --output report.html

# Fix issues automatically
warp-review --fix

# Compare with previous version
warp-review --compare HEAD~1
```

## 🏗️ Architecture

```
src/
├── core/           # Core analysis engine
├── ai/             # AI integration and processing
├── warp/           # Warp terminal integration
├── ui/             # User interface components
├── utils/          # Utility functions
└── config/         # Configuration management
```

## 🎨 Screenshots

### Real-time Code Analysis
![Real-time Analysis](docs/screenshots/realtime-analysis.png)

### Interactive Suggestions
![Interactive Suggestions](docs/screenshots/interactive-suggestions.png)

### Detailed Reports
![Detailed Reports](docs/screenshots/detailed-reports.png)

## 🔧 Configuration

The assistant can be configured through a `.warp-review.json` file:

```json
{
  "ai": {
    "provider": "openai",
    "model": "gpt-4",
    "enabled": true
  },
  "analysis": {
    "security": true,
    "performance": true,
    "style": true,
    "complexity": true
  },
  "warp": {
    "theme": "auto",
    "notifications": true,
    "autoFix": false
  }
}
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🏆 HackGT12 Submission

This project was created for HackGT12's Warp Developer Tool challenge, focusing on improving the developer experience through intelligent code analysis and real-time feedback in the Warp terminal environment.

### Key Innovation Points:
- **Seamless Warp Integration**: Native terminal commands and real-time feedback
- **AI-Powered Analysis**: Advanced code understanding and suggestions
- **Developer-Centric Design**: Built specifically for developer workflow enhancement
- **Extensible Architecture**: Easy to add new analysis types and integrations

---

**Built with ❤️ for the developer community**
