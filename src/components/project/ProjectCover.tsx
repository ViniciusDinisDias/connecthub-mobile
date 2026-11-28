import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { assetUrl } from '@/api/http';
import type { Project } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { BrandGradient } from '@/components/ui/BrandGradient';
import { courseIcon, Icon } from '@/components/ui/Icon';
import { coverGradient } from '@/lib/format';
import { radius } from '@/theme/tokens';

// Pick pega só os campos do Project que a capa precisa
export interface ProjectCoverProps {
  project: Pick<Project, 'title' | 'course' | 'hue' | 'image' | 'featured'>;
  /** Versão grande da página do projeto (sem selos, cantos arredondados). */
  big?: boolean;
  /** Pré-visualização local (formulário) no lugar da imagem da API. */
  overrideUri?: string;
}

/** Capa 16:9: a foto enviada ou, sem foto, o gradiente da paleta com o ícone do curso (igual ao `cover()` do site). */
export function ProjectCover({ project, big = false, overrideUri }: ProjectCoverProps) {
  // usa a prévia local ou a imagem salva na API
  const uri = overrideUri ?? assetUrl(project.image);
  return (
    <View
      style={[styles.cover, big && styles.big]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Capa do projeto ${project.title}`}
    >
      {/* degradê de fundo, aparece quando não tem foto */}
      <BrandGradient colors={coverGradient(project.hue)} style={StyleSheet.absoluteFill} />
      {/* com foto mostra a imagem, sem foto mostra o ícone do curso */}
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          priority={big ? 'high' : 'normal'}
        />
      ) : (
        <Icon name={courseIcon(project.course)} size={big ? 64 : 48} color="#ffffff" opacity={0.92} strokeWidth={1.6} />
      )}
      {/* selo de destaque, só na versão pequena */}
      {!big && project.featured && (
        <View style={[styles.pill, styles.badge]}>
          <AppText variant="eyebrow" style={{ color: '#3a3fd9' }}>
            Destaque
          </AppText>
        </View>
      )}
      {/* nome do curso no canto, só na versão pequena */}
      {!big && (
        <View style={[styles.pill, styles.tag]}>
          <AppText variant="eyebrow" tone="white" numberOfLines={1}>
            {project.course}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { aspectRatio: 16 / 9, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  big: { borderRadius: radius.lg },
  pill: { position: 'absolute', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  badge: { top: 12, left: 12, backgroundColor: '#ffffff' },
  tag: { bottom: 12, right: 12, maxWidth: '70%', backgroundColor: 'rgba(7, 10, 36, 0.55)' },
});
