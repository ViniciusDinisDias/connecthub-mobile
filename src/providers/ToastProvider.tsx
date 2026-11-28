// expo-haptics faz o celular vibrar
import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { BrandGradient } from '@/components/ui/BrandGradient';
import { useTheme } from './ThemeProvider';

/** Aviso curto e passageiro ("Projeto publicado!"). Equivalente ao `toast()` do site. */
type ToastKind = 'success' | 'error';
interface ToastState {
  id: number;
  message: string;
  kind: ToastKind;
}

// tipo da função que mostra o aviso
type ShowToast = (message: string, kind?: ToastKind) => void;
const ToastContext = createContext<ShowToast | null>(null);

// tempo que o aviso fica na tela
const DURATION_MS = 3500;

export function ToastProvider({ children }: { children: ReactNode }) {
  // aviso atual (ou null se não tiver nenhum)
  const [toast, setToast] = useState<ToastState | null>(null);
  // contador para cada aviso ter um id diferente
  const counter = useRef(0);

  // função que mostra um aviso novo
  const show = useCallback<ShowToast>((message, kind = 'success') => {
    counter.current += 1;
    setToast({ id: counter.current, message, kind });
    // lê a mensagem para quem usa leitor de tela
    AccessibilityInfo.announceForAccessibility(message);
    // vibração diferente para sucesso e para erro
    Haptics.notificationAsync(
      kind === 'error' ? Haptics.NotificationFeedbackType.Error : Haptics.NotificationFeedbackType.Success,
    ).catch(() => {});
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <ToastView key={toast.id} toast={toast} onDone={() => setToast(null)} />}
    </ToastContext.Provider>
  );
}

// componente que desenha o aviso na tela
function ToastView({ toast, onDone }: { toast: ToastState; onDone: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Valores animados criados uma vez por aviso (useState, não useRef: compatível com o React Compiler).
  const [enter] = useState(() => new Animated.Value(0));
  const [drain] = useState(() => new Animated.Value(1));

  // esconde o aviso com uma animação de saída
  const hide = useCallback(() => {
    Animated.timing(enter, { toValue: 0, duration: 220, useNativeDriver: true }).start(onDone);
  }, [enter, onDone]);

  // quando aparece: anima a entrada, a barrinha e agenda o fechamento
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, bounciness: 6 }).start();
    Animated.timing(drain, { toValue: 0, duration: DURATION_MS, useNativeDriver: true }).start();
    const timer = setTimeout(hide, DURATION_MS);
    return () => clearTimeout(timer);
  }, [enter, drain, hide]);

  // bad = é um aviso de erro
  const bad = toast.kind === 'error';
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        { top: insets.top + 8 },
        { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }] },
      ]}
    >
      <Pressable
        onPress={hide}
        accessibilityRole="alert"
        style={[styles.toast, { backgroundColor: bad ? colors.danger : colors.ink }]}
      >
        <AppText variant="bodyStrong" style={{ color: bad ? '#fff' : colors.bg }}>
          {toast.message}
        </AppText>
        {!bad && (
          <Animated.View style={[styles.bar, { transform: [{ scaleX: drain }] }]}>
            <BrandGradient style={StyleSheet.absoluteFill} />
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
}

// hook para mostrar avisos: const toast = useToast(); toast("Salvo!")
export function useToast(): ShowToast {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast precisa estar dentro de <ToastProvider>.');
  return useMemo(() => ctx, [ctx]);
}

// estilos fixos do aviso
const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, zIndex: 1000, elevation: 1000, alignItems: 'center' },
  toast: {
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    maxWidth: 480,
    alignSelf: 'stretch',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, transformOrigin: 'left' },
});
