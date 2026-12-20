import { AtSign, Clock, Code2, Hash, PencilLine, Quote, Sparkles, Type } from 'lucide-react';
import { CodeLanguage, QuoteLength, TestMode, TypingConfig } from '../types/typing';

interface ConfigBarProps {
  config: TypingConfig;
  isTypingActive: boolean;
  onChange: (patch: Partial<TypingConfig>) => void;
  onOpenCustomText: () => void;
}

const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];
const QUOTE_OPTIONS: QuoteLength[] = ['all', 'short', 'medium', 'long', 'extended'];
const CODE_OPTIONS: CodeLanguage[] = ['js', 'python', 'html'];

export function ConfigBar({
  config,
  isTypingActive,
  onChange,
  onOpenCustomText,
}: ConfigBarProps) {
  const showModifiers = config.mode === 'time' || config.mode === 'words';

  const modeBtn = (mode: TestMode, label: string, Icon: typeof Clock) => {
    const active = config.mode === mode;
    return (
      <button
        key={mode}
        type="button"
        onClick={() => onChange({ mode })}
        className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          active
            ? 'text-[var(--main-color)]'
            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
        }`}
      >
        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div
      className={`w-full flex justify-center px-4 transition-opacity duration-200 ${
        isTypingActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--sub-alt-color)] max-w-full"
        role="toolbar"
        aria-label="Typing test configuration"
      >
        {showModifiers && (
          <>
            <button
              type="button"
              onClick={() => onChange({ punctuation: !config.punctuation })}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                config.punctuation
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
              aria-pressed={config.punctuation}
            >
              <AtSign className="w-3.5 h-3.5" aria-hidden="true" />
              <span>punctuation</span>
            </button>

            <button
              type="button"
              onClick={() => onChange({ numbers: !config.numbers })}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                config.numbers
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
              aria-pressed={config.numbers}
            >
              <Hash className="w-3.5 h-3.5" aria-hidden="true" />
              <span>numbers</span>
            </button>

            <span
              className="hidden sm:inline-block w-[3px] h-4 rounded-full mx-1.5"
              style={{ backgroundColor: 'var(--bg-color)' }}
              aria-hidden="true"
            />
          </>
        )}

        {/* Mode selectors */}
        <div className="flex flex-wrap items-center justify-center gap-0.5">
          {modeBtn('time', 'time', Clock)}
          {modeBtn('words', 'words', Type)}
          {modeBtn('quote', 'quote', Quote)}
          {modeBtn('code', 'code', Code2)}
          {modeBtn('zen', 'zen', Sparkles)}
          {modeBtn('custom', 'custom', PencilLine)}
        </div>

        {/* Sub-options divider */}
        <span
          className="hidden sm:inline-block w-[3px] h-4 rounded-full mx-1.5"
          style={{ backgroundColor: 'var(--bg-color)' }}
          aria-hidden="true"
        />

        {/* Sub-options */}
        <div className="flex items-center gap-0.5">
          {config.mode === 'time' &&
            TIME_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onChange({ timeOption: sec })}
                className={`px-2.5 py-1.5 rounded text-xs font-medium tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  config.timeOption === sec
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {sec}
              </button>
            ))}

          {config.mode === 'words' &&
            WORD_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => onChange({ wordsOption: count })}
                className={`px-2.5 py-1.5 rounded text-xs font-medium tabular-nums whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  config.wordsOption === count
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {count}
              </button>
            ))}

          {config.mode === 'quote' &&
            QUOTE_OPTIONS.map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => onChange({ quoteLength: len })}
                className={`px-2 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  config.quoteLength === len
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {len}
              </button>
            ))}

          {config.mode === 'code' &&
            CODE_OPTIONS.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChange({ codeLanguage: lang })}
                className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  config.codeLanguage === lang
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {lang}
              </button>
            ))}

          {config.mode === 'zen' && (
            <span className="px-2.5 py-1.5 text-xs text-[var(--sub-color)] whitespace-nowrap">
              shift + enter to finish
            </span>
          )}

          {config.mode === 'custom' && (
            <button
              type="button"
              onClick={onOpenCustomText}
              className="px-2.5 py-1.5 rounded text-xs font-medium text-[var(--main-color)] hover:opacity-80 whitespace-nowrap shrink-0 cursor-pointer transition-opacity"
            >
              change text
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
