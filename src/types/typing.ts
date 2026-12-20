export type TestMode = 'time' | 'words' | 'quote' | 'code' | 'zen' | 'custom';
export type QuoteLength = 'all' | 'short' | 'medium' | 'long' | 'extended';
export type CodeLanguage = 'js' | 'python' | 'html';
export type CaretStyle = 'line' | 'block' | 'outline' | 'underline';
export type SoundProfile = 'off' | 'click' | 'thock' | 'typewriter';
export type WatermarkIntensity = 'subtle' | 'bold' | 'off';
export type TypingFont =
  | 'JetBrains Mono'
  | 'IBM Plex Mono'
  | 'Fira Code'
  | 'Source Code Pro'
  | 'DM Mono';

export interface ThemeDefinition {
  id: string;
  name: string;
  isDark: boolean;
  bgColor: string;
  mainColor: string;
  caretColor: string;
  subColor: string;
  subAltColor: string;
  textColor: string;
  errorColor: string;
  errorExtraColor: string;
}

export interface TypingConfig {
  mode: TestMode;
  timeOption: number; // 15 | 30 | 60 | 120 or custom
  wordsOption: number; // 10 | 25 | 50 | 100 or custom
  quoteLength: QuoteLength;
  codeLanguage: CodeLanguage;
  punctuation: boolean;
  numbers: boolean;
  wordSet: 'english' | 'english1k';
  customText: string;
  customRandomize: boolean;
}

export interface UserSettings {
  themeId: string;
  fontFamily: TypingFont;
  fontSize: number; // px, 20 to 38
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  soundProfile: SoundProfile;
  soundOnError: boolean;
  soundVolume: number; // 0 to 1
  showLiveWpm: boolean;
  showLiveAcc: boolean;
  showProgressBar: boolean;
  showKeyboard: boolean;
  showPaceCaret: boolean;
  paceTargetWpm: number;
  watermarkIntensity: WatermarkIntensity;
  stopOnError: boolean;
  freedomMode: boolean;
  blindMode: boolean;
  quickRestart: 'tab' | 'esc';
  tapeMode: boolean;
}

export interface CharStats {
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
}

export interface SecondSample {
  second: number;
  wpm: number;
  raw: number;
  errors: number;
}

export interface KeyStatEntry {
  hits: number;
  misses: number;
  totalMs: number;
  timedSamples: number;
}

export type KeyStatsMap = Record<string, KeyStatEntry>;

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  testsCompleted: number;
  secondsTyped: number;
  streakDays: number;
  lastActiveDate: string;
  dailyGoalTests: number;
}

export interface TestResult {
  id: string;
  timestamp: number;
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  chars: CharStats;
  durationSec: number;
  mode: TestMode;
  modeValue: string; // e.g. "30", "25", "short", "js"
  punctuation: boolean;
  numbers: boolean;
  wordSet: string;
  quoteSource?: string;
  samples: SecondSample[];
  missedWords: string[];
  weakKeys?: string[];
  runKeyStats?: KeyStatsMap;
  maxStreak?: number;
  isPersonalBest?: boolean;
}

export interface PersonalBests {
  time: Record<string, { wpm: number; acc: number; raw: number; timestamp: number }>;
  words: Record<string, { wpm: number; acc: number; raw: number; timestamp: number }>;
}

export type ActiveView = 'test' | 'stats' | 'about';
