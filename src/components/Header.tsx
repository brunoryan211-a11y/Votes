import React from 'react';
import { Vote, ShieldCheck, Settings, Users, Sparkles } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle: string;
  totalVotes: number;
  hasVoted: boolean;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  totalVotes,
  hasVoted,
  onOpenAdmin,
}) => {
  return (
    <header className="w-full bg-slate-900 text-white pt-10 pb-16 px-4 relative overflow-hidden border-b border-slate-800 shadow-xl">
      {/* Elementos visuais sutis de fundo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full opacity-10 pointer-events-none flex justify-between">
        <div className="w-72 h-72 bg-blue-500 rounded-full blur-3xl -top-20 -left-20 relative" />
        <div className="w-72 h-72 bg-emerald-500 rounded-full blur-3xl -top-20 -right-20 relative" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Barra superior de acao e status */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-2 bg-slate-800/80 backdrop-blur border border-slate-700/60 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="tracking-wide uppercase text-[11px] font-semibold text-emerald-400">
              Sistema Oficial de Votação
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700/80 px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-300">
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span>
                Total de votos: <strong className="text-white font-bold">{totalVotes}</strong>
              </span>
            </div>

            <button
              onClick={onOpenAdmin}
              title="Gerenciar Candidatos e Eleição"
              className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center justify-center cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Título Principal e Mensagem exigidos pelo usuário */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600/20 text-blue-400 rounded-2xl mb-2 border border-blue-500/30">
            <Vote className="w-8 h-8 text-blue-400" />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {title}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            {subtitle}
          </p>

          {/* Badge de estado do usuário */}
          {hasVoted && (
            <div className="inline-flex items-center gap-2 bg-emerald-950/80 border border-emerald-500/40 px-4 py-1.5 rounded-full text-sm font-medium text-emerald-300 mt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Seu voto já foi registrado com segurança no servidor</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
