import {
  CharStats,
  DailyProgress,
  KeyStatsMap,
  PersonalBests,
  SecondSample,
  TestResult,
} from '../types/typing';

/**
 * Evaluate typed words against target words to compute character counts and missed words.
 * Matches Monkeytype semantics:
 * - A word is counted with its trailing space if the user moved past it (space pressed).
 * - Correct characters inside the active word always count; for completed words, extra chars count as extra and omitted chars count as missed.
 */
export function evaluateWords(
  targetWords: string[],
  typedWords: string[],
  activeWordIndex: number,
  isFinished: boolean,
  isZen = false
): { chars: CharStats; missedWords: string[] } {
  const chars: CharStats = { correct: 0, incorrect: 0, extra: 0, missed: 0 };
  const missedWordsSet = new Set<string>();

  if (isZen) {
    for (let i = 0; i < typedWords.length; i++) {
      const typed = typedWords[i] ?? '';
      chars.correct += typed.length;
      if (i < activeWordIndex || (isFinished && i < typedWords.length - 1)) {
        chars.correct += 1;
      }
    }
    return { chars, missedWords: [] };
  }

  const lastIdx = isFinished
    ? Math.min(typedWords.length - 1, activeWordIndex)
    : activeWordIndex;

  for (let i = 0; i <= lastIdx; i++) {
    const target = targetWords[i];
    if (target === undefined) break;
    const typed = typedWords[i] ?? '';
    const isCompletedWord = i < activeWordIndex || isFinished;

    let wordHadError = false;
    const minLen = Math.min(target.length, typed.length);

    for (let c = 0; c < minLen; c++) {
      if (typed[c] === target[c]) {
        chars.correct += 1;
      } else {
        chars.incorrect += 1;
        wordHadError = true;
      }
    }

    if (typed.length > target.length) {
      chars.extra += typed.length - target.length;
      wordHadError = true;
    } else if (isCompletedWord && typed.length < target.length) {
      chars.missed += target.length - typed.length;
      wordHadError = true;
    }

    // Trailing space counts as correct if user advanced past the word
    if (i < activeWordIndex) {
      if (typed === target) {
        chars.correct += 1;
      }
    }

    if (wordHadError && typed.length > 0) {
      missedWordsSet.add(target);
    }
  }

  return { chars, missedWords: Array.from(missedWordsSet) };
}

/**
 * Standard WPM: (correct chars / 5) / elapsed minutes.
 */
export function calculateWpm(correctChars: number, elapsedSec: number): number {
  if (elapsedSec <= 0 || correctChars <= 0) return 0;
  return Math.round((correctChars / 5) / (elapsedSec / 60));
}

/**
 * Raw WPM: (all typed chars including errors & extras / 5) / elapsed minutes.
 */
export function calculateRawWpm(
  totalTypedChars: number,
  elapsedSec: number
): number {
  if (elapsedSec <= 0 || totalTypedChars <= 0) return 0;
  return Math.round((totalTypedChars / 5) / (elapsedSec / 60));
}

/**
 * Accuracy percentage based on total keystrokes pressed (correct vs total attempted).
 */
export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  const pct = (correctKeystrokes / totalKeystrokes) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/**
 * Consistency score (0-100) derived from per-second WPM variance (coefficient of variation).
 */
export function calculateConsistency(samples: SecondSample[]): number {
  const values = samples.map((s) => s.raw).filter((v) => v > 0);
  if (values.length < 2) return 100;

  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  if (mean <= 0) return 0;

  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const cov = stdDev / mean;

  // Map coefficient of variation smoothly to 0..100
  const score = 100 * (1 - Math.tanh(cov * 1.15));
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Determine if a finished test qualifies as a new Personal Best for time/words modes.
 */
export function updatePersonalBests(
  current: PersonalBests,
  result: TestResult
): { updated: PersonalBests; isPB: boolean } {
  const next: PersonalBests = {
    time: { ...current.time },
    words: { ...current.words },
  };

  if (result.mode !== 'time' && result.mode !== 'words') {
    return { updated: next, isPB: false };
  }

  const bucket = result.mode === 'time' ? next.time : next.words;
  const existing = bucket[result.modeValue];

  if (
    !existing ||
    result.wpm > existing.wpm ||
    (result.wpm === existing.wpm && result.accuracy > existing.acc)
  ) {
    bucket[result.modeValue] = {
      wpm: result.wpm,
      acc: result.accuracy,
      raw: result.raw,
      timestamp: result.timestamp,
    };
    return { updated: next, isPB: true };
  }

  return { updated: next, isPB: false };
}

/**
 * Format duration in seconds as mm:ss or s.s
 */
export function formatDuration(seconds: number): string {
  const rounded = Math.max(0, Math.round(seconds * 10) / 10);
  if (rounded >= 60) {
    const mins = Math.floor(rounded / 60);
    const secs = Math.floor(rounded % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }
  return `${rounded.toFixed(1)}s`;
}

/**
 * Format relative timestamp for history tables.
 */
export function formatShortDate(timestamp: number): string {
  const d = new Date(timestamp);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return `Today, ${time}`;
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`;
}

/**
 * Merge a single test run's per-key stats into cumulative all-time stats.
 */
export function mergeKeyStats(base: KeyStatsMap, delta: KeyStatsMap): KeyStatsMap {
  const next: KeyStatsMap = { ...base };
  for (const [rawKey, entry] of Object.entries(delta)) {
    const key = rawKey.toLowerCase();
    const prev = next[key] ?? { hits: 0, misses: 0, totalMs: 0, timedSamples: 0 };
    next[key] = {
      hits: prev.hits + entry.hits,
      misses: prev.misses + entry.misses,
      totalMs: prev.totalMs + entry.totalMs,
      timedSamples: prev.timedSamples + entry.timedSamples,
    };
  }
  return next;
}

/**
 * Compute percentage accuracy for a single key entry.
 */
export function getKeyAccuracy(hits: number, misses: number): number {
  const total = hits + misses;
  if (total <= 0) return 100;
  return Math.round((hits / total) * 100);
}

/**
 * Return up to `limit` weakest alphabetic keys ordered by lowest accuracy, then slowest avg latency.
 */
export function computeWeakKeys(stats: KeyStatsMap, limit = 5): string[] {
  return Object.entries(stats)
    .filter(([key, entry]) => /^[a-z]$/.test(key) && entry.hits + entry.misses >= 1)
    .sort(([, a], [, b]) => {
      const accA = getKeyAccuracy(a.hits, a.misses);
      const accB = getKeyAccuracy(b.hits, b.misses);
      if (accA !== accB) return accA - accB;
      if (b.misses !== a.misses) return b.misses - a.misses;
      const avgA = a.timedSamples > 0 ? a.totalMs / a.timedSamples : 0;
      const avgB = b.timedSamples > 0 ? b.totalMs / b.timedSamples : 0;
      return avgB - avgA;
    })
    .filter(([, entry]) => entry.misses > 0 || (entry.timedSamples > 0 && entry.totalMs / entry.timedSamples > 260))
    .slice(0, limit)
    .map(([key]) => key);
}

/**
 * Update daily goal progress and consecutive-day streak.
 */
export function updateDailyProgress(
  current: DailyProgress,
  durationSec: number,
  todayStr: string
): DailyProgress {
  const isNewDay = current.date !== todayStr;
  const testsCompleted = isNewDay ? 1 : current.testsCompleted + 1;
  const secondsTyped = isNewDay ? durationSec : current.secondsTyped + durationSec;

  let streakDays = current.streakDays;
  if (current.lastActiveDate === todayStr) {
    streakDays = Math.max(1, streakDays);
  } else if (current.lastActiveDate) {
    const prevDate = new Date(`${current.lastActiveDate}T00:00:00Z`).getTime();
    const currDate = new Date(`${todayStr}T00:00:00Z`).getTime();
    const diffDays = Math.round((currDate - prevDate) / 86400000);
    streakDays = diffDays === 1 ? streakDays + 1 : 1;
  } else {
    streakDays = 1;
  }

  return {
    ...current,
    date: todayStr,
    testsCompleted,
    secondsTyped,
    streakDays,
    lastActiveDate: todayStr,
  };
}
