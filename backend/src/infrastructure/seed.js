import { randomUUID } from 'node:crypto';
import { passwordHasher } from './passwordHasher.js';
import { slugify } from '../domain/shared.js';

/** Dados de demonstração (só se o banco estiver vazio). Senha de todos: connecthub123 */
// anotação: "seed" = semente. coloca alunos e projetos de exemplo pra API não começar vazia.
// muito útil pra apresentar e pros testes. login de exemplo: lucas@exemplo.com / connecthub123
export async function seedDemo({ users, projects }) {
  // anotação: se já tem usuário, não faz nada (pra não duplicar os dados toda vez que liga o servidor)
  if ((await users.count()) > 0) return false;
  // anotação: faz o hash só uma vez e usa pra todos (o scrypt é lento, fazer 7 vezes ia demorar à toa)
  const passwordHash = passwordHasher.hash('connecthub123');
  // anotação: "mk" (make) = atalho pra criar um aluno. o e-mail é o primeiro nome + @exemplo.com
  // ex.: "Lucas Almeida" -> slug "lucas-almeida" -> split('-')[0] = "lucas" -> lucas@exemplo.com
  const mk = (name, course, year, bio, skills) => ({
    id: randomUUID(), slug: slugify(name), name, email: `${slugify(name).split('-')[0]}@exemplo.com`,
    passwordHash, course, year, bio, skills, avatar: '', instagram: '', linkedin: '', contactEmail: '', createdAt: '2026-05-10T12:00:00.000Z',
  });
  // anotação: desestruturação de array -> cada variável recebe um aluno, na ordem da lista
  const [lucas, beatriz, mariana, rafael, joao, ana, camila] = [
    mk('Lucas Almeida', 'Desenvolvimento de Sistemas', '3º ano', 'Apaixonado por interfaces e por resolver problemas reais da escola.', ['React', 'JavaScript', 'Banco de Dados']),
    mk('Beatriz Santos', 'Desenvolvimento de Sistemas', '3º ano', 'Back-end, APIs e organização de dados.', ['Node.js', 'Banco de Dados', 'UX']),
    mk('Mariana Costa', 'Marketing', '2º ano', 'Gosto de contar histórias através de campanhas.', ['Design Gráfico', 'Redes Sociais', 'Publicidade']),
    mk('Rafael Oliveira', 'Marketing', '2º ano', 'Pesquisa de público e planejamento de mídia.', ['Pesquisa', 'Marketing Digital', 'Redação']),
    mk('João Pereira', 'Gastronomia', '2º ano', 'Cozinha regional brasileira com técnica e afeto.', ['Cozinha Regional', 'Ficha Técnica', 'Confeitaria']),
    mk('Ana Souza', 'Gastronomia', '2º ano', 'Custos, empreendedorismo e sabores do Brasil.', ['Custos', 'Empreendedorismo', 'Cozinha Regional']),
    mk('Camila Ferreira', 'Eventos', '3º ano', 'Produção cultural e cerimonial.', ['Produção Cultural', 'Cerimonial', 'Logística']),
  ];
  // anotação: for...of com await = salva um de cada vez, em ordem
  for (const u of [lucas, beatriz, mariana, rafael, joao, ana, camila]) await users.add(u);
  // anotação: atalho pra criar projeto. os autores entram como objetos e viram só a lista de ids (authorIds).
  // datas fixas pra ordem dos projetos ser sempre a mesma (os testes dependem disso).
  const project = (slug, title, subtitle, summary, course, year, tags, authors, hue, createdAt, featured, description) =>
    ({ id: randomUUID(), slug, title, subtitle, summary, description, course, year, tags, link: '', image: '', authorIds: authors.map((a) => a.id), likes: [], featured, hue, createdAt });
  // anotação: 4 projetos, um de cada curso. os 3 primeiros são destaque (featured = true).
  const list = [
    project('agenda-etec', 'Agenda ETEC', 'Organização escolar em um só lugar', 'Sistema web para alunos acompanharem provas, entregas e avisos das turmas, com lembretes automáticos.', 'Desenvolvimento de Sistemas', '3º ano', ['Tecnologia', 'Inovação', 'React', 'JavaScript', 'Banco de Dados'], [lucas, beatriz], 230, '2026-09-18T12:00:00.000Z', true, 'A Agenda ETEC nasceu da dificuldade de acompanhar prazos em vários grupos de mensagens. O sistema centraliza provas, trabalhos e avisos por turma e envia lembretes automáticos.\n\nO projeto foi desenvolvido em React com API própria e banco de dados relacional.'),
    project('campanha-orbit', 'Campanha Energia Jovem', 'Lançamento fictício de bebida para o público universitário', 'Campanha publicitária completa com pesquisa de público, identidade visual, peças impressas e plano para redes sociais.', 'Marketing', '2º ano', ['Comunicação', 'Design', 'Publicidade', 'Marketing Digital', 'Design Gráfico'], [mariana, rafael], 330, '2026-08-30T12:00:00.000Z', true, 'Da pesquisa de público ao plano de redes sociais, a equipe construiu uma campanha completa para uma marca fictícia de bebida energética.'),
    project('sabores-do-brasil', 'Sabores do Brasil', 'Menu degustação com ingredientes regionais', 'Releitura de pratos tradicionais de cinco regiões do país, com fichas técnicas e cálculo de custo por porção.', 'Gastronomia', '2º ano', ['Alimentação', 'Empreendedorismo', 'Gastronomia', 'Engenharia de Alimentos'], [joao, ana], 280, '2026-06-25T12:00:00.000Z', true, 'Cada prato representa uma região do Brasil e conta com ficha técnica, rendimento e custo por porção.'),
    project('noite-cultural', 'Noite Cultural Camargo Aranha', 'Um evento aberto à comunidade', 'Planejamento e produção de uma noite com apresentações artísticas, praça de alimentação e exposição de projetos dos alunos.', 'Eventos', '3º ano', ['Cultura', 'Produção', 'Comunidade'], [camila], 350, '2026-05-20T12:00:00.000Z', false, 'Cronograma, orçamento, captação de apoiadores e roteiro do evento.'),
  ];
  for (const p of list) await projects.add(p);
  // anotação: true = "criei os dados" (o main.js usa isso pra mostrar a mensagem no terminal)
  return true;
}
