import type { Team } from '@/lib/supabase/types'

export function sortByPoints(teams: Team[]): Team[] {
  return [...teams].sort((a, b) => b.points - a.points)
}

export function getPublicImageUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/team-images/${path}`
}
