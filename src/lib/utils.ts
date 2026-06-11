import type { Team } from '@/lib/supabase/types'

export function sortByPoints(teams: Team[]): Team[] {
  return [...teams].sort((a, b) => b.points - a.points)
}

export function getPublicImageUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set')
  return `${base}/storage/v1/object/public/team-images/${path}`
}
