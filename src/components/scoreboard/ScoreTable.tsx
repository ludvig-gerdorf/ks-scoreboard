'use client'

import { AnimatePresence } from 'framer-motion'
import { AnimatedScoreRow } from './AnimatedScoreRow'
import type { Team } from '@/lib/supabase/types'

interface Props {
  teams: Team[]
  previousOrder: string[]
}

export function ScoreTable({ teams, previousOrder }: Props) {
  const tableTeams = teams.slice(3)
  if (tableTeams.length === 0) return null

  return (
    <div className="w-full max-w-2xl mx-auto px-4 flex flex-col gap-2">
      <div className="flex items-center gap-4 px-6 py-1 text-purple-400 text-sm font-medium uppercase tracking-wide">
        <span className="w-8 text-center">#</span>
        <span className="w-10" />
        <span className="flex-1">Hold</span>
        <span>Point</span>
      </div>
      <AnimatePresence mode="popLayout" initial={false}>
        {/* previousOrder contains ALL teams (including top-3 podium), so currIndex = i+3 */}
        {tableTeams.map((team, i) => {
          const prevIndex = previousOrder.indexOf(team.id)
          const currIndex = i + 3
          const isRising = prevIndex !== -1 && prevIndex > currIndex
          return (
            <AnimatedScoreRow
              key={team.id}
              team={team}
              rank={i + 4}
              isRising={isRising}
            />
          )
        })}
      </AnimatePresence>
    </div>
  )
}
