import { useLocalSearchParams, useRouter } from 'expo-router';

import { ProjectForm } from '@/components/project/ProjectForm';
import { ErrorState, Eyebrow, LoadingState, Screen, AppText } from '@/components/ui';
import { useUpdateProject } from '@/hooks/mutations';
import { useMeta, useProject } from '@/hooks/queries';
import { useSession } from '@/providers/SessionProvider';
import { useToast } from '@/providers/ToastProvider';

/** Editar projeto (só autores). O endereço (slug) não muda, para não quebrar links já compartilhados. */
export default function EditProjectScreen() {
  // slug do projeto que vai ser editado
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useSession();
  const project = useProject(slug);
  const meta = useMeta();
  const update = useUpdateProject(slug);

  // espera o projeto e as listas carregarem
  if (project.isPending || meta.isPending) return <LoadingState />;
  if (project.isError) return <ErrorState error={project.error} onRetry={() => project.refetch()} />;
  if (meta.isError) return <ErrorState error={meta.error} onRetry={() => meta.refetch()} />;

  const p = project.data;
  // só os autores podem editar
  if (!user || !p.authors.some((a) => a.id === user.id)) {
    return <ErrorState error={new Error('Apenas os autores podem editar este projeto.')} />;
  }

  return (
    <Screen keyboard>
      <Eyebrow>Editar projeto</Eyebrow>
      <AppText variant="h1">{p.title}</AppText>
      <ProjectForm
        meta={meta.data}
        hue={p.hue}
        submitLabel="Salvar alterações"
        // preenche o formulário com os dados atuais do projeto
        initial={{
          image: p.image,
          title: p.title,
          subtitle: p.subtitle ?? '',
          summary: p.summary,
          description: p.description ?? '',
          // tags voltam a ser texto separado por vírgula
          tags: p.tags.join(', '),
          link: p.link ?? '',
          course: p.course,
          year: p.year,
        }}
        // salva e volta para a página do projeto
        onSubmit={async (values) => {
          await update.mutateAsync(values);
          toast('Projeto atualizado!');
          // se a tela foi aberta direto pelo link (web) não tem para onde voltar, então abre o projeto
          if (router.canGoBack()) router.back();
          else router.replace(`/projetos/${slug}`);
        }}
      />
    </Screen>
  );
}
