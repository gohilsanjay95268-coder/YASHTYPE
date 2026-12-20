import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ConfigBar } from './components/ConfigBar';
import { TypingArea } from './components/TypingArea';
import { ResultsView } from './components/ResultsView';
import { StatsView } from './components/StatsView';
import { AboutView } from './components/AboutView';
import {
  CommandPaletteModal,
  CustomTextModal,
  SettingsModal,
  ThemeModal,
} from './components/Modals';
import { Footer } from './components/Footer';
import {
  appendMoreWords,
  generateTestWords,
  generateWeakKeyDrillWords,
} from './data/words';
import { applyThemeToDocument, getThemeById } from './data/themes';
import {
  ActiveView,
  DailyProgress,
  KeyStatsMap,
  PersonalBests,
  SecondSample,
  TestResult,
  TypingConfig,
  UserSettings,
} from './types/typing';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
  computeWeakKeys,
  evaluateWords,
  mergeKeyStats,
  updateDailyProgress,
  updatePersonalBests,
} from './utils/typingEngine';
import { playErrorSound, playKeySound } from './utils/sound';
import {
  DEFAULT_DAILY,
  getTodayKey,
  loadConfig,
  loadDailyProgress,
  loadHistory,
  loadKeyStats,
  loadPersonalBests,
  loadSettings,
  saveConfig,
  saveDailyProgress,
  saveHistory,
  saveKeyStats,
  savePersonalBests,
  saveSettings,
} from './utils/storage';

type OpenModal = 'none' | 'themes' | 'settings' | 'custom' | 'commands';

export default function App() {
  const [config, setConfig] = useState<TypingConfig>(() => loadConfig());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [history, setHistory] = useState<TestResult[]>(() => loadHistory());
  const [pbs, setPbs] = useState<PersonalBests>(() => loadPersonalBests());
  const [keyStats, setKeyStats] = useState<KeyStatsMap>(() => loadKeyStats());
  const [daily, setDaily] = useState<DailyProgress>(() => loadDailyProgress());

  const [activeView, setActiveView] = useState<ActiveView>('test');
  const [openModal, setOpenModal] = useState<OpenModal>('none');

  // Typing session state
  const [words, setWords] = useState<string[]>([]);
  const [quoteSource, setQuoteSource] = useState<string | undefined>(undefined);
  const [typedWords, setTypedWords] = useState<string[]>(['']);
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(config.timeOption);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAcc, setLiveAcc] = useState(100);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [lastKeyEvent, setLastKeyEvent] = useState<{
    key: string;
    correct: boolean;
    seq: number;
  } | null>(null);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [lastResult, setLastResult] = useState<TestResult | null>(null);

  // Refs for accurate timer sampling, key latency & counters
  const inputRef = useRef<HTMLInputElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const keySeqRef = useRef<number>(0);
  const lastRecordedSecRef = useRef<number>(0);
  const samplesRef = useRef<SecondSample[]>([]);
  const errorsInCurrentSecRef = useRef<number>(0);
  const totalKeystrokesRef = useRef<number>(0);
  const correctKeystrokesRef = useRef<number>(0);
  const currentStreakRef = useRef<number>(0);
  const maxStreakRef = useRef<number>(0);
  const runKeyStatsRef = useRef<KeyStatsMap>({});
  const tabArmedRef = useRef<boolean>(false);
  const finishCalledRef = useRef<boolean>(false);

  const stateRef = useRef({
    words,
    typedWords,
    activeWordIndex,
    config,
    quoteSource,
    isStarted,
    isFinished,
    pbs,
    keyStats,
    daily,
  });
  stateRef.current = {
    words,
    typedWords,
    activeWordIndex,
    config,
    quoteSource,
    isStarted,
    isFinished,
    pbs,
    keyStats,
    daily,
  };

  // Apply selected theme & CSS variables
  const currentTheme = getThemeById(settings.themeId);
  useEffect(() => {
    applyThemeToDocument(currentTheme);
  }, [currentTheme]);

  // Persist config & settings
  useEffect(() => {
    saveConfig(config);
  }, [config]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Helper to record one character hit/miss into per-run heatmap stats
  const recordKeyOutcome = useCallback(
    (expectedChar: string, isCorrect: boolean, isSpace = false) => {
      const now = Date.now();
      const deltaMs =
        lastKeyTimeRef.current !== null
          ? Math.min(1800, Math.max(0, now - lastKeyTimeRef.current))
          : 0;
      lastKeyTimeRef.current = now;

      keySeqRef.current += 1;
      setLastKeyEvent({
        key: isSpace ? ' ' : expectedChar,
        correct: isCorrect,
        seq: keySeqRef.current,
      });

      if (isCorrect) {
        currentStreakRef.current += 1;
        if (currentStreakRef.current > maxStreakRef.current) {
          maxStreakRef.current = currentStreakRef.current;
        }
      } else {
        currentStreakRef.current = 0;
      }
      setCurrentStreak(currentStreakRef.current);

      if (!isSpace && /^[a-zA-Z]$/.test(expectedChar)) {
        const k = expectedChar.toLowerCase();
        const prev = runKeyStatsRef.current[k] ?? {
          hits: 0,
          misses: 0,
          totalMs: 0,
          timedSamples: 0,
        };
        runKeyStatsRef.current[k] = {
          hits: prev.hits + (isCorrect ? 1 : 0),
          misses: prev.misses + (isCorrect ? 0 : 1),
          totalMs: prev.totalMs + (isCorrect && deltaMs > 0 ? deltaMs : 0),
          timedSamples: prev.timedSamples + (isCorrect && deltaMs > 0 ? 1 : 0),
        };
      }
    },
    []
  );

  // Initialize / reset test session
  const startFreshTest = useCallback(
    (nextConfig: TypingConfig = config, overrideWords?: string[], customLabel?: string) => {
      const generated = generateTestWords(nextConfig, overrideWords);
      setWords(generated.words);
      setQuoteSource(customLabel ?? generated.quoteSource);
      setTypedWords(['']);
      setActiveWordIndex(0);
      setIsStarted(false);
      setIsFinished(false);
      setTimeRemaining(nextConfig.timeOption);
      setElapsedSec(0);
      setLiveWpm(0);
      setLiveAcc(100);
      setCurrentStreak(0);
      setLastKeyEvent(null);
      setLastResult(null);

      startTimeRef.current = null;
      lastKeyTimeRef.current = null;
      lastRecordedSecRef.current = 0;
      samplesRef.current = [];
      errorsInCurrentSecRef.current = 0;
      totalKeystrokesRef.current = 0;
      correctKeystrokesRef.current = 0;
      currentStreakRef.current = 0;
      maxStreakRef.current = 0;
      runKeyStatsRef.current = {};
      finishCalledRef.current = false;

      setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 0);
    },
    [config]
  );

  // Initial word load
  useEffect(() => {
    startFreshTest(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Finish session and compute final TestResult
  const finishTest = useCallback(
    (
      finalTypedWords?: string[],
      finalActiveWordIndex?: number,
      forcedDurationSec?: number
    ) => {
      if (finishCalledRef.current) return;
      finishCalledRef.current = true;

      const s = stateRef.current;
      const typed = finalTypedWords ?? s.typedWords;
      const wIdx = finalActiveWordIndex ?? s.activeWordIndex;
      const startTs = startTimeRef.current ?? Date.now();
      const totalElapsed = Math.max(
        0.5,
        forcedDurationSec ?? (Date.now() - startTs) / 1000
      );

      const { chars, missedWords } = evaluateWords(
        s.words,
        typed,
        wIdx,
        true,
        s.config.mode === 'zen'
      );

      const totalTypedChars = chars.correct + chars.incorrect + chars.extra;
      const wpm = calculateWpm(chars.correct, totalElapsed);
      const raw = calculateRawWpm(totalTypedChars, totalElapsed);
      const acc =
        s.config.mode === 'zen'
          ? 100
          : calculateAccuracy(correctKeystrokesRef.current, totalKeystrokesRef.current);

      const roundedEndSec = Math.max(1, Math.round(totalElapsed));
      const finalSamples = [...samplesRef.current];
      if (
        finalSamples.length === 0 ||
        finalSamples[finalSamples.length - 1].second < roundedEndSec
      ) {
        finalSamples.push({
          second: roundedEndSec,
          wpm,
          raw,
          errors: errorsInCurrentSecRef.current,
        });
      }

      const consistency = calculateConsistency(finalSamples);
      const runKeysSnapshot: KeyStatsMap = { ...runKeyStatsRef.current };
      const weakKeys = computeWeakKeys(runKeysSnapshot, 5);

      const modeValue =
        s.config.mode === 'time'
          ? String(s.config.timeOption)
          : s.config.mode === 'words'
            ? String(s.config.wordsOption)
            : s.config.mode === 'quote'
              ? s.config.quoteLength
              : s.config.mode === 'code'
                ? s.config.codeLanguage
                : s.config.mode;

      const baseResult: TestResult = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        wpm,
        raw,
        accuracy: acc,
        consistency,
        chars,
        durationSec: totalElapsed,
        mode: s.config.mode,
        modeValue,
        punctuation: s.config.punctuation,
        numbers: s.config.numbers,
        wordSet: s.config.wordSet,
        quoteSource: s.quoteSource,
        samples: finalSamples,
        missedWords,
        weakKeys,
        runKeyStats: runKeysSnapshot,
        maxStreak: maxStreakRef.current,
      };

      const { updated: nextPbs, isPB } = updatePersonalBests(s.pbs, baseResult);
      const resultWithPb: TestResult = { ...baseResult, isPersonalBest: isPB };

      setIsFinished(true);
      setLastResult(resultWithPb);

      // Update daily practice progress & streak
      const nextDaily = updateDailyProgress(s.daily, totalElapsed, getTodayKey());
      setDaily(nextDaily);
      saveDailyProgress(nextDaily);

      if (s.config.mode !== 'zen') {
        const mergedKeys = mergeKeyStats(s.keyStats, runKeysSnapshot);
        setKeyStats(mergedKeys);
        saveKeyStats(mergedKeys);

        setPbs(nextPbs);
        savePersonalBests(nextPbs);
        setHistory((prev) => {
          const next = [resultWithPb, ...prev].slice(0, 200);
          saveHistory(next);
          return next;
        });
      }
    },
    []
  );

  // High-precision timer & per-second sample recorder
  useEffect(() => {
    if (!isStarted || isFinished) return;

    const timer = window.setInterval(() => {
      const startTs = startTimeRef.current;
      if (!startTs) return;
      const nowElapsed = (Date.now() - startTs) / 1000;
      const s = stateRef.current;

      setElapsedSec(nowElapsed);

      const { chars } = evaluateWords(
        s.words,
        s.typedWords,
        s.activeWordIndex,
        false,
        s.config.mode === 'zen'
      );
      const totalTypedChars = chars.correct + chars.incorrect + chars.extra;
      const currentWpm = calculateWpm(chars.correct, nowElapsed);
      const currentRaw = calculateRawWpm(totalTypedChars, nowElapsed);

      if (nowElapsed >= 0.35) {
        setLiveWpm(currentWpm);
        setLiveAcc(
          s.config.mode === 'zen'
            ? 100
            : calculateAccuracy(correctKeystrokesRef.current, totalKeystrokesRef.current)
        );
      }

      const wholeSec = Math.floor(nowElapsed);
      if (wholeSec > lastRecordedSecRef.current && wholeSec >= 1) {
        lastRecordedSecRef.current = wholeSec;
        samplesRef.current.push({
          second: wholeSec,
          wpm: currentWpm,
          raw: currentRaw,
          errors: errorsInCurrentSecRef.current,
        });
        errorsInCurrentSecRef.current = 0;
      }

      if (s.config.mode === 'time') {
        const rem = Math.max(0, s.config.timeOption - nowElapsed);
        setTimeRemaining(rem);
        if (rem <= 0) {
          finishTest(s.typedWords, s.activeWordIndex, s.config.timeOption);
        }
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [isStarted, isFinished, finishTest]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenModal((prev) => (prev === 'commands' ? 'none' : 'commands'));
        return;
      }

      if (e.key === 'Escape' && openModal === 'none') {
        e.preventDefault();
        setOpenModal('commands');
        return;
      }

      if (openModal !== 'none') return;

      if (e.key === 'Tab' && activeView === 'test') {
        e.preventDefault();
        tabArmedRef.current = true;
        setTimeout(() => {
          tabArmedRef.current = false;
        }, 1200);
        return;
      }

      if (e.key === 'Enter' && tabArmedRef.current && activeView === 'test') {
        e.preventDefault();
        tabArmedRef.current = false;
        startFreshTest();
        return;
      }

      if (
        activeView === 'test' &&
        !isFinished &&
        document.activeElement !== inputRef.current &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        inputRef.current?.focus({ preventScroll: true });
      }
    };

    const onGlobalKeyUp = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    window.addEventListener('keyup', onGlobalKeyUp);
    return () => {
      window.removeEventListener('keydown', onGlobalKeyDown);
      window.removeEventListener('keyup', onGlobalKeyUp);
    };
  }, [activeView, openModal, isFinished, startFreshTest]);

  const handleConfigChange = useCallback(
    (patch: Partial<TypingConfig>) => {
      const next = { ...config, ...patch };
      setConfig(next);
      setActiveView('test');
      startFreshTest(next);
    },
    [config, startFreshTest]
  );

  const handleInputChange = useCallback(
    (rawValue: string) => {
      if (isFinished) return;

      const isZen = config.mode === 'zen';
      const currentTarget = words[activeWordIndex] ?? '';
      const prevValue = typedWords[activeWordIndex] ?? '';

      if (!isStarted && rawValue.length > 0) {
        startTimeRef.current = Date.now();
        lastKeyTimeRef.current = Date.now();
        setIsStarted(true);
      }

      // Spacebar advances to next word
      if (rawValue.endsWith(' ')) {
        const wordWithoutSpace = rawValue.slice(0, -1);
        if (wordWithoutSpace.length === 0 && prevValue.length === 0) {
          return;
        }

        const isWordOk = isZen || wordWithoutSpace === currentTarget;
        if (!isZen && settings.stopOnError && !isWordOk) {
          if (settings.soundOnError) playErrorSound(settings.soundVolume);
          recordKeyOutcome(' ', false, true);
          return;
        }

        playKeySound(settings.soundProfile, settings.soundVolume);
        recordKeyOutcome(' ', isWordOk, true);

        totalKeystrokesRef.current += 1;
        if (isWordOk) {
          correctKeystrokesRef.current += 1;
        } else {
          errorsInCurrentSecRef.current += 1;
          if (settings.soundOnError) playErrorSound(settings.soundVolume);
        }

        const nextTyped = [...typedWords];
        nextTyped[activeWordIndex] = wordWithoutSpace;
        nextTyped[activeWordIndex + 1] = '';

        if (!isZen && activeWordIndex >= words.length - 1) {
          setTypedWords(nextTyped);
          finishTest(nextTyped, activeWordIndex);
          return;
        }

        if (config.mode === 'time' && activeWordIndex > words.length - 30) {
          setWords((prev) => [...prev, ...appendMoreWords(prev.length, config, 40)]);
        }

        setTypedWords(nextTyped);
        setActiveWordIndex(activeWordIndex + 1);
        return;
      }

      // New typed character
      if (rawValue.length > prevValue.length) {
        const newCharIdx = rawValue.length - 1;
        const newChar = rawValue[newCharIdx];
        const expectedChar = currentTarget[newCharIdx] ?? '';
        const isCorrect = isZen || newChar === expectedChar;

        if (!isZen && settings.stopOnError && !isCorrect) {
          errorsInCurrentSecRef.current += 1;
          totalKeystrokesRef.current += 1;
          recordKeyOutcome(expectedChar || newChar, false);
          if (settings.soundOnError) playErrorSound(settings.soundVolume);
          else playKeySound(settings.soundProfile, settings.soundVolume);
          return;
        }

        totalKeystrokesRef.current += 1;
        recordKeyOutcome(expectedChar || newChar, isCorrect);
        if (isCorrect) {
          correctKeystrokesRef.current += 1;
          playKeySound(settings.soundProfile, settings.soundVolume);
        } else {
          errorsInCurrentSecRef.current += 1;
          if (settings.soundOnError) {
            playErrorSound(settings.soundVolume);
          } else {
            playKeySound(settings.soundProfile, settings.soundVolume);
          }
        }
      } else if (rawValue.length < prevValue.length) {
        playKeySound(settings.soundProfile, settings.soundVolume);
      }

      if (!isZen && rawValue.length > currentTarget.length + 14) {
        return;
      }

      const nextTyped = [...typedWords];
      nextTyped[activeWordIndex] = rawValue;
      setTypedWords(nextTyped);

      if (
        !isZen &&
        activeWordIndex === words.length - 1 &&
        rawValue === currentTarget &&
        currentTarget.length > 0
      ) {
        finishTest(nextTyped, activeWordIndex);
      }
    },
    [
      isFinished,
      isStarted,
      config,
      words,
      activeWordIndex,
      typedWords,
      settings,
      finishTest,
      recordKeyOutcome,
    ]
  );

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }

      if (e.key === 'Enter' && e.shiftKey && config.mode === 'zen' && isStarted && !isFinished) {
        e.preventDefault();
        finishTest(typedWords, activeWordIndex);
        return;
      }

      if (e.key === 'Backspace' && (typedWords[activeWordIndex] ?? '').length === 0) {
        if (activeWordIndex > 0) {
          const prevWord = typedWords[activeWordIndex - 1] ?? '';
          const prevTarget = words[activeWordIndex - 1] ?? '';
          if (settings.freedomMode || config.mode === 'zen' || prevWord !== prevTarget) {
            e.preventDefault();
            setActiveWordIndex(activeWordIndex - 1);
            playKeySound(settings.soundProfile, settings.soundVolume);
          }
        }
      }

      if (e.key === 'Backspace' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        const nextTyped = [...typedWords];
        nextTyped[activeWordIndex] = '';
        setTypedWords(nextTyped);
        playKeySound(settings.soundProfile, settings.soundVolume);
      }
    },
    [
      config.mode,
      isStarted,
      isFinished,
      typedWords,
      activeWordIndex,
      words,
      settings.freedomMode,
      settings.soundProfile,
      settings.soundVolume,
      finishTest,
    ]
  );

  const handleUpdateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handlePracticeMissed = useCallback(
    (missedWords: string[]) => {
      const unique = Array.from(new Set(missedWords));
      const drillWords: string[] = [];
      for (let i = 0; i < Math.max(12, unique.length * 2); i++) {
        drillWords.push(unique[i % unique.length]);
      }
      const nextConfig: TypingConfig = {
        ...config,
        mode: 'custom',
        customText: drillWords.join(' '),
        customRandomize: true,
      };
      setConfig(nextConfig);
      setActiveView('test');
      startFreshTest(nextConfig, drillWords, `missed words drill · ${unique.length} unique`);
    },
    [config, startFreshTest]
  );

  const handleDrillWeakKeys = useCallback(
    (weakKeys: string[]) => {
      const drillWords = generateWeakKeyDrillWords(weakKeys, 20);
      const nextConfig: TypingConfig = {
        ...config,
        mode: 'custom',
        customText: drillWords.join(' '),
        customRandomize: false,
      };
      setConfig(nextConfig);
      setActiveView('test');
      startFreshTest(
        nextConfig,
        drillWords,
        `weak keys · ${weakKeys.map((k) => k.toUpperCase()).join(' ')}`
      );
    },
    [config, startFreshTest]
  );

  const isTypingActive = activeView === 'test' && isStarted && !isFinished;

  // Dynamic PB-aware pace target WPM
  const pbForMode =
    config.mode === 'time'
      ? pbs.time[String(config.timeOption)]?.wpm
      : config.mode === 'words'
        ? pbs.words[String(config.wordsOption)]?.wpm
        : undefined;
  const paceTargetWpm = pbForMode && pbForMode > 0 ? pbForMode : settings.paceTargetWpm;

  // Progress bar ratio (0..1)
  const progressRatio = !isStarted
    ? 0
    : config.mode === 'time'
      ? Math.min(1, Math.max(0, 1 - timeRemaining / Math.max(1, config.timeOption)))
      : config.mode === 'zen'
        ? 0
        : Math.min(1, Math.max(0, activeWordIndex / Math.max(1, words.length)));

  const watermarkOpacity =
    settings.watermarkIntensity === 'off'
      ? 0
      : settings.watermarkIntensity === 'bold'
        ? currentTheme.isDark
          ? 0.085
          : 0.09
        : currentTheme.isDark
          ? 0.045
          : 0.05;

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[var(--bg-color)] text-[var(--text-color)] yash-ambient-bg overflow-x-clip">
      {/* User-requested background signature: YASH GOHIL */}
      {watermarkOpacity > 0 && (
        <div
          className="fixed inset-0 z-0 flex flex-col items-center justify-center pointer-events-none select-none px-6 overflow-hidden"
          aria-hidden="true"
        >
          <span
            className="yash-signature-text whitespace-nowrap"
            style={{
              fontSize: 'clamp(3.2rem, 12vw, 11rem)',
              opacity: watermarkOpacity,
            }}
          >
            YASH GOHIL
          </span>
        </div>
      )}

      {/* Razor-thin top progress bar during active tests */}
      {settings.showProgressBar && activeView === 'test' && config.mode !== 'zen' && !isFinished && (
        <div
          className="fixed top-0 left-0 right-0 h-[3px] z-40 pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full origin-left bg-[var(--main-color)] transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      )}

      {/* Main app content above background layer */}
      <div className="relative z-10 min-h-screen flex flex-col justify-between">
        <Header
          activeView={activeView}
          isTypingActive={isTypingActive}
          onSelectView={(view) => {
            setActiveView(view);
            if (view === 'test') {
              if (isFinished) {
                startFreshTest();
              } else {
                setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
              }
            }
          }}
          onLogoClick={() => {
            setActiveView('test');
            startFreshTest();
          }}
          onOpenThemes={() => setOpenModal('themes')}
          onOpenSettings={() => setOpenModal('settings')}
          onOpenCommandPalette={() => setOpenModal('commands')}
        />

        <main className="flex-1 flex flex-col justify-center py-4 sm:py-8">
          {activeView === 'test' && !isFinished && (
            <div className="flex flex-col gap-8 sm:gap-10">
              <ConfigBar
                config={config}
                isTypingActive={isTypingActive}
                onChange={handleConfigChange}
                onOpenCustomText={() => setOpenModal('custom')}
              />
              <TypingArea
                words={words}
                typedWords={typedWords}
                activeWordIndex={activeWordIndex}
                config={config}
                settings={settings}
                isStarted={isStarted}
                isFinished={isFinished}
                timeRemaining={timeRemaining}
                elapsedSec={elapsedSec}
                liveWpm={liveWpm}
                liveAcc={liveAcc}
                currentStreak={currentStreak}
                paceTargetWpm={paceTargetWpm}
                lastKeyEvent={lastKeyEvent}
                capsLockOn={capsLockOn}
                quoteSource={quoteSource}
                onInputChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                onRestart={() => startFreshTest()}
                onToggleWordSet={() =>
                  handleConfigChange({
                    wordSet: config.wordSet === 'english' ? 'english1k' : 'english',
                  })
                }
                onToggleKeyboard={() =>
                  handleUpdateSettings({ showKeyboard: !settings.showKeyboard })
                }
                onTogglePaceCaret={() =>
                  handleUpdateSettings({ showPaceCaret: !settings.showPaceCaret })
                }
                inputRef={inputRef}
              />
            </div>
          )}

          {activeView === 'test' && isFinished && lastResult && (
            <ResultsView
              result={lastResult}
              onNextTest={() => startFreshTest()}
              onRepeatTest={() => startFreshTest(config, config.mode === 'zen' ? undefined : words)}
              onPracticeMissed={handlePracticeMissed}
              onDrillWeakKeys={handleDrillWeakKeys}
            />
          )}

          {activeView === 'stats' && (
            <StatsView
              history={history}
              pbs={pbs}
              keyStats={keyStats}
              daily={daily}
              onClearHistory={() => {
                setHistory([]);
                setPbs({ time: {}, words: {} });
                setKeyStats({});
                setDaily({ ...DEFAULT_DAILY, date: getTodayKey() });
                saveHistory([]);
                savePersonalBests({ time: {}, words: {} });
                saveKeyStats({});
                saveDailyProgress({ ...DEFAULT_DAILY, date: getTodayKey() });
              }}
              onStartTest={() => {
                setActiveView('test');
                setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
              }}
              onDrillWeakKeys={handleDrillWeakKeys}
            />
          )}

          {activeView === 'about' && (
            <AboutView
              onStartTest={() => {
                setActiveView('test');
                setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
              }}
            />
          )}
        </main>

        <Footer
          theme={currentTheme}
          settings={settings}
          isTypingActive={isTypingActive}
          onOpenThemes={() => setOpenModal('themes')}
          onToggleSound={() =>
            handleUpdateSettings({
              soundProfile: settings.soundProfile === 'off' ? 'thock' : 'off',
            })
          }
        />
      </div>

      {/* Modals */}
      {openModal === 'themes' && (
        <ThemeModal
          currentThemeId={settings.themeId}
          onSelectTheme={(themeId) => handleUpdateSettings({ themeId })}
          onClose={() => setOpenModal('none')}
        />
      )}

      {openModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setOpenModal('none')}
        />
      )}

      {openModal === 'custom' && (
        <CustomTextModal
          config={config}
          onSave={(customText, customRandomize) => {
            const next = { ...config, mode: 'custom' as const, customText, customRandomize };
            setConfig(next);
            setActiveView('test');
            startFreshTest(next);
          }}
          onClose={() => setOpenModal('none')}
        />
      )}

      {openModal === 'commands' && (
        <CommandPaletteModal
          settings={settings}
          onClose={() => setOpenModal('none')}
          onSelectTheme={(themeId) => handleUpdateSettings({ themeId })}
          onChangeConfig={handleConfigChange}
          onUpdateSettings={handleUpdateSettings}
          onOpenSettings={() => setOpenModal('settings')}
          onOpenStats={() => setActiveView('stats')}
          onRestart={() => {
            setActiveView('test');
            startFreshTest();
          }}
        />
      )}
    </div>
  );
}
