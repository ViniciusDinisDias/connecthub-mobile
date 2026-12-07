import { toPublicUser } from '../domain/user.js';

/**
 * Monta a representação pública de projetos (autores, likes, "curtido por mim") com uma única busca de usuários.
 * Em listas ("brief") a descrição longa é omitida: só a página do projeto precisa dela.
 */
// anotação: "hydrate" (hidratar) = pegar o projeto "seco" do banco (só com os ids dos autores)
// e completar com o que a tela precisa: nome/foto dos autores, total de curtidas e se EU curti.
// o jeito ruim seria buscar o autor de cada projeto um por um (problema do "N+1 consultas").
// aqui junta todos os ids e busca todo mundo de uma vez só.
export function createProjectViewer({ users }) {
  return async function hydrate(list, viewerId, { brief = false } = {}) {
    // anotação: todos os ids de autores de todos os projetos, sem repetir
    const ids = [...new Set(list.flatMap((p) => p.authorIds))];
    // anotação: Map de id -> usuário, pra achar rápido depois (byId.get(id))
    const byId = new Map((await users.findByIds(ids)).map((u) => [u.id, u]));
    // anotação: tira authorIds e description do objeto e monta a versão "pública"
    return list.map(({ authorIds, description, ...p }) => ({
      ...p,
      // anotação: truque do spread: se for brief, espalha {} (não adiciona nada); senão adiciona a description
      ...(brief ? {} : { description }),
      // anotação: o banco guarda a LISTA de quem curtiu, mas pra fora só mostra o número
      likes: p.likes.length,
      // anotação: !! transforma em true/false. só fica true se tem alguém logado e ele está na lista
      liked: !!viewerId && p.likes.includes(viewerId),
      // anotação: filter(Boolean) tira autores que não existem mais (ex.: conta apagada)
      authors: authorIds.map((id) => byId.get(id)).filter(Boolean).map(toPublicUser),
    }));
  };
}
