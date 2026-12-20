import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
  computeWeakKeys,
  evaluateWords,
  formatDuration,
  getKeyAccuracy,
  mergeKeyStats,
  updateDailyProgress,
  updatePersonalBests,
} from './typingEngine';
import {
  applyPunctuationAndNumbers,
  generateTestWords,
  generateWeakKeyDrillWords,
} from '../data/words';
import { DEFAULT_CONFIG, DEFAULT_DAILY, DEFAULT_PBS } from './storage';
import { TestResult } from '../types/typing';

test('calculateWpm computes standard 5-char WPM accurately', () => {
  // 250 correct chars in 60s = 50 WPM
  assert.equal(calculateWpm(250, 60), 50);
  // 100 correct chars in 30s = 40 WPM
  assert.equal(calculateWpm(100, 30), 40);
  assert.equal(calculateWpm(0, 30), 0);
  assert.equal(calculateWpm(50, 0), 0);
});

test('calculateRawWpm and calculateAccuracy handle edge cases', () => {
  assert.equal(calculateRawWpm(150, 30), 60);
  assert.equal(calculateAccuracy(95, 100), 95);
  assert.equal(calculateAccuracy(0, 0), 100);
  assert.equal(calculateAccuracy(120, 100), 100);
});

test('evaluateWords tallies correct, incorrect, extra, and missed chars', () => {
  const targets = ['hello', 'world', 'fast'];
  const typed = ['hello', 'wroldx', 'fa'];
  const res = evaluateWords(targets, typed, 2, true);

  // 'hello' (5 correct + 1 space)
  // 'wroldx' vs 'world': w(ok), r(bad), o(bad), l(ok), d(ok), x(extra) => 3 ok, 2 bad, 1 extra
  // 'fa' vs 'fast': f(ok), a(ok), st(missed) => 2 ok, 2 missed
  assert.equal(res.chars.correct, 11);
  assert.equal(res.chars.incorrect, 2);
  assert.equal(res.chars.extra, 1);
  assert.equal(res.chars.missed, 2);
  assert.deepEqual(res.missedWords, ['world', 'fast']);
});

test('evaluateWords handles zen mode without target words', () => {
  const res = evaluateWords([], ['hello', 'world'], 1, true, true);
  // 'hello' (5) + space (1) + 'world' (5) = 11
  assert.equal(res.chars.correct, 11);
  assert.equal(res.chars.incorrect, 0);
  assert.deepEqual(res.missedWords, []);
});

test('calculateConsistency rewards steady typing over erratic bursts', () => {
  const steady = [
    { second: 1, wpm: 60, raw: 60, errors: 0 },
    { second: 2, wpm: 61, raw: 61, errors: 0 },
    { second: 3, wpm: 59, raw: 59, errors: 0 },
    { second: 4, wpm: 60, raw: 60, errors: 0 },
  ];
  const erratic = [
    { second: 1, wpm: 20, raw: 20, errors: 1 },
    { second: 2, wpm: 110, raw: 110, errors: 0 },
    { second: 3, wpm: 30, raw: 30, errors: 2 },
    { second: 4, wpm: 95, raw: 95, errors: 0 },
  ];
  assert.ok(calculateConsistency(steady) > calculateConsistency(erratic));
  assert.ok(calculateConsistency(steady) > 90);
});

test('updatePersonalBests records new best and ignores slower run', () => {
  const baseResult: TestResult = {
    id: 'r1',
    timestamp: 1000,
    wpm: 72,
    raw: 78,
    accuracy: 96,
    consistency: 84,
    chars: { correct: 180, incorrect: 4, extra: 0, missed: 0 },
    durationSec: 30,
    mode: 'time',
    modeValue: '30',
    punctuation: false,
    numbers: false,
    wordSet: 'english',
    samples: [],
    missedWords: [],
  };

  const first = updatePersonalBests(DEFAULT_PBS, baseResult);
  assert.equal(first.isPB, true);
  assert.equal(first.updated.time['30'].wpm, 72);

  const slower = updatePersonalBests(first.updated, { ...baseResult, id: 'r2', wpm: 65 });
  assert.equal(slower.isPB, false);
  assert.equal(slower.updated.time['30'].wpm, 72);

  const tiedBetterAcc = updatePersonalBests(first.updated, {
    ...baseResult,
    id: 'r3',
    wpm: 72,
    accuracy: 99,
  });
  assert.equal(tiedBetterAcc.isPB, true);
  assert.equal(tiedBetterAcc.updated.time['30'].acc, 99);
});

test('generateTestWords respects modes and punctuation/numbers flags', () => {
  let seed = 0.2;
  const deterministicRng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  const wordsRes = generateTestWords(
    { ...DEFAULT_CONFIG, mode: 'words', wordsOption: 10 },
    undefined,
    deterministicRng
  );
  assert.equal(wordsRes.words.length, 10);

  const quoteRes = generateTestWords(
    { ...DEFAULT_CONFIG, mode: 'quote', quoteLength: 'short' },
    undefined,
    deterministicRng
  );
  assert.ok(quoteRes.words.length > 0);
  assert.ok(Boolean(quoteRes.quoteSource));

  const customRes = generateTestWords(
    { ...DEFAULT_CONFIG, mode: 'custom', customText: 'one two three four' },
    undefined,
    deterministicRng
  );
  assert.deepEqual(customRes.words, ['one', 'two', 'three', 'four']);

  const withPunc = applyPunctuationAndNumbers(
    ['hello', 'world', 'practice', 'speed'],
    { punctuation: true, numbers: false },
    () => 0.99
  );
  assert.equal(withPunc[0], 'Hello');
  assert.equal(withPunc[withPunc.length - 1], 'speed.');
});

test('formatDuration handles seconds and minutes cleanly', () => {
  assert.equal(formatDuration(30), '30.0s');
  assert.equal(formatDuration(125), '2:05');
});

test('mergeKeyStats, getKeyAccuracy, and computeWeakKeys rank weakest letters', () => {
  const merged = mergeKeyStats(
    { a: { hits: 10, misses: 0, totalMs: 1200, timedSamples: 10 } },
    {
      a: { hits: 5, misses: 0, totalMs: 600, timedSamples: 5 },
      z: { hits: 2, misses: 3, totalMs: 600, timedSamples: 2 },
      q: { hits: 4, misses: 1, totalMs: 900, timedSamples: 4 },
    }
  );
  assert.equal(merged.a.hits, 15);
  assert.equal(getKeyAccuracy(merged.z.hits, merged.z.misses), 40);
  assert.equal(getKeyAccuracy(merged.q.hits, merged.q.misses), 80);
  assert.deepEqual(computeWeakKeys(merged, 3), ['z', 'q']);
});

test('updateDailyProgress increments tests and extends consecutive streak', () => {
  const day1 = updateDailyProgress(
    { ...DEFAULT_DAILY, date: '', lastActiveDate: '', testsCompleted: 0, streakDays: 0 },
    30,
    '2026-12-19'
  );
  assert.equal(day1.testsCompleted, 1);
  assert.equal(day1.streakDays, 1);

  const day1Again = updateDailyProgress(day1, 45, '2026-12-19');
  assert.equal(day1Again.testsCompleted, 2);
  assert.equal(day1Again.secondsTyped, 75);
  assert.equal(day1Again.streakDays, 1);

  const day2 = updateDailyProgress(day1Again, 20, '2026-12-20');
  assert.equal(day2.testsCompleted, 1);
  assert.equal(day2.streakDays, 2);

  const afterGap = updateDailyProgress(day2, 20, '2026-12-25');
  assert.equal(afterGap.streakDays, 1);
});

test('code mode and weak-key drill generate targeted words', () => {
  const codeRes = generateTestWords({ ...DEFAULT_CONFIG, mode: 'code', codeLanguage: 'python' });
  assert.ok(codeRes.words.length > 5);
  assert.ok(codeRes.quoteSource?.startsWith('python'));

  const drill = generateWeakKeyDrillWords(['z', 'q'], 12, () => 0.1);
  assert.equal(drill.length, 12);
  assert.ok(drill.every((w) => w.includes('z') || w.includes('q')));
});
