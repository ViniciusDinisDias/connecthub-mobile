import { useRouter } from 'expo-router';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Project } from '@/api/types';
import { AppText, AvatarStack, Card, Chip, Icon } from '@/components/ui';
import { fmtDate } from '@/lib/format';
import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';
import { ProjectCover } from './ProjectCover';

/** Card de projeto das listas (".pcard" do site). O card inteiro abre o projeto. */
export const ProjectCard = memo(function ProjectCard({ project }: { project: Project }) {
  const router = useRouter();
  const { colors } = useTheme();
  // junta os nomes dos autores em um texto só: "Ana, João"
  const authors = project.authors.map((a) => a.name).join(', ');

  return (
    <Card
      padded={false}
      // ao tocar no card abre a página do projeto
      onPress={() => router.push(`/projetos/${project.slug}`)}
      accessibilityLabel={`${project.title}, ${project.course}, por ${authors}. ${project.likes} curtidas.`}
    >
      {/* capa do projeto */}
      <ProjectCover project={project} />
      <View style={styles.body}>
        <AppText variant="small" tone="muted">
          {project.year} · {fmtDate(project.createdAt)}
        </AppText>
        <AppText variant="h3" numberOfLines={2}>
          {project.title}
        </AppText>
        {/* subtítulo só aparece se existir */}
        {project.subtitle ? (
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {project.subtitle}
          </AppText>
        ) : null}
        <AppText tone="muted" numberOfLines={3}>
          {project.summary}
        </AppText>
        {/* até 4 tags */}
        {project.tags.length > 0 && (
          <View style={styles.tags}>
            {project.tags.slice(0, 4).map((tag) => (
              <Chip key={tag} label={tag} size="sm" />
            ))}
          </View>
        )}
        {/* rodapé com autores e curtidas */}
        <View style={[styles.foot, { borderTopColor: colors.line }]}>
          <View style={styles.by}>
            <AvatarStack users={project.authors} />
            <AppText variant="small" tone="muted" numberOfLines={1} style={{ flex: 1 }}>
              por <AppText variant="small" style={{ fontWeight: '700' }}>{authors}</AppText>
            </AppText>
          </View>
          <View style={styles.likes}>
            <Icon name="heart" size={16} color={project.liked ? '#e0243f' : colors.muted} filled={project.liked} />
            <AppText variant="label" tone="muted">
              {project.likes}
            </AppText>
          </View>
        </View>
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  body: { padding: spacing.md, gap: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  by: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1 },
  likes: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
