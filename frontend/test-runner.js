#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Hotel PMS - Test Suite Runner\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, description) {
  log(`\n${description}`, 'cyan');
  log(`Running: ${command}`, 'yellow');
  
  try {
    const output = execSync(command, { 
      stdio: 'inherit',
      cwd: process.cwd()
    });
    log(`✅ ${description} completed successfully`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    log(`Error: ${error.message}`, 'red');
    return false;
  }
}

function createTestReport() {
  const reportDir = path.join(process.cwd(), 'test-reports');
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportFile = path.join(reportDir, `test-report-${timestamp}.md`);
  
  const report = `# Hotel PMS Test Report

**Generated:** ${new Date().toLocaleString()}

## Test Suite Results

### Unit Tests (Jest)
- **Location:** \`src/__tests__/\`
- **Coverage:** Check \`coverage/lcov-report/index.html\`

### Integration Tests
- **Location:** \`src/__tests__/integration/\`
- **Focus:** User flows and component interactions

### E2E Tests (Playwright)
- **Location:** \`e2e/\`
- **Report:** Check \`playwright-report/index.html\`

### QA Tests
- **Accessibility:** \`src/__tests__/qa/accessibility.test.tsx\`
- **Performance:** \`src/__tests__/qa/performance.test.tsx\`
- **Validation:** \`src/__tests__/qa/validation.test.tsx\`

## Test Commands

\`\`\`bash
# Run all unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run all tests
npm run test:all
\`\`\`

## Coverage Goals

- **Branches:** 70%
- **Functions:** 70%
- **Lines:** 70%
- **Statements:** 70%

## Test Categories

1. **Unit Tests:** Individual component testing
2. **Integration Tests:** Component interaction testing
3. **E2E Tests:** Full user workflow testing
4. **Accessibility Tests:** WCAG compliance testing
5. **Performance Tests:** Load and render time testing
6. **Security Tests:** Input validation and XSS prevention
`;

  fs.writeFileSync(reportFile, report);
  log(`📊 Test report generated: ${reportFile}`, 'magenta');
}

async function main() {
  const args = process.argv.slice(2);
  const testType = args[0] || 'all';
  
  let success = true;
  
  switch (testType) {
    case 'unit':
      success = runCommand('npm run test', '🔬 Running Unit Tests');
      break;
      
    case 'coverage':
      success = runCommand('npm run test:coverage', '📊 Running Tests with Coverage');
      break;
      
    case 'e2e':
      success = runCommand('npm run test:e2e', '🎭 Running E2E Tests');
      break;
      
    case 'e2e-ui':
      success = runCommand('npm run test:e2e:ui', '🎭 Running E2E Tests with UI');
      break;
      
    case 'watch':
      success = runCommand('npm run test:watch', '👀 Running Tests in Watch Mode');
      break;
      
    case 'all':
    default:
      log('🚀 Running Complete Test Suite', 'bright');
      
      // Run unit tests with coverage
      if (!runCommand('npm run test:coverage', '🔬 Unit Tests with Coverage')) {
        success = false;
      }
      
      // Run E2E tests
      if (!runCommand('npm run test:e2e', '🎭 E2E Tests')) {
        success = false;
      }
      
      break;
  }
  
  // Generate test report
  createTestReport();
  
  if (success) {
    log('\n🎉 All tests completed successfully!', 'green');
    log('📊 Check the generated reports for detailed results:', 'cyan');
    log('  - Unit Test Coverage: coverage/lcov-report/index.html', 'yellow');
    log('  - E2E Test Report: playwright-report/index.html', 'yellow');
    log('  - Test Summary: test-reports/', 'yellow');
  } else {
    log('\n💥 Some tests failed. Please check the output above.', 'red');
    process.exit(1);
  }
}

// Handle command line arguments
if (require.main === module) {
  main().catch(error => {
    log(`Fatal error: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { runCommand, createTestReport };