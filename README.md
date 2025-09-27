#  Warp Code Review Assistant - HackGT12

> **AI-Powered Developer Experience Enhancement for Warp Terminal**

A revolutionary code review assistant that integrates seamlessly with Warp terminal to provide real-time, intelligent code analysis, suggestions, and automated improvements. Built for HackGT12 to enhance the developer experience throughout the entire development lifecycle.

## Quick Start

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
