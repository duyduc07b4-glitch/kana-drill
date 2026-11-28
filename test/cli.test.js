import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'cli.js');

function run(args, input = '') {
  return spawnSync(process.execPath, [CLI, ...args], { input, encoding: 'utf8' });
}

test('--help exits 0 and prints usage', () => {
  const r = run(['--help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /kana-drill/);
  assert.match(r.stdout, /chart/);
});

test('chart command prints the kana table', () => {
  const r = run(['chart']);
  assert.equal(r.status, 0);
  assert.ok(r.stdout.includes('あ'));
  assert.ok(r.stdout.includes('ア'));
  assert.ok(r.stdout.includes('ぱ'));
});

test('chart --script katakana shows katakana only', () => {
  const r = run(['chart', '--script', 'katakana']);
  assert.equal(r.status, 0);
  assert.ok(r.stdout.includes('ア'));
  assert.ok(!r.stdout.includes('あ'));
});

test('quiz runs end-to-end with piped answers and prints a score', () => {
  const input = Array.from({ length: 10 }, () => 'a').join('\n') + '\n';
  const r = run(['quiz', '--count', '3', '--seed', '5'], input);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Score: \d+\/3 \(\d+%\)/);
});

test('invalid --script fails with a clear error', () => {
  const r = run(['quiz', '--script', 'romaji']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--script must be/);
});

test('invalid --count fails with a clear error', () => {
  const r = run(['quiz', '--count', '0']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--count must be/);
});
