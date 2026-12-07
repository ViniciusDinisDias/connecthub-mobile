// anotação: "persistência" = onde os dados ficam guardados.
// tem 2 versões com as MESMAS funções (mesma "interface"): memória e PostgreSQL.
// o resto do sistema não sabe qual está usando. isso é o padrão Repository / Adapter.
import { createMemoryPersistence } from './memory/repositories.js';
import { createPostgresPersistence } from './postgres/repositories.js';

/** Escolhe o adaptador de persistência: Postgres quando há DATABASE_URL, memória caso contrário. */
export const createPersistence = (databaseUrl) => (databaseUrl ? createPostgresPersistence(databaseUrl) : createMemoryPersistence());
