import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import type { Self } from '@/api/types';
import { ImageField } from '@/components/forms/ImageField';
import { AppText, Button, ChipGroup, ErrorState, FieldGroup, FormAlert, LoadingState, Screen, TextField } from '@/components/ui';
import { useUpdateProfile } from '@/hooks/mutations';
import { useMeta } from '@/hooks/queries';
import { useForm } from '@/hooks/useForm';
import { useSession } from '@/providers/SessionProvider';
import { profileValues } from '@/lib/profile';
import { useToast } from '@/providers/ToastProvider';
import { spacing } from '@/theme/tokens';

// tela de editar perfil: primeiro espera os dados, depois mostra o formulário
export default function EditProfileScreen() {
  const { user } = useSession();
  const meta = useMeta();
  if (!user) return null; // a rota é protegida no layout; isto só satisfaz o tipo
  if (meta.isPending) return <LoadingState />;
  if (meta.isError) return <ErrorState error={meta.error} onRetry={() => meta.refetch()} />;
  return <ProfileForm user={user} courses={meta.data.courses} years={meta.data.years} />;
}

// formulário separado para só criar o useForm quando já tem o usuário
function ProfileForm({ user, courses, years }: { user: Self; courses: string[]; years: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const update = useUpdateProfile();
  // começa o formulário com os dados atuais do usuário
  const form = useForm(profileValues(user));
  const [preview, setPreview] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const { values, set, fieldErrors: err } = form;

  // salva, mostra o aviso e volta para a tela anterior
  const submit = () =>
    form.submit(async (input) => {
      await update.mutateAsync(input);
      toast('Perfil atualizado!');
      // se a tela foi aberta direto pelo link (web) não tem para onde voltar, então vai para a aba Perfil
      if (router.canGoBack()) router.back();
      else router.replace('/perfil');
    });

  return (
    <Screen keyboard>
      <FormAlert message={form.formError} />
      {/* campo da foto de perfil */}
      <ImageField
        preset="avatar"
        label="Foto de perfil"
        hint="Quadrada, com recorte. JPG, PNG ou WebP."
        value={values.avatar}
        previewUri={preview}
        onChange={(url, uri) => {
          set('avatar')(url);
          setPreview(uri);
        }}
        onBusyChange={setUploading}
        error={err.avatar}
        preview={{ name: user.name }}
      />
      <TextField label="Bio" value={values.bio} onChangeText={set('bio')} maxLength={300} showCount multiline error={err.bio} />
      <TextField label="Habilidades (separadas por vírgula)" value={values.skills} onChangeText={set('skills')} error={err.skills} />
      <FieldGroup label="Curso" error={err.course}>
        <ChipGroup layout="wrap" options={courses} value={values.course} onChange={set('course')} accessibilityLabel="Curso" />
      </FieldGroup>
      <FieldGroup label="Ano" error={err.year}>
        <ChipGroup layout="wrap" options={years} value={values.year} onChange={set('year')} accessibilityLabel="Ano" />
      </FieldGroup>

      {/* seção de contatos públicos */}
      <View style={{ gap: spacing.xxs, marginTop: spacing.sm }}>
        <AppText variant="h3">Contatos</AppText>
        <AppText variant="small" tone="muted">
          Aparecem para qualquer visitante, no seu perfil e nos seus projetos. Preencha só o que quiser divulgar.
        </AppText>
      </View>
      <TextField
        label="Instagram"
        value={values.instagram}
        onChangeText={set('instagram')}
        placeholder="@seuusuario"
        error={err.instagram}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextField
        label="LinkedIn"
        value={values.linkedin}
        onChangeText={set('linkedin')}
        placeholder="https://www.linkedin.com/in/seu-perfil"
        error={err.linkedin}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      <TextField
        label="E-mail de contato"
        value={values.contactEmail}
        onChangeText={set('contactEmail')}
        placeholder="voce@exemplo.com"
        error={err.contactEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button
        label={uploading ? 'Aguarde o envio da foto…' : 'Salvar perfil'}
        fullWidth
        loading={form.submitting}
        disabled={uploading}
        onPress={submit}
      />
    </Screen>
  );
}
