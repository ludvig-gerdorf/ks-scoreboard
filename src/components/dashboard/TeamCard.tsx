'use client'

import { useState } from 'react'
import Image from 'next/image'
import { deleteTeam } from '@/lib/actions/teams'
import { PointControls } from './PointControls'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  onEditClick: (team: Team) => void
}

export function TeamCard({ team, onEditClick }: Props) {
  const [isDeleting, setIsDeleting] = useState(false)
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const imageUrl =
    base && team.image_url
      ? `${base}/storage/v1/object/public/team-images/${team.image_url}`
      : null

  async function handleDelete() {
    if (!confirm(`Slet holdet "${team.name}"?`)) return
    setIsDeleting(true)
    try {
      const result = await deleteTeam(team.id)
      if (result?.error) alert(result.error)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex items-center gap-4 p-4 bg-purple-900/50 border border-purple-700 rounded-xl">
      <div className="w-14 h-14 rounded-full overflow-hidden bg-purple-800 flex-shrink-0">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={team.name}
            width={56}
            height={56}
            className="object-cover w-full h-full"
          />
        ) : (
          <div
            aria-label={team.name}
            className="w-full h-full flex items-center justify-center text-white font-bold text-2xl"
          >
            {team.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-white font-semibold truncate">{team.name}</h3>
      </div>

      <PointControls teamId={team.id} points={team.points} />

      <button
        onClick={() => onEditClick(team)}
        className="p-2 text-purple-300 hover:text-white transition-colors"
        aria-label={`Rediger ${team.name}`}
      >
        ✏️
      </button>

      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="p-2 text-purple-300 hover:text-red-400 disabled:opacity-40 transition-colors"
        aria-label={`Slet ${team.name}`}
      >
        🗑️
      </button>
    </div>
  )
}
