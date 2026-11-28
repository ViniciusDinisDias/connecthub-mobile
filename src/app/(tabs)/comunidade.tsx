import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Member } from '@/api/types';
import { MemberCard } from '@/components/member/MemberCard';
import { AppText, Card, ChipGroup, EmptyState, ErrorState, Icon, LoadingState, SCREEN_PADDING, SearchBar, SectionHeader } from '@/components/ui';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useManualRefresh } from '@/hooks/useManualRefresh';
import { useMembers, useMeta } from '@/hooks/queries';
import { useTheme } from '@/providers/ThemeProvider';
import { spacing } from '@/theme/tokens';

/** Comunidade: busca por nome/curso/habilidade e filtro por curso (?q=&course=). */
// tela da aba Comunidade
export default function CommunityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  // os filtros ficam nos parâmetros da URL
  const params = useLocalSearchParams<{ q?: string; course?: string }>();
  const course = params.course ?? '';

  // texto digitado na busca
  const [search, setSearch] = useState(params.q ?? '');
  // valor da busca atrasado para não buscar a cada letra
  const q = useDebouncedValue(search.trim());
  // quando a busca muda, atualiza o ?q= da URL
  useEffect(() => {
    if ((params.q ?? '') !== q) router.setParams({ q: q || undefined });
  }, [q, params.q, router]);

  const meta = useMeta();
  // busca os membros com os filtros atuais
  const members = useMembers({ q: params.q, course });
  const { refreshing, onRefresh } = useManualRefresh(() => members.refetch());

  // cabeçalho da lista: título, atalho de talentos, busca e filtro de curso
  const header = (
    <View style={styles.header}>
      <SectionHeader eyebrow="Comunidade" title="Conheça quem faz o ConnectHub acontecer" count={members.data?.length} large />
      <Card onPress={() => router.push('/talentos')} accessibilityLabel="Encontrar talentos por habilidade">
        <View style={styles.talents}>
          <Icon name="sparkles" size={22} color={colors.brand} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong">Talentos</AppText>
            <AppText variant="small" tone="muted">
              Encontre habilidades para o seu próximo projeto
            </AppText>
          </View>
          <Icon name="chevron-right" size={18} color={colors.muted} />
        </View>
      </Card>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Buscar por nome, curso ou habilidade…" />
      <ChipGroup
        options={meta.data?.courses ?? []}
        value={course}
        allLabel="Todos os cursos"
        // ao escolher um curso, atualiza o ?course= da URL
        onChange={(value) => router.setParams({ course: value || undefined })}
        accessibilityLabel="Filtrar por curso"
      />
    </View>
  );

  return (
    // FlatList desenha só os itens visíveis, melhor que ScrollView para listas grandes
    <FlatList<Member>
      style={{ backgroundColor: colors.bg }}
      data={members.data ?? []}
      // chave única de cada item
      keyExtractor={(m) => m.id}
      // como desenhar cada membro
      renderItem={({ item }) => <MemberCard member={item} />}
      ListHeaderComponent={header}
      ItemSeparatorComponent={Separator}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} colors={[colors.brand]} />}
      // o que mostrar quando a lista está vazia: carregando, erro ou nada encontrado
      ListEmptyComponent={
        members.isPending ? (
          <LoadingState />
        ) : members.isError ? (
          <ErrorState error={members.error} onRetry={() => members.refetch()} />
        ) : (
          <EmptyState icon="users" title="Ninguém encontrado" message="Tente outro nome, curso ou habilidade." />
        )
      }
    />
  );
}

// espaço entre os cards
const Separator = () => <View style={{ height: spacing.md }} />;

const styles = StyleSheet.create({
  content: { paddingHorizontal: SCREEN_PADDING, paddingBottom: spacing.xxxl },
  header: { gap: spacing.sm, marginBottom: spacing.md },
  talents: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
