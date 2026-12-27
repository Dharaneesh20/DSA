import assert from 'node:assert/strict';
import { parseMarkdownAst } from './markdownParser.js';

function runClientMarkdownTests() {
  const malformed = [
    '**BeginnerIntermediateExperienced**',
    'Intro paragraph ends here.## Next Section',
    '← PreviousPlayNext →Reset',
    '```mermaid',
    'flowchart LR',
    '  A["Head"] --> B["Tail"]',
    '```',
    '',
    '```python',
    'def hello(arr):',
    '    for x in arr:',
    '        print(x)',
    '```',
    '',
    '| Lang | Length |',
    '| --- | --- |',
    '| C | O(n) |',
    '| Python | O(1) |',
    '',
    '<details>',
    '<summary>Answer</summary>',
    'Indices run from 0 to n - 1.',
    '</details>',
    '<script>alert("xss")</script>',
  ].join('\n');

  const ast = parseMarkdownAst(malformed);
  const serialized = JSON.stringify(ast);
  assert.ok(!serialized.includes('BeginnerIntermediateExperienced'));
  assert.ok(!serialized.includes('PreviousPlayNext'));
  assert.ok(!serialized.includes('<script>'));

  const heading = ast.find((b) => b.type === 'heading');
  assert.ok(heading && heading.type === 'heading' && heading.text === 'Next Section');

  const mermaid = ast.find((b) => b.type === 'mermaid');
  assert.ok(mermaid && mermaid.type === 'mermaid' && mermaid.source.includes('flowchart LR'));

  const code = ast.find((b) => b.type === 'code');
  assert.ok(
    code &&
      code.type === 'code' &&
      code.language === 'python' &&
      code.code.includes('    for x in arr:'),
    'Code block must preserve indentation and newlines',
  );

  const table = ast.find((b) => b.type === 'table');
  assert.ok(table && table.type === 'table' && table.rows.length === 2);

  const details = ast.find((b) => b.type === 'details');
  assert.ok(details && details.type === 'details' && details.summary === 'Answer');

  console.log(JSON.stringify({ ok: true, clientMarkdownParserTests: 'passed', blocks: ast.length }));
}

runClientMarkdownTests();
