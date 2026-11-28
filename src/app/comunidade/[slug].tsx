import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ContactLinks } from '@/components/member/ContactLinks';
import { ProjectCard } from '@/components/project/ProjectCard';
import { AppText, Avatar, Button, Chip, EmptyState, ErrorState, Eyebrow, LoadingState, Screen } from '@/components/ui';
import { useManualRefresh } from '@/hooks/useManualRefresh';
import { useMember } from '@/hooks/queries';
import { contactLinks } from '@/lib/contacts';
import { useSession } from '@/providers/SessionProvider';
import { spacing } from '@/theme/tokens';

/** Perfil público de um membro com seus projetos. Para o próprio usuário, mostra "Editar perfil". */
// o [slug] no nome do arquivo vira um parâmetro da rota (ex: /comunidade/ana-souza)
export default function MemberScreen() {
  // pega o slug da URL
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useSession();
  const query = useMember(slug);
  const { refreshing, onRefresh } = useManualRefresh(() => query.refetch());

  // enquanto carrega ou se der erro, mostra a tela de estado
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  // m = membro carregado
  const m = query.data;
  // own = true se o perfil é do próprio usuário logado
  const own = user?.id === m.id;
  const hasContacts = contactLinks(m).length > 0;

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <View style={styles.profile}>
        <Avatar user={m} size={104} />
        <View style={{ alignItems: 'center', gap: spacing.xxs }}>
          <Eyebrow>
            {m.course} · {m.year}
          </Eyebrow>
          <AppText variant="h1" center>
            {m.name}
          </AppText>
          <AppText tone="muted" center>
            {m.bio || 'Este membro ainda não escreveu uma bio.'}
          </AppText>
        </View>
        {/* ao tocar numa habilidade abre a tela de talentos filtrada */}
        {m.skills.length > 0 && (
          <View style={styles.chips}>
            {m.skills.map((skill) => (
              <Chip key={skill} label={skill} onPress={() => router.push({ pathname: '/talentos', params: { skill } })} />
            ))}
          </View>
        )}
        <ContactLinks user={m} labels />
        {/* dica para o próprio usuário adicionar contatos */}
        {own && !hasContacts && (
          <AppText variant="small" tone="muted" center>
            Adicione Instagram, LinkedIn ou e-mail em “Editar perfil” para os colegas entrarem em contato.
          </AppText>
        )}
        {own && <Button label="Editar perfil" variant="ghost" icon="pencil" onPress={() => router.push('/perfil/editar')} />}
      </View>

      <AppText variant="h2" style={{ marginTop: spacing.lg }}>
        Projetos ({m.projects.length})
      </AppText>
      {/* lista de projetos do membro ou mensagem de vazio */}
      {m.projects.length ? (
        m.projects.map((project) => <ProjectCard key={project.id} project={project} />)
      ) : (
        <EmptyState
          icon="rocket"
          title="Nenhum projeto publicado ainda."
          actionLabel={own ? 'Publicar projeto' : undefined}
          onAction={() => router.navigate('/publicar')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
});
