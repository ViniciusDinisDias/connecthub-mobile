// Stack.Screen deixa a tela mudar o título do cabeçalho
import { Stack } from 'expo-router';
import { View } from 'react-native';

import { AppText, Screen } from '@/components/ui';
import { DOCS, type DocKey } from '@/content/legal';
import { spacing } from '@/theme/tokens';

/** Corpo comum das telas Sobre, Privacidade e Termos. */
export function StaticDocScreen({ doc }: { doc: DocKey }) {
  // pega o título e os blocos do documento escolhido
  const { title, blocks } = DOCS[doc];
  return (
    // <> é um Fragment: agrupa elementos sem criar uma View extra
    <>
      <Stack.Screen options={{ title }} />
      <Screen>
        <AppText variant="h1">{title}</AppText>
        {/* um bloco (subtítulo + texto) para cada item */}
        {blocks.map(([heading, text]) => (
          <View key={heading} style={{ gap: spacing.xxs }}>
            <AppText variant="h3">{heading}</AppText>
            <AppText tone="muted">{text}</AppText>
          </View>
        ))}
      </Screen>
    </>
  );
}
