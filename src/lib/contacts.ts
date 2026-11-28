import type { IconName } from '@/components/ui/Icon';

// formato de cada link de contato que aparece na tela
export interface ContactLink {
  kind: 'instagram' | 'linkedin' | 'mail';
  label: string;
  url: string;
  icon: IconName;
}

// qualquer objeto que tenha esses campos serve (membro ou usuário logado)
interface Contactable {
  instagram?: string;
  linkedin?: string;
  contactEmail?: string;
}

/**
 * Links de contato públicos de um membro. Só aparece o que a pessoa escolheu divulgar.
 * A API guarda apenas o usuário (Instagram) e o identificador (LinkedIn); o link é montado aqui.
 */
export function contactLinks(user: Contactable): ContactLink[] {
  // começo com a lista vazia e vou adicionando o que existir
  const links: ContactLink[] = [];
  if (user.instagram) {
    links.push({ kind: 'instagram', label: 'Instagram', url: `https://instagram.com/${user.instagram}`, icon: 'instagram' });
  }
  if (user.linkedin) {
    links.push({ kind: 'linkedin', label: 'LinkedIn', url: `https://www.linkedin.com/in/${user.linkedin}`, icon: 'linkedin' });
  }
  if (user.contactEmail) {
    links.push({ kind: 'mail', label: 'E-mail', url: `mailto:${user.contactEmail}`, icon: 'mail' });
  }
  // devolve só os contatos preenchidos
  return links;
}

// a regex testa se começa com http:// ou https://; se não, devolve texto vazio
/** Aceita só links http(s): evita abrir esquemas perigosos (javascript:, file:, intent:) vindos do conteúdo. */
export const safeHttpUrl = (url: string | undefined | null): string => (/^https?:\/\/\S+$/i.test(url ?? '') ? url! : '');
