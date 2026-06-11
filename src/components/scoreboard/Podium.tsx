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
      {second ? (
        <PodiumSlot team={second} position={2} />
      ) : (
        <div className="w-40" />
      )}
      {first ? (
        <PodiumSlot team={first} position={1} />
      ) : (
        <div className="w-40" />
      )}
      {third ? (
        <PodiumSlot team={third} position={3} />
      ) : (
        <div className="w-40" />
      )}
    </div>
  )
}
