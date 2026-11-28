import { useLocalSearchParams, useRouter } from 'expo-router';
// expo-web-browser abre links num navegador dentro do app
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';

import { AuthorRow } from '@/components/project/AuthorRow';
import { LikeButton } from '@/components/project/LikeButton';
import { ProjectCover } from '@/components/project/ProjectCover';
import { AppText, Button, Chip, ErrorState, Eyebrow, LoadingState, Screen } from '@/components/ui';
import { useDeleteProject } from '@/hooks/mutations';
import { useManualRefresh } from '@/hooks/useManualRefresh';
import { useProject } from '@/hooks/queries';
import { confirmDestructive } from '@/lib/confirm';
import { safeHttpUrl } from '@/lib/contacts';
import { fmtDate } from '@/lib/format';
import { useSession } from '@/providers/SessionProvider';
import { useToast } from '@/providers/ToastProvider';
import { spacing } from '@/theme/tokens';

// tela de detalhe de um projeto
export default function ProjectDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useSession();
  const query = useProject(slug);
  const remove = useDeleteProject();
  const { refreshing, onRefresh } = useManualRefresh(() => query.refetch());

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  // p = projeto carregado
  const p = query.data;
  // mine = o usuário logado é um dos autores
  const mine = !!user && p.authors.some((a) => a.id === user.id);
  // só aceita link http/https por segurança
  const link = safeHttpUrl(p.link);

  // pergunta antes de excluir; se confirmar, apaga e volta
  const confirmDelete = () =>
    confirmDestructive({
      title: 'Excluir projeto',
      message: 'Excluir este projeto definitivamente? Esta ação não pode ser desfeita.',
      confirmLabel: 'Excluir',
      onConfirm: () =>
        remove.mutate(p.slug, {
          onSuccess: () => {
            toast('Projeto excluído.');
            // se abriu o projeto direto pelo link não tem tela para voltar, então vai para a lista
            if (router.canGoBack()) router.back();
            else router.replace('/projetos');
          },
          onError: (err) => toast(err.message, 'error'),
        }),
    });

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <ProjectCover project={p} big />

      <View style={{ gap: spacing.xs }}>
        <Eyebrow>
          {p.course} · {p.year}
        </Eyebrow>
        <AppText variant="h1">{p.title}</AppText>
        {p.subtitle ? (
          <AppText variant="h3" tone="muted" style={{ fontWeight: '500' }}>
            {p.subtitle}
          </AppText>
        ) : null}
        <AppText variant="small" tone="muted">
          Publicado em {fmtDate(p.createdAt)}
        </AppText>
      </View>

      {/* tocar numa tag abre a lista de projetos com essa tag */}
      {p.tags.length > 0 && (
        <View style={styles.tags}>
          {p.tags.map((tag) => (
            <Chip key={tag} label={tag} onPress={() => router.navigate({ pathname: '/projetos', params: { tag } })} />
          ))}
        </View>
      )}

      <AppText variant="bodyStrong">{p.summary}</AppText>
      {p.description ? (
        <AppText tone="muted" selectable>
          {p.description}
        </AppText>
      ) : null}

      {/* curtir e abrir o link do projeto */}
      <View style={styles.actions}>
        <LikeButton project={p} />
        {link ? <Button label="Abrir projeto" icon="external" onPress={() => WebBrowser.openBrowserAsync(link)} /> : null}
      </View>
      {/* editar e excluir só para os autores */}
      {mine && (
        <View style={styles.actions}>
          <Button label="Editar" variant="ghost" size="sm" icon="pencil" onPress={() => router.push(`/projetos/${p.slug}/editar`)} />
          <Button label="Excluir" variant="danger" size="sm" icon="trash" loading={remove.isPending} onPress={confirmDelete} />
        </View>
      )}

      <AppText variant="h2" style={{ marginTop: spacing.md }}>
        {p.authors.length > 1 ? 'Autores' : 'Autor(a)'}
      </AppText>
      {/* um cartão para cada autor */}
      {p.authors.map((author) => (
        <AuthorRow key={author.id} author={author} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
});
