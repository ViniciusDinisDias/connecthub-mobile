import type { Self } from '@/api/types';

// transforma os dados do usuário no formato que o formulário de editar perfil usa
/** Valores iniciais do formulário a partir do usuário (contatos no formato que a pessoa costuma digitar). */
export const profileValues = (u: Self) => ({
  avatar: u.avatar,
  bio: u.bio,
  // lista de habilidades vira texto separado por vírgula
  skills: u.skills.join(', '),
  course: u.course,
  year: u.year,
  // coloco o @ de volta no Instagram e monto o link completo do LinkedIn
  instagram: u.instagram ? `@${u.instagram}` : '',
  linkedin: u.linkedin ? `https://www.linkedin.com/in/${u.linkedin}` : '',
  contactEmail: u.contactEmail,
});
