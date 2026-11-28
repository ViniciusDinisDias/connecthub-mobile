import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { radius, type ThemeColors } from '@/theme/tokens';
import { useThemedStyles } from '@/theme/useThemedStyles';

// props do card
export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Espaçamento interno padrão. Desligue para conteúdo de borda a borda (capas). */
  padded?: boolean;
}

/**
 * Superfície elevada (".card" do site): fundo com leve tom roxo no topo, borda e sombra.
 * Com `onPress` vira um botão inteiro (o card de projeto/membro todo é tocável).
 */
export function Card({ children, onPress, accessibilityLabel, style, padded = true }: CardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  // corpo do card com um degradê suave no fundo
  const body = (
    <LinearGradient
      colors={[colors.surfaceTint, colors.surface]}
      locations={[0, 0.6]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.4, y: 1 }}
      style={[styles.inner, padded && styles.padded]}
    >
      {children}
    </LinearGradient>
  );

  // sem onPress é só uma caixa (View)
  if (!onPress) return <View style={[styles.card, style]}>{body}</View>;

  // com onPress o card inteiro vira um botão
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      {body}
    </Pressable>
  );
}

// estilos do card: borda, sombra e cantos arredondados
const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    card: {
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
      shadowColor: c.shadow,
      shadowOpacity: 1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      // elevation é a sombra no Android
      elevation: 3,
    },
    inner: { borderRadius: radius.lg, overflow: 'hidden' },
    padded: { padding: 16 },
    pressed: { transform: [{ scale: 0.985 }], opacity: 0.95 },
  });
