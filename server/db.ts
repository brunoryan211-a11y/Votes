import fs from 'fs';
import path from 'path';

export interface Candidate {
  id: string;
  name: string;
  photoUrl: string;
  role: string;
  bio: string;
  votes: number;
}

export interface VoterRecord {
  voterId: string;
  candidateId: string;
  votedAt: string;
  ip?: string;
}

export interface DatabaseSchema {
  candidates: Candidate[];
  voters: VoterRecord[];
  electionTitle: string;
  electionSubtitle: string;
  createdAt: string;
}

// Caminho para o arquivo do banco de dados no servidor
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'voting_db.json');

// Candidatos padrão configuráveis (Candidatos 1 a 4)
export const DEFAULT_CANDIDATES: Candidate[] = [
  {
    id: 'candidato-1',
    name: 'Candidato 1 — Ana Silva',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Comprometida com a transparência, escuta ativa e melhorias contínuas para todos.',
    votes: 0,
  },
  {
    id: 'candidato-2',
    name: 'Candidato 2 — Bruno Costa',
    photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Focado em inovação, comunicação direta e solução eficiente de problemas.',
    votes: 0,
  },
  {
    id: 'candidato-3',
    name: 'Candidato 3 — Carla Oliveira',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Experiência em liderança colaborativa e forte dedicação aos projetos coletivos.',
    votes: 0,
  },
  {
    id: 'candidato-4',
    name: 'Candidato 4 — Daniel Santos',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=600',
    role: 'Representante',
    bio: 'Trabalho em equipe, ética profissional e compromisso com resultados positivos.',
    votes: 0,
  },
];

// Garante que o diretório de dados existe
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Carrega os dados do arquivo JSON persistente
export function loadDatabase(): DatabaseSchema {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const data = JSON.parse(raw) as DatabaseSchema;
      // Garante que existam exatamente os candidatos
      if (data && Array.isArray(data.candidates) && data.candidates.length > 0) {
        return data;
      }
    } catch (err) {
      console.error('Erro ao ler banco de dados. Criando novo banco...', err);
    }
  }

  // Inicializa banco de dados do zero se não existir
  const initialDb: DatabaseSchema = {
    candidates: DEFAULT_CANDIDATES,
    voters: [],
    electionTitle: 'Votação para Representante',
    electionSubtitle: 'Escolha apenas uma pessoa para representar vocês.',
    createdAt: new Date().toISOString(),
  };

  saveDatabase(initialDb);
  return initialDb;
}

// Salva os dados de forma atômica no disco para evitar corrupção de dados
export function saveDatabase(db: DatabaseSchema): void {
  ensureDataDir();
  const tempFile = `${DB_FILE}.tmp`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Erro ao salvar no banco de dados:', err);
  }
}

// Verifica se um eleitor já votou
export function hasVoterVoted(db: DatabaseSchema, voterId: string): { voted: boolean; record?: VoterRecord } {
  if (!voterId) return { voted: false };
  const record = db.voters.find((v) => v.voterId === voterId);
  return { voted: !!record, record };
}

// Registra um novo voto de forma atômica
export function registerVote(candidateId: string, voterId: string, clientIp?: string): {
  success: boolean;
  message: string;
  db?: DatabaseSchema;
} {
  const db = loadDatabase();

  // Valida se o eleitor já votou
  const { voted } = hasVoterVoted(db, voterId);
  if (voted) {
    return {
      success: false,
      message: 'Você já votou nesta eleição! Cada pessoa pode votar apenas uma vez.',
    };
  }

  // Busca o candidato
  const candidate = db.candidates.find((c) => c.id === candidateId);
  if (!candidate) {
    return {
      success: false,
      message: 'Candidato não encontrado.',
    };
  }

  // Registra o voto
  candidate.votes += 1;
  db.voters.push({
    voterId,
    candidateId,
    votedAt: new Date().toISOString(),
    ip: clientIp || 'unknown',
  });

  // Salva a alteração no banco de dados
  saveDatabase(db);

  return {
    success: true,
    message: 'Seu voto foi registrado com sucesso!',
    db,
  };
}

// Reseta a eleição (limpa os votos mantendo os candidatos)
export function resetElection(): DatabaseSchema {
  const db = loadDatabase();
  db.candidates = db.candidates.map((c) => ({ ...c, votes: 0 }));
  db.voters = [];
  saveDatabase(db);
  return db;
}

// Atualiza informações dos candidatos (nomes, fotos, etc.)
export function updateCandidates(updatedCandidates: Candidate[]): DatabaseSchema {
  const db = loadDatabase();
  db.candidates = updatedCandidates;
  saveDatabase(db);
  return db;
}

// Atualiza configurações da eleição (título e subtítulo)
export function updateSettings(electionTitle?: string, electionSubtitle?: string): DatabaseSchema {
  const db = loadDatabase();
  if (typeof electionTitle === 'string' && electionTitle.trim()) {
    db.electionTitle = electionTitle.trim();
  }
  if (typeof electionSubtitle === 'string' && electionSubtitle.trim()) {
    db.electionSubtitle = electionSubtitle.trim();
  }
  saveDatabase(db);
  return db;
}
