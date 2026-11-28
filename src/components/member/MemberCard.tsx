import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Member } from '@/api/types';
import { AppText, Avatar, Card, Chip, Icon } from '@/components/ui';
import { hsl, hueOf, plural } from '@/lib/format';
import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';

/** Card de membro (".mcard" do site): faixa colorida pelo nome, avatar, curso, bio e habilidades. */
// memo evita desenhar o card de novo se o membro não mudou (ajuda em listas grandes)
export const MemberCard = memo(function MemberCard({ member }: { member: Member }) {
  const router = useRouter();
  const { colors } = useTheme();
  // cor gerada pelo nome, sempre igual para a mesma pessoa
  const hue = hueOf(member.name);

  return (
    <Card
      padded={false}
      // ao tocar, vai para o perfil do membro
      onPress={() => router.push(`/comunidade/${member.slug}`)}
      accessibilityLabel={`${member.name}, ${member.course}, ${member.year}. Ver perfil.`}
    >
      {/* faixa colorida no topo do card */}
      <LinearGradient
        colors={[hsl(hue, 70, 45), hsl((hue + 40) % 360, 75, 55)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      />
      <View style={styles.avatar}>
        <Avatar user={member} size={64} />
      </View>
      <View style={styles.body}>
        <AppText variant="h3">{member.name}</AppText>
        <AppText variant="small" tone="muted">
          {member.course} · {member.year}
          {member.projectCount !== undefined ? ` · ${plural(member.projectCount, 'projeto', 'projetos')}` : ''}
        </AppText>
        <AppText tone="muted" numberOfLines={2}>
          {member.bio || 'Ainda sem bio.'}
        </AppText>
        {/* mostra no máximo 4 habilidades */}
        {member.skills.length > 0 && (
          <View style={styles.chips}>
            {member.skills.slice(0, 4).map((skill) => (
              <Chip key={skill} label={skill} size="sm" />
            ))}
          </View>
        )}
        <View style={styles.more}>
          <AppText variant="label" tone="brand">
            Ver perfil
          </AppText>
          <Icon name="arrow-right" size={16} color={colors.brand} />
        </View>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  banner: { height: 56 },
  avatar: { marginTop: -32, marginLeft: spacing.md },
  body: { padding: spacing.md, paddingTop: spacing.xs, gap: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
});
