/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Candidate {
  id: string;
  name: string;
  photoUrl: string;
  role: string;
  bio: string;
  votes: number;
}

export interface CandidateWithStats extends Candidate {
  percentage: number;
}

export interface ElectionData {
  electionTitle: string;
  electionSubtitle: string;
  candidates: CandidateWithStats[];
  totalVotes: number;
}

export interface VotingStatus {
  hasVoted: boolean;
  votedCandidateId: string | null;
  votedAt: string | null;
  totalVotes: number;
}

export interface VoteApiResponse {
  success: boolean;
  message: string;
  votedCandidateId?: string;
  totalVotes?: number;
  candidates?: CandidateWithStats[];
  error?: string;
}
