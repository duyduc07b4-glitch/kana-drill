#!/usr/bin/env node
// kana-drill CLI — terminal hiragana/katakana practice.
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import {
  buildPool, sampleQuestions, checkAnswer, summarize, formatChart, seededRng,
} from './kana.js';

const USAGE = `kana-drill — practice hiragana & katakana in your terminal

Usage:
  kana-drill                       start a quiz (10 questions, basic hiragana+katakana)
  kana-drill quiz [options]        start a quiz
  kana-drill chart [options]       print the kana chart to look up

Quiz options:
  --script hiragana|katakana|mixed   which script to drill (default: mixed)
  --count N                          number of questions (default: 10)
  --dakuten                          include dakuten/handakuten kana
  --yoon                             include yoon (combination) kana
  --all                              include dakuten and yoon
  --seed N                           reproducible question order

Chart options:
  --script hiragana|katakana|mixed   which script(s) to show (default: mixed)
  --dakuten / --yoon / --all         limit sections (default: all sections)

Examples:
  kana-drill quiz --script katakana --count 20
  kana-drill quiz --all --count 30
  kana-drill chart --script hiragana`;

function fail(message) {
  console.error(`error: ${message}`);
  console.error('run with --help for usage');
  process.exit(2);
}

function parseArgs(argv) {
  const opts = {
    command: 'quiz', script: 'mixed', count: 10, seed: null,
    dakuten: false, yoon: false, all: false, chartPicked: false,
  };
  const args = [...argv];
  if (args[0] === 'quiz' || args[0] === 'chart') {
    opts.command = args.shift();
    opts.chartPicked = opts.command === 'chart';
  }
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--script') opts.script = args[++i];
    else if (a === '--count') opts.count = Number(args[++i]);
    else if (a === '--seed') opts.seed = Number(args[++i]);
    else if (a === '--dakuten') opts.dakuten = true;
    else if (a === '--yoon') opts.yoon = true;
    else if (a === '--all') opts.all = true;
    else if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
    else fail(`unknown argument: ${a}`);
  }
  if (!['hiragana', 'katakana', 'mixed'].includes(opts.script)) {
    fail(`--script must be hiragana, katakana or mixed (got: ${opts.script})`);
  }
  if (!Number.isInteger(opts.count) || opts.count < 1) {
    fail(`--count must be a positive integer (got: ${opts.count})`);
  }
  return opts;
}

function groupsFor(opts, forChart) {
  if (opts.all) return ['basic', 'dakuten', 'yoon'];
  const groups = ['basic'];
  if (opts.dakuten) groups.push('dakuten');
  if (opts.yoon) groups.push('yoon');
  // The chart shows every section unless the user narrows it.
  if (forChart && !opts.dakuten && !opts.yoon) return ['basic', 'dakuten', 'yoon'];
  return groups;
}

async function runQuiz(opts) {
  const pool = buildPool({ script: opts.script, groups: groupsFor(opts, false) });
  const rng = opts.seed === null ? Math.random : seededRng(opts.seed);
  const questions = sampleQuestions(pool, opts.count, rng);
  const rl = createInterface({ input: stdin, output: stdout });
  // With piped stdin, rl.question() can drop lines that arrive before the
  // next prompt is registered; the async line iterator buffers them instead.
  const interactive = Boolean(stdin.isTTY);
  const lineIter = interactive ? null : rl[Symbol.asyncIterator]();
  async function ask(prompt) {
    if (interactive) return rl.question(prompt);
    stdout.write(prompt);
    const { value, done } = await lineIter.next();
    return done ? '' : value;
  }
  const results = [];
  console.log(`kana-drill: ${questions.length} questions (${opts.script}). Type the romaji, Ctrl+C to stop.\n`);
  try {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const given = await ask(`${i + 1}/${questions.length}  ${q.char}  (${q.script}) > `);
      const correct = checkAnswer(q.entry, given);
      results.push({ question: q, given, correct });
      if (correct) {
        console.log('  ✓ correct');
      } else {
        const alt = q.entry.variants.length ? ` (also: ${q.entry.variants.join(', ')})` : '';
        console.log(`  ✗ it is "${q.entry.romaji}"${alt}`);
      }
    }
  } finally {
    rl.close();
  }
  const s = summarize(results);
  console.log(`\nScore: ${s.correct}/${s.total} (${s.percent}%)`);
  if (s.mistakes.length) {
    console.log('\nReview these — you missed them:');
    for (const m of s.mistakes) {
      console.log(`  ${m.char} = ${m.romaji}  (missed ${m.wrong}×, you typed: ${m.givenAnswers.join(', ')})`);
    }
    console.log('\nTip: run `kana-drill chart` to look at the full table, then drill again.');
  } else if (s.total > 0) {
    console.log('Perfect — no mistakes!');
  }
}

function runChart(opts) {
  console.log(formatChart({ script: opts.script, groups: groupsFor(opts, true) }));
}

const opts = parseArgs(process.argv.slice(2));
if (opts.command === 'chart') runChart(opts);
else await runQuiz(opts);
