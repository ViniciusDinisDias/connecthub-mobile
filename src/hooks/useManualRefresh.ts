import { useCallback, useState } from 'react';

/**
 * Estado do "puxar para atualizar". Separado de `isRefetching` do React Query para o spinner
 * só aparecer quando o usuário puxou — não em cada atualização automática em segundo plano.
 */
export function useManualRefresh(refetch: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    // liga o spinner, busca os dados de novo e desliga no final
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);
  return { refreshing, onRefresh };
}
