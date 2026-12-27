import assert from 'node:assert/strict';
import { isSafeExternalUrl } from '../services/searxngService.js';
import { ThinkTagSanitizer } from '../services/thinkSanitizer.js';
import { classifyDsaScope } from '../services/tutorService.js';

function testThinkTagSanitizer() {
  const sanitizer = new ThinkTagSanitizer();
  const chunks = [
    '<thi',
    'nk>secret private chain of thought step 1\nstep 2</thi',
    'nk>## Binary Search\n\nBinary search runs in $O(\\log n)$.',
  ];

  let visible = '';
  for (const ch of chunks) {
    visible += sanitizer.push(ch);
  }
  visible += sanitizer.flush();

  assert.equal(sanitizer.sawThinking, true);
  assert.ok(!visible.includes('secret private chain of thought'));
  assert.ok(!visible.includes('<think>'));
  assert.ok(visible.includes('## Binary Search'));

  // Plain response without <think>
  const plain = new ThinkTagSanitizer();
  const out = plain.push('Use `std::vector` in C++.') + plain.flush();
  assert.equal(plain.sawThinking, false);
  assert.equal(out, 'Use `std::vector` in C++.');
}

function testSsrfProtection() {
  const blocked = [
    'http://localhost:1234/v1/models',
    'http://127.0.0.1:8080/search',
    'http://10.0.0.5/admin',
    'http://172.16.0.1/internal',
    'http://192.168.1.10/router',
    'http://169.254.169.254/latest/meta-data',
    'http://[::1]:27017/',
    'file:///etc/passwd',
    'ftp://example.com/file',
  ];
  for (const url of blocked) {
    assert.equal(isSafeExternalUrl(url), false, `Expected SSRF block for ${url}`);
  }

  assert.equal(
    isSafeExternalUrl('https://en.cppreference.com/w/cpp/container/vector'),
    true,
  );
}

function testScopeClassifier() {
  assert.equal(classifyDsaScope('How does std::vector resize in C++?').allowed, true);
  assert.equal(classifyDsaScope('Give me a pasta recipe').allowed, false);
}

testThinkTagSanitizer();
testSsrfProtection();
testScopeClassifier();

console.log(
  JSON.stringify(
    {
      ok: true,
      thinkSanitizerTests: 'passed',
      ssrfProtectionTests: 'passed',
      scopeClassifierTests: 'passed',
    },
    null,
    2,
  ),
);
