import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/Logo';
import { ProjectCard } from '@/components/project/ProjectCard';
import { AppText, BrandGradient, Button, Card, Chip, courseIcon, ErrorState, Eyebrow, Icon, LoadingState, Screen, SectionHeader } from '@/components/ui';
import { ABOUT, CTA, HEADLINE, LEAD, PILLARS, STEPS } from '@/content/home';
import { useManualRefresh } from '@/hooks/useManualRefresh';
import { useMeta, useProjects } from '@/hooks/queries';
import { hsl } from '@/lib/format';
import { useSession } from '@/providers/SessionProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { brand, radius, spacing } from '@/theme/tokens';

// tela inicial (aba Início)
export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { status } = useSession();
  // busca só os projetos em destaque
  const featured = useProjects({ featured: '1' });
  // busca os cursos para os atalhos
  const meta = useMeta();
  // puxar para atualizar busca as duas coisas de novo
  const { refreshing, onRefresh } = useManualRefresh(() => Promise.all([featured.refetch(), meta.refetch()]));
  // pega só os 3 primeiros destaques
  const top = (featured.data ?? []).slice(0, 3);
  // se ainda não carregou usa lista vazia
  const courses = meta.data?.courses ?? [];

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing} contentStyle={styles.noPad}>
      {/* ——— Hero ——— */}
      <LinearGradient
        colors={[brand.deep, '#18195a', '#3d1a66']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + spacing.lg }]}
      >
        <View style={[styles.glow, styles.glowBlue]} />
        <View style={[styles.glow, styles.glowRed]} />
        <Logo light />
        <View style={{ gap: spacing.sm, marginTop: spacing.xl }}>
          <Eyebrow tone="white">ETEC Camargo Aranha</Eyebrow>
          <AppText variant="display" tone="white">
            {HEADLINE}
          </AppText>
          <AppText tone="white" style={{ opacity: 0.85 }}>
            {LEAD}
          </AppText>
        </View>
        <View style={styles.ctaRow}>
          <Button label="Explorar projetos" onPress={() => router.navigate('/projetos')} />
          <Button label="Conhecer a comunidade" variant="outlineLight" onPress={() => router.navigate('/comunidade')} />
        </View>
        {/* atalhos para os projetos em destaque */}
        {top.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.heroChips}>
            {top.map((p) => (
              <Button
                key={p.id}
                size="sm"
                variant="outlineLight"
                label={`${p.course} · ${p.title}`}
                onPress={() => router.push(`/projetos/${p.slug}`)}
              />
            ))}
          </ScrollView>
        )}
      </LinearGradient>

      <View style={styles.body}>
        {/* ——— Sobre + cursos ——— */}
        <SectionHeader eyebrow="Sobre o ConnectHub" title={ABOUT.title} subtitle={ABOUT.text} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tiles}>
          {/* um card por curso; ao tocar abre os projetos já filtrados */}
          {courses.map((course, i) => (
            <Card
              key={course}
              padded={false}
              style={styles.tile}
              accessibilityLabel={`Ver projetos de ${course}`}
              onPress={() => router.navigate({ pathname: '/projetos', params: { course } })}
            >
              <View style={styles.tileInner}>
                <View style={[styles.tileIcon, { backgroundColor: hsl(222 + i * 32, 70, 50) }]}>
                  <Icon name={courseIcon(course)} size={22} color="#fff" />
                </View>
                <AppText variant="bodyStrong" numberOfLines={2}>
                  {course}
                </AppText>
                <AppText variant="small" tone="brand">
                  Ver projetos
                </AppText>
              </View>
            </Card>
          ))}
        </ScrollView>

        {/* ——— Como funciona ——— */}
        <SectionHeader eyebrow="Como funciona" title="Da ideia à parceria em três passos" />
        <View style={{ gap: spacing.sm }}>
          {/* número do passo + título + texto */}
          {STEPS.map((step, i) => (
            <View key={step.title} style={styles.step}>
              <BrandGradient style={styles.stepNumber}>
                <AppText variant="bodyStrong" tone="white">
                  {i + 1}
                </AppText>
              </BrandGradient>
              <View style={{ flex: 1 }}>
                <AppText variant="h3">{step.title}</AppText>
                <AppText tone="muted">{step.text}</AppText>
              </View>
            </View>
          ))}
        </View>

        {/* ——— Pilares ——— */}
        <SectionHeader eyebrow="Pilares" title="O que você encontra no ConnectHub" />
        <View style={styles.pillars}>
          {PILLARS.map((pillar) => (
            <Card key={pillar.title} style={styles.pillar}>
              <View style={[styles.pillarIcon, { backgroundColor: colors.brandSoft }]}>
                <Icon name={pillar.icon} size={20} color={colors.brand} />
              </View>
              <AppText variant="h3" style={{ marginTop: spacing.xs }}>
                {pillar.title}
              </AppText>
              <AppText variant="small" tone="muted">
                {pillar.text}
              </AppText>
            </Card>
          ))}
        </View>

        {/* ——— Destaques ——— */}
        <SectionHeader eyebrow="Em destaque" title="Projetos que estão chamando atenção" />
        {/* carregando, erro ou a lista de destaques */}
        {featured.isPending ? (
          <LoadingState />
        ) : featured.isError && !featured.data ? (
          <ErrorState error={featured.error} onRetry={() => featured.refetch()} />
        ) : (
          top.map((project) => <ProjectCard key={project.id} project={project} />)
        )}
        <Button label="Explorar todos os projetos" variant="ghost" fullWidth onPress={() => router.navigate('/projetos')} />
        <AppText variant="small" tone="muted" center>
          Projetos de demonstração para apresentar a plataforma.
        </AppText>

        {/* ——— Chamada final ——— */}
        <BrandGradient style={styles.band}>
          <AppText variant="h2" tone="white">
            {CTA.title}
          </AppText>
          <AppText tone="white" style={{ opacity: 0.9 }}>
            {CTA.text}
          </AppText>
          <View style={styles.ctaRow}>
            {/* logado vê "Publicar", visitante vê "Criar conta" */}
            {status === 'signedIn' ? (
              <Button label="Publicar projeto" variant="light" onPress={() => router.navigate('/publicar')} />
            ) : (
              <Button label="Criar minha conta" variant="light" onPress={() => router.push('/cadastro')} />
            )}
            <Button label="Ver talentos" variant="outlineLight" onPress={() => router.push('/talentos')} />
          </View>
        </BrandGradient>

        {/* ——— Rodapé ——— */}
        <View style={styles.footer}>
          <Chip label="Sobre" onPress={() => router.push('/sobre')} />
          <Chip label="Privacidade" onPress={() => router.push('/privacidade')} />
          <Chip label="Termos" onPress={() => router.push('/termos')} />
        </View>
        <AppText variant="small" tone="muted" center>
          ConnectHub · ETEC Camargo Aranha
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  noPad: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
  hero: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, overflow: 'hidden' },
  glow: { position: 'absolute', width: 280, height: 280, borderRadius: 140, opacity: 0.35 },
  glowBlue: { backgroundColor: brand.blue, top: -80, right: -100 },
  glowRed: { backgroundColor: brand.red, bottom: -140, left: -120, opacity: 0.25 },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  heroChips: { gap: spacing.xs, marginTop: spacing.lg },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, gap: spacing.lg },
  tiles: { gap: spacing.sm, paddingRight: spacing.lg },
  tile: { width: 150 },
  tileInner: { padding: spacing.md, gap: 6, minHeight: 140 },
  tileIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  step: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  stepNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  pillars: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pillar: { width: '48%', flexGrow: 1 },
  pillarIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  band: { borderRadius: radius.xl, padding: spacing.xl, gap: spacing.sm, marginTop: spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs, marginTop: spacing.md },
});
