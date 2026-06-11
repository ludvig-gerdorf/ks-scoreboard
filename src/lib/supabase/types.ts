export type Team = {
  id: string
  name: string
  image_url: string | null
  points: number
  created_at: string
  updated_at: string
}

export type DB = {
  public: {
    Tables: {
      teams: {
        Row: Team
        Insert: Omit<Team, 'id' | 'created_at' | 'updated_at' | 'points'> & { points?: number }
        Update: Partial<Omit<Team, 'id' | 'created_at' | 'updated_at'>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
