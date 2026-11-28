// componente do Expo que desenha um degradê
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { brand } from '@/theme/tokens';

// props do componente: conteúdo, estilo e cores opcionais
interface BrandGradientProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Cores próprias (ex.: capa de projeto). Padrão: azul → roxo → vermelho. */
  colors?: readonly [string, string, ...string[]];
  locations?: readonly [number, number, ...number[]];
}

/** Gradiente de marca ("--grad" do site, 120°). Usado em botão primário, chip ativo, hero e capas. */
export function BrandGradient({ children, style, colors, locations }: BrandGradientProps) {
  // se não passar cores, usa as cores da marca
  return (
    <LinearGradient
      colors={colors ?? brand.gradient}
      locations={colors ? locations : brand.gradientStops}
      // start e end definem a direção do degradê (diagonal)
      start={{ x: 0, y: 0.2 }}
      end={{ x: 1, y: 0.8 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}
