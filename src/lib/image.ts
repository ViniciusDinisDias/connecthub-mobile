// biblioteca do Expo para recortar, redimensionar e comprimir imagens
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Preparo de fotos antes do envio — equivalente mobile de `src/js/lib/image.js` do site.
 * Recorte central na proporção pedida, sem ampliar, em JPEG abaixo do limite do servidor
 * (450 KB). Uma foto de câmera de 4 MB vira ~80 KB.
 */

/** Limite de saída com folga em relação aos 450 KB aceitos pela API. */
export const MAX_OUTPUT_BYTES = 430 * 1024;

// tamanhos finais de cada tipo de imagem
export const IMAGE_PRESETS = {
  /** Foto de perfil: quadrada, exibida redonda. */
  avatar: { width: 320, height: 320 },
  /** Capa de projeto: 16:9. */
  cover: { width: 1280, height: 720 },
} as const;

// tipo que aceita só "avatar" ou "cover"
export type ImagePreset = keyof typeof IMAGE_PRESETS;

export interface CropPlan {
  crop: { originX: number; originY: number; width: number; height: number };
  /** Largura final; `null` quando a imagem já é menor que o alvo (nunca ampliamos). */
  resizeWidth: number | null;
}

/** Calcula o recorte central na proporção do alvo. Função pura (testada em __tests__/image.test.ts). */
export function planCrop(source: { width: number; height: number }, target: { width: number; height: number }): CropPlan {
  // proporção desejada (largura / altura)
  const ratio = target.width / target.height;
  let width = source.width;
  let height = source.height;
  // se a foto for mais larga que o alvo, corto a largura; senão corto a altura
  if (width / height > ratio) width = height * ratio;
  else height = width / ratio;

  width = Math.floor(width);
  height = Math.floor(height);
  // centraliza o recorte
  const originX = Math.floor((source.width - width) / 2);
  const originY = Math.floor((source.height - height) / 2);
  return {
    crop: { originX, originY, width, height },
    resizeWidth: width > target.width ? target.width : null,
  };
}

// base64 usa 4 caracteres para cada 3 bytes, por isso a conta
/** Tamanho aproximado em bytes de um conteúdo base64. */
export const base64Bytes = (b64: string): number => Math.floor((b64.length * 3) / 4);

// erro específico para quando não dá para reduzir a imagem
export class ImagePrepareError extends Error {}

/**
 * Recorta, reduz e comprime a imagem escolhida e devolve um data URL pronto para `POST /api/images`.
 * Reduz a qualidade em passos de 0.1 até caber no limite.
 */
export async function prepareImage(
  asset: { uri: string; width: number; height: number },
  preset: ImagePreset,
): Promise<{ dataUrl: string; previewUri: string }> {
  const target = IMAGE_PRESETS[preset];
  // começa a edição da imagem a partir do endereço dela
  const context = ImageManipulator.manipulate(asset.uri);

  // se sei o tamanho da foto, recorto certinho; se não, só redimensiono
  if (asset.width > 0 && asset.height > 0) {
    const plan = planCrop(asset, target);
    context.crop(plan.crop);
    if (plan.resizeWidth) context.resize({ width: plan.resizeWidth });
  } else {
    context.resize({ width: target.width });
  }

  // aplica as edições e gera a imagem
  const image = await context.renderAsync();
  try {
    // começo com qualidade 0.82 e vou baixando até a imagem caber no limite
    for (let quality = 0.82; quality > 0.3; quality -= 0.1) {
      const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: quality, base64: true });
      if (result.base64 && base64Bytes(result.base64) <= MAX_OUTPUT_BYTES) {
        return { dataUrl: `data:image/jpeg;base64,${result.base64}`, previewUri: result.uri };
      }
    }
  } finally {
    // libera a memória da imagem no final
    image.release();
  }
  throw new ImagePrepareError('Não foi possível reduzir a imagem o suficiente. Tente outra.');
}
