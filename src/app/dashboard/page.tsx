import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from '@/components/dashboard/DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: teams, error } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false })

  if (error) throw error

  return <DashboardClient initialTeams={teams ?? []} />
}
