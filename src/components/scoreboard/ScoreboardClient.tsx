'use client'

import { Podium } from './Podium'
import { ScoreTable } from './ScoreTable'
import { useRealtimeTeams } from '@/hooks/useRealtimeTeams'
import type { Team } from '@/lib/supabase/types'

interface Props {
  initialTeams: Team[]
}

export function ScoreboardClient({ initialTeams }: Props) {
  const { teams, previousOrder } = useRealtimeTeams(initialTeams)

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-purple-950 via-purple-900 to-purple-950 overflow-hidden">
      {/* Background decorative orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center py-8 gap-10">
        <h1 className="text-4xl font-black text-white tracking-tight">
          🏆 <span className="text-orange-400">Scoreboard</span>
        </h1>

        {teams.length === 0 && (
          <p className="text-purple-400 text-lg">Ingen hold endnu</p>
        )}

        {teams.length > 0 && <Podium teams={teams} />}

        {teams.length > 3 && (
          <ScoreTable teams={teams} previousOrder={previousOrder} />
        )}
      </div>
    </div>
  )
}
