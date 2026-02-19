export interface Player {
    id: string
    name: string
    photo_url?: string
    shot: number
    pass: number
    pace: number
    dri: number
    def: number
    fiz: number
    theme_color: string
    is_special: boolean
}

export interface Match {
    id: string
    date: string
    score_team_a: number
    score_team_b: number
    winner_team?: string
}

export interface Formation {
    id: string
    match_id: string
    player_id: string
    x_position: number
    y_position: number
}