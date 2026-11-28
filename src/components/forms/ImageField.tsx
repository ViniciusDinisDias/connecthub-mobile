import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button, Icon } from '@/components/ui';
import { ProjectCover } from '@/components/project/ProjectCover';
import { useImageUpload } from '@/hooks/useImageUpload';
import type { ImagePreset } from '@/lib/image';
import { useTheme } from '@/providers/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

// props do campo de imagem
export interface ImageFieldProps {
  preset: ImagePreset;
  label: string;
  hint: string;
  /** Referência atual ("/api/images/<uuid>") ou vazio. */
  value: string;
  /** URI local da última foto escolhida (pré-visualização sem novo download). */
  previewUri?: string;
  onChange: (value: string, previewUri?: string) => void;
  /** Avisa o formulário para travar o "Salvar" durante o envio. */
  onBusyChange?: (busy: boolean) => void;
  error?: string;
  /** Dados para a pré-visualização da capa ou do avatar. */
  preview: { name: string; course?: string; hue?: number };
}

/**
 * Campo de foto (o `imageField()` do site): escolher → enviar na hora → guardar a referência.
 * "Remover" só limpa o campo; o servidor apaga a imagem antiga quando o formulário é salvo.
 */
export function ImageField({ preset, label, hint, value, previewUri, onChange, onBusyChange, error, preview }: ImageFieldProps) {
  const { colors } = useTheme();
  // hook que cuida de abrir a galeria e enviar a foto
  const upload = useImageUpload(preset);
  const busy = upload.busy;

  // escolhe a imagem e avisa o formulário que está enviando
  const choose = async () => {
    onBusyChange?.(true);
    const picked = await upload.pick();
    onBusyChange?.(false);
    // se deu certo, passa o endereço da imagem para o formulário
    if (picked) onChange(picked.url, picked.previewUri);
  };

  // só mostra a prévia local se ainda tiver imagem no campo
  const shownPreview = value ? previewUri : undefined;

  return (
    <View style={[styles.box, { borderColor: colors.line, backgroundColor: colors.surface }]}>
      <View style={preset === 'avatar' ? styles.avatarPreview : styles.coverPreview}>
        {/* avatar redondo, capa de projeto ou um espaço vazio com ícone */}
        {preset === 'avatar' ? (
          <Avatar user={{ name: preview.name || '?', avatar: value }} overrideUri={shownPreview} size={88} />
        ) : value ? (
          <ProjectCover
            big
            overrideUri={shownPreview}
            project={{ title: preview.name, course: preview.course ?? '', hue: preview.hue ?? 260, image: value, featured: false }}
          />
        ) : (
          <View style={[styles.placeholder, { backgroundColor: colors.brandSoft }]}>
            <Icon name="image" size={32} color={colors.brand} />
          </View>
        )}
        {/* enquanto envia, coloca um spinner por cima */}
        {busy && (
          <View style={[StyleSheet.absoluteFill, styles.busy, { backgroundColor: colors.overlay }]}>
            <ActivityIndicator color="#fff" />
          </View>
        )}
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <AppText variant="bodyStrong">{label}</AppText>
        <AppText variant="small" tone="muted">
          {hint}
        </AppText>
        <View style={styles.actions}>
          <Button
            size="sm"
            variant="ghost"
            icon="camera"
            label={busy ? 'Enviando…' : value ? 'Trocar imagem' : 'Escolher imagem'}
            onPress={choose}
            disabled={busy}
          />
          {/* botão de remover só aparece se tiver imagem */}
          {value && !busy ? <Button size="sm" variant="ghost" label="Remover" onPress={() => onChange('')} /> : null}
        </View>
        {/* mostra o erro do envio ou o erro do formulário */}
        {upload.error || error ? (
          <AppText variant="small" tone="danger" accessibilityLiveRegion="polite">
            {upload.error ?? error}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  avatarPreview: { alignSelf: 'center', borderRadius: 999, overflow: 'hidden' },
  coverPreview: { borderRadius: radius.lg, overflow: 'hidden' },
  placeholder: { aspectRatio: 16 / 9, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  busy: { alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: 4 },
});
