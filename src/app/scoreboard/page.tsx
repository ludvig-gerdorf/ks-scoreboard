import { createClient } from '@/lib/supabase/server'
import { ScoreboardClient } from '@/components/scoreboard/ScoreboardClient'

export const dynamic = 'force-dynamic'

export default async function ScoreboardPage() {
  const supabase = await createClient()
  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false })

  return <ScoreboardClient initialTeams={teams ?? []} />
}
