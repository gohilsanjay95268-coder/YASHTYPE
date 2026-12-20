import { Command, Crown, Keyboard, Palette, SlidersHorizontal } from 'lucide-react';
import { ActiveView } from '../types/typing';

interface HeaderProps {
  activeView: ActiveView;
  isTypingActive: boolean;
  onSelectView: (view: ActiveView) => void;
  onLogoClick: () => void;
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette: () => void;
}

export function Header({
  activeView,
  isTypingActive,
  onSelectView,
  onLogoClick,
  onOpenThemes,
  onOpenSettings,
  onOpenCommandPalette,
}: HeaderProps) {
  return (
    <header
      className={`w-full max-w-[1200px] mx-auto px-5 sm:px-8 pt-6 pb-4 flex items-center justify-between gap-4 sm:gap-8 transition-opacity duration-200 ${
        isTypingActive ? 'opacity-20 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
      }`}
    >
      {/* Zone 1: Single-line Brand Wordmark */}
      <button
        type="button"
        onClick={onLogoClick}
        className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--main-color)] rounded"
        aria-label="yashtype home"
      >
        <svg
          width="28"
          height="22"
          viewBox="0 0 28 22"
          fill="none"
          aria-hidden="true"
          className="shrink-0 transition-transform duration-150 group-hover:scale-105"
        >
          <rect
            x="1"
            y="1"
            width="26"
            height="20"
            rx="4"
            stroke="var(--main-color)"
            strokeWidth="2"
          />
          <path
            d="M7 7.5H13M10 7.5V14.5M17 7.5V14.5M17 11H21"
            stroke="var(--main-color)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="font-ui text-2xl sm:text-[26px] font-semibold tracking-tight text-[var(--text-color)] leading-none">
          yashtype
        </span>
      </button>

      {/* Zone 2: Clean single-line navigation */}
      <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
        <button
          type="button"
          onClick={() => onSelectView('test')}
          className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 transition-colors ${
            activeView === 'test'
              ? 'text-[var(--main-color)] border-[var(--main-color)]'
              : 'text-[var(--sub-color)] border-transparent hover:text-[var(--text-color)]'
          }`}
        >
          <Keyboard className="w-4 h-4" aria-hidden="true" />
          <span>Test</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('stats')}
          className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 transition-colors ${
            activeView === 'stats'
              ? 'text-[var(--main-color)] border-[var(--main-color)]'
              : 'text-[var(--sub-color)] border-transparent hover:text-[var(--text-color)]'
          }`}
        >
          <Crown className="w-4 h-4" aria-hidden="true" />
          <span>Stats</span>
        </button>

        <button
          type="button"
          onClick={onOpenThemes}
          className="flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors"
        >
          <Palette className="w-4 h-4" aria-hidden="true" />
          <span>Themes</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span>Settings</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('about')}
          className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 transition-colors ${
            activeView === 'about'
              ? 'text-[var(--main-color)] border-[var(--main-color)]'
              : 'text-[var(--sub-color)] border-transparent hover:text-[var(--text-color)]'
          }`}
        >
          <span>Guide</span>
        </button>
      </nav>

      {/* Zone 3: Single Primary Utility Action */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          className="md:hidden p-2 rounded-md text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[var(--sub-alt-color)] transition-colors cursor-pointer"
          aria-label="Open settings"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onSelectView(activeView === 'stats' ? 'test' : 'stats')}
          className="md:hidden p-2 rounded-md text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[var(--sub-alt-color)] transition-colors cursor-pointer"
          aria-label={activeView === 'stats' ? 'Go to typing test' : 'View stats and history'}
        >
          {activeView === 'stats' ? <Keyboard className="w-4 h-4" /> : <Crown className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[var(--main-color)]"
          aria-label="Open command palette"
        >
          <Command className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Commands</span>
        </button>
      </div>
    </header>
  );
}
