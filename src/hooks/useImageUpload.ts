// expo-image-picker abre a galeria do celular
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';

import { prepareImage, type ImagePreset } from '@/lib/image';
import { useUploadImage } from './mutations';

export interface PickedImage {
  /** Referência para gravar no perfil/projeto ("/api/images/<uuid>"). */
  url: string;
  /** Arquivo local para pré-visualizar sem baixar de novo. */
  previewUri: string;
}

/**
 * Fluxo completo de foto: galeria → recorte/compressão → upload.
 * Igual ao site, a imagem sobe assim que é escolhida; o formulário guarda só a referência.
 * `busy` deve desabilitar o botão de salvar (evita publicar antes de o envio terminar).
 */
export function useImageUpload(preset: ImagePreset) {
  // mutation que envia a imagem para a API
  const upload = useUploadImage();
  // busy = enviando imagem
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = useCallback(async (): Promise<PickedImage | null> => {
    setError(null);
    // abre a galeria só com imagens
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      // Avatar: o recorte quadrado nativo ajuda a enquadrar o rosto. Capa: recortamos 16:9 no código
      // (o editor nativo do iOS só faz quadrado).
      allowsEditing: preset === 'avatar',
      aspect: preset === 'avatar' ? [1, 1] : undefined,
      quality: 1,
    });
    // se a pessoa cancelou, não faz nada
    if (result.canceled || !result.assets[0]) return null;

    setBusy(true);
    try {
      // recorta e comprime a imagem
      const { dataUrl, previewUri } = await prepareImage(result.assets[0], preset);
      // envia para a API e espera o endereço
      const uploaded = await upload.mutateAsync(dataUrl);
      return { url: uploaded.url, previewUri };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar a imagem.');
      return null;
    } finally {
      setBusy(false);
    }
  }, [preset, upload]);

  return { pick, busy, error };
}
