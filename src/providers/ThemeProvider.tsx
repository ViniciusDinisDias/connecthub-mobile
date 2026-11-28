// expo-system-ui muda a cor de fundo da janela nativa
import * as SystemUI from 'expo-system-ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
// useColorScheme diz se o celular está no modo claro ou escuro
import { useColorScheme } from 'react-native';

import { prefs, STORAGE_KEYS } from '@/lib/storage';
import { palettes, type ColorScheme, type ThemeColors } from '@/theme/tokens';

/** "system" segue o aparelho (padrão, como o tema automático do site). */
export type ThemePreference = 'system' | ColorScheme;

// o que o contexto do tema entrega
interface ThemeContextValue {
  scheme: ColorScheme;
  colors: ThemeColors;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // tema do sistema (claro/escuro)
  const system = useColorScheme();
  // escolha do usuário, começa seguindo o sistema
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  // ao abrir, carrega o tema que o usuário salvou antes
  useEffect(() => {
    prefs
      .get(STORAGE_KEYS.theme)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') setPreferenceState(saved);
      })
      .catch(() => {});
  }, []);

  // muda o tema e salva a escolha
  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    prefs.set(STORAGE_KEYS.theme, next).catch(() => {});
  }, []);

  // se for "system", usa o do celular; senão usa o que o usuário escolheu
  const scheme: ColorScheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  // pega as cores do tema escolhido
  const colors = palettes[scheme];

  // Cor da janela nativa (aparece atrás das telas em transições e no teclado).
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => {});
  }, [colors.bg]);

  const value = useMemo(() => ({ scheme, colors, preference, setPreference }), [scheme, colors, preference, setPreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// hook para pegar o tema: const { colors } = useTheme()
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme precisa estar dentro de <ThemeProvider>.');
  return ctx;
}
