import React from 'react';
import { CandidateWithStats } from '../types';
import { BarChart3, Crown, RefreshCw, Trophy, Users } from 'lucide-react';

interface ResultsSectionProps {
  candidates: CandidateWithStats[];
  totalVotes: number;
  isRefreshing?: boolean;
  onManualRefresh?: () => void;
}

export const ResultsSection: React.FC<ResultsSectionProps> = ({
  candidates,
  totalVotes,
  isRefreshing = false,
  onManualRefresh,
}) => {
  // Encontra a maior quantidade de votos para destacar o líder da eleição
  const maxVotes = Math.max(...candidates.map((c) => c.votes), 0);

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-6">
      {/* Cabeçalho da Seção de Resultados */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Resultado da votação
            </h2>
            <p className="text-xs text-slate-500">
              Apuração em tempo real • Total de {totalVotes} {totalVotes === 1 ? 'voto' : 'votos'}
            </p>
          </div>
        </div>

        {/* Status de atualização / Botão de Atualizar */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-200/60">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Ao Vivo</span>
          </div>

          {onManualRefresh && (
            <button
              onClick={onManualRefresh}
              disabled={isRefreshing}
              title="Atualizar apuração"
              className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors flex items-center gap-1 text-xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>
          )}
        </div>
      </div>

      {/* Lista de Resultados dos Candidatos com Barra de Progresso */}
      <div className="space-y-6">
        {candidates.map((candidate) => {
          const isLeader = maxVotes > 0 && candidate.votes === maxVotes;
          const percentage = candidate.percentage || 0;

          return (
            <div
              key={candidate.id}
              className={`p-4 rounded-2xl transition-all border ${
                isLeader
                  ? 'bg-amber-50/40 border-amber-200/80 shadow-xs'
                  : 'bg-slate-50/50 border-slate-200/60'
              }`}
            >
              {/* Informações Numéricas do Candidato */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-200 shadow-2xs shrink-0">
                    <img
                      src={candidate.photoUrl}
                      alt={candidate.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-base sm:text-lg">
                        {candidate.name}
                      </span>
                      {isLeader && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
                          <Crown className="w-3 h-3 text-amber-600 fill-amber-500" />
                          Líder
                        </span>
                      )}
                    </div>
                    {/* Linha com votos — porcentagem exatamente como o formato do enunciado */}
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
                      <strong className="text-slate-900">{candidate.votes}</strong>{' '}
                      {candidate.votes === 1 ? 'voto' : 'votos'}{' '}
                      <span className="text-slate-400 font-normal mx-1">—</span>{' '}
                      <span className="text-blue-600 font-bold">{percentage}%</span>
                    </p>
                  </div>
                </div>

                {/* Badge de Porcentagem em Destaque */}
                <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-xl border border-blue-100 text-sm font-extrabold self-center">
                  {percentage}%
                </div>
              </div>

              {/* Barra de Progresso Visual */}
              <div className="relative w-full h-4 bg-slate-200/80 rounded-full overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    isLeader
                      ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-500'
                  }`}
                  style={{ width: `${Math.max(percentage, 0)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumo e Informação Rodapé da Seção */}
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          <span>Apuração atualizada automaticamente ao receber novos votos.</span>
        </div>
        <span className="font-semibold text-slate-700">100% Auditável</span>
      </div>
    </section>
  );
};
