import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { radius, spacing, type ThemeColors } from '@/theme/tokens';
import { useThemedStyles } from '@/theme/useThemedStyles';
import { AppText } from './AppText';
import { BrandGradient } from './BrandGradient';

// props de um chip
export interface ChipProps {
  label: string;
  selected?: boolean;
  /** Sem `onPress` o chip é só uma etiqueta (não recebe foco nem toque). */
  onPress?: () => void;
  size?: 'sm' | 'md';
}

/** Etiqueta arredondada (".chip" do site). Selecionado = gradiente de marca. */
export function Chip({ label, selected = false, onPress, size = 'md' }: ChipProps) {
  const styles = useThemedStyles(makeStyles);
  // escolhe o espaçamento pelo tamanho
  const pad = size === 'sm' ? styles.padSm : styles.padMd;
  // texto do chip; branco quando está selecionado
  const text = (
    <AppText variant="small" tone={selected ? 'white' : 'brand'} style={styles.text} numberOfLines={1}>
      {label}
    </AppText>
  );

  // sem onPress é só uma etiqueta
  if (!onPress) return <View style={[styles.base, pad]}>{text}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
      style={({ pressed }) => [styles.touch, pressed && { opacity: 0.75 }]}
    >
      {/* selecionado = fundo com degradê, normal = fundo claro */}
      {selected ? <BrandGradient style={[styles.selected, pad]}>{text}</BrandGradient> : <View style={[styles.base, pad]}>{text}</View>}
    </Pressable>
  );
}

// props do grupo de chips (escolher uma opção entre várias)
export interface ChipGroupProps {
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  /** Rótulo de "nenhum filtro" (ex.: "Todos os cursos"). Sem ele, a opção sempre fica marcada. */
  allLabel?: string;
  /** `scroll` = uma linha rolável (filtros). `wrap` = quebra linhas (formulários). */
  layout?: 'scroll' | 'wrap';
  /** Tocar no chip já marcado desmarca (filtros de tag/habilidade). */
  toggleable?: boolean;
  accessibilityLabel?: string;
}

/**
 * Seleção única em chips. Substitui o <select> do site: no celular é mais rápido tocar do que abrir um seletor.
 */
export function ChipGroup({ options, value, onChange, allLabel, layout = 'scroll', toggleable = false, accessibilityLabel }: ChipGroupProps) {
  const styles = useThemedStyles(makeStyles);
  // monta os chips: opcional "Todos" + uma opção para cada item
  const chips = (
    <>
      {allLabel !== undefined && <Chip label={allLabel} selected={!value} onPress={() => onChange('')} />}
      {options.map((option) => (
        <Chip
          key={option}
          label={option}
          selected={value === option}
          // se for toggleable e tocar no que já está marcado, desmarca
          onPress={() => onChange(toggleable && value === option ? '' : option)}
        />
      ))}
    </>
  );

  // wrap: chips quebrando linha
  if (layout === 'wrap') {
    return (
      <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
        {chips}
      </View>
    );
  }
  // scroll: chips em uma linha que rola para o lado
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityLabel={accessibilityLabel}
      keyboardShouldPersistTaps="handled"
    >
      {chips}
    </ScrollView>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    touch: { borderRadius: radius.pill },
    base: { borderRadius: radius.pill, backgroundColor: c.brandSoft },
    selected: { borderRadius: radius.pill },
    padSm: { paddingHorizontal: 10, paddingVertical: 3 },
    padMd: { paddingHorizontal: 14, paddingVertical: 7 },
    text: { fontWeight: '600' },
    row: { gap: spacing.xs, paddingRight: spacing.md },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  });
