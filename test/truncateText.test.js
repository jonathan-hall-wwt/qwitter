/**
 * Simple test runner for truncateText utility
 * This is a basic Node.js test without external dependencies
 */

// Simple assertion helper
function assert(condition, message) {
  if (!condition) {
    throw new Error(`❌ Assertion failed: ${message}`);
  }
  console.log(`✅ ${message}`);
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`❌ ${message}\n   Expected: "${expected}"\n   Actual: "${actual}"`);
  }
  console.log(`✅ ${message}`);
}

// Import the function (using dynamic import for ES modules)
async function runTests() {
  console.log('\n🧪 Running truncateText tests...\n');
  
  // Dynamic import for ES module
  const { truncateText } = await import('../src/utils/truncateText.js');
  
  let passed = 0;
  let failed = 0;
  
  try {
    // Test 1: Basic truncation
    assertEqual(
      truncateText('Hello World', 5),
      'Hello...',
      'Should truncate text longer than maxLength and add ellipsis'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 2: Text within limit
    assertEqual(
      truncateText('Hi', 10),
      'Hi',
      'Should return text as-is when shorter than maxLength'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 3: Text exactly at limit
    assertEqual(
      truncateText('Hello', 5),
      'Hello',
      'Should return text as-is when exactly at maxLength'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 4: Empty string
    assertEqual(
      truncateText('', 5),
      '',
      'Should handle empty string'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 5: Null input
    assertEqual(
      truncateText(null, 5),
      '',
      'Should return empty string for null input'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 6: Undefined input
    assertEqual(
      truncateText(undefined, 5),
      '',
      'Should return empty string for undefined input'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 7: Non-string input
    assertEqual(
      truncateText(12345, 3),
      '',
      'Should return empty string for non-string input'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 8: Invalid maxLength (negative)
    assertEqual(
      truncateText('Hello World', -5),
      'Hello World',
      'Should return original text for negative maxLength'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 9: Invalid maxLength (non-number)
    assertEqual(
      truncateText('Hello World', 'invalid'),
      'Hello World',
      'Should return original text for non-number maxLength'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 10: Zero maxLength
    assertEqual(
      truncateText('Hello', 0),
      '...',
      'Should return only ellipsis for maxLength of 0'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 11: Long text truncation
    const longText = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit';
    const result = truncateText(longText, 20);
    assertEqual(
      result,
      'Lorem ipsum dolor si...',
      'Should truncate long text correctly'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  try {
    // Test 12: Text with special characters
    assertEqual(
      truncateText('Hello 👋 World 🌍', 8),
      'Hello 👋...',
      'Should handle text with emojis and special characters'
    );
    passed++;
  } catch (e) {
    console.error(e.message);
    failed++;
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(50) + '\n');
  
  if (failed > 0) {
    process.exit(1);
  }
}

// Run tests
runTests().catch(error => {
  console.error('❌ Test runner error:', error);
  process.exit(1);
});
