'use client'

import { useOptimistic, useTransition } from 'react'
import { adjustPoints } from '@/lib/actions/teams'

interface Props {
  teamId: string
  points: number
}

const ADD_DELTAS = [1, 2, 3, 4, 5] as const

export function PointControls({ teamId, points }: Props) {
  const [isPending, startTransition] = useTransition()
  const [displayPoints, addOptimistic] = useOptimistic(
    points,
    (current, delta: number) => current + delta
  )

  function handleAdjust(delta: number) {
    startTransition(async () => {
      addOptimistic(delta)
      await adjustPoints(teamId, delta)
      // On error the optimistic delta is automatically discarded when the
      // transition settles, reverting to the server-provided `points`.
    })
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => handleAdjust(-1)}
        disabled={isPending}
        className="w-9 h-9 rounded-full bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white font-bold text-base flex items-center justify-center transition-colors"
        aria-label="Træk 1 fra"
      >
        −1
      </button>
      <span className="text-white font-bold text-xl tabular-nums w-12 text-center">
        {displayPoints}
      </span>
      <div className="flex items-center gap-1.5">
        {ADD_DELTAS.map((delta) => (
          <button
            key={delta}
            onClick={() => handleAdjust(delta)}
            disabled={isPending}
            className="w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-white font-bold text-base flex items-center justify-center transition-colors"
            aria-label={`Læg ${delta} til`}
          >
            +{delta}
          </button>
        ))}
      </div>
    </div>
  )
}
