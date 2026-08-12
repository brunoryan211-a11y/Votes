import React from 'react';
import { ShieldCheck, Lock, Award, Server } from 'lucide-react';

interface FooterProps {
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-400 py-10 px-4 border-t border-slate-800 text-xs">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Selo de Garantia e Tecnologia */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-6 border-b border-slate-800 text-center md:text-left">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 bg-slate-800 rounded-xl text-blue-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-200">Persistência em Banco de Dados</h4>
              <p className="text-[11px] text-slate-500">Votos gravados em servidor persistente com integridade garantida.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 bg-slate-800 rounded-xl text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-200">Voto Único por Eleitor</h4>
              <p className="text-[11px] text-slate-500">Validação dupla por token de dispositivo e endereço IP.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="p-2.5 bg-slate-800 rounded-xl text-amber-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-200">Sigilo e Transparência</h4>
              <p className="text-[11px] text-slate-500">Apuração em tempo real auditável e imutável.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} Sistema Oficial de Votação para Representante. Todos os direitos reservados.</p>

          <button
            onClick={onOpenAdmin}
            className="hover:text-slate-300 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Painel de Configuração da Eleição
          </button>
        </div>
      </div>
    </footer>
  );
};
