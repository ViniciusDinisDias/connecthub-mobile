import { contactLinks, safeHttpUrl } from '@/lib/contacts';
import { brandHue, coverGradient, fmtDate, hueOf, initials, plural } from '@/lib/format';
import { base64Bytes, planCrop } from '@/lib/image';
import { splitList, toQueryString } from '@/lib/list';
import { safeNext } from '@/lib/navigation';

describe('format — paridade com src/js/lib/html.js do site', () => {
  // Valores de referência calculados com as funções originais do site.
  it('gera o mesmo matiz que o site para o mesmo nome', () => {
    expect(hueOf('Lucas Andrade')).toBe(270);
    expect(hueOf('Ana Beatriz')).toBe(252);
  });

  it('mantém o matiz na faixa azul→roxo→vermelho (220–349)', () => {
    expect(brandHue(5)).toBe(225);
    expect(brandHue(500)).toBe(330);
    expect(brandHue(-140)).toBe(230);
    for (let n = -400; n < 400; n += 7) {
      expect(brandHue(n)).toBeGreaterThanOrEqual(220);
      expect(brandHue(n)).toBeLessThan(350);
    }
  });

  it('extrai até duas iniciais em maiúsculas', () => {
    expect(initials('lucas andrade silva')).toBe('LA');
    expect(initials('  Maria  ')).toBe('M');
  });

  it('monta o gradiente da capa a partir do matiz do projeto', () => {
    expect(coverGradient(5)).toEqual(['hsl(225, 72%, 38%)', 'hsl(265, 78%, 52%)']);
  });

  it('formata datas em pt-BR e ignora datas inválidas', () => {
    expect(fmtDate('2026-03-12T12:00:00.000Z')).toMatch(/2026/);
    expect(fmtDate('não é data')).toBe('');
  });

  it('pluraliza', () => {
    expect(plural(1, 'projeto', 'projetos')).toBe('1 projeto');
    expect(plural(0, 'projeto', 'projetos')).toBe('0 projetos');
  });
});

// testes das funções de lista e query string
describe('list', () => {
  it('splitList: remove vazios, duplicados e itens longos, respeitando o máximo', () => {
    expect(splitList('Design, React , ,Design')).toEqual(['Design', 'React']);
    expect(splitList('a,b,c', 2)).toEqual(['a', 'b']);
    expect(splitList('x'.repeat(31))).toEqual([]);
  });

  it('toQueryString: ignora filtros vazios e codifica valores', () => {
    expect(toQueryString({ q: '', course: undefined })).toBe('');
    expect(toQueryString({ q: 'app', course: 'Nutrição' })).toBe('?q=app&course=Nutri%C3%A7%C3%A3o');
  });
});

// testes dos links de contato e da validação de URL
describe('contacts', () => {
  it('só lista o que a pessoa divulgou, com links completos', () => {
    expect(contactLinks({ instagram: 'ana.b', linkedin: '', contactEmail: 'ana@x.com' })).toEqual([
      expect.objectContaining({ kind: 'instagram', url: 'https://instagram.com/ana.b' }),
      expect.objectContaining({ kind: 'mail', url: 'mailto:ana@x.com' }),
    ]);
    expect(contactLinks({})).toEqual([]);
  });

  it('safeHttpUrl aceita só http(s)', () => {
    expect(safeHttpUrl('https://github.com/x')).toBe('https://github.com/x');
    expect(safeHttpUrl('javascript:alert(1)')).toBe('');
    expect(safeHttpUrl('intent://x')).toBe('');
    expect(safeHttpUrl(undefined)).toBe('');
  });
});

// testes de segurança do redirecionamento depois do login
describe('navigation.safeNext', () => {
  it('aceita só caminhos internos', () => {
    expect(safeNext('/projetos/agenda')).toBe('/projetos/agenda');
    expect(safeNext('//evil.com')).toBeNull();
    expect(safeNext('https://evil.com')).toBeNull();
    expect(safeNext('/x?u=https://evil.com')).toBeNull();
    expect(safeNext(undefined)).toBeNull();
  });
});

// testes do cálculo de recorte de imagem
describe('image.planCrop', () => {
  it('recorta o centro de uma foto retrato para 16:9 e reduz para 1280', () => {
    const plan = planCrop({ width: 3000, height: 4000 }, { width: 1280, height: 720 });
    expect(plan.crop).toEqual({ originX: 0, originY: 1156, width: 3000, height: 1687 });
    expect(plan.resizeWidth).toBe(1280);
  });

  it('recorta paisagem para quadrado (avatar)', () => {
    const plan = planCrop({ width: 4000, height: 3000 }, { width: 320, height: 320 });
    expect(plan.crop).toEqual({ originX: 500, originY: 0, width: 3000, height: 3000 });
    expect(plan.resizeWidth).toBe(320);
  });

  it('nunca amplia imagens menores que o alvo', () => {
    expect(planCrop({ width: 200, height: 200 }, { width: 320, height: 320 }).resizeWidth).toBeNull();
  });

  it('estima bytes de base64', () => {
    expect(base64Bytes('AAAA')).toBe(3);
  });
});
