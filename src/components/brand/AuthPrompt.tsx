// useRouter serve para navegar entre telas pelo código
import { useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, BrandGradient, Button, Icon, type IconName } from '@/components/ui';
import { radius, spacing } from '@/theme/tokens';

// props do convite de login
interface AuthPromptProps {
  icon: IconName;
  title: string;
  message: string;
  /** Para onde voltar depois de entrar. */
  next?: string;
}

/** Convite para entrar/cadastrar em áreas que exigem conta (abas Publicar e Perfil). */
export function AuthPrompt({ icon, title, message, next }: AuthPromptProps) {
  const router = useRouter();
  // se tiver next, mando junto para o login saber para onde voltar
  const login: Href = next ? { pathname: '/entrar', params: { next } } : '/entrar';
  return (
    <BrandGradient style={styles.box}>
      <View style={styles.icon}>
        <Icon name={icon} size={26} color="#fff" />
      </View>
      <AppText variant="h2" tone="white">
        {title}
      </AppText>
      <AppText tone="white" style={{ opacity: 0.9 }}>
        {message}
      </AppText>
      {/* botões de entrar e de criar conta */}
      <View style={styles.actions}>
        <Button label="Entrar" variant="light" onPress={() => router.push(login)} />
        <Button label="Criar conta" variant="outlineLight" onPress={() => router.push('/cadastro')} />
      </View>
    </BrandGradient>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.xl, padding: spacing.xl, gap: spacing.sm, overflow: 'hidden' },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
});
