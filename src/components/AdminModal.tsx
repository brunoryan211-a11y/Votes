import React, { useState } from 'react';
import { CandidateWithStats } from '../types';
import {
  X,
  RotateCcw,
  Save,
  Settings,
  UserPen,
  AlertTriangle,
  Loader2,
  Check,
  RefreshCw,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  KeyRound,
  BarChart3,
  Crown,
  Type,
  Sparkles,
} from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  candidates: CandidateWithStats[];
  electionTitle: string;
  electionSubtitle: string;
  totalVotes: number;
  onClose: () => void;
  onResetElection: (password: string) => Promise<void>;
  onUpdateCandidates: (updatedCandidates: CandidateWithStats[], password: string) => Promise<void>;
  onUpdateSettings: (title: string, subtitle: string, password: string) => Promise<void>;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  candidates,
  electionTitle,
  electionSubtitle,
  totalVotes,
  onClose,
  onResetElection,
  onUpdateCandidates,
  onUpdateSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'edit' | 'settings' | 'reset'>('overview');
  const [editedCandidates, setEditedCandidates] = useState<CandidateWithStats[]>(candidates);
  
  // Configurações do título e subtítulo
  const [titleInput, setTitleInput] = useState(electionTitle);
  const [subtitleInput, setSubtitleInput] = useState(electionSubtitle);

  // Estados de Autenticação com Senha
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [verifiedPassword, setVerifiedPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Estados de Operação
  const [isLoading, setIsLoading] = useState(false);
  const [isResetConfirming, setIsResetConfirming] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Sincroniza ao abrir
  React.useEffect(() => {
    if (isOpen) {
      setEditedCandidates(candidates);
      setTitleInput(electionTitle);
      setSubtitleInput(electionSubtitle);
      setIsResetConfirming(false);
      setFeedbackMsg(null);
    } else {
      setPasswordInput('');
      setAuthError(null);
    }
  }, [isOpen, candidates, electionTitle, electionSubtitle]);

  if (!isOpen) return null;

  // Processa a validação da senha de administrador
  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;

    setIsVerifying(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/admin/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setVerifiedPassword(passwordInput);
        setAuthError(null);
      } else {
        setAuthError(data.error || 'Senha incorreta. Tente novamente.');
      }
    } catch (err) {
      console.error(err);
      setAuthError('Erro ao verificar senha com o servidor.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFieldChange = (index: number, field: keyof CandidateWithStats, value: string) => {
    const updated = [...editedCandidates];
    updated[index] = { ...updated[index], [field]: value };
    setEditedCandidates(updated);
  };

  const handleSaveCandidates = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFeedbackMsg(null);
    try {
      await onUpdateCandidates(editedCandidates, verifiedPassword);
      setFeedbackMsg('Candidatos atualizados com sucesso!');
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (err: any) {
      console.error(err);
      setFeedbackMsg(err.message || 'Erro ao salvar candidatos.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFeedbackMsg(null);
    try {
      await onUpdateSettings(titleInput, subtitleInput, verifiedPassword);
      setFeedbackMsg('Configurações da eleição salvas com sucesso!');
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (err: any) {
      console.error(err);
      setFeedbackMsg(err.message || 'Erro ao salvar configurações.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    setIsLoading(true);
    try {
      await onResetElection(verifiedPassword);
      setIsResetConfirming(false);
      setFeedbackMsg('Eleição zerada e nova votação iniciada!');
      setTimeout(() => {
        setFeedbackMsg(null);
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setFeedbackMsg(err.message || 'Erro ao resetar eleição.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoutAdmin = () => {
    setIsAuthenticated(false);
    setVerifiedPassword('');
    setPasswordInput('');
    setAuthError(null);
  };

  const maxVotes = Math.max(...candidates.map((c) => c.votes), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
        {/* Cabeçalho do Painel */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-600 rounded-lg text-white">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white leading-none">Painel do Administrador</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Gestão segura do sistema de votação</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={handleLogoutAdmin}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Sair do modo administrador"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Bloquear</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TELA DE AUTENTICAÇÃO COM SENHA */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-10 flex flex-col items-center justify-center text-center my-auto space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <ShieldCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-md">
              <h4 className="text-xl font-extrabold text-slate-900">
                Acesso ao Painel do Administrador
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Digite a senha de administrador para gerenciar candidatos, visualizar resultados ou reiniciar a votação.
              </p>
            </div>

            <form onSubmit={handleVerifyPassword} className="w-full max-w-sm space-y-4 pt-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Digite a senha de administrador"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full text-sm pl-10 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none transition-all"
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {authError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 animate-in fade-in">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isVerifying || !passwordInput.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {isVerifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>Acessar Painel</span>
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navegação por Abas no Painel */}
            <div className="bg-slate-100 px-6 pt-3 flex flex-wrap gap-2 border-b border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-3.5 py-2.5 rounded-t-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'overview'
                    ? 'bg-white text-blue-600 border-t-2 border-blue-600 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Resultados</span>
              </button>

              <button
                onClick={() => setActiveTab('edit')}
                className={`px-3.5 py-2.5 rounded-t-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'edit'
                    ? 'bg-white text-blue-600 border-t-2 border-blue-600 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPen className="w-4 h-4" />
                <span>Editar Candidatos</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3.5 py-2.5 rounded-t-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'settings'
                    ? 'bg-white text-blue-600 border-t-2 border-blue-600 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Configurações</span>
              </button>

              <button
                onClick={() => setActiveTab('reset')}
                className={`px-3.5 py-2.5 rounded-t-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'reset'
                    ? 'bg-white text-red-600 border-t-2 border-red-600 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Zerar / Nova Votação</span>
              </button>
            </div>

            {/* Banner de Feedback de Operação */}
            {feedbackMsg && (
              <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 px-6 py-2 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{feedbackMsg}</span>
              </div>
            )}

            {/* Conteúdo Principal das Abas do Painel */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* ABA 1: VISÃO GERAL DOS RESULTADOS */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-base">
                        Relatório de Apuração do Administrador
                      </h4>
                      <p className="text-xs text-slate-500">
                        Total geral computado: <strong className="text-slate-900 font-bold">{totalVotes} votes</strong>
                      </p>
                    </div>
                    <span className="bg-blue-50 text-blue-700 font-bold text-xs px-3 py-1 rounded-full border border-blue-100">
                      Modo Admin Ativo
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {candidates.map((cand) => {
                      const isLeader = maxVotes > 0 && cand.votes === maxVotes;
                      return (
                        <div
                          key={cand.id}
                          className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={cand.photoUrl}
                              alt={cand.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 text-sm">{cand.name}</span>
                                {isLeader && (
                                  <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                                )}
                              </div>
                              <span className="text-xs text-slate-500 font-medium">
                                {cand.votes} {cand.votes === 1 ? 'voto' : 'votos'}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-extrabold text-blue-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                              {cand.percentage}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ABA 2: EDITAR CANDIDATOS */}
              {activeTab === 'edit' && (
                <form onSubmit={handleSaveCandidates} className="space-y-6">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Altere os nomes, fotos e informações dos 4 candidatos. As alterações serão salvas diretamente no banco de dados do servidor.
                  </p>

                  <div className="space-y-4">
                    {editedCandidates.map((cand, idx) => (
                      <div
                        key={cand.id}
                        className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <span className="text-xs font-bold text-blue-600 uppercase">
                            Candidato {idx + 1}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">ID: {cand.id}</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Nome do Candidato
                            </label>
                            <input
                              type="text"
                              value={cand.name}
                              onChange={(e) => handleFieldChange(idx, 'name', e.target.value)}
                              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Cargo / Título
                            </label>
                            <input
                              type="text"
                              value={cand.role}
                              onChange={(e) => handleFieldChange(idx, 'role', e.target.value)}
                              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            URL da Foto
                          </label>
                          <input
                            type="url"
                            value={cand.photoUrl}
                            onChange={(e) => handleFieldChange(idx, 'photoUrl', e.target.value)}
                            className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-[11px]"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Descrição / Bio Curta
                          </label>
                          <textarea
                            value={cand.bio}
                            onChange={(e) => handleFieldChange(idx, 'bio', e.target.value)}
                            className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-md cursor-pointer transition-colors"
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span>Salvar Candidatos</span>
                    </button>
                  </div>
                </form>
              )}

              {/* ABA 3: CONFIGURAÇÕES DA VOTAÇÃO */}
              {activeTab === 'settings' && (
                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <p className="text-xs text-slate-500">
                    Personalize o título principal e o subtítulo que aparecem na página da votação.
                  </p>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Título da Votação
                      </label>
                      <input
                        type="text"
                        value={titleInput}
                        onChange={(e) => setTitleInput(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold"
                        placeholder="Votação para Representante"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Subtítulo da Votação
                      </label>
                      <input
                        type="text"
                        value={subtitleInput}
                        onChange={(e) => setSubtitleInput(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        placeholder="Escolha apenas uma pessoa para representar vocês."
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-3 px-6 rounded-xl text-xs flex items-center gap-2 shadow-md cursor-pointer transition-colors"
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span>Salvar Configurações</span>
                    </button>
                  </div>
                </form>
              )}

              {/* ABA 4: ZERAR / INICIAR NOVA VOTAÇÃO */}
              {activeTab === 'reset' && (
                <div className="space-y-6 text-center py-4">
                  <div className="p-4 bg-red-50 text-red-700 rounded-2xl border border-red-200 inline-block">
                    <AlertTriangle className="w-10 h-10 mx-auto" />
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h4 className="text-xl font-bold text-slate-900">
                      Zerar a Votação e Iniciar Novo Ciclo
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Esta operação irá zerar todos os votos registrados no banco de dados e permitirá que novos eleitores façam a escolha novamente.
                    </p>
                  </div>

                  {!isResetConfirming ? (
                    <button
                      onClick={() => setIsResetConfirming(true)}
                      className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold py-3 px-6 rounded-xl text-xs inline-flex items-center gap-2 shadow-md transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Iniciar Nova Votação (Zerar Votos)</span>
                    </button>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto space-y-3">
                      <p className="text-xs font-bold text-red-600">
                        Tem certeza que deseja apagar todos os votos gravados no banco de dados agora?
                      </p>
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => setIsResetConfirming(false)}
                          disabled={isLoading}
                          className="py-2 px-4 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleReset}
                          disabled={isLoading}
                          className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
                        >
                          {isLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          <span>Sim, Zerar Votação</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
