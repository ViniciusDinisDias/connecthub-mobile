import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from '@/api/connecthub';
import { isApiError, setAuthToken, setUnauthorizedHandler } from '@/api/http';
import type { Self, Session } from '@/api/types';
import { secure, STORAGE_KEYS } from '@/lib/storage';

// os três estados possíveis da sessão
export type SessionStatus = 'loading' | 'signedIn' | 'signedOut';

// o que o contexto da sessão entrega para as telas
interface SessionContextValue {
  status: SessionStatus;
  user: Self | null;
  /** Grava token + usuário após login/cadastro. */
  signIn: (session: Session) => Promise<void>;
  signOut: () => Promise<void>;
  /** Atualiza o usuário em memória e no armazenamento (após editar o perfil). */
  setUser: (user: Self) => void;
}

// cria o contexto, começa vazio (null)
const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Sessão do usuário (equivalente a `services/session.js` do site, com melhorias para mobile):
 *
 * - Token e cópia do usuário ficam no SecureStore (Keychain/Keystore), não em texto puro.
 * - Ao abrir o app, a cópia local libera a interface na hora; `/auth/me` confirma em segundo plano.
 * - Sem internet o usuário continua logado; a sessão só cai se a API responder 401.
 * - Login/logout reiniciam o cache de dados (o campo "curtido por mim" depende de quem está logado).
 *
 * Enquanto `status === 'loading'` o layout raiz mantém a splash screen e não monta as telas,
 * então nenhuma consulta sai antes de o token salvo ser lido.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // começa carregando até ler o token salvo
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUserState] = useState<Self | null>(null);

  // logout: limpa o token, o usuário, o armazenamento e o cache
  const signOut = useCallback(async () => {
    setAuthToken(null);
    setUserState(null);
    setStatus('signedOut');
    await Promise.all([secure.remove(STORAGE_KEYS.token), secure.remove(STORAGE_KEYS.user)]).catch(() => {});
    await queryClient.resetQueries();
  }, [queryClient]);

  // Token expirado ou revogado em qualquer requisição → encerra a sessão local.
  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(() => {});
  }, [signOut]);

  // roda uma vez quando o app abre
  useEffect(() => {
    // alive evita atualizar o estado se o componente já foi desmontado
    let alive = true;
    (async () => {
      // lê o token e o usuário salvos ao mesmo tempo
      const [token, cached] = await Promise.all([secure.get(STORAGE_KEYS.token), secure.get(STORAGE_KEYS.user)]).catch(
        () => [null, null] as const,
      );
      if (!alive) return;
      // sem token = não está logado
      if (!token) return setStatus('signedOut');

      setAuthToken(token);
      // se tiver usuário salvo, já mostra o app logado
      const cachedUser = parseUser(cached);
      if (cachedUser) {
        setUserState(cachedUser);
        setStatus('signedIn');
      }
      try {
        // confirma com a API se o token ainda vale e pega os dados atualizados
        const fresh = await api.me();
        if (!alive) return;
        setUserState(fresh);
        setStatus('signedIn');
        secure.set(STORAGE_KEYS.user, JSON.stringify(fresh)).catch(() => {});
      } catch (err) {
        if (!alive) return;
        if (isApiError(err) && err.status === 401) return; // o handler de 401 já encerrou a sessão
        if (!cachedUser) {
          // Offline e sem cópia local: segue como visitante nesta abertura, sem apagar o token salvo.
          setAuthToken(null);
          setStatus('signedOut');
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // login: guarda token e usuário na memória e no SecureStore
  const signIn = useCallback(
    async ({ token, user: next }: Session) => {
      setAuthToken(token);
      setUserState(next);
      setStatus('signedIn');
      await Promise.all([secure.set(STORAGE_KEYS.token, token), secure.set(STORAGE_KEYS.user, JSON.stringify(next))]).catch(
        () => {},
      );
      // reseta o cache porque os dados mudam de acordo com quem está logado
      await queryClient.resetQueries();
    },
    [queryClient],
  );

  // atualiza só os dados do usuário (depois de editar o perfil)
  const setUser = useCallback((next: Self) => {
    setUserState(next);
    secure.set(STORAGE_KEYS.user, JSON.stringify(next)).catch(() => {});
  }, []);

  // useMemo evita recriar o objeto a cada render
  const value = useMemo(() => ({ status, user, signIn, signOut, setUser }), [status, user, signIn, signOut, setUser]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

/** Lê a cópia local do usuário, descartando conteúdo corrompido. */
export function parseUser(raw: string | null): Self | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Self | null;
    // confere se o objeto tem id e nome, senão considera inválido
    return value && typeof value.id === 'string' && typeof value.name === 'string' ? value : null;
  } catch {
    return null;
  }
}

// hook para as telas usarem a sessão: const { user } = useSession()
export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  // se usar fora do provider dá erro, para avisar o programador
  if (!ctx) throw new Error('useSession precisa estar dentro de <SessionProvider>.');
  return ctx;
}
