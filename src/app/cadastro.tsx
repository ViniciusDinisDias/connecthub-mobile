import { Link, Redirect, useRouter } from 'expo-router';
import { useRef } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { AuthHeader, authStyles } from '@/components/brand/AuthHeader';
import { AppText, Button, ChipGroup, ErrorState, FieldGroup, FormAlert, LoadingState, Screen, TextField } from '@/components/ui';
import { useRegister } from '@/hooks/mutations';
import { useMeta } from '@/hooks/queries';
import { useForm } from '@/hooks/useForm';
import { useSession } from '@/providers/SessionProvider';
import { useToast } from '@/providers/ToastProvider';

// tela de cadastro
export default function RegisterScreen() {
  const router = useRouter();
  const toast = useToast();
  const { status } = useSession();
  // busca a lista de cursos e anos para os chips
  const meta = useMeta();
  const register = useRegister();
  // valores iniciais de todos os campos
  const form = useForm({ name: '', email: '', password: '', course: '', year: '', skills: '' });
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const { values, set, fieldErrors: err } = form;

  // se já estiver logado, manda para o início
  if (status === 'signedIn' && !form.submitting) return <Redirect href="/" />;

  // envia o cadastro e fecha a tela
  const submit = () =>
    form.submit(async (input) => {
      await register.mutateAsync(input);
      toast('Conta criada com sucesso!');
      if (router.canDismiss()) router.dismissAll();
      else router.replace('/');
    });

  return (
    <Screen keyboard>
      <AuthHeader />
      <View>
        <AppText variant="h1">Criar conta</AppText>
        <AppText tone="muted">Faça parte da comunidade do ConnectHub.</AppText>
      </View>
      {/* enquanto os cursos carregam mostra loading, se der erro mostra o erro */}
      {meta.isPending ? (
        <LoadingState />
      ) : meta.isError ? (
        <ErrorState error={meta.error} onRetry={() => meta.refetch()} />
      ) : (
        <View style={authStyles.form}>
          <FormAlert message={form.formError} />
          <TextField
            label="Nome completo"
            value={values.name}
            onChangeText={set('name')}
            error={err.name}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
          <TextField
            ref={emailRef}
            label="E-mail"
            value={values.email}
            onChangeText={set('email')}
            error={err.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <TextField
            ref={passwordRef}
            label="Senha (mín. 8 caracteres)"
            value={values.password}
            onChangeText={set('password')}
            error={err.password}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          {/* curso e ano escolhidos por chips */}
          <FieldGroup label="Curso" error={err.course}>
            <ChipGroup layout="wrap" options={meta.data.courses} value={values.course} onChange={set('course')} accessibilityLabel="Curso" />
          </FieldGroup>
          <FieldGroup label="Ano" error={err.year}>
            <ChipGroup layout="wrap" options={meta.data.years} value={values.year} onChange={set('year')} accessibilityLabel="Ano" />
          </FieldGroup>
          <TextField
            label="Habilidades (opcional, separadas por vírgula)"
            value={values.skills}
            onChangeText={set('skills')}
            placeholder="Design, React, Redação"
            error={err.skills}
          />
          <Button label="Criar conta" fullWidth loading={form.submitting} onPress={submit} />
          {/* links para os termos e a privacidade */}
          <AppText variant="small" tone="muted" center>
            Ao se cadastrar você concorda com os{' '}
            <Link href="/termos">
              <AppText variant="small" tone="brand" style={{ fontWeight: '700' }}>
                Termos
              </AppText>
            </Link>{' '}
            e a{' '}
            <Link href="/privacidade">
              <AppText variant="small" tone="brand" style={{ fontWeight: '700' }}>
                Privacidade
              </AppText>
            </Link>
            .
          </AppText>
          <View style={authStyles.footer}>
            <AppText variant="small" tone="muted">
              Já tem conta?
            </AppText>
            <Link href="/entrar" replace>
              <AppText variant="small" tone="brand" style={{ fontWeight: '700' }}>
                Entrar
              </AppText>
            </Link>
          </View>
        </View>
      )}
    </Screen>
  );
}
