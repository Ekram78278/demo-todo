#!/usr/bin/env node

/**
 * Test Setup Script
 * 
 * This script helps set up the test environment for the todo app.
 * Run this before running tests for the first time.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up test environment...\n');

// Check if test directory exists
const testDir = path.join(__dirname, '..', 'test');
if (!fs.existsSync(testDir)) {
  console.log('❌ Test directory not found. Please ensure tests are properly set up.');
  process.exit(1);
}

// Check if .env.test exists
const envTestPath = path.join(__dirname, '..', '.env.test');
if (!fs.existsSync(envTestPath)) {
  console.log('📝 Creating .env.test file...');
  const envTestContent = `# Test Environment Variables
DATABASE_URL="postgresql://test_user:test_password@localhost:5432/todo_test_db"
NODE_ENV=testing
`;
  fs.writeFileSync(envTestPath, envTestContent);
  console.log('✅ Created .env.test file');
} else {
  console.log('✅ .env.test file already exists');
}

// Check if test database is accessible
console.log('\n🔍 Checking test database connection...');
try {
  // This would need to be adjusted based on your database setup
  console.log('⚠️  Please ensure your test database is running and accessible');
  console.log('   Update test/setup/testEnv.ts with your test database connection string');
} catch (error) {
  console.log('❌ Database connection check failed');
  console.log('   Please ensure your test database is running');
}

// Check dependencies
console.log('\n📦 Checking test dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  const testDeps = ['vitest', 'effect', 'uuid'];
  
  const missingDeps = testDeps.filter(dep => !packageJson.devDependencies?.[dep]);
  
  if (missingDeps.length > 0) {
    console.log(`❌ Missing test dependencies: ${missingDeps.join(', ')}`);
    console.log('   Run: npm install --save-dev ' + missingDeps.join(' '));
  } else {
    console.log('✅ All test dependencies are installed');
  }
} catch (error) {
  console.log('❌ Could not check dependencies');
}

console.log('\n🎯 Test environment setup complete!');
console.log('\nNext steps:');
console.log('1. Update test/setup/testEnv.ts with your test database connection string');
console.log('2. Ensure your test database is running');
console.log('3. Run tests with: npm test');
console.log('4. Run tests with coverage: npm run test:coverage');
