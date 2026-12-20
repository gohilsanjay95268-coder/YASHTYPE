import { useMemo, useState } from 'react';
import { Flame, Keyboard, Trash2 } from 'lucide-react';
import {
  DailyProgress,
  KeyStatsMap,
  PersonalBests,
  TestResult,
} from '../types/typing';
import {
  computeWeakKeys,
  formatDuration,
  formatShortDate,
} from '../utils/typingEngine';
import { LiveKeyboard } from './LiveKeyboard';

interface StatsViewProps {
  history: TestResult[];
  pbs: PersonalBests;
  keyStats: KeyStatsMap;
  daily: DailyProgress;
  onClearHistory: () => void;
  onStartTest: () => void;
  onDrillWeakKeys: (keys: string[]) => void;
}

const TIME_SLOTS = ['15', '30', '60', '120'];
const WORD_SLOTS = ['10', '25', '50', '100'];

function TrendChart({ history }: { history: TestResult[] }) {
  const data = useMemo(() => {
    const recent = [...history].slice(0, 20).reverse();
    return recent;
  }, [history]);

  if (data.length < 2) {
    return (
      <div className="h-[140px] flex items-center justify-center text-xs text-[var(--sub-color)]">
        Complete at least 2 tests to see your WPM progress curve.
      </div>
    );
  }

  const width = 620;
  const height = 140;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 20;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const maxWpm = Math.max(40, Math.ceil((Math.max(...data.map((d) => d.wpm)) + 10) / 20) * 20);
  const xFor = (i: number) => padL + (i / (data.length - 1)) * innerW;
  const yFor = (val: number) => padT + innerH - (Math.max(0, val) / maxWpm) * innerH;

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(d.wpm).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xFor(data.length - 1).toFixed(1)} ${(padT + innerH).toFixed(
    1
  )} L ${xFor(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto max-h-[160px]"
      role="img"
      aria-label="Recent WPM trend chart"
    >
      {[0, Math.round(maxWpm / 2), maxWpm].map((tick) => (
        <g key={tick}>
          <line
            x1={padL}
            y1={yFor(tick)}
            x2={width - padR}
            y2={yFor(tick)}
            stroke="var(--bg-color)"
            strokeWidth="1.5"
          />
          <text
            x={padL - 8}
            y={yFor(tick) + 4}
            textAnchor="end"
            fill="var(--sub-color)"
            fontSize="11"
            fontFamily="var(--font-typing)"
          >
            {tick}
          </text>
        </g>
      ))}
      <path d={areaPath} fill="var(--main-color)" fillOpacity="0.1" />
      <path
        d={linePath}
        fill="none"
        stroke="var(--main-color)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((d, i) => (
        <circle
          key={d.id}
          cx={xFor(i)}
          cy={yFor(d.wpm)}
          r="3.2"
          fill="var(--main-color)"
        />
      ))}
    </svg>
  );
}

export function StatsView({
  history,
  pbs,
  keyStats,
  daily,
  onClearHistory,
  onStartTest,
  onDrillWeakKeys,
}: StatsViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const avgWpm =
    history.length > 0
      ? Math.round(history.reduce((sum, r) => sum + r.wpm, 0) / history.length)
      : 0;
  const avgAcc =
    history.length > 0
      ? Math.round(history.reduce((sum, r) => sum + r.accuracy, 0) / history.length)
      : 0;
  const totalSec = history.reduce((sum, r) => sum + r.durationSec, 0);
  const bestWpm = history.length > 0 ? Math.max(...history.map((r) => r.wpm)) : 0;

  const weakKeys = useMemo(() => computeWeakKeys(keyStats, 5), [keyStats]);
  const hasKeyData = Object.keys(keyStats).length > 0;
  const goalPct = Math.min(100, Math.round((daily.testsCompleted / Math.max(1, daily.dailyGoalTests)) * 100));

  return (
    <section
      className="w-full max-w-[1060px] mx-auto px-5 sm:px-8 py-4 space-y-8"
      aria-label="Statistics and history"
      data-testid="stats-view"
    >
      {/* Top Overview Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--sub-alt-color)] pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-color)] tracking-tight">
            Your progress
          </h1>
          <p className="text-sm text-[var(--sub-color)] mt-1">
            Personal bests, weak-key heatmap, and daily streak saved locally.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-sm tabular-nums font-typing">
          <div>
            <span className="text-[var(--sub-color)] text-xs block font-ui">tests</span>
            <span className="text-xl text-[var(--text-color)]">{history.length}</span>
          </div>
          <div>
            <span className="text-[var(--sub-color)] text-xs block font-ui">best wpm</span>
            <span className="text-xl text-[var(--main-color)]">{bestWpm}</span>
          </div>
          <div>
            <span className="text-[var(--sub-color)] text-xs block font-ui">avg wpm</span>
            <span className="text-xl text-[var(--text-color)]">{avgWpm}</span>
          </div>
          <div>
            <span className="text-[var(--sub-color)] text-xs block font-ui">avg acc</span>
            <span className="text-xl text-[var(--text-color)]">{avgAcc}%</span>
          </div>
          <div>
            <span className="text-[var(--sub-color)] text-xs block font-ui">time typing</span>
            <span className="text-xl text-[var(--text-color)]">{formatDuration(totalSec)}</span>
          </div>
        </div>
      </div>

      {/* Daily Streak & Progress Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <div className="rounded-lg bg-[var(--sub-alt-color)] p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between text-xs text-[var(--sub-color)] mb-2">
              <span>Daily practice</span>
              <span className="flex items-center gap-1 text-[var(--main-color)] font-typing">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {daily.streakDays}d streak
              </span>
            </div>
            <div className="text-3xl font-typing font-semibold text-[var(--text-color)] tabular-nums">
              {daily.testsCompleted}
              <span className="text-base text-[var(--sub-color)] font-normal">
                {' '}/ {daily.dailyGoalTests} tests
              </span>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-[var(--bg-color)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--main-color)] transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
          <div className="text-xs text-[var(--sub-color)] font-typing">
            today · {formatDuration(daily.secondsTyped)} typed
          </div>
        </div>

        <div className="rounded-lg bg-[var(--sub-alt-color)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--sub-color)] mb-2">
            <span>Recent WPM trend</span>
            <span>last {Math.min(20, history.length)} tests</span>
          </div>
          <TrendChart history={history} />
        </div>
      </div>

      {/* Personal Bests Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg bg-[var(--sub-alt-color)] p-5">
          <h2 className="text-xs font-medium text-[var(--sub-color)] mb-4">
            Time mode personal bests
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {TIME_SLOTS.map((slot) => {
              const pb = pbs.time[slot];
              return (
                <div key={slot}>
                  <div className="text-xs text-[var(--sub-color)] mb-1">{slot}s</div>
                  <div className="text-2xl font-typing font-semibold text-[var(--text-color)] tabular-nums leading-tight">
                    {pb ? pb.wpm : '—'}
                  </div>
                  <div className="text-xs font-typing text-[var(--sub-color)] tabular-nums mt-0.5">
                    {pb ? `${pb.acc}%` : 'no run'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg bg-[var(--sub-alt-color)] p-5">
          <h2 className="text-xs font-medium text-[var(--sub-color)] mb-4">
            Words mode personal bests
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {WORD_SLOTS.map((slot) => {
              const pb = pbs.words[slot];
              return (
                <div key={slot}>
                  <div className="text-xs text-[var(--sub-color)] mb-1">{slot} words</div>
                  <div className="text-2xl font-typing font-semibold text-[var(--text-color)] tabular-nums leading-tight">
                    {pb ? pb.wpm : '—'}
                  </div>
                  <div className="text-xs font-typing text-[var(--sub-color)] tabular-nums mt-0.5">
                    {pb ? `${pb.acc}%` : 'no run'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* All-Time Key Accuracy Heatmap */}
      <div className="rounded-lg bg-[var(--bg-color)] border border-[var(--sub-alt-color)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-[var(--text-color)]">
              Keyboard accuracy heatmap
            </h2>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              {hasKeyData
                ? weakKeys.length > 0
                  ? `Focus keys: ${weakKeys.map((k) => k.toUpperCase()).join(', ')}`
                  : 'All recorded keys are sharp and accurate.'
                : 'Complete a test to start mapping your accuracy on every key.'}
            </p>
          </div>
          {weakKeys.length > 0 && (
            <button
              type="button"
              onClick={() => onDrillWeakKeys(weakKeys)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Drill Weak Keys</span>
            </button>
          )}
        </div>
        <LiveKeyboard mode="heatmap" keyStats={keyStats} />
      </div>

      {/* History Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-medium text-[var(--text-color)]">
            Recent tests
          </h2>
          {history.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <span className="text-xs text-[var(--sub-color)]">Clear all history & stats?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1 rounded text-xs font-medium bg-[var(--error-color)] text-white cursor-pointer hover:opacity-90"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1 rounded text-xs font-medium bg-[var(--sub-alt-color)] text-[var(--text-color)] cursor-pointer hover:opacity-90"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs text-[var(--sub-color)] hover:text-[var(--error-color)] hover:bg-[var(--sub-alt-color)] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear history</span>
                </button>
              )}
            </div>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-lg bg-[var(--sub-alt-color)] px-6 py-12 text-center">
            <p className="text-sm text-[var(--sub-color)] mb-4">
              No typing tests recorded yet. Complete a run to track your WPM and accuracy.
            </p>
            <button
              type="button"
              onClick={onStartTest}
              className="px-5 py-2 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Start Typing Test
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[var(--sub-alt-color)]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--sub-alt-color)] text-[var(--sub-color)] text-xs font-medium">
                  <th className="py-3 px-4">wpm</th>
                  <th className="py-3 px-4">raw</th>
                  <th className="py-3 px-4">acc</th>
                  <th className="py-3 px-4">consistency</th>
                  <th className="py-3 px-4">mode</th>
                  <th className="py-3 px-4 text-right">date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sub-alt-color)] font-typing tabular-nums">
                {history.slice(0, 30).map((run) => (
                  <tr key={run.id} className="hover:bg-[var(--sub-alt-color)]/50 transition-colors">
                    <td className="py-3 px-4 text-[var(--main-color)] font-semibold">
                      {run.wpm}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-color)]">{run.raw}</td>
                    <td className="py-3 px-4 text-[var(--text-color)]">{run.accuracy}%</td>
                    <td className="py-3 px-4 text-[var(--sub-color)]">{run.consistency}%</td>
                    <td className="py-3 px-4 font-ui text-xs text-[var(--text-color)]">
                      {run.mode} {run.modeValue}
                      {run.punctuation ? ' · punc' : ''}
                      {run.numbers ? ' · num' : ''}
                    </td>
                    <td className="py-3 px-4 text-right font-ui text-xs text-[var(--sub-color)] whitespace-nowrap">
                      {formatShortDate(run.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
