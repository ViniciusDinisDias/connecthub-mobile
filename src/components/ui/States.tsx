import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { isApiError } from '@/api/http';
import { useSlowHint } from '@/hooks/useSlowHint';
import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

/**
 * Estados de tela padronizados: carregando, erro e vazio.
 * Toda tela que busca dados usa estes três — o usuário nunca vê tela em branco.
 */

// tela de carregando: spinner e, se demorar, um aviso
export function LoadingState({ label = 'Carregando' }: { label?: string }) {
  const { colors } = useTheme();
  // vira true depois de alguns segundos
  const slow = useSlowHint();
  return (
    <View style={styles.box} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.brand} />
      {slow && (
        <AppText variant="small" tone="muted" center style={styles.text}>
          Acordando o servidor… na primeira visita isso pode levar até 1 minuto.
        </AppText>
      )}
    </View>
  );
}

// tela de erro: mostra a mensagem e um botão de tentar de novo
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { colors } = useTheme();
  // status 0 = sem internet, 404 = não encontrado
  const offline = isApiError(error) && error.status === 0;
  const notFound = isApiError(error) && error.status === 404;
  const message = error instanceof Error ? error.message : 'Algo deu errado.';
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Icon name={offline ? 'wifi-off' : 'info'} size={36} color={colors.muted} />
      <AppText variant="h3" center>
        {notFound ? 'Não encontrado' : offline ? 'Sem conexão' : 'Ops!'}
      </AppText>
      <AppText tone="muted" center style={styles.text}>
        {message}
      </AppText>
      {onRetry && !notFound && <Button label="Tentar novamente" variant="ghost" icon="refresh" onPress={onRetry} />}
    </View>
  );
}

// props da tela vazia
export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

// tela vazia: quando a lista não tem nada
export function EmptyState({ icon = 'search', title, message, actionLabel, onAction }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.box, styles.empty, { borderColor: colors.line }]}>
      <Icon name={icon} size={32} color={colors.muted} />
      <AppText variant="h3" center>
        {title}
      </AppText>
      {message ? (
        <AppText tone="muted" center style={styles.text}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} variant="ghost" size="sm" onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xxl, minHeight: 240 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 18, flex: 0, marginVertical: spacing.md },
  text: { maxWidth: 320 },
});
