import type { IconName } from '@/components/ui/Icon';

/** Textos da página inicial — os mesmos do site (`pages/home.js`). */

// título principal da home
export const HEADLINE = 'Grandes ideias começam quando pessoas se conectam.';

// texto de apresentação
export const LEAD =
  'O ConnectHub reúne os projetos dos alunos da ETEC Camargo Aranha em um só lugar. Descubra ideias, conheça talentos de outros cursos e encontre pessoas para construir o próximo grande projeto.';

// seção "sobre"
export const ABOUT = {
  title: 'Cada curso faz coisas incríveis. Quase ninguém vê.',
  text: 'Projetos ficam presos na sala de aula e as pessoas certas nunca se encontram. O ConnectHub dá visibilidade ao que os alunos criam e aproxima quem pode colaborar.',
};

// passos de como funciona
export const STEPS: { title: string; text: string }[] = [
  { title: 'Publique', text: 'Mostre seu projeto em minutos, com resumo, tags e link do material.' },
  { title: 'Seja descoberto', text: 'Colegas de todos os cursos encontram sua ideia e curtem o que viram.' },
  { title: 'Conecte-se', text: 'Encontre quem tem a habilidade que falta e comece o próximo projeto junto.' },
];

// cards com ícone, título e texto
export const PILLARS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'users', title: 'Comunidade', text: 'Conheça estudantes de diferentes cursos e descubra pessoas com interesses em comum.' },
  { icon: 'network', title: 'Networking', text: 'Construa conexões, troque experiências e encontre possíveis parceiros para novos projetos.' },
  { icon: 'rocket', title: 'Projetos', text: 'Explore trabalhos acadêmicos, ideias inovadoras e soluções desenvolvidas pelos alunos.' },
  { icon: 'trophy', title: 'Reconhecimento', text: 'Dê visibilidade às suas ideias, compartilhe suas conquistas e mostre o que você sabe fazer.' },
  { icon: 'sparkles', title: 'Talentos', text: 'Descubra habilidades, encontre colaboradores e apresente suas competências à comunidade.' },
  { icon: 'sprout', title: 'Oportunidades', text: 'Encontre pessoas, conhecimentos e possibilidades para desenvolver novas iniciativas.' },
];

// chamada final para a pessoa se cadastrar
export const CTA = {
  title: 'Sua próxima conexão pode transformar uma ideia em realidade.',
  text: 'Compartilhe o que você cria, conheça outros talentos e faça parte de uma comunidade que cresce junto.',
};
