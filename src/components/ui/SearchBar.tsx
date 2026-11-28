import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { radius, spacing, type ThemeColors } from '@/theme/tokens';
import { useThemedStyles } from '@/theme/useThemedStyles';
import { Icon } from './Icon';

// props da barra de busca
export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  onSubmit?: () => void;
}

/** Campo de busca com ícone e botão de limpar. A busca em si é feita pela tela, com debounce. */
export function SearchBar({ value, onChangeText, placeholder, onSubmit }: SearchBarProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.box}>
      {/* ícone de lupa */}
      <Icon name="search" size={18} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.brand}
        // muda o botão do teclado para "buscar"
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel={placeholder}
        style={styles.input}
      />
      {/* botão de limpar só aparece quando tem texto */}
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Limpar busca">
          <Icon name="x" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      height: 48,
      paddingHorizontal: 14,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
    },
    input: { flex: 1, height: '100%', color: c.ink, fontSize: 16 },
  });
