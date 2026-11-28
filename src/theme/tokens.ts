/**
 * Design tokens do ConnectHub — espelham as variáveis CSS do site (`:root` em styles.css).
 * Azul #1f4bd8 + vermelho #e0243f que se fundem no roxo: as cores da ETEC Camargo Aranha.
 *
 * Regra: nenhum componente usa cor "solta". Tudo vem de `colors`, `spacing`, `radius` e `type`.
 */

/** Cores de marca: iguais nos dois temas. */
export const brand = {
  blue: '#1f4bd8',
  purple: '#7b3ff2',
  red: '#e0243f',
  /** Gradiente principal (botão primário, chip ativo, faixa de destaque). */
  gradient: ['#1f4bd8', '#7b3ff2', '#e0243f'] as const,
  gradientStops: [0, 0.52, 1] as const,
  /** Fundo escuro do hero e da faixa final ("--deep"). */
  deep: '#070a24',
} as const;

// o tema pode ser claro ou escuro
export type ColorScheme = 'light' | 'dark';

// interface com todas as cores que cada tema precisa ter
export interface ThemeColors {
  bg: string;
  surface: string;
  /** Superfície levemente tingida de roxo (topo dos cards, "--card-a"). */
  surfaceTint: string;
  ink: string;
  muted: string;
  line: string;
  brand: string;
  brandStrong: string;
  brandSoft: string;
  /** Texto sobre `brand`. */
  onBrand: string;
  danger: string;
  dangerSoft: string;
  onDanger: string;
  overlay: string;
  shadow: string;
}

// cores do tema claro
const light: ThemeColors = {
  bg: '#f6f7ff',
  surface: '#ffffff',
  surfaceTint: '#f6f2ff',
  ink: '#12142b',
  muted: '#5a5e82',
  line: '#e0e3f6',
  brand: '#3a3fd9',
  brandStrong: '#2c30b3',
  brandSoft: '#eceeff',
  onBrand: '#ffffff',
  danger: '#d1203a',
  dangerSoft: '#ffe9ec',
  onDanger: '#ffffff',
  overlay: 'rgba(7, 10, 36, 0.45)',
  shadow: 'rgba(50, 60, 160, 0.12)',
};

// cores do tema escuro (mesmos nomes, valores diferentes)
const dark: ThemeColors = {
  bg: '#0b0d1f',
  surface: '#151933',
  surfaceTint: '#1c1d42',
  ink: '#eff0fc',
  muted: '#a2a6cc',
  line: '#272b52',
  brand: '#9aa5ff',
  brandStrong: '#b3bbff',
  brandSoft: '#1d2248',
  onBrand: '#0b0d1f',
  danger: '#ff5c74',
  dangerSoft: '#3a1424',
  onDanger: '#ffffff',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: 'rgba(0, 0, 0, 0.45)',
};

// junta os dois temas num objeto só, para escolher por nome
export const palettes: Record<ColorScheme, ThemeColors> = { light, dark };

/** Escala de espaçamento (múltiplos de 4). */
export const spacing = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40 } as const;

// arredondamento das bordas; "pill" deixa o canto totalmente redondo
export const radius = { sm: 10, md: 12, lg: 18, xl: 24, pill: 999 } as const;

/** Tipografia (fonte do sistema, como no site: ui-rounded / Segoe / Roboto). */
export const type = {
  display: { fontSize: 32, lineHeight: 36, fontWeight: '800', letterSpacing: -0.8 },
  h1: { fontSize: 26, lineHeight: 31, fontWeight: '800', letterSpacing: -0.6 },
  h2: { fontSize: 21, lineHeight: 26, fontWeight: '800', letterSpacing: -0.4 },
  h3: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 23, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 23, fontWeight: '700' },
  small: { fontSize: 13, lineHeight: 19, fontWeight: '400' },
  eyebrow: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.4 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
} as const;

// tipo com os nomes dos estilos de texto (display, h1, body...)
export type TypeVariant = keyof typeof type;
