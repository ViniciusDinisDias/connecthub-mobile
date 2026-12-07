// anotação: casos de uso das IMAGENS (enviar e baixar) + o "guarda" que protege o uso das imagens.
import { createHash } from 'node:crypto';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import { parseImage } from '../domain/image.js';
import { imageIdOf } from '../domain/shared.js';

export function createImageUseCases({ images }) {
  return {
    // anotação: POST /images -> valida, salva com o dono (ownerId) e devolve a URL pra usar no perfil/projeto
    async upload(userId, body) {
      const image = parseImage(body);
      await images.add({ ...image, ownerId: userId });
      return { id: image.id, url: `/api/images/${image.id}` };
    },
    // anotação: GET /images/:id -> devolve os bytes da imagem
    async get(id) {
      // anotação: primeiro confere se o id tem formato de UUID (reaproveita o regex do imageIdOf).
      // se não tiver, nem vai no banco. o "&&" só executa a busca se a primeira parte for verdadeira.
      const image = imageIdOf(`/api/images/${id}`) && (await images.find(id.toLowerCase()));
      if (!image) throw new NotFoundError('Imagem não encontrada.');
      // O id é único por upload (conteúdo imutável), então o ETag pode ser derivado dele.
      // anotação: ETag = "impressão digital" da resposta. se o navegador já tem essa versão, o servidor responde 304
      // (não mudou) e não manda a imagem de novo. economiza internet.
      return { mime: image.mime, data: image.data, etag: `"${createHash('sha1').update(image.id).digest('base64url').slice(0, 20)}"` };
    },
  };
}

/** Regras compartilhadas por perfil e projetos: só usar imagens enviadas pelo próprio usuário e limpar as substituídas. */
export function createImageGuard({ images }) {
  return {
    // anotação: check(ref, userId, current, field)
    //  - ref = imagem que a pessoa quer usar
    //  - current = imagem que já estava (se não mudou, não precisa conferir)
    //  - field = nome do campo pra mensagem de erro ("avatar" ou "image")
    async check(ref, userId, current, field) {
      if (!ref || ref === current) return;
      // anotação: meta busca só id e dono (sem os bytes), é mais leve
      const meta = await images.meta(imageIdOf(ref));
      if (!meta || meta.ownerId !== userId) throw new ValidationError('Verifique os campos.', { [field]: 'Imagem não encontrada. Envie novamente.' });
    },
    // anotação: apaga a imagem antiga quando ela foi trocada (pra não ficar lixo ocupando espaço no banco)
    async discard(previous, next) {
      const id = previous && previous !== next ? imageIdOf(previous) : null;
      if (id) await images.remove(id);
    },
  };
}
