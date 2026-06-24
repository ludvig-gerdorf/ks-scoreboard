'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  position: 1 | 2 | 3
}

const podiumConfig = {
  1: {
    height: 'h-36',
    labelColor: 'text-yellow-400',
    border: 'border-yellow-400',
    bg: 'from-yellow-900/40 to-purple-900/40',
  },
  2: {
    height: 'h-24',
    labelColor: 'text-gray-300',
    border: 'border-gray-400',
    bg: 'from-gray-700/40 to-purple-900/40',
  },
  3: {
    height: 'h-16',
    labelColor: 'text-amber-600',
    border: 'border-amber-700',
    bg: 'from-amber-900/40 to-purple-900/40',
  },
}

export function PodiumSlot({ team, position }: Props) {
  const config = podiumConfig[position]
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const imageUrl =
    base && team.image_url
      ? `${base}/storage/v1/object/public/team-images/${team.image_url}`
      : null

  return (
    <motion.div
      layout
      layoutId={team.id}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="flex flex-col items-center gap-2 w-40"
    >
      {/* Team info above podium block */}
      <div className="flex flex-col items-center gap-1">
        <div
          className={`w-20 h-20 rounded-full overflow-hidden border-4 ${config.border} bg-purple-800 shadow-lg`}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={team.name}
              width={80}
              height={80}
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
        <span
          className={`w-full font-semibold text-sm text-center leading-tight truncate px-1 ${config.labelColor}`}
        >
          {team.name}
        </span>
        <motion.span
          key={team.points}
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 18 }}
          className={`font-bold text-xl ${config.labelColor} tabular-nums`}
        >
          {team.points}
        </motion.span>
      </div>

      {/* Podium block */}
      <div
        className={`w-full ${config.height} rounded-t-xl bg-gradient-to-b ${config.bg} border-t-2 border-l border-r ${config.border} flex items-center justify-center shadow-lg`}
      >
        <span className="text-white font-black text-3xl">{position}</span>
      </div>
    </motion.div>
  )
}
