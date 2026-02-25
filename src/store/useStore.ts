import { create } from 'zustand'
import { Player, Match } from '@/types'
import { mockPlayers, mockMatches } from '@/lib/mockData'

interface Store {
    players: Player[]
    matches: Match[]
    teamA: Player[]
    teamB: Player[]
    setPlayers: (p: Player[]) => void
    setMatches: (m: Match[]) => void
    setTeamA: (p: Player[]) => void
    setTeamB: (p: Player[]) => void
}

export const useStore = create<Store>((set) => ({
    players: mockPlayers,
    matches: mockMatches,
    teamA: [],
    teamB: [],
    setPlayers: (players) => set({ players }),
    setMatches: (matches) => set({ matches }),
    setTeamA: (teamA) => set({ teamA }),
    setTeamB: (teamB) => set({ teamB }),
}))