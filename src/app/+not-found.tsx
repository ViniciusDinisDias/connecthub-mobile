import { Stack, useRouter } from 'expo-router';

import { EmptyState, Screen } from '@/components/ui';

// tela que aparece quando a rota não existe
export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ title: 'Página não encontrada' }} />
      <Screen>
        <EmptyState
          icon="search"
          title="Não encontramos esta página."
          message="O link pode estar errado ou o conteúdo foi removido."
          actionLabel="Voltar ao início"
          // replace troca a tela atual em vez de empilhar uma nova
          onAction={() => router.replace('/')}
        />
      </Screen>
    </>
  );
}
