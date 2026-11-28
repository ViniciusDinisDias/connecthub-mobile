import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AuthPrompt } from '@/components/brand/AuthPrompt';
import { emptyProjectValues, ProjectForm } from '@/components/project/ProjectForm';
import { ErrorState, LoadingState, Screen, SectionHeader } from '@/components/ui';
import { useCreateProject } from '@/hooks/mutations';
import { useMeta } from '@/hooks/queries';
import { useSession } from '@/providers/SessionProvider';
import { useToast } from '@/providers/ToastProvider';

/** Publicar projeto. O autor é o usuário logado; curso e ano vêm pré-preenchidos com os dele. */
// tela da aba Publicar
export default function PublishScreen() {
  const router = useRouter();
  const toast = useToast();
  const { status, user } = useSession();
  const meta = useMeta();
  const create = useCreateProject();
  // Trocar a key remonta o formulário vazio depois de publicar.
  const [formKey, setFormKey] = useState(0);

  // quem não está logado vê o convite para entrar
  if (status !== 'signedIn' || !user) {
    return (
      <Screen safeTop>
        <SectionHeader eyebrow="Publicar projeto" title="Mostre o que você criou" large />
        <AuthPrompt
          icon="rocket"
          title="Entre para publicar"
          message="Com uma conta você publica projetos, edita o que já publicou e curte as ideias dos colegas."
          next="/publicar"
        />
      </Screen>
    );
  }

  return (
    <Screen safeTop keyboard>
      <SectionHeader eyebrow="Publicar projeto" title="Mostre o que você criou" large />
      {/* espera os cursos/anos carregarem antes de mostrar o formulário */}
      {meta.isPending ? (
        <LoadingState />
      ) : meta.isError ? (
        <ErrorState error={meta.error} onRetry={() => meta.refetch()} />
      ) : (
        <ProjectForm
          key={formKey}
          meta={meta.data}
          // já preenche curso e ano com os do usuário
          initial={emptyProjectValues(user)}
          submitLabel="Publicar projeto"
          onSubmit={async (values) => {
            // cria o projeto, avisa, limpa o formulário e abre o projeto criado
            const project = await create.mutateAsync(values);
            toast('Projeto publicado!');
            setFormKey((k) => k + 1);
            router.push(`/projetos/${project.slug}`);
          }}
        />
      )}
    </Screen>
  );
}
