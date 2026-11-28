// React Query: biblioteca que cuida de buscar dados e guardar em cache
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
// SafeAreaProvider informa o espaço do notch e da barra do sistema
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { isApiError } from '@/api/http';
import { SessionProvider } from './SessionProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from './ToastProvider';

/**
 * Política de cache — mesmos tempos do site (`services/api.js`):
 * listas e detalhes valem 30 s; os metadados (cursos, tags) valem 10 min (definido no hook).
 * Repetimos só falhas de conexão (status 0) e 5xx — nunca erros 4xx, que não mudam se repetidos.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 30 segundos até o dado ser considerado velho
        staleTime: 30_000,
        // 5 minutos até o cache sem uso ser apagado
        gcTime: 5 * 60_000,
        // tenta de novo até 2 vezes, só para falha de conexão ou erro do servidor
        retry: (failureCount, error) =>
          failureCount < 2 && (!isApiError(error) || error.status === 0 || error.status >= 500),
      },
      // ações (salvar, apagar) não repetem sozinhas
      mutations: { retry: false },
    },
  });
}

/** Ao voltar do segundo plano, dados vencidos das telas abertas são atualizados (o "foco de janela" do mobile). */
function useAppStateFocus() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    // avisa o React Query quando o app volta a ficar ativo
    const sub = AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
    // remove o listener quando o componente sai da tela
    return () => sub.remove();
  }, []);
}

/** Ordem importa: tema → área segura → dados → sessão (usa o cache) → avisos (usam o tema). */
export function AppProviders({ children }: { children: ReactNode }) {
  // useState com função cria o QueryClient uma vez só
  const [queryClient] = useState(createQueryClient);
  useAppStateFocus();
  // um provider dentro do outro, cada um dá um recurso para o app inteiro
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <ToastProvider>{children}</ToastProvider>
          </SessionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
