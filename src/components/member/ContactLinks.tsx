// expo-linking abre links externos (navegador, Instagram, e-mail)
import * as Linking from 'expo-linking';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { contactLinks } from '@/lib/contacts';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { radius } from '@/theme/tokens';

// props: os contatos do usuário e se mostra o nome da rede
interface ContactLinksProps {
  user: { name: string; instagram?: string; linkedin?: string; contactEmail?: string };
  /** Mostra o nome da rede ao lado do ícone (perfil). Sem rótulo = só ícones (autores). */
  labels?: boolean;
}

/**
 * Botões de Instagram, LinkedIn e e-mail. Abrem o app nativo (Instagram/LinkedIn/Mail) quando instalado.
 * Não renderiza nada se a pessoa não divulgou contatos.
 */
export function ContactLinks({ user, labels = false }: ContactLinksProps) {
  const { colors } = useTheme();
  const toast = useToast();
  // monta a lista de links a partir dos dados
  const links = contactLinks(user);
  // sem contatos não mostra nada
  if (!links.length) return null;

  // tenta abrir o link; se falhar mostra um aviso de erro
  const open = (url: string) => Linking.openURL(url).catch(() => toast('Não foi possível abrir o link.', 'error'));

  return (
    <View style={styles.row}>
      {/* um botão para cada link */}
      {links.map((link) => (
        <Pressable
          key={link.kind}
          onPress={() => open(link.url)}
          accessibilityRole="link"
          accessibilityLabel={`${link.label} de ${user.name}`}
          hitSlop={6}
          style={({ pressed }) => [
            styles.btn,
            labels ? styles.wide : styles.square,
            { borderColor: colors.line, backgroundColor: colors.surface },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Icon name={link.icon} size={18} color={colors.brand} />
          {labels && <AppText variant="label">{link.label}</AppText>}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: radius.pill },
  square: { width: 40, height: 40 },
  wide: { height: 40, paddingHorizontal: 14 },
});
