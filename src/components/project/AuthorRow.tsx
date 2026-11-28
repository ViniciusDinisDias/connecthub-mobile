import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Member } from '@/api/types';
import { ContactLinks } from '@/components/member/ContactLinks';
import { AppText, Avatar, Icon } from '@/components/ui';
import { useTheme } from '@/providers/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/** Autor na página do projeto: abre o perfil e mostra os contatos públicos. */
export function AuthorRow({ author }: { author: Member }) {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View style={[styles.box, { borderColor: colors.line, backgroundColor: colors.surface }]}>
      <Pressable
        // toca no autor e abre o perfil dele
        onPress={() => router.push(`/comunidade/${author.slug}`)}
        accessibilityRole="button"
        accessibilityLabel={`Perfil de ${author.name}, ${author.course}`}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.7 }]}
      >
        <Avatar user={author} size={48} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong">{author.name}</AppText>
          <AppText variant="small" tone="muted">
            {author.course} · {author.year}
          </AppText>
        </View>
        <Icon name="chevron-right" size={18} color={colors.muted} />
      </Pressable>
      {/* botões de contato do autor */}
      <ContactLinks user={author} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  main: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
