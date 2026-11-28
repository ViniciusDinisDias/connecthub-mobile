import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';
import { radius } from '@/theme/tokens';
import { AppText } from './AppText';

/** Mensagem geral de erro no topo do formulário (".alert" do site). Anunciada pelo leitor de tela. */
export function FormAlert({ message }: { message?: string | null }) {
  const { colors, scheme } = useTheme();
  // sem mensagem não mostra nada
  if (!message) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={[styles.box, { backgroundColor: colors.dangerSoft }]}
    >
      {/* cor do texto diferente para o tema escuro e claro */}
      <AppText variant="label" style={{ color: scheme === 'dark' ? '#ffb3bf' : '#a31f2f' }}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: radius.md },
});
