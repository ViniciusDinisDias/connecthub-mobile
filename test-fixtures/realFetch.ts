/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Instala o fetch HTTP real (undici) no lugar do mock do preset React Native.
 * Importe ANTES de qualquer módulo que use `fetch` (usado só pelo teste de contrato).
 */
const perf = globalThis.performance as unknown as { markResourceTiming?: () => void };
// O `performance` do preset RN não tem esta função, que o undici lê ao carregar (só para métricas).
perf.markResourceTiming ??= () => {};

// undici é o fetch de verdade do Node
const { fetch } = require('undici') as typeof import('undici');
globalThis.fetch = fetch as unknown as typeof globalThis.fetch;
