# Demo Files

This directory contains sample code files to demonstrate the Warp Code Review Assistant's capabilities.

## Sample Files

### `sample-code.js`
A JavaScript file containing various types of issues that the code review assistant can detect:

- **Security Issues**: Hardcoded passwords, eval() usage, XSS vulnerabilities
- **Performance Issues**: Inefficient loops, string concatenation, sequential async operations
- **Style Issues**: Use of var instead of let/const, == instead of ===, console.log statements
- **Complexity Issues**: Deep nesting, long functions, high cyclomatic complexity

## Running the Demo

1. **Basic Review**:
   ```bash
   warp-review demo/sample-code.js
   ```

2. **Focus on Security**:
   ```bash
   warp-review demo/sample-code.js --focus security
   ```

3. **Auto-fix Issues**:
   ```bash
   warp-review demo/sample-code.js --fix
   ```

4. **Generate Report**:
   ```bash
   warp-review demo/sample-code.js --report --output demo-report.html
   ```

5. **Watch Mode**:
   ```bash
   warp-review demo/ --watch
   ```

## Expected Results

The assistant should detect:
- 3+ security issues (critical)
- 4+ performance issues (warning/info)
- 6+ style issues (info)
- 2+ complexity issues (warning)

## Testing Different Analysis Types

You can test specific analysis types by using the `--focus` option:

- `--focus security` - Only security analysis
- `--focus performance` - Only performance analysis
- `--focus style` - Only style analysis
- `--focus complexity` - Only complexity analysis
- `--focus security,performance` - Multiple analysis types
