/**
 * Configuração dos Candidatos da Votação
 * 
 * Você pode alterar facilmente os nomes, cargos, descrições e fotos dos candidatos abaixo.
 * As alterações feitas aqui servem como referência de padrão do sistema.
 */

export interface CandidateConfig {
  id: string;
  name: string;
  photoUrl: string;
  role: string;
  bio: string;
}

export const INITIAL_CANDIDATES: CandidateConfig[] = [
  {
    id: 'candidato-1',
    name: 'Candidato 1 — Ana Silva',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Comprometida com a transparência, escuta ativa e melhorias contínuas para todos.',
  },
  {
    id: 'candidato-2',
    name: 'Candidato 2 — Bruno Costa',
    photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Focado em inovação, comunicação direta e solução eficiente de problemas.',
  },
  {
    id: 'candidato-3',
    name: 'Candidato 3 — Carla Oliveira',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Experiência em liderança colaborativa e forte dedicação aos projetos coletivos.',
  },
  {
    id: 'candidato-4',
    name: 'Candidato 4 — Daniel Santos',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Trabalho em equipe, ética profissional e compromisso com resultados positivos.',
  },
];
