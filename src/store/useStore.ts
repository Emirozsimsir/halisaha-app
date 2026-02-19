import { create } from 'zustand'
import { Player, Match } from '@/types'

interface Store {
    players: Player[]
    matches: Match[]
    setPlayers: (players: Player[]) => void
    setMatches: (matches: Match[]) => void
}

export const useStore = create<Store>((set) => ({
    players: [],
    matches: [],
    setPlayers: (players) => set({ players }),
    setMatches: (matches) => set({ matches }),
}))