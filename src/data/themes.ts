import { ThemeDefinition } from '../types/typing';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'serika_dark',
    name: 'Serika Dark',
    isDark: true,
    bgColor: '#323437',
    mainColor: '#e2b714',
    caretColor: '#e2b714',
    subColor: '#646669',
    subAltColor: '#2c2e31',
    textColor: '#d1d0c5',
    errorColor: '#ca4754',
    errorExtraColor: '#e06c75',
  },
  {
    id: 'carbon',
    name: 'Carbon',
    isDark: true,
    bgColor: '#313131',
    mainColor: '#f66e0d',
    caretColor: '#f66e0d',
    subColor: '#616161',
    subAltColor: '#2b2b2b',
    textColor: '#f5e6c8',
    errorColor: '#e72d2d',
    errorExtraColor: '#b34141',
  },
  {
    id: 'nord',
    name: 'Nord',
    isDark: true,
    bgColor: '#242933',
    mainColor: '#88c0d0',
    caretColor: '#88c0d0',
    subColor: '#617b94',
    subAltColor: '#1e222a',
    textColor: '#d8dee9',
    errorColor: '#bf616a',
    errorExtraColor: '#793e44',
  },
  {
    id: 'dracula',
    name: 'Dracula',
    isDark: true,
    bgColor: '#282a36',
    mainColor: '#bd93f9',
    caretColor: '#bd93f9',
    subColor: '#6272a4',
    subAltColor: '#21222c',
    textColor: '#f8f8f2',
    errorColor: '#ff5555',
    errorExtraColor: '#b03232',
  },
  {
    id: 'olivia',
    name: 'Olivia',
    isDark: true,
    bgColor: '#1c1b1d',
    mainColor: '#deaf9d',
    caretColor: '#deaf9d',
    subColor: '#5c5557',
    subAltColor: '#262223',
    textColor: '#f2efed',
    errorColor: '#cf6679',
    errorExtraColor: '#853c48',
  },
  {
    id: 'botanical',
    name: 'Botanical',
    isDark: true,
    bgColor: '#2a332f',
    mainColor: '#8cb393',
    caretColor: '#8cb393',
    subColor: '#61736b',
    subAltColor: '#232b27',
    textColor: '#e7ede9',
    errorColor: '#d97272',
    errorExtraColor: '#8a3e3e',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    isDark: true,
    bgColor: '#0f172a',
    mainColor: '#38bdf8',
    caretColor: '#38bdf8',
    subColor: '#64748b',
    subAltColor: '#162033',
    textColor: '#e2e8f0',
    errorColor: '#f43f5e',
    errorExtraColor: '#9f1239',
  },
  {
    id: 'paper_light',
    name: 'Serika Light',
    isDark: false,
    bgColor: '#e1e1e3',
    mainColor: '#c99c00',
    caretColor: '#c99c00',
    subColor: '#83858a',
    subAltColor: '#d1d3d6',
    textColor: '#323437',
    errorColor: '#c5303e',
    errorExtraColor: '#7e2a33',
  },
  {
    id: 'milkshake',
    name: 'Paper Light',
    isDark: false,
    bgColor: '#f7f7f5',
    mainColor: '#0d7377',
    caretColor: '#0d7377',
    subColor: '#737b80',
    subAltColor: '#eaeae6',
    textColor: '#1e2428',
    errorColor: '#c0392b',
    errorExtraColor: '#872419',
  },
  {
    id: 'solarized_dark',
    name: 'Solarized Dark',
    isDark: true,
    bgColor: '#002b36',
    mainColor: '#859900',
    caretColor: '#b58900',
    subColor: '#586e75',
    subAltColor: '#00212b',
    textColor: '#eee8d5',
    errorColor: '#dc322f',
    errorExtraColor: '#8f1d1b',
  },
];

export function getThemeById(themeId: string): ThemeDefinition {
  return THEMES.find((t) => t.id === themeId) ?? THEMES[0];
}

export function applyThemeToDocument(theme: ThemeDefinition): void {
  const root = document.documentElement;
  root.style.setProperty('--bg-color', theme.bgColor);
  root.style.setProperty('--main-color', theme.mainColor);
  root.style.setProperty('--caret-color', theme.caretColor);
  root.style.setProperty('--sub-color', theme.subColor);
  root.style.setProperty('--sub-alt-color', theme.subAltColor);
  root.style.setProperty('--text-color', theme.textColor);
  root.style.setProperty('--error-color', theme.errorColor);
  root.style.setProperty('--error-extra-color', theme.errorExtraColor);
  root.classList.toggle('dark', theme.isDark);
}
