import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  loadDatabase,
  registerVote,
  resetElection,
  hasVoterVoted,
  updateCandidates,
  updateSettings,
  Candidate,
} from './server/db';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware para parsear JSON no body das requisições
  app.use(express.json());

  // Rota de verificação de integridade do servidor
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Obter lista de candidatos, total de votos e títulos da eleição
  app.get('/api/candidates', (_req, res) => {
    try {
      const db = loadDatabase();
      const totalVotes = db.candidates.reduce((acc, c) => acc + c.votes, 0);

      // Calcula porcentagens de cada candidato
      const candidatesWithStats = db.candidates.map((candidate) => {
        const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
        return {
          ...candidate,
          percentage: Number(percentage.toFixed(1)),
        };
      });

      res.json({
        electionTitle: db.electionTitle,
        electionSubtitle: db.electionSubtitle,
        candidates: candidatesWithStats,
        totalVotes,
      });
    } catch (err) {
      console.error('Erro ao buscar candidatos:', err);
      res.status(500).json({ error: 'Erro interno ao carregar dados dos candidatos.' });
    }
  });

  // Verificar se um eleitor específico já votou
  app.get('/api/voting-status', (req, res) => {
    try {
      const voterId = req.query.voterId as string;
      if (!voterId) {
        return res.status(400).json({ error: 'ID do eleitor é obrigatório.' });
      }

      const db = loadDatabase();
      const { voted, record } = hasVoterVoted(db, voterId);
      const totalVotes = db.candidates.reduce((acc, c) => acc + c.votes, 0);

      res.json({
        hasVoted: voted,
        votedCandidateId: record?.candidateId || null,
        votedAt: record?.votedAt || null,
        totalVotes,
      });
    } catch (err) {
      console.error('Erro ao verificar status de votação:', err);
      res.status(500).json({ error: 'Erro interno ao verificar voto.' });
    }
  });

  // Rota para registrar o voto
  app.post('/api/vote', (req, res) => {
    try {
      const { candidateId, voterId } = req.body;

      if (!candidateId || !voterId) {
        return res.status(400).json({
          error: 'É necessário informar o candidato e o ID do eleitor.',
        });
      }

      const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';

      const result = registerVote(candidateId, voterId, clientIp);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: result.message,
        });
      }

      const db = result.db!;
      const totalVotes = db.candidates.reduce((acc, c) => acc + c.votes, 0);

      const candidatesWithStats = db.candidates.map((candidate) => {
        const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
        return {
          ...candidate,
          percentage: Number(percentage.toFixed(1)),
        };
      });

      return res.json({
        success: true,
        message: result.message,
        votedCandidateId: candidateId,
        totalVotes,
        candidates: candidatesWithStats,
      });
    } catch (err) {
      console.error('Erro ao registrar voto:', err);
      return res.status(500).json({ error: 'Erro ao processar o voto no servidor.' });
    }
  });

  // Senha padrão de administração
  const ADMIN_PASSWORD = 'Senha123@';

  // Middleware ou verificação de senha nos endpoints de administração
  const verifyAdminPassword = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const password = req.headers['x-admin-password'] || req.body?.password;
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Senha de administração incorreta. Acesso negado.' });
    }
    next();
  };

  // Rota de Administração: Atualizar configurações da votação (título e subtítulo)
  app.post('/api/admin/update-settings', verifyAdminPassword, (req, res) => {
    try {
      const { electionTitle, electionSubtitle } = req.body;
      const db = updateSettings(electionTitle, electionSubtitle);
      res.json({
        success: true,
        message: 'Configurações da eleição atualizadas com sucesso!',
        electionTitle: db.electionTitle,
        electionSubtitle: db.electionSubtitle,
      });
    } catch (err) {
      console.error('Erro ao atualizar configurações:', err);
      res.status(500).json({ error: 'Erro ao salvar configurações da votação.' });
    }
  });

  // Rota para verificar a senha antes de abrir o painel
  app.post('/api/admin/verify-password', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      return res.json({ success: true, message: 'Senha correta.' });
    } else {
      return res.status(401).json({ success: false, error: 'Senha incorreta. Tente novamente.' });
    }
  });

  // Rota de Administração: Resetar votos (reiniciar eleição)
  app.post('/api/admin/reset', verifyAdminPassword, (_req, res) => {
    try {
      const db = resetElection();
      const totalVotes = 0;
      const candidatesWithStats = db.candidates.map((candidate) => ({
        ...candidate,
        percentage: 0,
      }));

      res.json({
        success: true,
        message: 'A eleição foi zerada com sucesso!',
        candidates: candidatesWithStats,
        totalVotes,
      });
    } catch (err) {
      console.error('Erro ao resetar eleição:', err);
      res.status(500).json({ error: 'Erro ao resetar votos.' });
    }
  });

  // Rota de Administração: Atualizar dados dos candidatos
  app.post('/api/admin/update-candidates', verifyAdminPassword, (req, res) => {
    try {
      const { candidates } = req.body as { candidates: Candidate[] };
      if (!Array.isArray(candidates) || candidates.length === 0) {
        return res.status(400).json({ error: 'Lista de candidatos inválida.' });
      }

      const db = updateCandidates(candidates);
      const totalVotes = db.candidates.reduce((acc, c) => acc + c.votes, 0);

      const candidatesWithStats = db.candidates.map((candidate) => {
        const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
        return {
          ...candidate,
          percentage: Number(percentage.toFixed(1)),
        };
      });

      res.json({
        success: true,
        message: 'Candidatos atualizados com sucesso!',
        candidates: candidatesWithStats,
        totalVotes,
      });
    } catch (err) {
      console.error('Erro ao atualizar candidatos:', err);
      res.status(500).json({ error: 'Erro ao salvar candidatos.' });
    }
  });

  // Configuração do Vite Middleware em modo Desenvolvimento ou Servidor de Arquivos em Produção
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Inicia o servidor na porta 3000 escutando em 0.0.0.0
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Votação Server] Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Falha ao iniciar o servidor:', err);
});
