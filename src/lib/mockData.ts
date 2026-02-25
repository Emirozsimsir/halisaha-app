import { Player, Match } from '@/types'

export const mockPlayers: Player[] = [
    { id: '1', name: 'Ahmet K.', position: 'FWD', shot: 92, pass: 88, pace: 95, dri: 90, def: 45, fiz: 82, theme_color: '#f59e0b', is_special: true },
    { id: '2', name: 'Mehmet S.', position: 'MID', shot: 78, pass: 91, pace: 82, dri: 85, def: 70, fiz: 80, theme_color: '#3b82f6', is_special: false },
    { id: '3', name: 'Kerem T.', position: 'DEF', shot: 55, pass: 72, pace: 78, dri: 68, def: 90, fiz: 88, theme_color: '#ef4444', is_special: false },
    { id: '4', name: 'Can Ö.', position: 'GK', shot: 45, pass: 65, pace: 60, dri: 55, def: 85, fiz: 88, theme_color: '#f59e0b', is_special: false },
    { id: '5', name: 'Ali V.', position: 'DEF', shot: 60, pass: 70, pace: 75, dri: 65, def: 85, fiz: 80, theme_color: '#3b82f6', is_special: false },
    { id: '6', name: 'Emre D.', position: 'MID', shot: 75, pass: 82, pace: 80, dri: 78, def: 65, fiz: 75, theme_color: '#f59e0b', is_special: false },
]

export const mockMatches: Match[] = [
    { id: '1', date: '18 Şub 2025', score_team_a: 5, score_team_b: 3, winner_team: 'Takım A', mvp: 'Ahmet K.' },
    { id: '2', date: '15 Şub 2025', score_team_a: 2, score_team_b: 4, winner_team: 'Takım B', mvp: 'Mehmet S.' },
    { id: '3', date: '11 Şub 2025', score_team_a: 6, score_team_b: 6, mvp: 'Kerem T.' },
    { id: '4', date: '8 Şub 2025', score_team_a: 3, score_team_b: 1, winner_team: 'Takım A', mvp: 'Can Ö.' },
]