import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import type { Project } from '@/api/types';
import { AppText, Icon } from '@/components/ui';
import { useToggleLike } from '@/hooks/mutations';
import { useSession } from '@/providers/SessionProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { radius } from '@/theme/tokens';

/**
 * Botão de curtir com "pop" e vibração leve. Visitante é levado ao login e volta para o projeto depois.
 * O estado vem do cache (atualização otimista em `useToggleLike`).
 */
export function LikeButton({ project }: { project: Pick<Project, 'slug' | 'liked' | 'likes'> }) {
  const { colors } = useTheme();
  // status diz se o usuário está logado
  const { status } = useSession();
  const router = useRouter();
  const toast = useToast();
  // mutation que curte/descurte
  const like = useToggleLike();
  // valor animado para o efeito de "pop" no coração
  const [scale] = useState(() => new Animated.Value(1));

  const onPress = () => {
    // quem não está logado vai para o login e depois volta para o projeto
    if (status !== 'signedIn') {
      toast('Entre para curtir projetos.', 'error');
      router.push({ pathname: '/entrar', params: { next: `/projetos/${project.slug}` } });
      return;
    }
    // só anima e vibra quando está curtindo (não quando descurte)
    if (!project.liked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      scale.setValue(0.8);
      Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: true }).start();
    }
    // chama a API; se der erro mostra um aviso
    like.mutate(project.slug, { onError: (err) => toast(err.message, 'error') });
  };

  // coração vermelho quando curtido
  const tint = project.liked ? '#e0243f' : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={project.liked ? 'Descurtir projeto' : 'Curtir projeto'}
      accessibilityState={{ selected: project.liked }}
      accessibilityValue={{ text: `${project.likes} curtidas` }}
      style={({ pressed }) => [
        styles.btn,
        { borderColor: project.liked ? 'rgba(224, 36, 63, 0.45)' : colors.line },
        project.liked && { backgroundColor: 'rgba(224, 36, 63, 0.08)' },
        pressed && { opacity: 0.8 },
      ]}
    >
      {/* o coração fica dentro de uma View animada para crescer e voltar */}
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon name="heart" size={18} color={tint} filled={project.liked} />
      </Animated.View>
      <AppText variant="bodyStrong" style={{ color: tint }}>
        {project.likes}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
