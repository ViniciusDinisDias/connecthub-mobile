import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText, Eyebrow } from './AppText';

// espaço padrão nas laterais das telas
export const SCREEN_PADDING = spacing.lg;

// props da tela
export interface ScreenProps extends Omit<ScrollViewProps, 'refreshControl'> {
  children: ReactNode;
  /** Telas de aba não têm cabeçalho nativo: respeitam a área segura do topo. */
  safeTop?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Formulários: sobe o conteúdo junto com o teclado. */
  keyboard?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/** Contêiner rolável padrão de uma tela: fundo do tema, margens, pull-to-refresh e teclado. */
export function Screen({ children, safeTop, onRefresh, refreshing = false, keyboard, contentStyle, ...rest }: ScreenProps) {
  const { colors } = useTheme();
  // insets = espaço do notch e da barra de baixo
  const insets = useSafeAreaInsets();
  // ScrollView = conteúdo que rola
  const scroll = (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[
        styles.content,
        { paddingTop: (safeTop ? insets.top : 0) + spacing.md, paddingBottom: spacing.xxxl + insets.bottom },
        contentStyle,
      ]}
      // se a tela passar onRefresh, ativa o "puxar para atualizar"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} colors={[colors.brand]} />
        ) : undefined
      }
      {...rest}
    >
      {children}
    </ScrollView>
  );

  // sem teclado devolve só o scroll
  if (!keyboard) return scroll;
  // com teclado, envolve tudo no KeyboardAvoidingView para o teclado não cobrir os campos
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll}
    </KeyboardAvoidingView>
  );
}

// props do cabeçalho de seção
export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Número exibido ao lado do título (ex.: quantidade de resultados). */
  count?: number;
  action?: ReactNode;
  large?: boolean;
}

/** Cabeçalho de seção: rótulo + título + subtítulo opcional. */
export function SectionHeader({ eyebrow, title, subtitle, count, action, large }: SectionHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.header}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <View style={styles.titleRow}>
        <AppText variant={large ? 'h1' : 'h2'} style={{ flexShrink: 1 }}>
          {title}
          {/* se tiver count mostra o número ao lado do título */}
          {count !== undefined ? (
            <AppText variant={large ? 'h2' : 'h3'} style={{ color: colors.muted }}>
              {'  '}
              {count}
            </AppText>
          ) : null}
        </AppText>
        {action}
      </View>
      {subtitle ? (
        <AppText tone="muted" style={{ marginTop: spacing.xxs }}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

// componente simples só para dar espaço entre elementos
export const Gap = ({ size = spacing.md }: { size?: number }) => <View style={{ height: size }} />;

const styles = StyleSheet.create({
  content: { paddingHorizontal: SCREEN_PADDING, gap: spacing.md },
  header: { marginBottom: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.sm },
});
