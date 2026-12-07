// anotação: regras do USUÁRIO (aluno). aqui não tem banco nem HTTP, só validação e montagem dos dados.
import { randomUUID } from 'node:crypto';
import { ValidationError } from './errors.js';
import { COURSES, YEARS, clean, splitList, imageIdOf } from './shared.js';

// anotação: regex de e-mail simples: algo + @ + algo + . + pelo menos 2 letras. \s = espaço (não pode).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// anotação: aceita o link do instagram com ou sem https e www. o grupo ( ) captura só o nome do usuário.
const INSTAGRAM_URL = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:[?#].*)?$/i;
// anotação: usuário do instagram: letras, números, ponto e _ (até 30)
const INSTAGRAM_USER = /^[A-Za-z0-9._]{1,30}$/;
// anotação: mesma ideia pro linkedin (linkedin.com/in/usuario). (?:[a-z]{2,3}\.)? aceita "br.linkedin.com"
const LINKEDIN_URL = /^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([A-Za-z0-9_%-]{3,100})\/?(?:[?#].*)?$/i;
const LINKEDIN_USER = /^(?:in\/)?([A-Za-z0-9_%-]{3,100})$/;

/** Aceita "@usuario", "usuario" ou o link do perfil e devolve só o usuário ('' = vazio, null = inválido). */
// anotação: a gente salva só o nome de usuário, e o app monta o link depois. fica tudo padronizado.
export function parseInstagram(value) {
  const text = clean(value).replace(/^@/, '');
  if (!text) return '';
  // anotação: tenta como link primeiro; se não for link, tenta como nome de usuário puro
  const match = INSTAGRAM_URL.exec(text) ?? (INSTAGRAM_USER.test(text) ? [text, text] : null);
  return match ? match[1] : null;
}

/** Aceita o link do perfil, "in/usuario" ou "usuario" e devolve só o identificador ('' = vazio, null = inválido). */
export function parseLinkedin(value) {
  const text = clean(value);
  if (!text) return '';
  const match = LINKEDIN_URL.exec(text) ?? LINKEDIN_USER.exec(text);
  return match ? match[1] : null;
}

// anotação: valida o formulário de CADASTRO.
// junta todos os erros num objeto { campo: mensagem } pra mostrar tudo de uma vez na tela,
// em vez de ir mostrando um erro por vez.
export function parseRegistration(input) {
  const data = {
    // anotação: e-mail sempre em minúsculo, senão "Lucas@x.com" e "lucas@x.com" virariam 2 contas
    name: clean(input.name), email: clean(input.email).toLowerCase(), password: String(input.password ?? ''),
    course: clean(input.course), year: clean(input.year), skills: splitList(input.skills),
  };
  const errors = {};
  if (data.name.length < 2 || data.name.length > 80) errors.name = 'Informe seu nome (2 a 80 caracteres).';
  if (!EMAIL.test(data.email)) errors.email = 'E-mail inválido.';
  if (data.password.length < 8) errors.password = 'A senha precisa ter ao menos 8 caracteres.';
  if (!COURSES.includes(data.course)) errors.course = 'Selecione seu curso.';
  if (!YEARS.includes(data.year)) errors.year = 'Selecione seu ano.';
  // anotação: se o objeto errors tiver alguma chave, deu erro -> lança 400 com os detalhes
  if (Object.keys(errors).length) throw new ValidationError('Verifique os campos.', errors);
  return data;
}

/** Campos de contato e foto são opcionais: se o cliente não os enviar, o valor atual é mantido. */
// anotação: valida a EDIÇÃO DE PERFIL. "current" é o usuário como está salvo agora.
export function parseProfile(input, current = {}) {
  // anotação: keep -> se o campo não veio (undefined), mantém o que já estava salvo.
  // diferença importante: undefined = "não mexe", '' (vazio) = "apaga".
  const keep = (key) => (input[key] === undefined ? current[key] ?? '' : input[key]);
  const instagram = parseInstagram(keep('instagram'));
  const linkedin = parseLinkedin(keep('linkedin'));
  const data = {
    bio: clean(input.bio), skills: splitList(input.skills), course: clean(input.course), year: clean(input.year),
    avatar: clean(keep('avatar')), contactEmail: clean(keep('contactEmail')).toLowerCase(),
    instagram: instagram ?? '', linkedin: linkedin ?? '',
  };
  const errors = {};
  if (data.bio.length > 300) errors.bio = 'A bio pode ter até 300 caracteres.';
  if (!COURSES.includes(data.course)) errors.course = 'Curso inválido.';
  if (!YEARS.includes(data.year)) errors.year = 'Ano inválido.';
  // anotação: null = o parse não reconheceu o formato (ver parseInstagram/parseLinkedin)
  if (instagram === null) errors.instagram = 'Use seu @usuario ou o link do seu perfil.';
  if (linkedin === null) errors.linkedin = 'Use o link do seu perfil (linkedin.com/in/...).';
  if (data.contactEmail && (data.contactEmail.length > 120 || !EMAIL.test(data.contactEmail))) errors.contactEmail = 'E-mail inválido.';
  // anotação: o avatar tem que ser uma imagem enviada pra própria API ("/api/images/<id>"), não um link qualquer
  if (data.avatar && !imageIdOf(data.avatar)) errors.avatar = 'Imagem inválida.';
  if (Object.keys(errors).length) throw new ValidationError('Verifique os campos.', errors);
  return data;
}

// anotação: monta o objeto do usuário novo, com id aleatório (UUID) e os campos opcionais vazios.
// a senha NUNCA é salva, só o hash dela (passwordHash).
export function buildUser({ input, passwordHash, slug }) {
  return {
    id: randomUUID(), slug, name: input.name, email: input.email,
    passwordHash, course: input.course, year: input.year, bio: '', skills: input.skills,
    avatar: '', instagram: '', linkedin: '', contactEmail: '',
    createdAt: new Date().toISOString(),
  };
}

// anotação: "toSelf" = como o próprio aluno vê os seus dados (tira só o hash da senha).
// o truque: desestrutura passwordHash pra fora e o "...user" fica com todo o resto.
export const toSelf = ({ passwordHash, ...user }) => user;
// O e-mail de login nunca é público; "contactEmail" só existe se o aluno optar por divulgá-lo.
// anotação: "toPublicUser" = como OS OUTROS veem o aluno (tira o hash E o e-mail de login).
export const toPublicUser = ({ passwordHash, email, ...user }) => user;
