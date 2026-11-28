import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

import { MemberCard } from '@/components/member/MemberCard';
import { AppText, ChipGroup, EmptyState, ErrorState, LoadingState, Screen, SectionHeader } from '@/components/ui';
import { useManualRefresh } from '@/hooks/useManualRefresh';
import { useMembers, useMeta } from '@/hooks/queries';
import { useSession } from '@/providers/SessionProvider';
import { spacing } from '@/theme/tokens';

/** Talentos: filtra membros por habilidade (?skill=). */
// tela de talentos: membros filtrados por habilidade
export default function TalentsScreen() {
  const router = useRouter();
  const { status } = useSession();
  // habilidade escolhida vem da URL (?skill=)
  const { skill = '' } = useLocalSearchParams<{ skill?: string }>();
  const meta = useMeta();
  const members = useMembers({ skill });
  const { refreshing, onRefresh } = useManualRefresh(() => Promise.all([members.refetch(), meta.refetch()]));

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <SectionHeader eyebrow="Talentos" title="Encontre habilidades para o seu próximo projeto" large />
      <AppText tone="muted">
        Filtre por habilidade e convide alguém para colaborar.{' '}
        {/* link de cadastro só para visitantes */}
        {status !== 'signedIn' && (
          <Link href="/cadastro">
            <AppText tone="brand" variant="bodyStrong">
              Cadastre-se
            </AppText>
          </Link>
        )}
        {status !== 'signedIn' && ' para aparecer aqui.'}
      </AppText>
      <ChipGroup
        layout="wrap"
        options={meta.data?.skills ?? []}
        value={skill}
        allLabel="Todas"
        toggleable
        // atualiza o ?skill= da URL ao escolher uma habilidade
        onChange={(value) => router.setParams({ skill: value || undefined })}
        accessibilityLabel="Filtrar por habilidade"
      />
      <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
        {/* carregando, erro, lista de membros ou vazio */}
        {members.isPending ? (
          <LoadingState />
        ) : members.isError ? (
          <ErrorState error={members.error} onRetry={() => members.refetch()} />
        ) : members.data.length ? (
          members.data.map((m) => <MemberCard key={m.id} member={m} />)
        ) : (
          <EmptyState icon="sparkles" title="Ninguém com essa habilidade ainda." />
        )}
      </View>
    </Screen>
  );
}
