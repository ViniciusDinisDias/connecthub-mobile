// anotação: um ROTEADOR feito na mão (no lugar do Express). ele guarda a lista de rotas
// e descobre qual função chamar pra cada pedido (método + caminho).
export class Router {
  routes = [];
  /** options: auth (exige login) e bodyLimit (bytes aceitos no corpo; padrão 100 KB). */
  // anotação: transforma o caminho "/api/projects/:slug" num regex "^/api/projects/([^/]+)/?$".
  // cada ":algo" vira um grupo que captura qualquer coisa sem barra, e o nome vai pra "keys".
  // o "/?" no final aceita com ou sem barra no fim.
  add(method, path, handler, { auth = false, bodyLimit } = {}) {
    const keys = [];
    const re = new RegExp(`^${path.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}/?$`);
    this.routes.push({ method, re, keys, handler, auth, bodyLimit });
    // anotação: return this permite encadear: r.add(...).add(...)
    return this;
  }
  // anotação: procura a primeira rota com o mesmo método e caminho que bate no regex.
  // devolve a rota + os params. ex.: { slug: 'agenda-etec' }
  match(method, pathname) {
    for (const route of this.routes) {
      if (route.method !== method) continue;
      const m = route.re.exec(pathname);
      // anotação: m[0] é o texto inteiro, por isso os grupos começam no m[i + 1].
      // decodeURIComponent desfaz o %20 e companhia (acentos e espaços na URL).
      if (m) return { route, params: Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
    }
    return null;
  }
}
// anotação: "etiquetas" pra resposta. por padrão a resposta é 200 com JSON.
// reply -> quando precisa de outro status (201 criado, 204 sem conteúdo).
// binary -> quando a resposta é um arquivo (imagem), não JSON.
// o __reply/__binary é só uma marca pro server.js saber o que fazer.
export const reply = (status, body) => ({ __reply: true, status, body });
export const binary = ({ mime, data, etag }) => ({ __binary: true, mime, data, etag });
