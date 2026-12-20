import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Flame,
  Gauge,
  Globe,
  Keyboard,
  Lock,
  MousePointerClick,
  RotateCcw,
} from 'lucide-react';
import { TypingConfig, UserSettings } from '../types/typing';
import { LiveKeyboard } from './LiveKeyboard';

interface TypingAreaProps {
  words: string[];
  typedWords: string[];
  activeWordIndex: number;
  config: TypingConfig;
  settings: UserSettings;
  isStarted: boolean;
  isFinished: boolean;
  timeRemaining: number;
  elapsedSec: number;
  liveWpm: number;
  liveAcc: number;
  currentStreak: number;
  paceTargetWpm: number;
  lastKeyEvent: { key: string; correct: boolean; seq: number } | null;
  capsLockOn: boolean;
  quoteSource?: string;
  onInputChange: (nextVal: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onRestart: () => void;
  onToggleWordSet: () => void;
  onToggleKeyboard: () => void;
  onTogglePaceCaret: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function TypingArea({
  words,
  typedWords,
  activeWordIndex,
  config,
  settings,
  isStarted,
  isFinished,
  timeRemaining,
  elapsedSec,
  liveWpm,
  liveAcc,
  currentStreak,
  paceTargetWpm,
  lastKeyEvent,
  capsLockOn,
  quoteSource,
  onInputChange,
  onKeyDown,
  onRestart,
  onToggleWordSet,
  onToggleKeyboard,
  onTogglePaceCaret,
  inputRef,
}: TypingAreaProps) {
  const [isFocused, setIsFocused] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const effectiveFontSize = isMobile ? Math.min(settings.fontSize, 22) : settings.fontSize;
  const [caretPos, setCaretPos] = useState<{ x: number; y: number; h: number; w: number }>({
    x: 0,
    y: 0,
    h: effectiveFontSize * 1.15,
    w: 2.5,
  });
  const [pacePos, setPacePos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [scrollOffsetY, setScrollOffsetY] = useState(0);
  const [tapeOffsetX, setTapeOffsetX] = useState(0);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLDivElement | null>>([]);

  const isZen = config.mode === 'zen';
  const currentInput = typedWords[activeWordIndex] ?? '';
  const activeWord = words[activeWordIndex] ?? '';
  const nextExpectedChar = !isZen
    ? currentInput.length < activeWord.length
      ? activeWord[currentInput.length]
      : ' '
    : '';

  // Keep visible line height calibrated to font size
  const lineHeightPx = Math.round(effectiveFontSize * 1.62);
  const visibleHeightPx = settings.tapeMode ? Math.round(lineHeightPx * 1.35) : lineHeightPx * 3;

  // Focus input on mount and whenever typing mode changes
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [inputRef, config.mode, config.timeOption, config.wordsOption, config.quoteLength, config.codeLanguage]);

  // Recalculate primary caret position & auto-scroll line offset
  useLayoutEffect(() => {
    const container = wordsContainerRef.current;
    const activeWordEl = activeWordRef.current;
    if (!container || !activeWordEl) {
      setCaretPos({ x: 0, y: 0, h: Math.round(effectiveFontSize * 1.15), w: 2.5 });
      setScrollOffsetY(0);
      setTapeOffsetX(0);
      return;
    }

    const letters = activeWordEl.querySelectorAll<HTMLSpanElement>('[data-letter]');
    const charIndex = currentInput.length;
    const wordTop = activeWordEl.offsetTop;
    const wordLeft = activeWordEl.offsetLeft;
    const wordHeight = activeWordEl.offsetHeight;

    let x = wordLeft;
    let y = wordTop;
    let letterWidth = effectiveFontSize * 0.6;

    if (letters.length === 0) {
      x = wordLeft;
      y = wordTop;
    } else if (charIndex < letters.length) {
      const targetEl = letters[charIndex];
      x = wordLeft + targetEl.offsetLeft;
      y = wordTop + targetEl.offsetTop;
      letterWidth = targetEl.offsetWidth || letterWidth;
    } else {
      const lastEl = letters[letters.length - 1];
      x = wordLeft + lastEl.offsetLeft + lastEl.offsetWidth;
      y = wordTop + lastEl.offsetTop;
      letterWidth = lastEl.offsetWidth || letterWidth;
    }

    const h = Math.round(effectiveFontSize * 1.18);
    const yCentered = y + Math.max(0, (wordHeight - h) / 2);

    setCaretPos({
      x,
      y: yCentered,
      h,
      w: letterWidth,
    });

    if (settings.tapeMode) {
      const wrapperW = wrapperRef.current?.clientWidth ?? 800;
      setTapeOffsetX(Math.max(0, x - wrapperW * 0.35));
      setScrollOffsetY(0);
    } else {
      setTapeOffsetX(0);
      const currentLine = Math.floor(wordTop / Math.max(1, lineHeightPx));
      const targetOffset = currentLine >= 2 ? (currentLine - 1) * lineHeightPx : 0;
      setScrollOffsetY(targetOffset);
    }
  }, [
    words,
    typedWords,
    activeWordIndex,
    currentInput.length,
    effectiveFontSize,
    settings.fontFamily,
    settings.tapeMode,
    lineHeightPx,
  ]);

  // Calculate ghost Pace Caret position based on target WPM
  useLayoutEffect(() => {
    if (!settings.showPaceCaret || !isStarted || isFinished || isZen || paceTargetWpm <= 0) {
      setPacePos((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const targetCharsTyped = Math.floor((paceTargetWpm * 5 * elapsedSec) / 60);
    let remaining = targetCharsTyped;
    let foundEl: HTMLDivElement | null = null;
    let foundCharIdx = 0;

    for (let i = 0; i < words.length; i++) {
      const wLen = words[i].length + 1; // +1 for space
      if (remaining < wLen) {
        foundEl = wordRefs.current[i];
        foundCharIdx = Math.min(words[i].length, remaining);
        break;
      }
      remaining -= wLen;
    }

    if (!foundEl) {
      setPacePos((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const letters = foundEl.querySelectorAll<HTMLSpanElement>('[data-letter]');
    const wordTop = foundEl.offsetTop;
    const wordLeft = foundEl.offsetLeft;
    const wordHeight = foundEl.offsetHeight;

    let x = wordLeft;
    let y = wordTop;
    if (letters.length > 0) {
      if (foundCharIdx < letters.length) {
        x = wordLeft + letters[foundCharIdx].offsetLeft;
        y = wordTop + letters[foundCharIdx].offsetTop;
      } else {
        const last = letters[letters.length - 1];
        x = wordLeft + last.offsetLeft + last.offsetWidth;
        y = wordTop + last.offsetTop;
      }
    }

    const h = Math.round(effectiveFontSize * 1.18);
    setPacePos({
      x,
      y: y + Math.max(0, (wordHeight - h) / 2),
      visible: true,
    });
  }, [
    elapsedSec,
    isStarted,
    isFinished,
    isZen,
    paceTargetWpm,
    settings.showPaceCaret,
    words,
    effectiveFontSize,
  ]);

  // Re-measure mobile breakpoint on resize
  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 640);
      setScrollOffsetY((prev) => prev);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const focusInput = () => {
    inputRef.current?.focus({ preventScroll: true });
    setIsFocused(true);
  };

  const renderWords = isZen ? typedWords : words;

  const progressText =
    config.mode === 'time'
      ? String(Math.ceil(timeRemaining))
      : config.mode === 'zen'
        ? `${typedWords.filter((w, idx) => w.length > 0 && idx <= activeWordIndex).length}`
        : `${Math.min(activeWordIndex, words.length)}/${words.length}`;

  return (
    <div className="w-full max-w-[1060px] mx-auto px-5 sm:px-8 flex flex-col items-center">
      {/* Mode context & quick toggles */}
      <div
        className={`mb-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs transition-opacity duration-200 ${
          isStarted && !isFinished ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {(config.mode === 'time' || config.mode === 'words') && (
          <button
            type="button"
            onClick={onToggleWordSet}
            className="flex items-center gap-1.5 text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors cursor-pointer whitespace-nowrap"
            aria-label="Toggle word list size"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{config.wordSet === 'english1k' ? 'english 1k' : 'english'}</span>
          </button>
        )}
        {config.mode === 'quote' && quoteSource && (
          <span className="text-[var(--sub-color)]">quote · {quoteSource}</span>
        )}
        {config.mode === 'code' && quoteSource && (
          <span className="text-[var(--sub-color)]">code · {quoteSource}</span>
        )}
        {config.mode === 'zen' && (
          <span className="text-[var(--sub-color)]">
            zen mode · type freely, press shift + enter when done
          </span>
        )}
        {config.mode === 'custom' && (
          <span className="text-[var(--sub-color)]">
            custom text · {words.length} words
          </span>
        )}

        {!isZen && (
          <button
            type="button"
            onClick={onTogglePaceCaret}
            className={`flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              settings.showPaceCaret
                ? 'text-[var(--main-color)]'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
            aria-pressed={settings.showPaceCaret}
            title="Toggle ghost pace caret"
          >
            <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
            <span>pace {paceTargetWpm} wpm</span>
          </button>
        )}
      </div>

      {/* Caps Lock warning */}
      <div className="h-6 mb-1 flex items-center justify-center">
        {capsLockOn && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-[var(--main-color)] text-[var(--bg-color)] text-xs font-semibold">
            <Lock className="w-3 h-3" aria-hidden="true" />
            <span>Caps Lock</span>
          </div>
        )}
      </div>

      {/* Live minimalist stats row above typing canvas */}
      <div
        className="w-full flex flex-wrap items-baseline justify-between gap-4 mb-2 min-h-[38px] font-typing tabular-nums"
        style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.65rem)' }}
      >
        <div className="flex items-baseline gap-6">
          <span
            className={`transition-opacity duration-150 ${
              isStarted ? 'opacity-100 text-[var(--main-color)]' : 'opacity-0'
            }`}
            data-testid="live-counter"
          >
            {progressText}
          </span>

          {settings.showLiveWpm && (
            <span
              className={`text-lg transition-opacity duration-150 ${
                isStarted ? 'opacity-85 text-[var(--sub-color)]' : 'opacity-0'
              }`}
              data-testid="live-wpm"
            >
              {liveWpm} <span className="text-xs">wpm</span>
            </span>
          )}

          {settings.showLiveAcc && !isZen && (
            <span
              className={`text-lg transition-opacity duration-150 ${
                isStarted ? 'opacity-85 text-[var(--sub-color)]' : 'opacity-0'
              }`}
              data-testid="live-acc"
            >
              {liveAcc}% <span className="text-xs">acc</span>
            </span>
          )}
        </div>

        {/* Live Streak / Flow counter */}
        <div
          className={`flex items-center gap-1.5 text-sm transition-opacity duration-150 ${
            isStarted && currentStreak >= 5 ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            color:
              currentStreak >= 25 ? 'var(--main-color)' : 'var(--sub-color)',
          }}
        >
          <Flame className="w-4 h-4" aria-hidden="true" />
          <span>{currentStreak} streak</span>
        </div>
      </div>

      {/* Interactive typing field */}
      <div
        ref={wrapperRef}
        onClick={focusInput}
        className="relative w-full overflow-hidden cursor-text select-none rounded-md"
        style={{
          height: `${visibleHeightPx}px`,
          fontFamily: settings.fontFamily,
          fontSize: `${effectiveFontSize}px`,
          lineHeight: `${lineHeightPx}px`,
        }}
        data-testid="typing-canvas"
      >
        {/* Accessible hidden input */}
        <input
          ref={inputRef}
          type="text"
          value={currentInput}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Typing practice input"
          className="absolute inset-0 w-full h-full opacity-0 cursor-text z-10"
          data-testid="typing-input"
        />

        {/* Blurred focus prompt */}
        {!isFocused && !isFinished && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-[3px] transition-opacity duration-150 pointer-events-none"
            style={{ backgroundColor: 'color-mix(in srgb, var(--bg-color) 60%, transparent)' }}
          >
            <div className="flex items-center gap-2 text-sm font-ui font-medium text-[var(--text-color)]">
              <MousePointerClick className="w-4 h-4 text-[var(--main-color)]" aria-hidden="true" />
              <span>Click here or start typing to focus</span>
            </div>
          </div>
        )}

        {/* Word stream */}
        <div
          ref={wordsContainerRef}
          className={`relative transition-transform duration-150 ease-out ${
            settings.tapeMode
              ? 'flex flex-nowrap items-center whitespace-nowrap'
              : 'flex flex-wrap content-start'
          } ${!isFocused ? 'opacity-45' : 'opacity-100'}`}
          style={{
            transform: settings.tapeMode
              ? `translate3d(${-tapeOffsetX}px, 0, 0)`
              : `translate3d(0, ${-scrollOffsetY}px, 0)`,
            columnGap: '0.62em',
          }}
        >
          {/* Ghost Pace Caret */}
          {isFocused && pacePos.visible && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 pointer-events-none z-0 transition-transform duration-150 ease-linear"
              style={{
                transform: `translate3d(${pacePos.x}px, ${pacePos.y}px, 0)`,
                width: '2px',
                height: `${Math.round(effectiveFontSize * 1.18)}px`,
                backgroundColor: 'var(--sub-color)',
                opacity: 0.55,
                borderRadius: '2px',
              }}
            />
          )}

          {/* Primary Animated Caret */}
          {isFocused && (
            <span
              aria-hidden="true"
              className={`absolute left-0 top-0 pointer-events-none z-0 ${
                settings.smoothCaret
                  ? 'smooth-caret transition-transform duration-[95ms] ease-out'
                  : ''
              } ${!isStarted ? 'caret-blink' : ''}`}
              style={{
                transform: `translate3d(${caretPos.x}px, ${caretPos.y}px, 0)`,
                width:
                  settings.caretStyle === 'line'
                    ? '2.5px'
                    : `${Math.max(effectiveFontSize * 0.55, caretPos.w)}px`,
                height:
                  settings.caretStyle === 'underline'
                    ? '3px'
                    : `${caretPos.h}px`,
                marginTop:
                  settings.caretStyle === 'underline' ? `${caretPos.h - 2}px` : '0px',
                backgroundColor:
                  settings.caretStyle === 'outline' ? 'transparent' : 'var(--caret-color)',
                border:
                  settings.caretStyle === 'outline' ? '2px solid var(--caret-color)' : 'none',
                borderRadius: settings.caretStyle === 'line' ? '2px' : '3px',
                opacity: settings.caretStyle === 'block' ? 0.38 : 1,
              }}
            />
          )}

          {renderWords.map((word, wIdx) => {
            const isActive = wIdx === activeWordIndex;
            const isPast = wIdx < activeWordIndex;
            const typed = typedWords[wIdx] ?? '';
            const hasWordError = !isZen && isPast && typed !== word;

            if (isZen) {
              const chars = word.length > 0 ? word.split('') : [];
              return (
                <div
                  key={`zen-${wIdx}`}
                  ref={(el) => {
                    wordRefs.current[wIdx] = el;
                    if (isActive) activeWordRef.current = el;
                  }}
                  className="relative inline-flex items-baseline min-w-[0.35em]"
                >
                  {chars.map((ch, cIdx) => (
                    <span key={cIdx} data-letter className="text-[var(--text-color)]">
                      {ch}
                    </span>
                  ))}
                  {chars.length === 0 && (
                    <span className="opacity-0" data-letter>
                      &nbsp;
                    </span>
                  )}
                </div>
              );
            }

            const targetChars = word.split('');
            const extraChars = typed.length > word.length ? typed.slice(word.length).split('') : [];

            return (
              <div
                key={`${wIdx}-${word}`}
                ref={(el) => {
                  wordRefs.current[wIdx] = el;
                  if (isActive) activeWordRef.current = el;
                }}
                className={`relative inline-flex items-baseline ${
                  hasWordError && !settings.blindMode
                    ? 'underline decoration-[var(--error-color)] decoration-2 underline-offset-[5px]'
                    : ''
                }`}
              >
                {targetChars.map((ch, cIdx) => {
                  let colorClass = 'text-[var(--sub-color)]';
                  if (cIdx < typed.length) {
                    const isMatch = typed[cIdx] === ch;
                    if (isMatch || settings.blindMode) {
                      colorClass = 'text-[var(--text-color)]';
                    } else {
                      colorClass = 'text-[var(--error-color)]';
                    }
                  }
                  return (
                    <span key={cIdx} data-letter className={`relative z-10 ${colorClass}`}>
                      {ch}
                    </span>
                  );
                })}
                {extraChars.map((ch, eIdx) => (
                  <span
                    key={`extra-${eIdx}`}
                    data-letter
                    className={`relative z-10 ${
                      settings.blindMode
                        ? 'text-[var(--text-color)]'
                        : 'text-[var(--error-extra-color)]'
                    }`}
                  >
                    {ch}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Controls: Restart + Keyboard visualizer toggle */}
      <div className="mt-6 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            onRestart();
            setTimeout(focusInput, 0);
          }}
          className="p-2.5 rounded-lg text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[var(--sub-alt-color)] transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--main-color)]"
          aria-label="Restart test"
          title={`Restart test (${settings.quickRestart === 'tab' ? 'Tab + Enter' : 'Esc'})`}
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleKeyboard();
            setTimeout(focusInput, 0);
          }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            settings.showKeyboard
              ? 'text-[var(--main-color)] bg-[var(--sub-alt-color)]'
              : 'text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[var(--sub-alt-color)]'
          }`}
          aria-label={settings.showKeyboard ? 'Hide live keyboard' : 'Show live keyboard'}
          aria-pressed={settings.showKeyboard}
        >
          <Keyboard className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Keyboard</span>
        </button>
      </div>

      {/* Live Interactive Mechanical Keyboard Visualizer */}
      {settings.showKeyboard && (
        <div className="mt-6 w-full hidden sm:block">
          <LiveKeyboard
            mode="live"
            nextKey={nextExpectedChar}
            lastKeyEvent={lastKeyEvent}
            isTypingActive={isStarted && !isFinished}
          />
        </div>
      )}
    </div>
  );
}
