import { Alert, Platform } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * Pergunta "tem certeza?" antes de uma ação destrutiva (sair, excluir).
 * No celular usa o Alert nativo; na web o Alert do React Native não faz nada,
 * então usamos o confirm() do navegador.
 */
export function confirmDestructive({ title, message, confirmLabel, onConfirm }: ConfirmOptions) {
  // na web: caixa de confirmação do navegador (OK / Cancelar)
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  // no celular: alerta nativo com o botão de confirmar em vermelho
  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
