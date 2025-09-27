#!/bin/bash

# Warp Code Review Assistant Installation Script
# For HackGT12 Submission

set -e

echo "🚀 Installing Warp Code Review Assistant..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Make the main script executable
chmod +x src/index.js

# Create symlink for global access
if [ -w /usr/local/bin ]; then
    echo "🔗 Creating global symlink..."
    ln -sf "$(pwd)/src/index.js" /usr/local/bin/warp-review
    chmod +x /usr/local/bin/warp-review
else
    echo "⚠️  Cannot create global symlink. You may need to run with sudo or add to PATH manually."
    echo "   Add this to your ~/.bashrc or ~/.zshrc:"
    echo "   export PATH=\"$(pwd)/src:\$PATH\""
fi

# Setup Warp integration
echo "🔧 Setting up Warp integration..."
node src/index.js setup

# Create demo directory if it doesn't exist
mkdir -p demo

echo ""
echo "✅ Installation complete!"
echo ""
echo "🎉 Warp Code Review Assistant is ready to use!"
echo ""
echo "Quick start:"
echo "  warp-review --help                    # Show help"
echo "  warp-review demo/sample-code.js       # Review demo file"
echo "  warp-review --focus security          # Security-focused review"
echo "  warp-review --watch                   # Watch mode"
echo ""
echo "For HackGT12 submission:"
echo "  - Review the README.md for full documentation"
echo "  - Check out the demo/ directory for sample code"
echo "  - Try different analysis types with --focus"
echo ""
echo "Happy coding! 🚀"
