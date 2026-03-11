/**
 * Minimal "unit test" - in a real app you would use Jest/Mocha.
 * Pipeline runs this; if it fails, the pipeline fails and we do not deploy.
 */
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg || 'Assertion failed');
};

// Dummy tests to show pipeline running tests
assert(process.env !== undefined, 'env should exist');
assert(typeof require('http') === 'function' || typeof require('http').createServer === 'function', 'http module');
console.log('All tests passed.');
process.exit(0);
