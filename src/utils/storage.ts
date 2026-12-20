import {
  DailyProgress,
  KeyStatsMap,
  PersonalBests,
  TestResult,
  TypingConfig,
  UserSettings,
} from '../types/typing';

const KEYS = {
  config: 'yashtype_config_v1',
  settings: 'yashtype_settings_v1',
  history: 'yashtype_history_v1',
  pbs: 'yashtype_pbs_v1',
  keyStats: 'yashtype_keystats_v1',
  daily: 'yashtype_daily_v1',
};

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_CONFIG: TypingConfig = {
  mode: 'time',
  timeOption: 30,
  wordsOption: 25,
  quoteLength: 'all',
  codeLanguage: 'js',
  punctuation: false,
  numbers: false,
  wordSet: 'english',
  customText:
    'The quick brown fox jumps over the lazy dog while practicing steady rhythm and clean accuracy on yashtype.',
  customRandomize: false,
};

export const DEFAULT_SETTINGS: UserSettings = {
  themeId: 'serika_dark',
  fontFamily: 'JetBrains Mono',
  fontSize: 28,
  caretStyle: 'line',
  smoothCaret: true,
  soundProfile: 'off',
  soundOnError: false,
  soundVolume: 0.6,
  showLiveWpm: true,
  showLiveAcc: true,
  showProgressBar: true,
  showKeyboard: true,
  showPaceCaret: true,
  paceTargetWpm: 60,
  watermarkIntensity: 'subtle',
  stopOnError: false,
  freedomMode: false,
  blindMode: false,
  quickRestart: 'tab',
  tapeMode: false,
};

export const DEFAULT_PBS: PersonalBests = {
  time: {},
  words: {},
};

export const DEFAULT_DAILY: DailyProgress = {
  date: getTodayKey(),
  testsCompleted: 0,
  secondsTyped: 0,
  streakDays: 0,
  lastActiveDate: '',
  dailyGoalTests: 5,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadConfig(): TypingConfig {
  return { ...DEFAULT_CONFIG, ...readJson<Partial<TypingConfig>>(KEYS.config, {}) };
}

export function saveConfig(config: TypingConfig): void {
  writeJson(KEYS.config, config);
}

export function loadSettings(): UserSettings {
  return { ...DEFAULT_SETTINGS, ...readJson<Partial<UserSettings>>(KEYS.settings, {}) };
}

export function saveSettings(settings: UserSettings): void {
  writeJson(KEYS.settings, settings);
}

export function loadHistory(): TestResult[] {
  const data = readJson<TestResult[]>(KEYS.history, []);
  return Array.isArray(data) ? data : [];
}

export function saveHistory(history: TestResult[]): void {
  writeJson(KEYS.history, history.slice(0, 200));
}

export function loadPersonalBests(): PersonalBests {
  const data = readJson<Partial<PersonalBests>>(KEYS.pbs, {});
  return {
    time: data.time ?? {},
    words: data.words ?? {},
  };
}

export function savePersonalBests(pbs: PersonalBests): void {
  writeJson(KEYS.pbs, pbs);
}

export function loadKeyStats(): KeyStatsMap {
  return readJson<KeyStatsMap>(KEYS.keyStats, {});
}

export function saveKeyStats(stats: KeyStatsMap): void {
  writeJson(KEYS.keyStats, stats);
}

export function loadDailyProgress(): DailyProgress {
  const data = readJson<Partial<DailyProgress>>(KEYS.daily, {});
  const today = getTodayKey();
  const base = { ...DEFAULT_DAILY, ...data };
  if (base.date !== today) {
    return {
      ...base,
      date: today,
      testsCompleted: 0,
      secondsTyped: 0,
    };
  }
  return base;
}

export function saveDailyProgress(progress: DailyProgress): void {
  writeJson(KEYS.daily, progress);
}
