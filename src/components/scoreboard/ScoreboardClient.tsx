'use client'

import { LayoutGroup, MotionConfig } from 'framer-motion'
import { Podium } from './Podium'
import { ScoreTable } from './ScoreTable'
import { FullscreenButton } from './FullscreenButton'
import { useRealtimeTeams } from '@/hooks/useRealtimeTeams'
import type { Team } from '@/lib/supabase/types'

interface Props {
  initialTeams: Team[]
}

export function ScoreboardClient({ initialTeams }: Props) {
  const { teams, previousOrder } = useRealtimeTeams(initialTeams)

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-gradient-to-r from-purple-900 to-[#FF7900] overflow-hidden">
        {/* Background decorative orbs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-orange-300/20 rounded-full blur-3xl" />
        </div>

        <FullscreenButton />

        <div className="relative z-10 flex flex-col items-center py-8 gap-10">
          <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
            🏆 <span className="text-white">Scoreboard</span>
          </h1>

          {teams.length === 0 && (
            <p className="text-white/80 text-lg">Ingen hold endnu</p>
          )}

          <LayoutGroup>
            {teams.length > 0 && <Podium teams={teams} />}

            {teams.length > 3 && (
              <ScoreTable teams={teams} previousOrder={previousOrder} />
            )}
          </LayoutGroup>
        </div>
      </div>
    </MotionConfig>
  )
}
