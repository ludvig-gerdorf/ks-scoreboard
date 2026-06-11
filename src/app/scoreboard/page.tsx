import { createClient } from '@/lib/supabase/server'
import { ScoreboardClient } from '@/components/scoreboard/ScoreboardClient'

export const dynamic = 'force-dynamic'

export default async function ScoreboardPage() {
  const supabase = await createClient()
  const { data: teams, error } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false })

  if (error) throw error

  return <ScoreboardClient initialTeams={teams ?? []} />
}
