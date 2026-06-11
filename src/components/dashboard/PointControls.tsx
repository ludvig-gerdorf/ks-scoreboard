'use client'

import { useState, useTransition, useEffect } from 'react'
import { adjustPoints } from '@/lib/actions/teams'

interface Props {
  teamId: string
  points: number
}

export function PointControls({ teamId, points }: Props) {
  const [isPending, startTransition] = useTransition()
  const [displayPoints, setDisplayPoints] = useState(points)

  useEffect(() => {
    if (!isPending) setDisplayPoints(points)
  }, [points, isPending])

  function handleAdjust(delta: number) {
    const prev = displayPoints
    const next = Math.max(0, displayPoints + delta)
    setDisplayPoints(next)
    startTransition(async () => {
      const result = await adjustPoints(teamId, delta)
      if (result?.error) setDisplayPoints(prev)
    })
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => handleAdjust(-1)}
        disabled={isPending || displayPoints === 0}
        className="w-9 h-9 rounded-full bg-purple-800 hover:bg-purple-700 disabled:opacity-40 text-white font-bold text-xl flex items-center justify-center transition-colors"
        aria-label="Fjern point"
      >
        −
      </button>
      <span className="text-white font-bold text-xl tabular-nums w-10 text-center">
        {displayPoints}
      </span>
      <button
        onClick={() => handleAdjust(1)}
        disabled={isPending}
        className="w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-white font-bold text-xl flex items-center justify-center transition-colors"
        aria-label="Tilføj point"
      >
        +
      </button>
    </div>
  )
}
