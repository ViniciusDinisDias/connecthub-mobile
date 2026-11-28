// Image do expo-image carrega e guarda as imagens em cache
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { assetUrl } from '@/api/http';
import { hsl, hueOf, initials } from '@/lib/format';
import { useTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';

// o avatar recebe o usuário (nome e foto) e o tamanho
export interface AvatarProps {
  user: { name: string; avatar?: string };
  size?: number;
  /** Anel roxo em volta (como no site). Desligue em pilhas de avatares pequenos. */
  ring?: boolean;
  /** URI local para pré-visualizar uma foto recém-escolhida antes de salvar. */
  overrideUri?: string;
}

/** Foto de perfil ou, sem foto, as iniciais sobre uma cor da paleta derivada do nome. */
export function Avatar({ user, size = 48, ring = true, overrideUri }: AvatarProps) {
  const { colors } = useTheme();
  // usa a foto escolhida agora ou a foto salva na API
  const uri = overrideUri ?? assetUrl(user.avatar);
  // largura, altura e borda iguais fazem um círculo
  const circle = { width: size, height: size, borderRadius: size / 2 };
  // a grossura do anel aumenta junto com o tamanho
  const ringWidth = Math.max(2, Math.round(size / 24));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        circle,
        ring && {
          borderWidth: ringWidth,
          borderColor: colors.surface,
          outlineColor: 'rgba(123, 63, 242, 0.55)',
          outlineWidth: ringWidth,
          outlineStyle: 'solid',
        },
        styles.clip,
      ]}
    >
      {/* se tiver foto mostra a imagem, senão mostra as iniciais coloridas */}
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} cachePolicy="memory-disk" />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: hsl(hueOf(user.name), 60, 46) }]}>
          <AppText tone="white" style={{ fontSize: size * 0.36, lineHeight: size * 0.44, fontWeight: '800' }}>
            {initials(user.name)}
          </AppText>
        </View>
      )}
    </View>
  );
}

/** Até 3 avatares sobrepostos (autores de um projeto). */
export function AvatarStack({ users, size = 28 }: { users: AvatarProps['user'][]; size?: number }) {
  const { colors } = useTheme();
  // um avatar por cima do outro, no máximo 3
  return (
    <View style={{ flexDirection: 'row' }}>
      {users.slice(0, 3).map((user, i) => (
        <View
          key={`${user.name}-${i}`}
          style={{ marginLeft: i ? -size / 3 : 0, borderRadius: size, borderWidth: 2, borderColor: colors.surface }}
        >
          <Avatar user={user} size={size} ring={false} />
        </View>
      ))}
    </View>
  );
}

// estilos fixos (não dependem do tema)
const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
