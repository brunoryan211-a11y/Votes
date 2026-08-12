import React from 'react';
import { CandidateWithStats } from '../types';
import { CheckCircle2, Vote, Award, UserCheck } from 'lucide-react';

interface CandidateCardProps {
  candidate: CandidateWithStats;
  hasVoted: boolean;
  votedCandidateId: string | null;
  onSelectToVote: (candidate: CandidateWithStats) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  hasVoted,
  votedCandidateId,
  onSelectToVote,
}) => {
  const isSelectedByMe = votedCandidateId === candidate.id;

  return (
    <div
      className={`group relative bg-white rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md ${
        isSelectedByMe
          ? 'border-emerald-500 ring-2 ring-emerald-500/20'
          : hasVoted
          ? 'border-slate-200/80 opacity-90'
          : 'border-slate-200/90 hover:border-blue-400/80'
      }`}
    >
      {/* Badge de Seleção (Se for o candidato votado pelo usuário) */}
      {isSelectedByMe && (
        <div className="absolute top-3 right-3 z-10 bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Seu Voto</span>
        </div>
      )}

      {/* Conteúdo Principal */}
      <div className="p-5 flex flex-col items-center text-center">
        {/* Container da Foto com Moldura Elegante */}
        <div className="relative mb-4 w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shadow-md border-2 border-slate-100 group-hover:scale-[1.02] transition-transform duration-300">
          <img
            src={candidate.photoUrl}
            alt={candidate.name}
            className="w-full h-full object-cover object-center"
            loading="lazy"
            onError={(e) => {
              // Fallback para imagem padrão caso o link da foto falhe
              (e.target as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400';
            }}
          />
          <div className="absolute inset-0 ring-1 ring-black/10 rounded-2xl pointer-events-none" />
        </div>

        {/* Cargo / Tag */}
        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md mb-1.5 border border-blue-100">
          {candidate.role || 'Candidato'}
        </span>

        {/* Nome do Candidato */}
        <h3 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1 mb-1">
          {candidate.name}
        </h3>

        {/* Descrição / Bio */}
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 px-1 mb-4 h-9">
          {candidate.bio}
        </p>

        {/* Placa de Votos Recebidos */}
        <div className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 flex items-center justify-between mb-4 text-xs">
          <span className="text-slate-500 font-medium">Votos recebidos:</span>
          <span className="font-extrabold text-slate-900 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200/80 shadow-2xs">
            {candidate.votes} {candidate.votes === 1 ? 'voto' : 'votos'}
          </span>
        </div>
      </div>

      {/* Rodapé com Botão "VOTAR" */}
      <div className="p-4 pt-0">
        {hasVoted ? (
          isSelectedByMe ? (
            <button
              disabled
              className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-sm opacity-100 cursor-default"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Voto Confirmado</span>
            </button>
          ) : (
            <button
              disabled
              className="w-full bg-slate-100 text-slate-400 font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-sm cursor-not-allowed border border-slate-200/60"
            >
              <span>Votação Concluída</span>
            </button>
          )
        ) : (
          <button
            onClick={() => onSelectToVote(candidate)}
            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer"
          >
            <Vote className="w-4 h-4" />
            <span>VOTAR</span>
          </button>
        )}
      </div>
    </div>
  );
};
