interface AboutViewProps {
  onStartTest: () => void;
}

const SHORTCUTS = [
  { keys: 'Tab + Enter', action: 'Restart the current test quickly' },
  { keys: 'Esc / Ctrl + K', action: 'Open the quick command palette' },
  { keys: 'Ctrl + Backspace', action: 'Delete the entire current word' },
  { keys: 'Shift + Enter', action: 'Finish and score a zen mode session' },
  { keys: 'Any letter key', action: 'Auto-focus the typing area and start immediately' },
];

export function AboutView({ onStartTest }: AboutViewProps) {
  return (
    <section className="w-full max-w-[780px] mx-auto px-5 sm:px-8 py-6 space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold text-[var(--text-color)] tracking-tight">
          Built for steady, faster typing
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--sub-color)]">
          yashtype keeps the screen quiet so your focus stays on the words ahead. Start typing as
          soon as the page loads, watch live WPM and accuracy evolve, and review a second-by-second
          breakdown after every test. Everything is stored locally on your device.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-[var(--main-color)]">
          Keyboard shortcuts
        </h2>
        <div className="divide-y divide-[var(--sub-alt-color)] border-t border-b border-[var(--sub-alt-color)]">
          {SHORTCUTS.map((item) => (
            <div
              key={item.keys}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <span className="text-sm text-[var(--text-color)]">{item.action}</span>
              <kbd className="self-start sm:self-auto px-2.5 py-1 rounded bg-[var(--sub-alt-color)] text-xs font-typing text-[var(--main-color)] whitespace-nowrap">
                {item.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-color)] mb-1.5">
            Accuracy first
          </h3>
          <p className="text-xs leading-relaxed text-[var(--sub-color)]">
            Aim for 96% or higher accuracy before chasing higher WPM. Clean rhythm naturally lifts
            your top speed.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-color)] mb-1.5">
            Look ahead
          </h3>
          <p className="text-xs leading-relaxed text-[var(--sub-color)]">
            Keep your eyes slightly ahead of the caret so your fingers transition smoothly between
            words without pausing.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-color)] mb-1.5">
            Drill weak words
          </h3>
          <p className="text-xs leading-relaxed text-[var(--sub-color)]">
            After any run with mistakes, click Practice Missed to drill those exact words until
            they feel effortless.
          </p>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onStartTest}
          className="px-5 py-2.5 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Back to Typing Test
        </button>
      </div>
    </section>
  );
}
