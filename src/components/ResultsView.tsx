import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  Keyboard,
  RotateCcw,
  Target,
} from 'lucide-react';
import { SecondSample, TestResult } from '../types/typing';
import { formatDuration } from '../utils/typingEngine';

interface ResultsViewProps {
  result: TestResult;
  onNextTest: () => void;
  onRepeatTest: () => void;
  onPracticeMissed: (words: string[]) => void;
  onDrillWeakKeys: (keys: string[]) => void;
}

function WpmChart({ samples }: { samples: SecondSample[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const height = 220;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const data = useMemo(() => {
    if (samples.length === 0) {
      return [{ second: 1, wpm: 0, raw: 0, errors: 0 }];
    }
    if (samples.length === 1) {
      return [
        { second: 0, wpm: 0, raw: 0, errors: 0 },
        samples[0],
      ];
    }
    return samples;
  }, [samples]);

  const maxY = useMemo(() => {
    const peak = Math.max(
      40,
      ...data.map((d) => Math.max(d.wpm, d.raw))
    );
    return Math.ceil((peak + 10) / 20) * 20;
  }, [data]);

  const xFor = (i: number) =>
    data.length <= 1 ? padL : padL + (i / (data.length - 1)) * innerW;
  const yFor = (val: number) => padT + innerH - (Math.max(0, val) / maxY) * innerH;

  const wpmPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(d.wpm).toFixed(1)}`)
    .join(' ');

  const areaPath = `${wpmPath} L ${xFor(data.length - 1).toFixed(1)} ${(padT + innerH).toFixed(
    1
  )} L ${xFor(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const rawPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(d.raw).toFixed(1)}`)
    .join(' ');

  const yTicks = [0, maxY * 0.25, maxY * 0.5, maxY * 0.75, maxY].map((v) => Math.round(v));
  const xStep = Math.max(1, Math.ceil(data.length / 8));

  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto aspect-[760/250] sm:aspect-auto sm:h-[230px] overflow-visible"
        role="img"
        aria-label="Words per minute over time chart"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Horizontal Gridlines & Y labels */}
        {yTicks.map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--sub-alt-color)"
                strokeWidth="1.5"
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fill="var(--sub-color)"
                fontSize="12"
                fontFamily="var(--font-typing)"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* X axis labels */}
        {data.map((d, i) => {
          if (i % xStep !== 0 && i !== data.length - 1) return null;
          return (
            <text
              key={`x-${d.second}-${i}`}
              x={xFor(i)}
              y={height - 8}
              textAnchor="middle"
              fill="var(--sub-color)"
              fontSize="12"
              fontFamily="var(--font-typing)"
            >
              {d.second}s
            </text>
          );
        })}

        {/* Subtle area fill under WPM line */}
        <path
          d={areaPath}
          fill="var(--main-color)"
          fillOpacity="0.08"
        />

        {/* Raw WPM dashed line */}
        <path
          d={rawPath}
          fill="none"
          stroke="var(--sub-color)"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Primary WPM line */}
        <path
          d={wpmPath}
          fill="none"
          stroke="var(--main-color)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Error markers */}
        {data.map((d, i) => {
          if (d.errors <= 0) return null;
          const cx = xFor(i);
          const cy = yFor(d.raw);
          return (
            <g key={`err-${i}`} transform={`translate(${cx}, ${cy})`}>
              <line x1="-4.5" y1="-4.5" x2="4.5" y2="4.5" stroke="var(--error-color)" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="4.5" y1="-4.5" x2="-4.5" y2="4.5" stroke="var(--error-color)" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          );
        })}

        {/* Hover crosshair */}
        {hoveredIdx !== null && (
          <>
            <line
              x1={xFor(hoveredIdx)}
              y1={padT}
              x2={xFor(hoveredIdx)}
              y2={padT + innerH}
              stroke="var(--sub-color)"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <circle
              cx={xFor(hoveredIdx)}
              cy={yFor(data[hoveredIdx].wpm)}
              r="5"
              fill="var(--main-color)"
              stroke="var(--bg-color)"
              strokeWidth="2"
            />
          </>
        )}

        {/* Invisible hover hit targets */}
        {data.map((_, i) => {
          const sliceW = data.length <= 1 ? innerW : innerW / (data.length - 1);
          return (
            <rect
              key={`hit-${i}`}
              x={xFor(i) - sliceW / 2}
              y={padT}
              width={sliceW}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHoveredIdx(i)}
            />
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center justify-end gap-5 text-xs text-[var(--sub-color)] mt-2 pr-3 font-typing">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5 bg-[var(--main-color)]" />
          wpm
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 border-t-2 border-dashed border-[var(--sub-color)]" />
          raw
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-[var(--error-color)] font-bold">×</span>
          errors
        </span>
      </div>

      {/* Hover Tooltip */}
      {hovered && hoveredIdx !== null && (
        <div
          className="absolute top-2 pointer-events-none px-3 py-2 rounded-md text-xs font-typing tabular-nums border border-[var(--sub-color)]/30 shadow-md"
          style={{
            backgroundColor: 'var(--sub-alt-color)',
            color: 'var(--text-color)',
            left: hoveredIdx > data.length * 0.65 ? undefined : '56px',
            right: hoveredIdx > data.length * 0.65 ? '20px' : undefined,
          }}
        >
          <div className="text-[var(--sub-color)] mb-1">second {hovered.second}</div>
          <div className="flex items-center justify-between gap-4">
            <span>wpm</span>
            <span className="text-[var(--main-color)] font-semibold">{hovered.wpm}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>raw</span>
            <span>{hovered.raw}</span>
          </div>
          {hovered.errors > 0 && (
            <div className="flex items-center justify-between gap-4">
              <span>errors</span>
              <span className="text-[var(--error-color)]">{hovered.errors}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ResultsView({
  result,
  onNextTest,
  onRepeatTest,
  onPracticeMissed,
  onDrillWeakKeys,
}: ResultsViewProps) {
  const [copied, setCopied] = useState(false);

  const testTypeSummary = [
    `${result.mode} ${result.modeValue}`,
    result.wordSet === 'english1k' ? 'english 1k' : result.mode === 'time' || result.mode === 'words' ? 'english' : null,
    result.punctuation ? 'punctuation' : null,
    result.numbers ? 'numbers' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleCopy = () => {
    const text = `yashtype | ${result.wpm} wpm | ${result.accuracy}% acc | ${result.raw} raw | ${result.consistency}% consistency | ${testTypeSummary}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  return (
    <section
      className="w-full max-w-[1060px] mx-auto px-5 sm:px-8 py-4"
      aria-label="Test results"
      data-testid="results-view"
    >
      {/* Main hero stats + WPM chart */}
      <div className="grid grid-cols-1 lg:grid-cols-[190px_1fr] gap-8 items-center">
        <div className="flex flex-row lg:flex-col gap-8 lg:gap-5 items-baseline lg:items-start">
          <div>
            <div className="flex items-center gap-2 text-2xl text-[var(--sub-color)] leading-none mb-1 font-ui">
              <span>wpm</span>
              {result.isPersonalBest && (
                <span className="text-xs font-medium text-[var(--main-color)]">
                  · new pb
                </span>
              )}
            </div>
            <div
              className="text-6xl sm:text-7xl font-typing font-semibold text-[var(--main-color)] leading-none tabular-nums"
              data-testid="result-wpm"
            >
              {result.wpm}
            </div>
          </div>

          <div>
            <div className="text-2xl text-[var(--sub-color)] leading-none mb-1 font-ui">
              acc
            </div>
            <div
              className="text-5xl sm:text-6xl font-typing font-semibold text-[var(--main-color)] leading-none tabular-nums"
              data-testid="result-acc"
            >
              {result.accuracy}%
            </div>
          </div>
        </div>

        <WpmChart samples={result.samples} />
      </div>

      {/* Secondary unboxed metadata metrics row */}
      <div className="mt-8 pt-6 border-t border-[var(--sub-alt-color)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
        <div>
          <div className="text-xs text-[var(--sub-color)] mb-1">test type</div>
          <div className="text-sm font-medium text-[var(--main-color)] leading-snug">
            {testTypeSummary}
          </div>
          {result.quoteSource && (
            <div className="text-xs text-[var(--sub-color)] mt-0.5">
              {result.quoteSource}
            </div>
          )}
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)] mb-1">raw</div>
          <div className="text-2xl font-typing font-medium text-[var(--text-color)] tabular-nums">
            {result.raw}
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)] mb-1">characters</div>
          <div
            className="text-xl font-typing font-medium text-[var(--text-color)] tabular-nums"
            title="correct / incorrect / extra / missed"
          >
            <span>{result.chars.correct}</span>
            <span className="text-[var(--sub-color)]">/</span>
            <span className={result.chars.incorrect > 0 ? 'text-[var(--error-color)]' : ''}>
              {result.chars.incorrect}
            </span>
            <span className="text-[var(--sub-color)]">/</span>
            <span className={result.chars.extra > 0 ? 'text-[var(--error-extra-color)]' : ''}>
              {result.chars.extra}
            </span>
            <span className="text-[var(--sub-color)]">/</span>
            <span>{result.chars.missed}</span>
          </div>
          <div className="text-[11px] text-[var(--sub-color)] mt-0.5">
            correct / err / extra / miss
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)] mb-1">consistency</div>
          <div className="text-2xl font-typing font-medium text-[var(--text-color)] tabular-nums">
            {result.consistency}%
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)] mb-1">best streak</div>
          <div className="text-2xl font-typing font-medium text-[var(--text-color)] tabular-nums">
            {result.maxStreak ?? 0}
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)] mb-1">time</div>
          <div className="text-2xl font-typing font-medium text-[var(--text-color)] tabular-nums">
            {formatDuration(result.durationSec)}
          </div>
        </div>
      </div>

      {/* Weakest keys readout */}
      {result.weakKeys && result.weakKeys.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--sub-color)] font-typing">
          <span>weakest keys</span>
          <span className="text-[var(--text-color)] tracking-widest uppercase font-semibold">
            {result.weakKeys.join('  ·  ')}
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onNextTest}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
          <span>Next Test</span>
        </button>

        <button
          type="button"
          onClick={onRepeatTest}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Repeat Test</span>
        </button>

        {result.missedWords.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeMissed(result.missedWords)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] text-sm font-medium hover:text-[var(--main-color)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Target className="w-4 h-4" aria-hidden="true" />
            <span>Practice Missed ({result.missedWords.length})</span>
          </button>
        )}

        {result.weakKeys && result.weakKeys.length > 0 && (
          <button
            type="button"
            onClick={() => onDrillWeakKeys(result.weakKeys!)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] text-sm font-medium hover:text-[var(--main-color)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Keyboard className="w-4 h-4" aria-hidden="true" />
            <span>Drill Weak Keys</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] hover:text-[var(--main-color)] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[var(--main-color)]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copy Summary</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
