// anotação: regras das IMAGENS. o app manda a foto como "data URL" (texto base64), não como arquivo.
import { randomUUID } from 'node:crypto';
import { ValidationError } from './errors.js';

// anotação: limite de 450 KB (450 * 1024 bytes). o app já diminui a foto antes de mandar.
export const MAX_IMAGE_BYTES = 450 * 1024;
// anotação: formato "data:image/png;base64,AAAA...". grupo 1 = tipo da imagem, grupo 2 = o conteúdo em base64.
const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
// anotação: "assinatura" (magic number) = os primeiros bytes de cada tipo de arquivo.
// todo JPEG começa com FF D8 FF, todo PNG com 89 50 4E 47 ("‰PNG"), WebP tem "RIFF" e "WEBP".
// serve pra pegar alguém que diz que é PNG mas manda outra coisa (ex.: um HTML disfarçado).
const SIGNATURES = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  'image/webp': (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP',
};

/** Valida um data URL (JPEG, PNG ou WebP até 450 KB) conferindo o tipo declarado e os bytes reais do arquivo. */
export function parseImage(input) {
  const invalid = new ValidationError('Imagem inválida. Use JPG, PNG ou WebP de até 450 KB.', { data: 'Imagem inválida.' });
  const match = DATA_URL.exec(String(input?.data ?? ''));
  if (!match) throw invalid;
  // anotação: decodifica o base64 de volta para bytes de verdade (Buffer)
  const data = Buffer.from(match[2], 'base64');
  // anotação: 3 checagens: não pode ser vazio, não pode passar do limite, e os bytes têm que bater com o tipo
  if (!data.length || data.length > MAX_IMAGE_BYTES || !SIGNATURES[match[1]](data)) throw invalid;
  return { id: randomUUID(), mime: match[1], data, createdAt: new Date().toISOString() };
}
