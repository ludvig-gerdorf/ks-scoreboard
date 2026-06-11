'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRealtimeTeams } from '@/hooks/useRealtimeTeams'
import { TeamCard } from './TeamCard'
import { CreateTeamForm } from './CreateTeamForm'
import { EditTeamModal } from './EditTeamModal'
import { logout } from '@/lib/actions/auth'
import type { Team } from '@/lib/supabase/types'

interface Props {
  initialTeams: Team[]
}

export function DashboardClient({ initialTeams }: Props) {
  const { teams } = useRealtimeTeams(initialTeams)
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-950 to-purple-900">
      <header className="sticky top-0 z-10 border-b border-purple-800 bg-purple-950/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">🎮 Dashboard</h1>
          <div className="flex items-center gap-4">
            <Link
              href="/scoreboard"
              className="text-purple-300 hover:text-orange-400 text-sm transition-colors"
            >
              Vis scoreboard →
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm text-purple-400 hover:text-white transition-colors"
              >
                Log ud
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-8">
        <CreateTeamForm />

        <section aria-label="Hold">
          <h2 className="text-white font-bold text-lg mb-4">
            Hold ({teams.length})
          </h2>
          {teams.length === 0 ? (
            <p className="text-purple-400">
              Ingen hold endnu. Opret et hold ovenfor.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {teams.map((team) => (
                <TeamCard
                  key={team.id}
                  team={team}
                  onEditClick={setEditingTeam}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {editingTeam && (
        <EditTeamModal
          team={editingTeam}
          onClose={() => setEditingTeam(null)}
        />
      )}
    </div>
  )
}
