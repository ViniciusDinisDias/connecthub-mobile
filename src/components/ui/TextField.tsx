// forwardRef deixa a tela pai acessar o TextInput (para focar no próximo campo, por exemplo)
import { forwardRef, useState } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type TextStyle } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { radius, spacing, type ThemeColors } from '@/theme/tokens';
import { useThemedStyles } from '@/theme/useThemedStyles';
import { AppText } from './AppText';

// props do campo de texto
export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Mensagem de erro do servidor (`details.campo`) ou da validação local. */
  error?: string;
  hint?: string;
  /** Mostra "n/max" quando há `maxLength`. */
  showCount?: boolean;
  /** Ajustes pontuais no campo (ex.: altura mínima da descrição). */
  inputStyle?: StyleProp<TextStyle>;
}

/**
 * Campo de texto rotulado. O rótulo é lido pelo leitor de tela junto com o erro;
 * com foco, a borda fica roxa (como o :focus do site).
 */
export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  { label, error, hint, showCount, maxLength, multiline, value, onFocus, onBlur, inputStyle, ...rest },
  ref,
) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  // guarda se o campo está com foco para mudar a cor da borda
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <AppText variant="label">{label}</AppText>
        {/* contador de caracteres, tipo "10/80" */}
        {showCount && maxLength ? (
          <AppText variant="small" tone="muted">
            {(value ?? '').length}/{maxLength}
          </AppText>
        ) : null}
      </View>
      <TextInput
        ref={ref}
        value={value}
        maxLength={maxLength}
        multiline={multiline}
        placeholderTextColor={colors.muted}
        selectionColor={colors.brand}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        // quando ganha foco: atualiza o estado e chama o onFocus de fora, se tiver
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        // estilo muda se for multilinha, com foco ou com erro
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          !!error && styles.invalid,
          inputStyle,
        ]}
        {...rest}
      />
      {/* mostra o erro, ou a dica, ou nada */}
      {error ? (
        <AppText variant="small" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="small" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    field: { gap: 6 },
    labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    input: {
      minHeight: 48,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.bg,
      color: c.ink,
      fontSize: 16, // 16+ evita zoom automático e mantém legível
    },
    multiline: { minHeight: 104, textAlignVertical: 'top', paddingTop: 12 },
    focused: { borderColor: '#7b3ff2', backgroundColor: c.surface },
    invalid: { borderColor: c.danger },
  });

/** Agrupa um rótulo com um controle que não é TextInput (ex.: ChipGroup) mantendo o mesmo ritmo visual. */
export function FieldGroup({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  // mesmo layout do TextField, mas para outros controles
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label">{label}</AppText>
      {children}
      {error ? (
        <AppText variant="small" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
