// este é o layout raiz: envolve todas as telas do app
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppProviders } from '@/providers/AppProviders';
import { useSession } from '@/providers/SessionProvider';
import { useTheme } from '@/providers/ThemeProvider';

// A splash nativa fica na tela até a sessão salva ser lida (evita "piscar" a tela de visitante).
SplashScreen.preventAutoHideAsync().catch(() => {});

/** Deep link direto para um projeto ganha as abas como destino do "voltar". */
export const unstable_settings = { anchor: '(tabs)' };

// export default = componente que o Expo Router usa como layout
export default function RootLayout() {
  return (
    // providers dão tema, sessão, cache e avisos para o app inteiro
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  const { status } = useSession();
  const { colors, scheme } = useTheme();

  // quando a sessão termina de carregar, esconde a splash
  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync().catch(() => {});
  }, [status]);

  // enquanto carrega não desenha nada (a splash continua na tela)
  if (status === 'loading') return null;

  return (
    <>
      {/* cor dos ícones da barra de status de acordo com o tema */}
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {/* Stack = navegação em pilha, uma tela por cima da outra */}
      <Stack
        screenOptions={{
          // iOS 26+: cabeçalho sólido na cor do tema em vez do "vidro" transparente padrão do SDK 58.
          headerTransparent: false,
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTintColor: colors.brand,
          headerTitleStyle: { color: colors.ink, fontWeight: '700' },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        {/* cada Stack.Screen configura o título de uma rota */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Início' }} />
        <Stack.Screen name="projetos/[slug]/index" options={{ title: 'Projeto' }} />
        <Stack.Screen name="comunidade/[slug]" options={{ title: 'Perfil' }} />
        <Stack.Screen name="talentos" options={{ title: 'Talentos' }} />
        <Stack.Screen name="entrar" options={{ title: 'Entrar' }} />
        <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
        <Stack.Screen name="sobre" options={{ title: 'Sobre' }} />
        <Stack.Screen name="privacidade" options={{ title: 'Privacidade' }} />
        <Stack.Screen name="termos" options={{ title: 'Termos' }} />

        {/* Só com login. Sem sessão, o deep link cai no login. */}
        <Stack.Protected guard={status === 'signedIn'} redirectTo="/entrar">
          <Stack.Screen name="projetos/[slug]/editar" options={{ title: 'Editar projeto' }} />
          <Stack.Screen name="perfil/editar" options={{ title: 'Editar perfil' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
