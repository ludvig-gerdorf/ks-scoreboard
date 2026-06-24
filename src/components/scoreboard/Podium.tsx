'use client'

import { AnimatePresence } from 'framer-motion'
import { PodiumSlot } from './PodiumSlot'
import type { Team } from '@/lib/supabase/types'

interface Props {
  teams: Team[]
}

export function Podium({ teams }: Props) {
  const first = teams[0]
  const second = teams[1]
  const third = teams[2]

  return (
    <div className="flex items-end justify-center gap-4 px-8">
      <AnimatePresence mode="popLayout">
        {second ? (
          <PodiumSlot key={second.id} team={second} position={2} />
        ) : (
          <div key="placeholder-2" className="w-40" />
        )}
        {first ? (
          <PodiumSlot key={first.id} team={first} position={1} />
        ) : (
          <div key="placeholder-1" className="w-40" />
        )}
        {third ? (
          <PodiumSlot key={third.id} team={third} position={3} />
        ) : (
          <div key="placeholder-3" className="w-40" />
        )}
      </AnimatePresence>
    </div>
  )
}
