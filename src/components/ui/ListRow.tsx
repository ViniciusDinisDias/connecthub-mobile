import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

// props de uma linha do menu
export interface ListRowProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  destructive?: boolean;
  /** Linha divisória abaixo (desligue na última linha do grupo). */
  divider?: boolean;
}

/** Linha de menu (tela de perfil): ícone, rótulo e seta. */
export function ListRow({ icon, label, onPress, destructive, divider = true }: ListRowProps) {
  const { colors } = useTheme();
  // destructive deixa a linha vermelha (ex: sair da conta)
  const tint = destructive ? colors.danger : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        divider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon name={icon} size={20} color={destructive ? colors.danger : colors.brand} />
      <AppText variant="bodyStrong" style={{ flex: 1, color: tint }}>
        {label}
      </AppText>
      {/* a setinha só aparece em linhas normais */}
      {!destructive && <Icon name="chevron-right" size={18} color={colors.muted} />}
    </Pressable>
  );
}

/** Controle segmentado (ex.: tema Sistema / Claro / Escuro). */
// <T extends string> deixa o componente aceitar qualquer lista de textos
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.segmented, { backgroundColor: colors.bg, borderColor: colors.line }]} accessibilityRole="radiogroup">
      {/* um botão para cada opção */}
      {options.map((option) => {
        // confere se essa opção é a selecionada
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            style={[styles.segment, selected && { backgroundColor: colors.surface, borderColor: colors.line }]}
          >
            {option.icon && <Icon name={option.icon} size={16} color={selected ? colors.brand : colors.muted} />}
            <AppText variant="label" style={{ color: selected ? colors.ink : colors.muted }}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 14 },
  segmented: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, padding: 3 },
  segment: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'transparent',
  },
});
