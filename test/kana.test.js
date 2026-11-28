import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KANA, buildPool, sampleQuestions, checkAnswer, normalizeAnswer,
  gradeAnswers, summarize, formatChart, seededRng,
} from '../src/kana.js';

const byHira = (hira) => KANA.find((e) => e.hira === hira);

test('basic group has exactly 46 entries', () => {
  assert.equal(KANA.filter((e) => e.group === 'basic').length, 46);
});

test('basic hiragana are unique', () => {
  const basic = KANA.filter((e) => e.group === 'basic');
  assert.equal(new Set(basic.map((e) => e.hira)).size, 46);
});

test('basic katakana are unique', () => {
  const basic = KANA.filter((e) => e.group === 'basic');
  assert.equal(new Set(basic.map((e) => e.kata)).size, 46);
});

test('dakuten group has 25 and yoon group has 33 entries', () => {
  assert.equal(KANA.filter((e) => e.group === 'dakuten').length, 25);
  assert.equal(KANA.filter((e) => e.group === 'yoon').length, 33);
});

test('every entry has a romaji reading and both scripts', () => {
  for (const e of KANA) {
    assert.ok(e.romaji.length > 0, `missing romaji for ${e.hira}`);
    assert.ok(e.hira.length > 0 && e.kata.length > 0);
  }
});

test('hiragana and katakana forms differ for every entry', () => {
  for (const e of KANA) assert.notEqual(e.hira, e.kata);
});

test('checkAnswer accepts the canonical romaji', () => {
  assert.equal(checkAnswer(byHira('あ'), 'a'), true);
  assert.equal(checkAnswer(byHira('し'), 'shi'), true);
  assert.equal(checkAnswer(byHira('きゃ'), 'kya'), true);
});

test('checkAnswer rejects wrong answers and empty input', () => {
  assert.equal(checkAnswer(byHira('あ'), 'ka'), false);
  assert.equal(checkAnswer(byHira('あ'), ''), false);
  assert.equal(checkAnswer(byHira('あ'), '   '), false);
});

test('checkAnswer is case-insensitive and ignores surrounding spaces', () => {
  assert.equal(checkAnswer(byHira('し'), '  SHI '), true);
  assert.equal(normalizeAnswer('  TsU '), 'tsu');
});

test('Kunrei/Hepburn variants are accepted: shi/si', () => {
  assert.equal(checkAnswer(byHira('し'), 'si'), true);
});

test('variants accepted: chi/ti and tsu/tu', () => {
  assert.equal(checkAnswer(byHira('ち'), 'ti'), true);
  assert.equal(checkAnswer(byHira('つ'), 'tu'), true);
});

test('variants accepted: fu/hu', () => {
  assert.equal(checkAnswer(byHira('ふ'), 'hu'), true);
});

test('variants accepted: ji/zi and the d-row di/du', () => {
  assert.equal(checkAnswer(byHira('じ'), 'zi'), true);
  assert.equal(checkAnswer(byHira('ぢ'), 'di'), true);
  assert.equal(checkAnswer(byHira('ぢ'), 'ji'), true);
  assert.equal(checkAnswer(byHira('づ'), 'du'), true);
  assert.equal(checkAnswer(byHira('づ'), 'zu'), true);
});

test('variants accepted for yoon: sha/sya, cha/tya, ja/zya', () => {
  assert.equal(checkAnswer(byHira('しゃ'), 'sya'), true);
  assert.equal(checkAnswer(byHira('ちゃ'), 'tya'), true);
  assert.equal(checkAnswer(byHira('じゃ'), 'zya'), true);
  assert.equal(checkAnswer(byHira('じゃ'), 'ja'), true);
});

test('buildPool filters by script', () => {
  const hira = buildPool({ script: 'hiragana', groups: ['basic'] });
  assert.equal(hira.length, 46);
  assert.ok(hira.every((q) => q.script === 'hiragana'));
  const kata = buildPool({ script: 'katakana', groups: ['basic'] });
  assert.equal(kata.length, 46);
  assert.ok(kata.every((q) => q.script === 'katakana'));
  const mixed = buildPool({ script: 'mixed', groups: ['basic'] });
  assert.equal(mixed.length, 92);
});

test('buildPool filters by group and rejects unknown options', () => {
  const all = buildPool({ script: 'hiragana', groups: ['basic', 'dakuten', 'yoon'] });
  assert.equal(all.length, 46 + 25 + 33);
  assert.throws(() => buildPool({ script: 'romaji' }), /unknown script/);
  assert.throws(() => buildPool({ groups: ['kanji'] }), /unknown group/);
});

test('sampleQuestions respects the count and never repeats an item', () => {
  const pool = buildPool({ script: 'hiragana', groups: ['basic'] });
  const picked = sampleQuestions(pool, 10, seededRng(42));
  assert.equal(picked.length, 10);
  assert.equal(new Set(picked.map((q) => q.char)).size, 10);
});

test('sampleQuestions caps at pool size and is deterministic with a seed', () => {
  const pool = buildPool({ script: 'hiragana', groups: ['basic'] });
  assert.equal(sampleQuestions(pool, 999, seededRng(1)).length, 46);
  const a = sampleQuestions(pool, 5, seededRng(7)).map((q) => q.char);
  const b = sampleQuestions(pool, 5, seededRng(7)).map((q) => q.char);
  assert.deepEqual(a, b);
});

test('summarize scores a graded quiz', () => {
  const pool = buildPool({ script: 'hiragana', groups: ['basic'] });
  const qs = pool.slice(0, 4); // あ か さ た in dataset order? take explicit entries instead
  const pairs = [
    { question: { char: 'あ', script: 'hiragana', entry: byHira('あ') }, given: 'a' },
    { question: { char: 'し', script: 'hiragana', entry: byHira('し') }, given: 'si' },
    { question: { char: 'つ', script: 'hiragana', entry: byHira('つ') }, given: 'ta' },
    { question: { char: 'ふ', script: 'hiragana', entry: byHira('ふ') }, given: 'hu' },
  ];
  void qs;
  const s = summarize(gradeAnswers(pairs));
  assert.equal(s.total, 4);
  assert.equal(s.correct, 3);
  assert.equal(s.percent, 75);
  assert.equal(s.mistakes.length, 1);
  assert.equal(s.mistakes[0].char, 'つ');
  assert.equal(s.mistakes[0].romaji, 'tsu');
});

test('mistake stats aggregate repeated misses and sort by count', () => {
  const mk = (hira, given) => ({
    question: { char: hira, script: 'hiragana', entry: byHira(hira) },
    given,
  });
  const results = gradeAnswers([
    mk('ぬ', 'ne'), mk('ね', 'nu'), mk('ぬ', 'na'), mk('あ', 'a'), mk('ね', 'ni'),
  ]);
  const s = summarize(results);
  assert.equal(s.correct, 1);
  assert.equal(s.mistakes.length, 2);
  assert.equal(s.mistakes[0].char, 'ぬ');
  assert.equal(s.mistakes[0].wrong, 2);
  assert.deepEqual(s.mistakes[0].givenAnswers, ['ne', 'na']);
  assert.equal(s.mistakes[1].char, 'ね');
  assert.equal(s.mistakes[1].wrong, 2);
});

test('formatChart shows both scripts and all sections by default', () => {
  const chart = formatChart({});
  assert.ok(chart.includes('あ'));
  assert.ok(chart.includes('ア'));
  assert.ok(chart.includes('Basic (46)'));
  assert.ok(chart.includes('Dakuten'));
  assert.ok(chart.includes('Yoon'));
  assert.ok(chart.includes('きゃ'));
});

test('formatChart can show hiragana only', () => {
  const chart = formatChart({ script: 'hiragana', groups: ['basic'] });
  assert.ok(chart.includes('あ a'));
  assert.ok(!chart.includes('ア'));
});
