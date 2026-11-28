import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Project } from '@/api/types';
import { ProjectCard } from '@/components/project/ProjectCard';
import { ChipGroup, EmptyState, ErrorState, LoadingState, SCREEN_PADDING, SearchBar, SectionHeader } from '@/components/ui';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useManualRefresh } from '@/hooks/useManualRefresh';
import { useMeta, useProjects } from '@/hooks/queries';
import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';

/**
 * Lista de projetos. Os filtros vivem nos parâmetros da rota (?q=&course=&tag=), como no site:
 * a home abre esta aba já filtrada e o deep link `connecthub://projetos?tag=React` funciona.
 */
// tela da aba Projetos
export default function ProjectsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  // lê os filtros da URL
  const params = useLocalSearchParams<{ q?: string; course?: string; tag?: string }>();
  const course = params.course ?? '';
  const tag = params.tag ?? '';

  // busca digitada + debounce, igual na comunidade
  const [search, setSearch] = useState(params.q ?? '');
  const q = useDebouncedValue(search.trim());
  useEffect(() => {
    if ((params.q ?? '') !== q) router.setParams({ q: q || undefined });
  }, [q, params.q, router]);

  const meta = useMeta();
  // busca os projetos com os filtros
  const projects = useProjects({ q: params.q, course, tag });
  const { refreshing, onRefresh } = useManualRefresh(() => Promise.all([projects.refetch(), meta.refetch()]));
  // se ainda não carregou usa lista vazia
  const list = projects.data ?? [];
  // true se tiver algum filtro ativo
  const hasFilters = !!(params.q || course || tag);

  // cabeçalho com título, busca e filtros
  const header = (
    <View style={styles.header}>
      <SectionHeader eyebrow="Projetos" title="Explore o que os alunos estão criando" count={projects.data?.length} large />
      <SearchBar value={search} onChangeText={setSearch} placeholder="Buscar por título, tecnologia ou autor…" />
      <ChipGroup
        options={meta.data?.courses ?? []}
        value={course}
        allLabel="Todos os cursos"
        onChange={(value) => router.setParams({ course: value || undefined })}
        accessibilityLabel="Filtrar por curso"
      />
      {/* filtro de tags só aparece se tiver tags */}
      {meta.data && meta.data.tags.length > 0 && (
        <ChipGroup
          options={meta.data.tags}
          value={tag}
          toggleable
          onChange={(value) => router.setParams({ tag: value || undefined })}
          accessibilityLabel="Filtrar por tag"
        />
      )}
    </View>
  );

  return (
    // lista de projetos
    <FlatList<Project>
      style={{ backgroundColor: colors.bg }}
      data={list}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <ProjectCard project={item} />}
      ListHeaderComponent={header}
      ItemSeparatorComponent={Separator}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} colors={[colors.brand]} />}
      // lista vazia: carregando, erro ou nenhum projeto
      ListEmptyComponent={
        projects.isPending ? (
          <LoadingState />
        ) : projects.isError ? (
          <ErrorState error={projects.error} onRetry={() => projects.refetch()} />
        ) : (
          <EmptyState
            title="Nenhum projeto encontrado"
            message={hasFilters ? 'Tente outros filtros ou uma busca diferente.' : 'Seja a primeira pessoa a publicar!'}
            actionLabel={hasFilters ? 'Limpar filtros' : undefined}
            // limpar filtros: apaga a busca e os parâmetros da URL
            onAction={() => {
              setSearch('');
              router.setParams({ q: undefined, course: undefined, tag: undefined });
            }}
          />
        )
      }
      // renderiza só 4 itens no começo para abrir mais rápido
      initialNumToRender={4}
      windowSize={7}
    />
  );
}

const Separator = () => <View style={{ height: spacing.md }} />;

const styles = StyleSheet.create({
  content: { paddingHorizontal: SCREEN_PADDING, paddingBottom: spacing.xxxl },
  header: { gap: spacing.sm, marginBottom: spacing.md },
});
