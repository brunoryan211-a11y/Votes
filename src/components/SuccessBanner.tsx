import React from 'react';
import { CheckCircle2, ShieldCheck, HeartHandshake } from 'lucide-react';
import { CandidateWithStats } from '../types';

interface SuccessBannerProps {
  votedCandidate: CandidateWithStats | null;
}

export const SuccessBanner: React.FC<SuccessBannerProps> = ({ votedCandidate }) => {
  return (
    <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl shadow-xl p-6 relative overflow-hidden border border-emerald-500/50 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="p-3.5 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20 shrink-0">
            <CheckCircle2 className="w-8 h-8 text-emerald-200" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 bg-emerald-900/60 px-3 py-0.5 rounded-full text-xs font-semibold text-emerald-200 mb-1 border border-emerald-400/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Voto Confirmado e Salvo</span>
            </div>

            {/* Mensagem exata exigida pelo usuário */}
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Seu voto foi registrado com sucesso!
            </h2>

            {votedCandidate && (
              <p className="text-sm text-emerald-100 font-medium mt-1">
                Você votou em: <strong className="text-white underline">{votedCandidate.name}</strong>
              </p>
            )}
          </div>
        </div>

        <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-xl py-2 px-4 text-center shrink-0">
          <span className="text-xs text-emerald-100 block font-medium">Status do Eleitor</span>
          <span className="text-sm font-bold text-white flex items-center justify-center gap-1">
            <HeartHandshake className="w-4 h-4 text-emerald-300" /> Voto Computado
          </span>
        </div>
      </div>
    </div>
  );
};
