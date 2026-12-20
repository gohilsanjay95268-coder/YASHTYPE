import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { THEMES } from '../data/themes';
import {
  CaretStyle,
  SoundProfile,
  TypingConfig,
  TypingFont,
  UserSettings,
  WatermarkIntensity,
} from '../types/typing';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

function ModalShell({
  title,
  onClose,
  children,
  maxWidthClass = 'max-w-[560px]',
}: ModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.58)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[85vh] flex flex-col rounded-xl bg-[var(--bg-color)] border border-[var(--sub-alt-color)] shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--sub-alt-color)] shrink-0">
          <h2 className="text-base font-semibold text-[var(--text-color)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[var(--sub-alt-color)] transition-colors cursor-pointer"
            aria-label={`Close ${title}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto yash-scroll p-6">{children}</div>
      </div>
    </div>
  );
}

/* ==================== THEME MODAL ==================== */
interface ThemeModalProps {
  currentThemeId: string;
  onSelectTheme: (themeId: string) => void;
  onClose: () => void;
}

export function ThemeModal({ currentThemeId, onSelectTheme, onClose }: ThemeModalProps) {
  return (
    <ModalShell title="Themes" onClose={onClose} maxWidthClass="max-w-[640px]">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {THEMES.map((theme) => {
          const active = theme.id === currentThemeId;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              className="flex items-center justify-between px-4 py-3 rounded-lg border transition-transform duration-150 hover:scale-[1.01] cursor-pointer text-left"
              style={{
                backgroundColor: theme.bgColor,
                borderColor: active ? theme.mainColor : theme.subAltColor,
                color: theme.textColor,
              }}
            >
              <div className="flex items-center gap-2.5">
                {active && (
                  <Check className="w-4 h-4 shrink-0" style={{ color: theme.mainColor }} />
                )}
                <span className="text-sm font-medium">{theme.name}</span>
              </div>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: theme.mainColor }}
                />
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: theme.subColor }}
                />
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: theme.textColor }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
}

/* ==================== SETTINGS MODAL ==================== */
interface SettingsModalProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onClose: () => void;
}

const FONT_OPTIONS: TypingFont[] = [
  'JetBrains Mono',
  'IBM Plex Mono',
  'Fira Code',
  'Source Code Pro',
  'DM Mono',
];
const CARET_STYLES: CaretStyle[] = ['line', 'block', 'outline', 'underline'];
const SOUND_PROFILES: SoundProfile[] = ['off', 'click', 'thock', 'typewriter'];
const WATERMARK_OPTIONS: WatermarkIntensity[] = ['subtle', 'bold', 'off'];

export function SettingsModal({
  settings,
  onUpdateSettings,
  onClose,
}: SettingsModalProps) {
  const toggleRow = (
    label: string,
    description: string,
    value: boolean,
    onToggle: () => void
  ) => (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--sub-alt-color)] last:border-b-0">
      <div>
        <div className="text-sm font-medium text-[var(--text-color)]">{label}</div>
        <div className="text-xs text-[var(--sub-color)] mt-0.5">{description}</div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        role="switch"
        aria-checked={value}
        className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
          value
            ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
            : 'bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
        }`}
      >
        {value ? 'on' : 'off'}
      </button>
    </div>
  );

  return (
    <ModalShell title="Settings" onClose={onClose} maxWidthClass="max-w-[600px]">
      <div className="space-y-6">
        {/* Typography */}
        <div className="space-y-3">
          <div className="text-xs font-medium text-[var(--main-color)]">Typography</div>
          <div className="flex flex-wrap gap-1.5">
            {FONT_OPTIONS.map((font) => (
              <button
                key={font}
                type="button"
                onClick={() => onUpdateSettings({ fontFamily: font })}
                className={`px-3 py-1.5 rounded-md text-xs cursor-pointer transition-colors whitespace-nowrap ${
                  settings.fontFamily === font
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)] font-semibold'
                    : 'bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
                style={{ fontFamily: font }}
              >
                {font}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <label htmlFor="font-size-slider" className="text-sm text-[var(--text-color)]">
              Font size: <span className="font-typing text-[var(--main-color)]">{settings.fontSize}px</span>
            </label>
            <input
              id="font-size-slider"
              type="range"
              min={20}
              max={38}
              step={2}
              value={settings.fontSize}
              onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
              className="w-44 accent-[var(--main-color)] cursor-pointer"
            />
          </div>
        </div>

        {/* Caret */}
        <div className="space-y-3">
          <div className="text-xs font-medium text-[var(--main-color)]">Caret</div>
          <div className="flex flex-wrap gap-1.5">
            {CARET_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onUpdateSettings({ caretStyle: style })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  settings.caretStyle === style
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
          {toggleRow(
            'Smooth caret',
            'Slide the caret smoothly between letters as you type.',
            settings.smoothCaret,
            () => onUpdateSettings({ smoothCaret: !settings.smoothCaret })
          )}
        </div>

        {/* Sound */}
        <div className="space-y-3">
          <div className="text-xs font-medium text-[var(--main-color)]">Sound</div>
          <div className="flex flex-wrap gap-1.5">
            {SOUND_PROFILES.map((profile) => (
              <button
                key={profile}
                type="button"
                onClick={() => onUpdateSettings({ soundProfile: profile })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  settings.soundProfile === profile
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {profile}
              </button>
            ))}
          </div>
          {toggleRow(
            'Sound on error',
            'Play a subtle low tone whenever you type a wrong character.',
            settings.soundOnError,
            () => onUpdateSettings({ soundOnError: !settings.soundOnError })
          )}
          <div className="flex items-center justify-between gap-4 pt-1">
            <label htmlFor="sound-vol-slider" className="text-sm text-[var(--text-color)]">
              Volume: <span className="font-typing text-[var(--main-color)]">{Math.round(settings.soundVolume * 100)}%</span>
            </label>
            <input
              id="sound-vol-slider"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={settings.soundVolume}
              onChange={(e) => onUpdateSettings({ soundVolume: Number(e.target.value) })}
              className="w-44 accent-[var(--main-color)] cursor-pointer"
            />
          </div>
        </div>

        {/* Gameplay & Display */}
        <div>
          <div className="text-xs font-medium text-[var(--main-color)] mb-2">Behavior & display</div>
          {toggleRow(
            'Live WPM',
            'Display your words per minute while typing.',
            settings.showLiveWpm,
            () => onUpdateSettings({ showLiveWpm: !settings.showLiveWpm })
          )}
          {toggleRow(
            'Live accuracy',
            'Show accuracy percentage above the text.',
            settings.showLiveAcc,
            () => onUpdateSettings({ showLiveAcc: !settings.showLiveAcc })
          )}
          {toggleRow(
            'Top progress bar',
            'Show a minimal accent bar tracking test progress across the top.',
            settings.showProgressBar,
            () => onUpdateSettings({ showProgressBar: !settings.showProgressBar })
          )}
          {toggleRow(
            'Live keyboard',
            'Show an interactive keyboard guide below the typing field on desktop.',
            settings.showKeyboard,
            () => onUpdateSettings({ showKeyboard: !settings.showKeyboard })
          )}
          {toggleRow(
            'Ghost pace caret',
            'Race a secondary caret moving at your target WPM.',
            settings.showPaceCaret,
            () => onUpdateSettings({ showPaceCaret: !settings.showPaceCaret })
          )}
          {settings.showPaceCaret && (
            <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--sub-alt-color)]">
              <label htmlFor="pace-wpm-slider" className="text-sm text-[var(--text-color)]">
                Pace target:{' '}
                <span className="font-typing text-[var(--main-color)]">
                  {settings.paceTargetWpm} wpm
                </span>
              </label>
              <input
                id="pace-wpm-slider"
                type="range"
                min={20}
                max={160}
                step={5}
                value={settings.paceTargetWpm}
                onChange={(e) => onUpdateSettings({ paceTargetWpm: Number(e.target.value) })}
                className="w-44 accent-[var(--main-color)] cursor-pointer"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--sub-alt-color)]">
            <div>
              <div className="text-sm font-medium text-[var(--text-color)]">
                Background signature
              </div>
              <div className="text-xs text-[var(--sub-color)] mt-0.5">
                Adjust YASH GOHIL background text visibility.
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {WATERMARK_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onUpdateSettings({ watermarkIntensity: opt })}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                    settings.watermarkIntensity === opt
                      ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                      : 'bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          {toggleRow(
            'Tape mode',
            'Scroll words horizontally on a single line.',
            settings.tapeMode,
            () => onUpdateSettings({ tapeMode: !settings.tapeMode })
          )}
          {toggleRow(
            'Stop on error',
            'Prevent advancing until the wrong letter is fixed.',
            settings.stopOnError,
            () => onUpdateSettings({ stopOnError: !settings.stopOnError })
          )}
          {toggleRow(
            'Freedom mode',
            'Allow backspacing into previous words.',
            settings.freedomMode,
            () => onUpdateSettings({ freedomMode: !settings.freedomMode })
          )}
          {toggleRow(
            'Blind mode',
            'Hide error highlights while typing to build focus.',
            settings.blindMode,
            () => onUpdateSettings({ blindMode: !settings.blindMode })
          )}
        </div>
      </div>
    </ModalShell>
  );
}

/* ==================== CUSTOM TEXT MODAL ==================== */
interface CustomTextModalProps {
  config: TypingConfig;
  onSave: (text: string, randomize: boolean) => void;
  onClose: () => void;
}

export function CustomTextModal({ config, onSave, onClose }: CustomTextModalProps) {
  const [text, setText] = useState(config.customText);
  const [randomize, setRandomize] = useState(config.customRandomize);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please enter at least one word to practice.');
      return;
    }
    onSave(trimmed, randomize);
    onClose();
  };

  return (
    <ModalShell title="Custom text" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="custom-text-area" className="block text-xs text-[var(--sub-color)] mb-2">
            Paste or type any passage you want to practice.
          </label>
          <textarea
            id="custom-text-area"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            rows={6}
            className="w-full rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-sm p-4 border border-transparent focus:border-[var(--main-color)] focus:outline-none resize-y"
            placeholder="Paste an article excerpt, code snippet, or tricky vocabulary..."
          />
          {error && <p className="text-xs text-[var(--error-color)] mt-1.5">{error}</p>}
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[var(--text-color)] cursor-pointer">
          <input
            type="checkbox"
            checked={randomize}
            onChange={(e) => setRandomize(e.target.checked)}
            className="accent-[var(--main-color)] w-4 h-4 cursor-pointer"
          />
          <span>Shuffle word order</span>
        </label>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-semibold hover:opacity-90 cursor-pointer"
          >
            Use text
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* ==================== COMMAND PALETTE ==================== */
interface CommandItem {
  id: string;
  label: string;
  group: string;
  action: () => void;
}

interface CommandPaletteModalProps {
  onClose: () => void;
  onSelectTheme: (id: string) => void;
  onChangeConfig: (patch: Partial<TypingConfig>) => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
  onRestart: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  settings: UserSettings;
}

export function CommandPaletteModal({
  onClose,
  onSelectTheme,
  onChangeConfig,
  onOpenSettings,
  onOpenStats,
  onRestart,
  onUpdateSettings,
  settings,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      { id: 'restart', label: 'Restart test', group: 'Actions', action: onRestart },
      { id: 'stats', label: 'View stats & personal bests', group: 'Navigation', action: onOpenStats },
      { id: 'settings', label: 'Open settings', group: 'Navigation', action: onOpenSettings },
      { id: 'mode-t15', label: 'Time · 15 seconds', group: 'Mode', action: () => onChangeConfig({ mode: 'time', timeOption: 15 }) },
      { id: 'mode-t30', label: 'Time · 30 seconds', group: 'Mode', action: () => onChangeConfig({ mode: 'time', timeOption: 30 }) },
      { id: 'mode-t60', label: 'Time · 60 seconds', group: 'Mode', action: () => onChangeConfig({ mode: 'time', timeOption: 60 }) },
      { id: 'mode-w10', label: 'Words · 10 words', group: 'Mode', action: () => onChangeConfig({ mode: 'words', wordsOption: 10 }) },
      { id: 'mode-w25', label: 'Words · 25 words', group: 'Mode', action: () => onChangeConfig({ mode: 'words', wordsOption: 25 }) },
      { id: 'mode-w50', label: 'Words · 50 words', group: 'Mode', action: () => onChangeConfig({ mode: 'words', wordsOption: 50 }) },
      { id: 'mode-quote', label: 'Quote mode', group: 'Mode', action: () => onChangeConfig({ mode: 'quote' }) },
      { id: 'mode-code-js', label: 'Code · JavaScript', group: 'Mode', action: () => onChangeConfig({ mode: 'code', codeLanguage: 'js' }) },
      { id: 'mode-code-py', label: 'Code · Python', group: 'Mode', action: () => onChangeConfig({ mode: 'code', codeLanguage: 'python' }) },
      { id: 'mode-code-html', label: 'Code · HTML', group: 'Mode', action: () => onChangeConfig({ mode: 'code', codeLanguage: 'html' }) },
      { id: 'mode-zen', label: 'Zen mode (free typing)', group: 'Mode', action: () => onChangeConfig({ mode: 'zen' }) },
      {
        id: 'kb-toggle',
        label: `Live keyboard: ${settings.showKeyboard ? 'hide' : 'show'}`,
        group: 'Preferences',
        action: () => onUpdateSettings({ showKeyboard: !settings.showKeyboard }),
      },
      {
        id: 'pace-toggle',
        label: `Ghost pace caret: ${settings.showPaceCaret ? 'turn off' : 'turn on'}`,
        group: 'Preferences',
        action: () => onUpdateSettings({ showPaceCaret: !settings.showPaceCaret }),
      },
      {
        id: 'tape-toggle',
        label: `Tape mode: ${settings.tapeMode ? 'turn off' : 'turn on'}`,
        group: 'Preferences',
        action: () => onUpdateSettings({ tapeMode: !settings.tapeMode }),
      },
      {
        id: 'blind-toggle',
        label: `Blind mode: ${settings.blindMode ? 'turn off' : 'turn on'}`,
        group: 'Preferences',
        action: () => onUpdateSettings({ blindMode: !settings.blindMode }),
      },
      {
        id: 'sound-thock',
        label: 'Sound: mechanical thock',
        group: 'Sound',
        action: () => onUpdateSettings({ soundProfile: 'thock' }),
      },
      {
        id: 'sound-click',
        label: 'Sound: crisp click',
        group: 'Sound',
        action: () => onUpdateSettings({ soundProfile: 'click' }),
      },
      {
        id: 'sound-off',
        label: 'Sound: mute',
        group: 'Sound',
        action: () => onUpdateSettings({ soundProfile: 'off' }),
      },
      ...THEMES.map((t) => ({
        id: `theme-${t.id}`,
        label: `Theme · ${t.name}`,
        group: 'Theme',
        action: () => onSelectTheme(t.id),
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [
    query,
    onRestart,
    onOpenStats,
    onOpenSettings,
    onChangeConfig,
    onUpdateSettings,
    onSelectTheme,
    settings.tapeMode,
    settings.blindMode,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runItem = (item?: CommandItem) => {
    if (!item) return;
    item.action();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.58)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-[540px] rounded-xl bg-[var(--bg-color)] border border-[var(--sub-alt-color)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--sub-alt-color)]">
          <Search className="w-4 h-4 text-[var(--sub-color)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => Math.min(commands.length - 1, prev + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => Math.max(0, prev - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                runItem(commands[activeIndex]);
              }
            }}
            placeholder="Type a command, mode, or theme..."
            className="w-full bg-transparent text-sm text-[var(--text-color)] placeholder:text-[var(--sub-color)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto yash-scroll py-1.5">
          {commands.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[var(--sub-color)]">
              No matching commands found.
            </div>
          ) : (
            commands.map((cmd, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => runItem(cmd)}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-left text-sm cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--main-color)] text-[var(--bg-color)] font-medium'
                      : 'text-[var(--text-color)] hover:bg-[var(--sub-alt-color)]'
                  }`}
                >
                  <span>{cmd.label}</span>
                  <span
                    className={`text-xs ${
                      selected ? 'opacity-80' : 'text-[var(--sub-color)]'
                    }`}
                  >
                    {cmd.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
