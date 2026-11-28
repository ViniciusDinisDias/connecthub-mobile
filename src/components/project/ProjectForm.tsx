import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';

import type { Meta, ProjectInput } from '@/api/types';
import { ImageField } from '@/components/forms/ImageField';
import { Button, ChipGroup, FieldGroup, FormAlert, TextField } from '@/components/ui';
import { useForm } from '@/hooks/useForm';
import { spacing } from '@/theme/tokens';

// os valores do formulário têm o mesmo formato que a API espera
export type ProjectFormValues = ProjectInput;

// valores iniciais vazios para um projeto novo
export const emptyProjectValues = (defaults: { course?: string; year?: string } = {}): ProjectFormValues => ({
  image: '',
  title: '',
  subtitle: '',
  summary: '',
  description: '',
  tags: '',
  link: '',
  course: defaults.course ?? '',
  year: defaults.year ?? '',
});

// props do formulário
interface ProjectFormProps {
  meta: Meta;
  initial: ProjectFormValues;
  submitLabel: string;
  /** Chamado com os valores; erros da API (`details`) voltam para os campos automaticamente. */
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  /** Matiz da capa (projeto existente) para a pré-visualização. */
  hue?: number;
}

/**
 * Formulário de projeto — o mesmo para publicar e editar (como `projectForm()` do site).
 * Limites de caracteres iguais aos do servidor; a validação final é sempre a do servidor.
 */
export function ProjectForm({ meta, initial, submitLabel, onSubmit, hue }: ProjectFormProps) {
  // hook do formulário com os valores iniciais
  const form = useForm<ProjectFormValues>(initial);
  // prévia local da foto escolhida
  const [preview, setPreview] = useState<string>();
  // true enquanto a foto está sendo enviada
  const [uploading, setUploading] = useState(false);
  // err é só um apelido para fieldErrors
  const { values, set, fieldErrors: err } = form;

  // refs para passar o foco para o próximo campo ao apertar "próximo" no teclado
  const subtitleRef = useRef<TextInputInstance>(null);
  const summaryRef = useRef<TextInputInstance>(null);

  return (
    <View style={{ gap: spacing.lg }}>
      <FormAlert message={form.formError} />
      {/* campo da foto de capa */}
      <ImageField
        preset="cover"
        label="Foto do projeto"
        hint="Aparece no card e na página do projeto (recorte 16:9 automático)."
        value={values.image}
        previewUri={preview}
        onChange={(url, uri) => {
          set('image')(url);
          setPreview(uri);
        }}
        onBusyChange={setUploading}
        error={err.image}
        preview={{ name: values.title, course: values.course, hue }}
      />
      {/* campos de texto, cada um ligado a um valor do formulário */}
      <TextField
        label="Título"
        value={values.title}
        onChangeText={set('title')}
        maxLength={80}
        placeholder="Ex.: Agenda ETEC"
        error={err.title}
        returnKeyType="next"
        onSubmitEditing={() => subtitleRef.current?.focus()}
        submitBehavior="submit"
      />
      <TextField
        ref={subtitleRef}
        label="Subtítulo (opcional)"
        value={values.subtitle}
        onChangeText={set('subtitle')}
        maxLength={120}
        error={err.subtitle}
        returnKeyType="next"
        onSubmitEditing={() => summaryRef.current?.focus()}
        submitBehavior="submit"
      />
      {/* curso e ano são escolhidos por chips */}
      <FieldGroup label="Curso" error={err.course}>
        <ChipGroup layout="wrap" options={meta.courses} value={values.course} onChange={set('course')} accessibilityLabel="Curso" />
      </FieldGroup>
      <FieldGroup label="Ano" error={err.year}>
        <ChipGroup layout="wrap" options={meta.years} value={values.year} onChange={set('year')} accessibilityLabel="Ano" />
      </FieldGroup>
      <TextField
        ref={summaryRef}
        label="Resumo"
        value={values.summary}
        onChangeText={set('summary')}
        maxLength={300}
        showCount
        multiline
        placeholder="Em poucas linhas, o que é o projeto?"
        error={err.summary}
      />
      <TextField
        label="Descrição completa (opcional)"
        value={values.description}
        onChangeText={set('description')}
        maxLength={4000}
        showCount
        multiline
        error={err.description}
        inputStyle={{ minHeight: 160 }}
      />
      <TextField
        label="Tags (separadas por vírgula)"
        value={values.tags}
        onChangeText={set('tags')}
        placeholder="Inovação, React, Design"
        hint="Até 8 tags."
        error={err.tags}
        autoCapitalize="words"
      />
      <TextField
        label="Link do projeto (opcional)"
        value={values.link}
        onChangeText={set('link')}
        maxLength={500}
        placeholder="https://"
        hint="Site, repositório (GitHub), vídeo ou apresentação."
        error={err.link}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {/* botão de enviar; fica travado enquanto a foto sobe */}
      <Button
        label={uploading ? 'Aguarde o envio da foto…' : submitLabel}
        fullWidth
        loading={form.submitting}
        disabled={uploading}
        onPress={() => form.submit(onSubmit)}
      />
    </View>
  );
}
