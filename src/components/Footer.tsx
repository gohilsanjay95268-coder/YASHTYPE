import { Palette, Volume2, VolumeX } from 'lucide-react';
import { ThemeDefinition, UserSettings } from '../types/typing';

interface FooterProps {
  theme: ThemeDefinition;
  settings: UserSettings;
  isTypingActive: boolean;
  onOpenThemes: () => void;
  onToggleSound: () => void;
}

export function Footer({
  theme,
  settings,
  isTypingActive,
  onOpenThemes,
  onToggleSound,
}: FooterProps) {
  const soundOn = settings.soundProfile !== 'off';

  return (
    <footer
      className={`w-full max-w-[1200px] mx-auto px-5 sm:px-8 pb-6 pt-4 flex flex-col gap-5 transition-opacity duration-200 ${
        isTypingActive ? 'opacity-15 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
      }`}
    >
      {/* Keyboard hints matching Monkeytype */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[var(--sub-color)]">
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
            tab
          </kbd>
          <span>+</span>
          <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
            enter
          </kbd>
          <span className="ml-0.5">- restart test</span>
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
            esc
          </kbd>
          <span>or</span>
          <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
            ctrl + k
          </kbd>
          <span className="ml-0.5">- command palette</span>
        </span>
      </div>

      {/* Bottom utility strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--sub-color)]">
        <div className="flex items-center gap-4">
          <span>yashtype</span>
          <span aria-hidden="true">·</span>
          <span>practice faster typing</span>
        </div>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-1.5 hover:text-[var(--text-color)] transition-colors cursor-pointer whitespace-nowrap"
            aria-label={soundOn ? 'Mute typing sound' : 'Enable typing sound'}
          >
            {soundOn ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>sound: {settings.soundProfile}</span>
          </button>

          <button
            type="button"
            onClick={onOpenThemes}
            className="flex items-center gap-1.5 hover:text-[var(--text-color)] transition-colors cursor-pointer whitespace-nowrap"
            aria-label={`Change theme, currently ${theme.name}`}
          >
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{theme.name.toLowerCase()}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
