'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { sortByPoints } from '@/lib/utils'
import type { Team } from '@/lib/supabase/types'

export function useRealtimeTeams(initialTeams: Team[]) {
  const sorted = sortByPoints(initialTeams)
  const [teams, setTeams] = useState<Team[]>(sorted)
  const [previousOrder, setPreviousOrder] = useState<string[]>(() =>
    sorted.map((t) => t.id)
  )

  // Mirror the latest teams into a ref so the realtime handler can read the
  // current order without re-subscribing (refs are only written in effects,
  // never read during render).
  const teamsRef = useRef(teams)
  useEffect(() => {
    teamsRef.current = teams
  }, [teams])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('teams-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams' },
        (payload) => {
          const prev = teamsRef.current
          setPreviousOrder(prev.map((t) => t.id))

          let next: Team[]
          if (payload.eventType === 'INSERT') {
            next = sortByPoints([...prev, payload.new as Team])
          } else if (payload.eventType === 'UPDATE') {
            next = sortByPoints(
              prev.map((t) =>
                t.id === (payload.new as Team).id ? (payload.new as Team) : t
              )
            )
          } else {
            next = prev.filter(
              (t) => t.id !== (payload.old as { id: string }).id
            )
          }
          setTeams(next)
        }
      )
      .subscribe((status, err) => {
        if (err) console.error('[realtime] subscription error:', err)
        else if (status === 'CHANNEL_ERROR') console.error('[realtime] channel error — check RLS and publication')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { teams, previousOrder }
}
