import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { radius, spacing, type ThemeColors } from '@/theme/tokens';
import { useThemedStyles } from '@/theme/useThemedStyles';
import { AppText } from './AppText';
import { BrandGradient } from './BrandGradient';
import { Icon, type IconName } from './Icon';

// estilos de botão disponíveis
export type ButtonVariant = 'primary' | 'ghost' | 'danger' | 'light' | 'outlineLight';

// Omit tira as props do Pressable que eu vou substituir
export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: IconName;
  /** Ícone preenchido (ex.: coração curtido). */
  iconFilled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Botão do design system (".btn" do site).
 * - primary: gradiente de marca · ghost: contorno · danger: excluir
 * - light: botão branco e outlineLight: contorno branco — ambos para usar sobre o gradiente/fundos escuros.
 * Em `loading` mostra um spinner, bloqueia toques e anuncia "ocupado" para leitores de tela.
 */
export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  iconFilled,
  loading = false,
  fullWidth = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  // botão fica inativo se estiver desabilitado ou carregando
  const inactive = disabled || loading;

  // fg = cor do texto e do ícone, muda de acordo com a variante
  const fg =
    variant === 'ghost' ? colors.ink : variant === 'outlineLight' ? '#ffffff' : variant === 'light' ? '#3a3fd9' : variant === 'danger' ? colors.onDanger : '#ffffff';
  // altura do botão pequeno ou normal
  const height = size === 'sm' ? 38 : 48;

  // conteúdo do botão: spinner quando carregando, senão ícone + texto
  const content = (
    <View style={[styles.content, { height, paddingHorizontal: size === 'sm' ? spacing.md : spacing.xl }]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} color={fg} filled={iconFilled} />}
          <AppText variant={size === 'sm' ? 'label' : 'bodyStrong'} style={{ color: fg }} numberOfLines={1}>
            {label}
          </AppText>
        </>
      )}
    </View>
  );

  // Pressable é o componente que recebe o toque
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      hitSlop={size === 'sm' ? 6 : 0}
      // a função recebe pressed para mudar o estilo enquanto o dedo está no botão
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.full,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        variant === 'light' && styles.light,
        variant === 'outlineLight' && styles.outlineLight,
        pressed && styles.pressed,
        disabled && !loading && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {/* o primary fica dentro do degradê, os outros não */}
      {variant === 'primary' ? <BrandGradient style={styles.gradient}>{content}</BrandGradient> : content}
    </Pressable>
  );
}

// estilos criados a partir das cores do tema
const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    base: { borderRadius: radius.pill, overflow: 'hidden', alignSelf: 'flex-start' },
    full: { alignSelf: 'stretch' },
    gradient: { borderRadius: radius.pill },
    content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
    ghost: { borderWidth: 1, borderColor: c.line, backgroundColor: 'transparent' },
    danger: { backgroundColor: c.danger },
    light: { backgroundColor: '#ffffff' },
    outlineLight: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.65)' },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
    disabled: { opacity: 0.5 },
  });
