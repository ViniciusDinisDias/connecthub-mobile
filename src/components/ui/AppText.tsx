import { Text, type TextProps } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { type, type ThemeColors, type TypeVariant } from '@/theme/tokens';

// cores possíveis para o texto
export type TextTone = 'ink' | 'muted' | 'brand' | 'danger' | 'onBrand' | 'white';

// props do Text normal + variant (tamanho), tone (cor) e center
export interface AppTextProps extends TextProps {
  variant?: TypeVariant;
  tone?: TextTone;
  center?: boolean;
}

// transforma o nome da cor na cor de verdade do tema
const toneColor = (tone: TextTone, c: ThemeColors) =>
  tone === 'white' ? '#ffffff' : tone === 'onBrand' ? c.onBrand : c[tone];

/**
 * Único componente de texto do app. Garante a escala tipográfica (`variant`) e as cores do tema (`tone`).
 * Títulos (`display`, `h1`, `h2`, `h3`) recebem `accessibilityRole="header"` automaticamente.
 */
export function AppText({ variant = 'body', tone = 'ink', center, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  // títulos são marcados como "header" para o leitor de tela
  const isHeader = variant === 'display' || variant === 'h1' || variant === 'h2' || variant === 'h3';
  return (
    <Text
      accessibilityRole={isHeader ? 'header' : undefined}
      {...rest}
      // junta o estilo do tamanho, a cor, o centralizado e o estilo extra que vier por props
      style={[type[variant], { color: toneColor(tone, colors) }, center && { textAlign: 'center' }, style]}
    />
  );
}

/** Rótulo pequeno em cor de marca acima dos títulos (".eyebrow" do site). */
export function Eyebrow({ children, tone = 'brand' }: { children: React.ReactNode; tone?: TextTone }) {
  return (
    <AppText variant="eyebrow" tone={tone} style={{ marginBottom: 6, textTransform: 'uppercase' }}>
      {children}
    </AppText>
  );
}
