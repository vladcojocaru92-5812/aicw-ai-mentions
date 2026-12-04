import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answerHtml } from './report-data.ts';

test('answerHtml keeps http(s) links and bold, escapes everything else', () => {
  assert.equal(
    answerHtml('**Sugar Street** [site](https://sugar.example/a?b=1&c=2) [[1]](https://x.example/)'),
    '<strong>Sugar Street</strong> <a href="https://sugar.example/a?b=1&amp;c=2" target="_blank" rel="noopener nofollow">site</a> <a href="https://x.example/" target="_blank" rel="noopener nofollow">[1]</a>',
  );
});

test('answerHtml never lets an answer inject markup or script links', () => {
  const out = answerHtml('<script>alert(1)</script> [x](javascript:alert(1)) [y](https://a.example/"onmouseover="alert(1))');
  assert.ok(!out.includes('<script'));
  assert.ok(!out.includes('href="javascript'));
  assert.ok(!/href="[^"]*"onmouseover/.test(out));
});
