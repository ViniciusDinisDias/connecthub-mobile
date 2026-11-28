import { Link, Redirect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useRef } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { AuthHeader, authStyles } from '@/components/brand/AuthHeader';
import { AppText, Button, FormAlert, Screen, TextField } from '@/components/ui';
import { useLogin } from '@/hooks/mutations';
import { useForm } from '@/hooks/useForm';
import { safeNext } from '@/lib/navigation';
import { useSession } from '@/providers/SessionProvider';
import { useToast } from '@/providers/ToastProvider';

// tela de login
export default function LoginScreen() {
  const router = useRouter();
  const toast = useToast();
  const { status } = useSession();
  // lê o parâmetro ?next= da URL
  const { next } = useLocalSearchParams<{ next?: string }>();
  const login = useLogin();
  // formulário começa com e-mail e senha vazios
  const form = useForm({ email: '', password: '' });
  // ref da senha para focar nela depois do e-mail
  const passwordRef = useRef<TextInputInstance>(null);

  // Já logado (ex.: deep link para /entrar): não há o que fazer aqui.
  if (status === 'signedIn' && !form.submitting) return <Redirect href="/" />;

  // função que envia o login
  const submit = () =>
    form.submit(async (values) => {
      // mutateAsync espera a API responder (se der erro o useForm mostra)
      await login.mutateAsync(values);
      toast('Bem-vindo de volta!');
      // Fecha Entrar/Cadastro e, se veio de uma ação (curtir, publicar), volta para ela.
      const target = safeNext(next) as Href | null;
      if (router.canDismiss()) {
        router.dismissAll();
        if (target) router.navigate(target);
      } else {
        router.replace(target ?? '/');
      }
    });

  return (
    <Screen keyboard>
      <AuthHeader />
      <View>
        <AppText variant="h1">Entrar</AppText>
        <AppText tone="muted">Acesse sua conta para publicar projetos e curtir ideias.</AppText>
      </View>
      <View style={authStyles.form}>
        <FormAlert message={form.formError} />
        {/* campo de e-mail */}
        <TextField
          label="E-mail"
          value={form.values.email}
          onChangeText={form.set('email')}
          error={form.fieldErrors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        {/* campo de senha (secureTextEntry esconde o texto) */}
        <TextField
          ref={passwordRef}
          label="Senha"
          value={form.values.password}
          onChangeText={form.set('password')}
          error={form.fieldErrors.password}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Button label="Entrar" fullWidth loading={form.submitting} onPress={submit} />
        <View style={authStyles.footer}>
          <AppText variant="small" tone="muted">
            Novo por aqui?
          </AppText>
          {/* Link navega para o cadastro substituindo esta tela */}
          <Link href="/cadastro" replace>
            <AppText variant="small" tone="brand" style={{ fontWeight: '700' }}>
              Cadastre-se
            </AppText>
          </Link>
        </View>
      </View>
      <AppText variant="small" tone="muted" center>
        Demonstração: lucas@exemplo.com / connecthub123
      </AppText>
    </Screen>
  );
}
