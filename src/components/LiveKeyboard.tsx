import { useState } from 'react';
import { KeyStatsMap } from '../types/typing';
import { getKeyAccuracy } from '../utils/typingEngine';

const ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

interface LiveKeyboardProps {
  mode: 'live' | 'heatmap';
  nextKey?: string;
  lastKeyEvent?: { key: string; correct: boolean; seq: number } | null;
  keyStats?: KeyStatsMap;
  isTypingActive?: boolean;
}

export function LiveKeyboard({
  mode,
  nextKey,
  lastKeyEvent,
  keyStats = {},
  isTypingActive = false,
}: LiveKeyboardProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const normalizedNext = nextKey === ' ' ? 'space' : nextKey?.toLowerCase() ?? '';
  const lastNormalized =
    lastKeyEvent?.key === ' ' ? 'space' : lastKeyEvent?.key.toLowerCase() ?? '';

  const getHeatmapStyle = (key: string): React.CSSProperties => {
    const entry = keyStats[key];
    if (!entry || entry.hits + entry.misses === 0) {
      return {
        backgroundColor: 'var(--sub-alt-color)',
        color: 'var(--sub-color)',
        borderColor: 'transparent',
      };
    }
    const acc = getKeyAccuracy(entry.hits, entry.misses);
    if (acc >= 97) {
      return {
        backgroundColor: 'color-mix(in srgb, var(--main-color) 24%, var(--sub-alt-color))',
        color: 'var(--text-color)',
        borderColor: 'color-mix(in srgb, var(--main-color) 45%, transparent)',
      };
    }
    if (acc >= 90) {
      return {
        backgroundColor: 'color-mix(in srgb, var(--main-color) 10%, var(--sub-alt-color))',
        color: 'var(--text-color)',
        borderColor: 'transparent',
      };
    }
    if (acc >= 80) {
      return {
        backgroundColor: 'color-mix(in srgb, var(--error-color) 28%, var(--sub-alt-color))',
        color: 'var(--text-color)',
        borderColor: 'color-mix(in srgb, var(--error-color) 48%, transparent)',
      };
    }
    return {
      backgroundColor: 'color-mix(in srgb, var(--error-color) 52%, var(--sub-alt-color))',
      color: '#fff',
      borderColor: 'var(--error-color)',
    };
  };

  const hoveredEntry = hoveredKey ? keyStats[hoveredKey] : undefined;

  return (
    <div
      className={`w-full max-w-[660px] mx-auto select-none transition-opacity duration-200 ${
        mode === 'live' && isTypingActive ? 'opacity-90' : 'opacity-100'
      }`}
      aria-label={mode === 'live' ? 'Live keyboard visualizer' : 'Keyboard accuracy heatmap'}
    >
      <div className="flex flex-col items-center gap-1.5">
        {ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="flex items-center justify-center gap-1.5 w-full"
            style={{
              paddingLeft: rowIdx === 1 ? '14px' : rowIdx === 2 ? '32px' : '0px',
            }}
          >
            {row.map((key) => {
              const isNext = mode === 'live' && normalizedNext === key;
              const isLast = mode === 'live' && lastNormalized === key;
              const animClass = isLast
                ? lastKeyEvent?.correct
                  ? 'key-flash-ok'
                  : 'key-flash-err'
                : '';

              const entry = keyStats[key];
              const acc = entry ? getKeyAccuracy(entry.hits, entry.misses) : null;

              const liveStyle: React.CSSProperties = isNext
                ? {
                    backgroundColor: 'var(--main-color)',
                    color: 'var(--bg-color)',
                    borderColor: 'var(--main-color)',
                  }
                : {
                    backgroundColor: 'color-mix(in srgb, var(--sub-alt-color) 88%, transparent)',
                    color: 'var(--sub-color)',
                    borderColor: 'color-mix(in srgb, var(--sub-color) 18%, transparent)',
                  };

              return (
                <div
                  key={`${key}-${isLast ? lastKeyEvent?.seq ?? 0 : 'idle'}`}
                  onMouseEnter={() => mode === 'heatmap' && setHoveredKey(key)}
                  onMouseLeave={() => mode === 'heatmap' && setHoveredKey(null)}
                  className={`relative flex flex-col items-center justify-center h-9 sm:h-10 min-w-[28px] sm:min-w-[44px] flex-1 max-w-[52px] rounded-md border text-xs sm:text-sm font-typing transition-colors duration-100 ${animClass}`}
                  style={mode === 'heatmap' ? getHeatmapStyle(key) : liveStyle}
                >
                  <span className="uppercase leading-none">{key}</span>
                  {mode === 'heatmap' && acc !== null && entry && entry.hits + entry.misses > 0 && (
                    <span className="text-[9px] leading-none opacity-80 mt-0.5 tabular-nums">
                      {acc}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {/* Spacebar */}
        {mode === 'live' && (
          <div className="flex justify-center w-full mt-0.5">
            <div
              key={`space-${lastNormalized === 'space' ? lastKeyEvent?.seq ?? 0 : 'idle'}`}
              className={`h-8 sm:h-9 w-[48%] max-w-[280px] rounded-md border flex items-center justify-center text-[11px] font-typing transition-colors duration-100 ${
                lastNormalized === 'space'
                  ? lastKeyEvent?.correct
                    ? 'key-flash-ok'
                    : 'key-flash-err'
                  : ''
              }`}
              style={
                normalizedNext === 'space'
                  ? {
                      backgroundColor: 'var(--main-color)',
                      color: 'var(--bg-color)',
                      borderColor: 'var(--main-color)',
                    }
                  : {
                      backgroundColor: 'color-mix(in srgb, var(--sub-alt-color) 88%, transparent)',
                      color: 'var(--sub-color)',
                      borderColor: 'color-mix(in srgb, var(--sub-color) 18%, transparent)',
                    }
              }
            >
              space
            </div>
          </div>
        )}
      </div>

      {/* Heatmap footer tooltip bar */}
      {mode === 'heatmap' && (
        <div className="mt-4 min-h-[22px] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--sub-color)] font-typing px-1">
          <span>
            {hoveredKey && hoveredEntry && hoveredEntry.hits + hoveredEntry.misses > 0 ? (
              <>
                key <span className="uppercase text-[var(--text-color)] font-semibold">{hoveredKey}</span>
                {' · '}
                <span className="text-[var(--main-color)]">
                  {getKeyAccuracy(hoveredEntry.hits, hoveredEntry.misses)}% acc
                </span>
                {' · '}
                {hoveredEntry.hits} ok / {hoveredEntry.misses} miss
                {hoveredEntry.timedSamples > 0
                  ? ` · ${Math.round(hoveredEntry.totalMs / hoveredEntry.timedSamples)}ms avg`
                  : ''}
              </>
            ) : (
              'hover any key to inspect accuracy and speed'
            )}
          </span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: 'color-mix(in srgb, var(--error-color) 52%, var(--sub-alt-color))' }}
              />
              &lt;80%
            </span>
            <span className="flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: 'color-mix(in srgb, var(--error-color) 28%, var(--sub-alt-color))' }}
              />
              80-89%
            </span>
            <span className="flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block"
                style={{ backgroundColor: 'color-mix(in srgb, var(--main-color) 24%, var(--sub-alt-color))' }}
              />
              97%+
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
