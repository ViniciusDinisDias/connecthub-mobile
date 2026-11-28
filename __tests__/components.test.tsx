// Testing Library desenha o componente num ambiente de teste e deixa procurar elementos e simular toques
import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';

import type { Project } from '@/api/types';
import { ProjectCard } from '@/components/project/ProjectCard';
import { Button, ChipGroup, EmptyState, TextField } from '@/components/ui';
import { useForm } from '@/hooks/useForm';
import { ApiError } from '@/api/http';
import { ThemeProvider } from '@/providers/ThemeProvider';

// função falsa no lugar do router.push, para conferir para onde o app navegou
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

// atalho para desenhar qualquer coisa já dentro do ThemeProvider
const wrap = (ui: ReactNode) => render(<ThemeProvider>{ui}</ThemeProvider>);


// describe agrupa os testes de um componente; it é cada teste
describe('Button', () => {
  it('dispara onPress e expõe papel/rótulo acessíveis', async () => {
    const onPress = jest.fn();
    await wrap(<Button label="Publicar" onPress={onPress} />);
    // procura o botão pelo papel e nome e simula um toque
    await fireEvent.press(screen.getByRole('button', { name: 'Publicar' }));
    // expect confere se o resultado é o esperado
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('em loading fica ocupado e não aceita toque', async () => {
    const onPress = jest.fn();
    await wrap(<Button label="Salvar" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Salvar' });
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('ChipGroup', () => {
  // componente de apoio só para o teste, com estado de verdade
  function Harness({ toggleable }: { toggleable?: boolean }) {
    const [value, setValue] = useState('');
    return (
      <ChipGroup options={['React', 'Design']} value={value} onChange={setValue} allLabel="Todas" toggleable={toggleable} />
    );
  }

  it('marca um chip por vez e "Todas" limpa o filtro', async () => {
    await wrap(<Harness />);
    expect(screen.getByRole('button', { name: 'Todas' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'React' }));
    expect(screen.getByRole('button', { name: 'React' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Todas' })).not.toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByRole('button', { name: 'React' })).not.toBeSelected();
  });

  it('toggleable: tocar de novo desmarca', async () => {
    await wrap(<Harness toggleable />);
    await fireEvent.press(screen.getByRole('button', { name: 'Design' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Design' }));
    expect(screen.getByRole('button', { name: 'Todas' })).toBeSelected();
  });
});

describe('TextField', () => {
  it('mostra rótulo, contador e erro', async () => {
    await wrap(<TextField label="Resumo" value="abc" maxLength={300} showCount error="Muito curto." onChangeText={() => {}} />);
    expect(screen.getByText('Resumo')).toBeTruthy();
    expect(screen.getByText('3/300')).toBeTruthy();
    expect(screen.getByText('Muito curto.')).toBeTruthy();
  });
});

describe('useForm', () => {
  // formulário pequeno só para testar o hook useForm
  function Form({ onSubmit }: { onSubmit: () => Promise<void> }) {
    const form = useForm({ title: '' });
    return (
      <>
        <TextField label="Título" value={form.values.title} onChangeText={form.set('title')} error={form.fieldErrors.title} />
        {form.formError ? <EmptyState title={form.formError} /> : null}
        <Button label="Enviar" onPress={() => form.submit(onSubmit)} />
      </>
    );
  }

  it('distribui os erros da API nos campos e limpa ao editar', async () => {
    // simula a API respondendo erro 400 com erro no campo title
    const onSubmit = jest.fn(() => Promise.reject(new ApiError('Verifique os campos.', 400, { title: 'Curto demais.' })));
    await wrap(<Form onSubmit={onSubmit} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByText('Curto demais.')).toBeTruthy();
    expect(screen.getByText('Verifique os campos.')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Título'), 'Agenda ETEC');
    expect(screen.queryByText('Curto demais.')).toBeNull();
  });
});

describe('ProjectCard', () => {
  // projeto de exemplo para desenhar o card
  const project: Project = {
    id: '1',
    slug: 'agenda-etec',
    title: 'Agenda ETEC',
    subtitle: '',
    summary: 'Calendário da escola.',
    course: 'Desenvolvimento de Sistemas',
    year: '3º ano',
    tags: ['React', 'Mobile'],
    link: '',
    image: '',
    featured: true,
    hue: 10,
    likes: 7,
    liked: false,
    authors: [
      {
        id: 'u1',
        slug: 'lucas',
        name: 'Lucas Andrade',
        course: 'Desenvolvimento de Sistemas',
        year: '3º ano',
        bio: '',
        skills: [],
        avatar: '',
        instagram: '',
        linkedin: '',
        contactEmail: '',
        createdAt: '2026-01-01T00:00:00Z',
      },
    ],
    createdAt: '2026-03-12T12:00:00Z',
  };

  it('mostra título, selo, tags e curtidas; abre o projeto ao tocar', async () => {
    await wrap(<ProjectCard project={project} />);
    expect(screen.getByText('Agenda ETEC')).toBeTruthy();
    expect(screen.getByText('Destaque')).toBeTruthy();
    expect(screen.getByText('React')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /Agenda ETEC/ }));
    expect(mockPush).toHaveBeenCalledWith('/projetos/agenda-etec');
  });
});
