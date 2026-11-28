import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';

/** Mesmo desenho do favicon do site: três nós conectados sobre o gradiente da marca. */
const LOGO_XML = `<svg viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f4bd8"/><stop offset=".55" stop-color="#7a3bd6"/><stop offset="1" stop-color="#e0243f"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><circle cx="22" cy="32" r="8" fill="#fff"/><circle cx="44" cy="22" r="6" fill="#fff" fill-opacity=".8"/><circle cx="44" cy="44" r="6" fill="#fff" fill-opacity=".8"/><path d="M28 30l12-6M28 34l12 6" stroke="#fff" stroke-width="3"/></svg>`;

// wordmark = mostrar o nome ConnectHub do lado; light = texto branco
export function Logo({ size = 32, wordmark = true, light = false }: { size?: number; wordmark?: boolean; light?: boolean }) {
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="ConnectHub"
    >
      {/* desenha o logo a partir do SVG */}
      <SvgXml xml={LOGO_XML} width={size} height={size} />
      {/* nome do app, só se wordmark for true */}
      {wordmark && (
        <AppText variant="h3" tone={light ? 'white' : 'ink'} style={{ fontSize: size * 0.6, lineHeight: size * 0.75 }}>
          ConnectHub
        </AppText>
      )}
    </View>
  );
}
