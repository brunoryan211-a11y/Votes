import React, { useState, useEffect, useCallback } from 'react';
import { CandidateWithStats } from './types';
import { Header } from './components/Header';
import { CandidateCard } from './components/CandidateCard';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ResultsSection } from './components/ResultsSection';
import { SuccessBanner } from './components/SuccessBanner';
import { AdminModal } from './components/AdminModal';
import { Footer } from './components/Footer';
import { getOrCreateVoterId } from './utils/voterId';
import { Vote, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function App() {
  // Estados principais
  const [title, setTitle] = useState('Votação para Representante');
  const [subtitle, setSubtitle] = useState('Escolha apenas uma pessoa para representar vocês.');
  const [candidates, setCandidates] = useState<CandidateWithStats[]>([]);
  const [totalVotes, setTotalVotes] = useState<number>(0);

  // Estado do Eleitor
  const [hasVoted, setHasVoted] = useState<boolean>(false);
  const [votedCandidateId, setVotedCandidateId] = useState<string | null>(null);

  // Estados dos Modais e Requisições
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateWithStats | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isVoting, setIsVoting] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshingResults, setIsRefreshingResults] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const voterId = getOrCreateVoterId();

  // Carrega os candidatos e total de votos da API do servidor
  const fetchCandidates = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshingResults(true);
    try {
      const res = await fetch('/api/candidates');
      if (!res.ok) throw new Error('Falha ao obter candidatos do servidor.');
      const data = await res.json();

      setCandidates(data.candidates || []);
      setTotalVotes(data.totalVotes || 0);
      if (data.electionTitle) setTitle(data.electionTitle);
      if (data.electionSubtitle) setSubtitle(data.electionSubtitle);
      setErrorMessage(null);
    } catch (err) {
      console.error('Erro ao buscar apuração:', err);
      if (!isSilent) {
        setErrorMessage('Não foi possível se conectar ao servidor de votação.');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshingResults(false);
    }
  }, []);

  // Verifica se este dispositivo/eleitor já votou
  const checkVotingStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/voting-status?voterId=${encodeURIComponent(voterId)}`);
      if (res.ok) {
        const status = await res.json();
        setHasVoted(status.hasVoted);
        setVotedCandidateId(status.votedCandidateId || null);
      }
    } catch (err) {
      console.error('Erro ao verificar status do eleitor:', err);
    }
  }, [voterId]);

  // Efeito inicial ao montar a aplicação
  useEffect(() => {
    fetchCandidates();
    checkVotingStatus();

    // Polling a cada 4 segundos para atualizar a apuração em tempo real
    const interval = setInterval(() => {
      fetchCandidates(true);
      checkVotingStatus();
    }, 4000);

    return () => clearInterval(interval);
  }, [fetchCandidates, checkVotingStatus]);

  // Ação de clicar no botão "VOTAR" de um candidato
  const handleSelectToVote = (candidate: CandidateWithStats) => {
    if (hasVoted) return;
    setSelectedCandidate(candidate);
    setIsModalOpen(true);
  };

  // Ação de confirmar voto no modal
  const handleConfirmVote = async () => {
    if (!selectedCandidate || isVoting || hasVoted) return;

    setIsVoting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: selectedCandidate.id,
          voterId: voterId,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Não foi possível registrar seu voto.');
      }

      // Voto gravado com sucesso no banco de dados!
      setHasVoted(true);
      setVotedCandidateId(selectedCandidate.id);
      if (data.candidates) setCandidates(data.candidates);
      if (typeof data.totalVotes === 'number') setTotalVotes(data.totalVotes);

      // Fecha o modal de confirmação
      setIsModalOpen(false);
      setSelectedCandidate(null);
    } catch (err: any) {
      console.error('Erro ao votar:', err);
      setErrorMessage(err.message || 'Ocorreu um erro ao processar seu voto.');
      setIsModalOpen(false);
    } finally {
      setIsVoting(false);
    }
  };

  // Reseta a eleição no painel administrativo
  const handleResetElection = async (password: string) => {
    const res = await fetch('/api/admin/reset', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Falha ao resetar eleição.');
    }
    const data = await res.json();

    setCandidates(data.candidates);
    setTotalVotes(0);
    setHasVoted(false);
    setVotedCandidateId(null);
  };

  // Atualiza os candidatos no painel administrativo
  const handleUpdateCandidates = async (updated: CandidateWithStats[], password: string) => {
    const res = await fetch('/api/admin/update-candidates', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ candidates: updated, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Falha ao salvar candidatos.');
    }
    const data = await res.json();

    setCandidates(data.candidates);
    if (typeof data.totalVotes === 'number') setTotalVotes(data.totalVotes);
  };

  // Atualiza títulos e subtítulos no painel administrativo
  const handleUpdateSettings = async (newTitle: string, newSubtitle: string, password: string) => {
    const res = await fetch('/api/admin/update-settings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ electionTitle: newTitle, electionSubtitle: newSubtitle, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Falha ao salvar configurações.');
    }
    const data = await res.json();

    if (data.electionTitle) setTitle(data.electionTitle);
    if (data.electionSubtitle) setSubtitle(data.electionSubtitle);
  };

  // Candidato no qual o usuário votou
  const votedCandidateObj = candidates.find((c) => c.id === votedCandidateId) || null;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans flex flex-col selection:bg-blue-500 selection:text-white antialiased">
      {/* Cabeçalho Principal */}
      <Header
        title={title}
        subtitle={subtitle}
        totalVotes={totalVotes}
        hasVoted={hasVoted}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 -mt-8 relative z-20 space-y-10 pb-12">
        {/* Banner de Erro caso ocorra alguma falha */}
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl shadow-md flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs text-red-800">
              <strong className="font-bold block text-sm">Atenção</strong>
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-red-500 hover:text-red-800 text-xs font-bold"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Banner de Sucesso ("Seu voto foi registrado com sucesso!") */}
        {hasVoted && <SuccessBanner votedCandidate={votedCandidateObj} />}

        {/* Grid dos 4 Candidatos */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <Vote className="w-5 h-5 text-blue-600" />
              <span>Candidatos ao Cargo de Representante</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              4 opções disponíveis
            </span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm animate-pulse h-80 flex flex-col items-center justify-between"
                >
                  <div className="w-28 h-28 bg-slate-200 rounded-2xl mb-4" />
                  <div className="w-3/4 h-5 bg-slate-200 rounded mb-2" />
                  <div className="w-full h-10 bg-slate-100 rounded-xl" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  hasVoted={hasVoted}
                  votedCandidateId={votedCandidateId}
                  onSelectToVote={handleSelectToVote}
                />
              ))}
            </div>
          )}
        </section>

        {/* Seção do Resultado da Votação */}
        <ResultsSection
          candidates={candidates}
          totalVotes={totalVotes}
          isRefreshing={isRefreshingResults}
          onManualRefresh={() => fetchCandidates(false)}
        />
      </main>

      {/* Modal de Confirmação de Voto */}
      <ConfirmationModal
        isOpen={isModalOpen}
        candidate={selectedCandidate}
        isLoading={isVoting}
        onConfirm={handleConfirmVote}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedCandidate(null);
        }}
      />

      {/* Painel Administrativo */}
      <AdminModal
        isOpen={isAdminOpen}
        candidates={candidates}
        electionTitle={title}
        electionSubtitle={subtitle}
        totalVotes={totalVotes}
        onClose={() => setIsAdminOpen(false)}
        onResetElection={handleResetElection}
        onUpdateCandidates={handleUpdateCandidates}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Rodapé */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />
    </div>
  );
}
