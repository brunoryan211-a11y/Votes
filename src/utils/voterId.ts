/**
 * Utilitário para gerenciar e persistir o ID único do eleitor no navegador.
 */

const VOTER_ID_KEY = 'voter_system_unique_id';

export function getOrCreateVoterId(): string {
  if (typeof window === 'undefined') return 'server_id';

  let voterId = localStorage.getItem(VOTER_ID_KEY);

  if (!voterId) {
    // Gera um ID único aleatório baseado em crypto e timestamp
    voterId = 'voter_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now();
    localStorage.setItem(VOTER_ID_KEY, voterId);
  }

  return voterId;
}

export function resetLocalVoterId(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(VOTER_ID_KEY);
  }
}
