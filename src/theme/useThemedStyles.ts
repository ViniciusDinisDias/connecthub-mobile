import { useMemo } from 'react';
import { useTheme } from '@/providers/ThemeProvider';
import type { ThemeColors } from './tokens';

/**
 * Cria estilos que dependem do tema, recalculados só quando o tema muda.
 *
 *   const makeStyles = (c: ThemeColors) => StyleSheet.create({ box: { backgroundColor: c.surface } });
 *   const styles = useThemedStyles(makeStyles);
 *
 * Declare `makeStyles` fora do componente para a referência ser estável.
 */
export function useThemedStyles<T>(factory: (colors: ThemeColors) => T): T {
  // pega as cores do tema atual
  const { colors } = useTheme();
  // useMemo guarda o resultado e só recalcula quando o tema ou a função mudam
  return useMemo(() => factory(colors), [factory, colors]);
}
