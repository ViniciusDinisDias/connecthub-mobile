import { StyleSheet } from 'react-native';

import { AppText, BrandGradient } from '@/components/ui';
import { radius, spacing } from '@/theme/tokens';
import { Logo } from './Logo';

/** Faixa de marca no topo de Entrar/Cadastro (o painel ".auth-art" do site). */
export function AuthHeader() {
  return (
    <BrandGradient style={styles.box}>
      {/* logo branco em cima do degradê */}
      <Logo light size={36} />
      <AppText variant="h3" tone="white" style={{ opacity: 0.95 }}>
        Cada projeto é um convite para conversar.
      </AppText>
    </BrandGradient>
  );
}

// estilo da faixa
const styles = StyleSheet.create({
  box: { borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md },
});

// estilos compartilhados pelas telas de entrar e cadastrar
export const authStyles = StyleSheet.create({
  form: { gap: spacing.lg },
  footer: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 4 },
});
