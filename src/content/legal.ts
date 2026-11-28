/** Páginas institucionais — mesmo texto do site (`pages/static.js`), adaptado onde cita a interface. */

// cada página tem um título e blocos de [subtítulo, texto]
export interface StaticDoc {
  title: string;
  blocks: [heading: string, text: string][];
}

// textos das páginas Sobre, Privacidade e Termos
export const DOCS = {
  sobre: {
    title: 'Sobre o projeto',
    blocks: [
      [
        'O que é',
        'O ConnectHub é uma plataforma de divulgação de projetos e conexão entre alunos da ETEC Camargo Aranha, reunindo estudantes de Nutrição, Gastronomia, Desenvolvimento de Sistemas, Marketing e Eventos.',
      ],
      [
        'Nossa proposta',
        'Dar visibilidade a trabalhos acadêmicos, aproximar pessoas de cursos diferentes e transformar ideias em oportunidades reais de colaboração.',
      ],
    ],
  },
  privacidade: {
    title: 'Política de Privacidade',
    blocks: [
      [
        'Fotos e contatos',
        'Foto de perfil, foto do projeto, Instagram, LinkedIn e e-mail de contato são opcionais e ficam visíveis para qualquer visitante, no seu perfil e nos seus projetos. O e-mail usado para entrar na conta nunca é exibido. Você pode alterar ou remover essas informações a qualquer momento em “Editar perfil” e “Editar projeto”. Alunos menores de idade devem divulgar contatos apenas com ciência dos responsáveis.',
      ],
      [
        'Dados coletados',
        'Coletamos nome, e-mail, curso, ano e as informações de perfil e projetos que você decidir publicar. O e-mail não é exibido publicamente.',
      ],
      [
        'Uso e proteção',
        'Os dados são usados apenas para o funcionamento da plataforma. Senhas são armazenadas com hash e nunca em texto puro. No aplicativo, o acesso à sua conta fica guardado no armazenamento seguro do aparelho (Keychain no iPhone, Keystore no Android).',
      ],
      [
        'Fotos do aparelho',
        'O aplicativo só acessa a galeria quando você escolhe uma foto de perfil ou de projeto. A imagem é recortada e reduzida no próprio aparelho antes do envio.',
      ],
      [
        'Seus direitos',
        'Você pode editar seu perfil e excluir seus projetos a qualquer momento. Para outras solicitações, procure a coordenação do projeto.',
      ],
    ],
  },
  termos: {
    title: 'Termos de Uso',
    blocks: [
      [
        'Uso da plataforma',
        'O ConnectHub destina-se a alunos da ETEC Camargo Aranha. Publique apenas conteúdo de sua autoria ou que você tenha autorização para divulgar.',
      ],
      ['Conduta', 'Seja respeitoso. Conteúdos ofensivos, discriminatórios ou ilegais poderão ser removidos pela coordenação.'],
      [
        'Responsabilidade',
        'Cada autor é responsável pelo conteúdo que publica. A plataforma pode ser atualizada a qualquer momento.',
      ],
    ],
  },
// satisfies confere o formato sem perder os nomes das chaves
} satisfies Record<string, StaticDoc>;

// tipo com as chaves: "sobre" | "privacidade" | "termos"
export type DocKey = keyof typeof DOCS;
