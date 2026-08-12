import React from 'react';
import { CandidateWithStats } from '../types';
import { AlertCircle, Check, X, Loader2 } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  candidate: CandidateWithStats | null;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  candidate,
  isLoading,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !candidate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all duration-200 scale-100 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topo / Cabeçalho do Modal */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>Confirmação de Voto</span>
          </div>
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo do Modal */}
        <div className="p-6 text-center space-y-4">
          {/* Avatar do candidato selecionado */}
          <div className="mx-auto w-24 h-24 rounded-2xl overflow-hidden shadow-lg border-2 border-blue-500/30 p-0.5">
            <img
              src={candidate.photoUrl}
              alt={candidate.name}
              className="w-full h-full object-cover rounded-xl"
            />
          </div>

          {/* Mensagem exata exigida pelo usuário */}
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900 leading-snug">
              Você tem certeza que deseja votar em{' '}
              <span className="text-blue-600 font-extrabold">{candidate.name}</span>?
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Esta ação é definitiva. Seu voto será computado e associado ao candidato escolhido.
            </p>
          </div>
        </div>

        {/* Botões do Modal exigidos pelo usuário: "Confirmar voto" e "Cancelar" */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 py-3 px-4 rounded-xl font-semibold text-slate-700 hover:bg-slate-200/80 active:bg-slate-300 transition-colors text-sm border border-slate-200 cursor-pointer text-center"
          >
            Cancelar
          </button>

          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 transition-colors text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registrando...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Confirmar voto</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
