import { CodeLanguage, QuoteLength, TypingConfig } from '../types/typing';

export const ENGLISH_200 = [
  'the', 'be', 'of', 'and', 'a', 'to', 'in', 'he', 'have', 'it',
  'that', 'for', 'they', 'with', 'as', 'not', 'on', 'she', 'at', 'by',
  'this', 'we', 'you', 'do', 'but', 'from', 'or', 'which', 'one', 'would',
  'all', 'will', 'there', 'say', 'who', 'make', 'when', 'can', 'more', 'if',
  'no', 'man', 'out', 'other', 'so', 'what', 'time', 'up', 'go', 'about',
  'than', 'into', 'could', 'state', 'only', 'new', 'year', 'some', 'take', 'come',
  'these', 'know', 'see', 'use', 'get', 'like', 'then', 'first', 'any', 'work',
  'now', 'may', 'such', 'give', 'over', 'think', 'most', 'even', 'find', 'day',
  'also', 'after', 'way', 'many', 'must', 'look', 'before', 'great', 'back', 'through',
  'long', 'where', 'much', 'should', 'well', 'people', 'down', 'own', 'just', 'because',
  'good', 'each', 'those', 'feel', 'seem', 'how', 'high', 'too', 'place', 'little',
  'world', 'very', 'still', 'nation', 'hand', 'old', 'life', 'tell', 'write', 'become',
  'here', 'show', 'house', 'both', 'between', 'need', 'mean', 'call', 'develop', 'under',
  'last', 'right', 'move', 'thing', 'general', 'school', 'never', 'same', 'another', 'begin',
  'while', 'number', 'part', 'turn', 'real', 'leave', 'might', 'want', 'point', 'form',
  'off', 'child', 'few', 'small', 'since', 'against', 'ask', 'late', 'home', 'interest',
  'large', 'person', 'end', 'open', 'public', 'follow', 'during', 'present', 'without', 'again',
  'hold', 'govern', 'around', 'possible', 'head', 'consider', 'word', 'program', 'problem', 'however',
  'lead', 'system', 'set', 'order', 'eye', 'plan', 'run', 'keep', 'face', 'fact',
  'group', 'play', 'stand', 'increase', 'early', 'course', 'change', 'help', 'line', 'city',
];

export const ENGLISH_1K_EXTRA = [
  'ability', 'across', 'action', 'actually', 'almost', 'already', 'always', 'amount', 'animal', 'answer',
  'appear', 'approach', 'area', 'argue', 'article', 'artist', 'assume', 'attack', 'attempt', 'author',
  'avoid', 'beautiful', 'believe', 'benefit', 'better', 'beyond', 'board', 'break', 'bridge', 'bright',
  'build', 'building', 'business', 'camera', 'career', 'careful', 'carry', 'catch', 'center', 'central',
  'certain', 'chance', 'chapter', 'character', 'charge', 'choice', 'choose', 'circle', 'classic', 'clean',
  'clear', 'climb', 'close', 'coffee', 'college', 'color', 'common', 'compare', 'complete', 'concern',
  'confirm', 'connect', 'control', 'corner', 'correct', 'create', 'credit', 'culture', 'current', 'custom',
  'danger', 'debate', 'decade', 'decide', 'deep', 'defense', 'degree', 'deliver', 'demand', 'design',
  'detail', 'device', 'dialog', 'direct', 'discuss', 'doctor', 'double', 'dream', 'drive', 'earth',
  'editor', 'effect', 'effort', 'either', 'energy', 'engine', 'enjoy', 'enough', 'ensure', 'entire',
  'escape', 'evening', 'event', 'exact', 'example', 'except', 'expand', 'expect', 'expert', 'explain',
  'factor', 'family', 'faster', 'feature', 'field', 'figure', 'filter', 'final', 'finger', 'finish',
  'flight', 'flower', 'focus', 'forest', 'forget', 'format', 'forward', 'frame', 'friend', 'future',
  'garden', 'gentle', 'global', 'golden', 'ground', 'growth', 'guitar', 'handle', 'happen', 'harbor',
  'health', 'heavy', 'height', 'hidden', 'history', 'honest', 'horizon', 'humor', 'ignore', 'image',
  'impact', 'import', 'improve', 'include', 'index', 'inside', 'instant', 'island', 'issue', 'jacket',
  'journey', 'judge', 'junior', 'keyboard', 'kitchen', 'launch', 'layer', 'leader', 'learn', 'length',
  'lesson', 'letter', 'level', 'library', 'light', 'limit', 'listen', 'local', 'logic', 'machine',
  'manage', 'manner', 'margin', 'market', 'master', 'matter', 'measure', 'memory', 'mental', 'message',
  'method', 'middle', 'minute', 'mirror', 'mobile', 'modern', 'moment', 'month', 'morning', 'motion',
  'mountain', 'music', 'narrow', 'native', 'nature', 'nearby', 'nearly', 'normal', 'notice', 'notion',
  'object', 'obtain', 'office', 'option', 'orange', 'origin', 'output', 'oxygen', 'packet', 'panel',
  'parent', 'pattern', 'pause', 'pencil', 'period', 'permit', 'phrase', 'planet', 'player', 'please',
  'pocket', 'polish', 'portal', 'power', 'practice', 'prefer', 'prepare', 'pretty', 'price', 'print',
  'profit', 'project', 'promise', 'proper', 'protect', 'provide', 'puzzle', 'python', 'quality', 'quarter',
  'question', 'quick', 'quiet', 'radius', 'random', 'rather', 'reader', 'reason', 'recall', 'recent',
  'record', 'reduce', 'reflect', 'region', 'remain', 'remote', 'remove', 'render', 'repeat', 'report',
  'require', 'result', 'return', 'review', 'rhythm', 'river', 'rocket', 'sample', 'scale', 'scene',
  'scheme', 'screen', 'script', 'search', 'season', 'second', 'secret', 'secure', 'select', 'senior',
  'series', 'server', 'shadow', 'shape', 'share', 'sharp', 'sheet', 'shift', 'signal', 'silent',
  'silver', 'simple', 'single', 'sketch', 'skill', 'smooth', 'social', 'socket', 'software', 'solid',
  'source', 'space', 'spark', 'speak', 'speed', 'spirit', 'split', 'spring', 'square', 'stable',
  'stage', 'steady', 'stone', 'store', 'story', 'stream', 'street', 'string', 'strong', 'studio',
  'study', 'style', 'submit', 'sudden', 'summer', 'supply', 'surface', 'switch', 'symbol', 'syntax',
  'table', 'target', 'temple', 'tender', 'theory', 'thread', 'ticket', 'timber', 'title', 'today',
  'toggle', 'topic', 'total', 'touch', 'tower', 'trace', 'track', 'trade', 'train', 'travel',
  'trend', 'trial', 'triple', 'trust', 'truth', 'tunnel', 'typing', 'unique', 'update', 'upload',
  'useful', 'valley', 'value', 'vector', 'velvet', 'verify', 'version', 'visual', 'voice', 'volume',
  'wander', 'water', 'weather', 'weekend', 'weight', 'window', 'winner', 'winter', 'wisdom', 'wonder',
  'wooden', 'worker', 'writer', 'yellow', 'young', 'zenith',
];

export interface QuoteItem {
  text: string;
  source: string;
  length: Exclude<QuoteLength, 'all'>;
}

export const QUOTES: QuoteItem[] = [
  {
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
    source: 'John Maeda',
    length: 'short',
  },
  {
    text: 'Focus is a matter of deciding what things you are not going to do.',
    source: 'John Carmack',
    length: 'short',
  },
  {
    text: 'First, solve the problem. Then, write the code.',
    source: 'John Johnson',
    length: 'short',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    source: 'Will Durant',
    length: 'short',
  },
  {
    text: 'Speed is nothing without rhythm and accuracy. Practice slow until your fingers know the way home.',
    source: 'yashtype Notes',
    length: 'short',
  },
  {
    text: 'The most important thing is to try and inspire people so that they can be great in whatever they want to do.',
    source: 'Kobe Bryant',
    length: 'short',
  },
  {
    text: 'Amateurs sit and wait for inspiration, the rest of us just get up and go to work every single morning without making excuses.',
    source: 'Stephen King',
    length: 'medium',
  },
  {
    text: 'Good design is as little design as possible. Less, but better, because it concentrates on the essential aspects, and the products are not burdened with non-essentials.',
    source: 'Dieter Rams',
    length: 'medium',
  },
  {
    text: 'Success is not final, failure is not fatal: it is the courage to continue that counts. Keep your eyes on the next line and trust the steady pace you have built.',
    source: 'Winston Churchill & yashtype',
    length: 'medium',
  },
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand, and they type cleanly enough to read their own thoughts.',
    source: 'Martin Fowler',
    length: 'medium',
  },
  {
    text: 'You do not rise to the level of your goals. You fall to the level of your systems. Every keystroke is a small vote for the craft you are building over time.',
    source: 'James Clear',
    length: 'medium',
  },
  {
    text: 'Do not watch the clock; do what it does. Keep going with steady hands, soft shoulders, and a clear mind. Fast typing happens when hesitation disappears between thought and motion.',
    source: 'Sam Levenson',
    length: 'medium',
  },
  {
    text: 'It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood; who strives valiantly; who errs, who comes short again and again, because there is no effort without error and shortcoming.',
    source: 'Theodore Roosevelt',
    length: 'long',
  },
  {
    text: 'Learning to type quickly and accurately is like learning to play an instrument. In the beginning every motion feels deliberate and slow, requiring conscious attention to each finger and reach. With consistent daily practice, individual letters vanish and entire words flow together in effortless chords that match the rhythm of your thinking.',
    source: 'yashtype Guide',
    length: 'long',
  },
  {
    text: 'The secret to getting ahead is getting started. The secret of getting started is breaking your complex overwhelming tasks into small manageable tasks, and then starting on the first one. Before long the momentum carries you farther than raw willpower ever could, turning quiet discipline into remarkable results day after day.',
    source: 'Mark Twain',
    length: 'long',
  },
  {
    text: 'Precision beats raw speed every single time. When you rush past a mistake, you teach your hands a clumsy pattern that takes twice as long to unlearn later. Instead, slow down by ten percent, keep your eyes two words ahead of your cursor, and let your breathing remain even as each phrase lands accurately. Once your error rate drops below two percent, your top speed rises naturally without any extra strain or tension in your wrists. This calm approach is how sustained speed records are actually built across weeks and months of thoughtful practice rather than frantic bursts.',
    source: 'yashtype Training Manual',
    length: 'extended',
  },
];

const SENTENCE_PUNCTUATION = ['.', ',', '.', ',', ';', ':', '!', '?'];

function pickRandom<T>(list: readonly T[], rng: () => number): T {
  return list[Math.floor(rng() * list.length)];
}

export function applyPunctuationAndNumbers(
  words: string[],
  options: { punctuation: boolean; numbers: boolean },
  rng: () => number = Math.random
): string[] {
  if (!options.punctuation && !options.numbers) {
    return words;
  }

  const result: string[] = [];
  let capitalizeNext = options.punctuation;

  for (let i = 0; i < words.length; i++) {
    let w = words[i];

    // Insert random number occasionally (~12%)
    if (options.numbers && rng() < 0.12 && i > 0) {
      const digits = Math.floor(rng() * 3) + 1;
      const min = digits === 1 ? 0 : Math.pow(10, digits - 1);
      const max = Math.pow(10, digits) - 1;
      const num = Math.floor(rng() * (max - min + 1)) + min;
      result.push(String(num));
      continue;
    }

    if (options.punctuation) {
      if (capitalizeNext) {
        w = w.charAt(0).toUpperCase() + w.slice(1);
        capitalizeNext = false;
      }

      const roll = rng();
      if (i === words.length - 1) {
        if (!/[.!?]$/.test(w)) {
          w += '.';
        }
      } else if (roll < 0.11) {
        w = `"${w}"`;
      } else if (roll < 0.25) {
        const mark = pickRandom(SENTENCE_PUNCTUATION, rng);
        w += mark;
        if (mark === '.' || mark === '!' || mark === '?') {
          capitalizeNext = true;
        }
      } else if (roll < 0.29) {
        w = `${w}—`;
      } else if (w === 'dont' || w === 'cant' || w === 'wont') {
        w = `${w.slice(0, -1)}'t`;
      }
    }

    result.push(w);
  }

  return result;
}

export interface GeneratedTestText {
  words: string[];
  quoteSource?: string;
}

export interface CodeSnippetItem {
  text: string;
  label: string;
  language: CodeLanguage;
}

export const CODE_SNIPPETS: CodeSnippetItem[] = [
  {
    language: 'js',
    label: 'array debounce helper',
    text: 'const debounce = (fn, ms = 200) => { let id; return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); }; };',
  },
  {
    language: 'js',
    label: 'fetch json wrapper',
    text: 'async function getJson(url) { const res = await fetch(url); if (!res.ok) throw new Error(res.statusText); return res.json(); }',
  },
  {
    language: 'js',
    label: 'group by key',
    text: 'const groupBy = (items, key) => items.reduce((acc, item) => { const k = item[key]; (acc[k] ??= []).push(item); return acc; }, {});',
  },
  {
    language: 'python',
    label: 'list comprehension filter',
    text: 'def clean_scores(values: list[int]) -> list[int]: return sorted([v for v in values if 0 <= v <= 100], reverse=True)',
  },
  {
    language: 'python',
    label: 'word frequency counter',
    text: 'def count_words(text: str) -> dict[str, int]: counts = {}; [counts.update({w: counts.get(w, 0) + 1}) for w in text.lower().split()]; return counts',
  },
  {
    language: 'python',
    label: 'binary search loop',
    text: 'def search(nums, target): lo, hi = 0, len(nums) - 1; return next((m for m in range(lo, hi + 1) if nums[m] == target), -1)',
  },
  {
    language: 'html',
    label: 'card layout markup',
    text: '<article class="card"> <h2 class="title">yashtype</h2> <p class="meta">speed & accuracy</p> <button type="button">Start</button> </article>',
  },
  {
    language: 'html',
    label: 'responsive form group',
    text: '<form class="flex gap-3"> <label for="email">Email</label> <input id="email" type="email" required /> <button type="submit">Join</button> </form>',
  },
];

export function generateWeakKeyDrillWords(
  weakKeys: string[],
  count = 20,
  rng: () => number = Math.random
): string[] {
  const normalized = weakKeys
    .map((k) => k.toLowerCase())
    .filter((k) => /^[a-z]$/.test(k));
  const pool = [...ENGLISH_200, ...ENGLISH_1K_EXTRA];
  if (normalized.length === 0) {
    return pool.slice(0, count);
  }

  const scored = pool.filter((w) => normalized.some((ch) => w.includes(ch)));
  const source = scored.length >= 6 ? scored : pool;
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    let pick = pickRandom(source, rng);
    if (result.length > 0 && pick === result[result.length - 1]) {
      pick = pickRandom(source, rng);
    }
    result.push(pick);
  }
  return result;
}

export function generateTestWords(
  config: TypingConfig,
  overrideWords?: string[],
  rng: () => number = Math.random
): GeneratedTestText {
  if (overrideWords && overrideWords.length > 0) {
    return { words: [...overrideWords] };
  }

  if (config.mode === 'zen') {
    return { words: [] };
  }

  if (config.mode === 'code') {
    const pool = CODE_SNIPPETS.filter((s) => s.language === config.codeLanguage);
    const chosen = pickRandom(pool.length > 0 ? pool : CODE_SNIPPETS, rng);
    return {
      words: chosen.text.split(/\s+/).filter(Boolean),
      quoteSource: `${chosen.language} · ${chosen.label}`,
    };
  }

  if (config.mode === 'custom') {
    const cleaned = config.customText
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const base = cleaned.length > 0 ? cleaned : ['type', 'your', 'custom', 'text', 'here'];
    if (config.customRandomize) {
      const shuffled = [...base];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return { words: shuffled };
    }
    return { words: base };
  }

  if (config.mode === 'quote') {
    const pool =
      config.quoteLength === 'all'
        ? QUOTES
        : QUOTES.filter((q) => q.length === config.quoteLength);
    const chosen = pickRandom(pool.length > 0 ? pool : QUOTES, rng);
    return {
      words: chosen.text.split(/\s+/).filter(Boolean),
      quoteSource: chosen.source,
    };
  }

  const bank =
    config.wordSet === 'english1k'
      ? [...ENGLISH_200, ...ENGLISH_1K_EXTRA]
      : ENGLISH_200;

  const targetCount =
    config.mode === 'words'
      ? Math.max(1, config.wordsOption)
      : Math.max(90, config.timeOption * 3);

  const generated: string[] = [];
  for (let i = 0; i < targetCount; i++) {
    let next = pickRandom(bank, rng);
    // Avoid immediate duplicate words
    if (generated.length > 0 && next === generated[generated.length - 1]) {
      next = pickRandom(bank, rng);
    }
    generated.push(next);
  }

  return {
    words: applyPunctuationAndNumbers(
      generated,
      { punctuation: config.punctuation, numbers: config.numbers },
      rng
    ),
  };
}

export function appendMoreWords(
  existingCount: number,
  config: TypingConfig,
  batchSize = 40,
  rng: () => number = Math.random
): string[] {
  const bank =
    config.wordSet === 'english1k'
      ? [...ENGLISH_200, ...ENGLISH_1K_EXTRA]
      : ENGLISH_200;
  const generated: string[] = [];
  for (let i = 0; i < batchSize; i++) {
    let next = pickRandom(bank, rng);
    if (generated.length > 0 && next === generated[generated.length - 1]) {
      next = pickRandom(bank, rng);
    }
    generated.push(next);
  }
  return existingCount >= 0
    ? applyPunctuationAndNumbers(
        generated,
        { punctuation: config.punctuation, numbers: config.numbers },
        rng
      )
    : generated;
}
