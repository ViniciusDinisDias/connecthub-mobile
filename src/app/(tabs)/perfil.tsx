import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AuthPrompt } from '@/components/brand/AuthPrompt';
import { AppText, Avatar, Button, Card, ListRow, Screen, Segmented, SectionHeader } from '@/components/ui';
import { confirmDestructive } from '@/lib/confirm';
import { useSession } from '@/providers/SessionProvider';
import { useTheme, type ThemePreference } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { spacing } from '@/theme/tokens';

// opções do seletor de tema
const THEME_OPTIONS: { value: ThemePreference; label: string; icon: 'smartphone' | 'sun' | 'moon' }[] = [
  { value: 'system', label: 'Sistema', icon: 'smartphone' },
  { value: 'light', label: 'Claro', icon: 'sun' },
  { value: 'dark', label: 'Escuro', icon: 'moon' },
];

/** Aba "Perfil": a conta (ou o convite para entrar), aparência e páginas institucionais. */
// tela da aba Perfil
export default function AccountScreen() {
  const router = useRouter();
  const toast = useToast();
  const { user, status, signOut } = useSession();
  const { preference, setPreference } = useTheme();

  // pergunta antes de sair da conta (funciona no celular e na web)
  const confirmSignOut = () =>
    confirmDestructive({
      title: 'Sair da conta',
      message: 'Você precisará entrar de novo para publicar e curtir projetos.',
      confirmLabel: 'Sair',
      onConfirm: async () => {
        await signOut();
        toast('Até logo!');
      },
    });

  return (
    <Screen safeTop>
      <SectionHeader eyebrow="Sua conta" title={status === 'signedIn' ? 'Perfil' : 'Bem-vindo'} large />

      {/* logado mostra os dados, visitante vê o convite para entrar */}
      {status === 'signedIn' && user ? (
        <Card>
          <View style={styles.me}>
            <Avatar user={user} size={72} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="h3">{user.name}</AppText>
              <AppText variant="small" tone="muted">
                {user.course} · {user.year}
              </AppText>
              <AppText variant="small" tone="muted" numberOfLines={1}>
                {user.email}
              </AppText>
              <AppText variant="small" tone="muted">
                E-mail de login · não aparece para ninguém
              </AppText>
            </View>
          </View>
          <View style={styles.actions}>
            <Button label="Ver meu perfil" size="sm" icon="user" onPress={() => router.push(`/comunidade/${user.slug}`)} />
            <Button label="Editar perfil" size="sm" variant="ghost" icon="pencil" onPress={() => router.push('/perfil/editar')} />
          </View>
        </Card>
      ) : (
        <AuthPrompt
          icon="users"
          title="Faça parte da comunidade"
          message="Crie seu perfil, mostre suas habilidades e publique os projetos que você criou."
        />
      )}

      <AppText variant="h3" style={styles.groupTitle}>
        Aparência
      </AppText>
      {/* troca entre tema do sistema, claro e escuro */}
      <Segmented options={THEME_OPTIONS} value={preference} onChange={setPreference} />

      <AppText variant="h3" style={styles.groupTitle}>
        ConnectHub
      </AppText>
      <Card padded={false}>
        <View style={styles.list}>
          <ListRow icon="sparkles" label="Talentos" onPress={() => router.push('/talentos')} />
          <ListRow icon="info" label="Sobre o projeto" onPress={() => router.push('/sobre')} />
          <ListRow icon="shield" label="Política de Privacidade" onPress={() => router.push('/privacidade')} />
          <ListRow
            icon="file"
            label="Termos de Uso"
            onPress={() => router.push('/termos')}
            divider={status === 'signedIn'}
          />
          {/* botão de sair só para quem está logado */}
          {status === 'signedIn' && <ListRow icon="log-out" label="Sair" destructive divider={false} onPress={confirmSignOut} />}
        </View>
      </Card>

      <AppText variant="small" tone="muted" center style={{ marginTop: spacing.md }}>
        {/* versão vem do app.json */}
        ConnectHub · versão {Constants.expoConfig?.version ?? '1.0.0'}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.md },
  groupTitle: { marginTop: spacing.sm },
  list: { paddingHorizontal: spacing.md },
});
