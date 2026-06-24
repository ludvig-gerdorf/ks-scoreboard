'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  rank: number
  isRising: boolean
}

export function AnimatedScoreRow({ team, rank, isRising }: Props) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const imageUrl =
    base && team.image_url
      ? `${base}/storage/v1/object/public/team-images/${team.image_url}`
      : null

  return (
    <motion.div
      layout
      layoutId={team.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      style={{ zIndex: isRising ? 10 : 1, position: 'relative' }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="flex items-center gap-4 px-6 py-3 bg-purple-900/40 border border-purple-700/50 rounded-xl backdrop-blur-sm"
    >
      <span className="w-8 text-center font-bold text-orange-400 text-lg">
        {rank}
      </span>
      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-purple-800">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={team.name}
            width={40}
            height={40}
            className="object-cover w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg">
            {team.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <span className="flex-1 font-semibold text-white text-lg truncate">
        {team.name}
      </span>
      <motion.span
        key={team.points}
        initial={{ scale: 1.5 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        className="font-bold text-orange-400 text-xl tabular-nums"
      >
        {team.points}
      </motion.span>
    </motion.div>
  )
}
