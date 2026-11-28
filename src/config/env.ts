// expo-constants dá acesso às informações do app, como o endereço do servidor do Expo
import Constants from 'expo-constants';

/**
 * Descobre a URL da API.
 *
 * 1. `EXPO_PUBLIC_API_URL` (definida no .env ou no EAS) sempre vence.
 * 2. Em desenvolvimento, sem a variável, usa o IP da máquina que roda o `expo start`
 *    (o mesmo que o celular já usa para baixar o bundle) na porta 3000 da API.
 *    Assim um celular físico na mesma rede Wi-Fi alcança a API local sem configuração.
 */
function devApiUrl(): string {
  // hostUri vem tipo "192.168.0.10:8081", então pego só a parte antes do ":" (o IP)
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return `http://${host || 'localhost'}:3000`;
}

// lê a variável do .env e tira espaços sobrando
const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();

// se não tiver variável e estiver em dev, usa o IP local; no fim remove a "/" do final da URL
export const API_URL = (fromEnv || (__DEV__ ? devApiUrl() : '')).replace(/\/+$/, '');

/** Tempo máximo de uma requisição. Alto de propósito: a hospedagem gratuita pode levar ~1 min para "acordar". */
export const REQUEST_TIMEOUT_MS = 70_000;

/** Depois deste tempo carregando, a tela avisa que o servidor pode estar acordando (igual ao site). */
export const SLOW_REQUEST_HINT_MS = 4_000;
