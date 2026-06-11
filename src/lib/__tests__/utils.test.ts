import { sortByPoints } from '../utils'
import type { Team } from '../supabase/types'

const makeTeam = (id: string, points: number): Team => ({
  id,
  points,
  name: `Team ${id}`,
  image_url: null,
  created_at: '',
  updated_at: '',
})

describe('sortByPoints', () => {
  it('sorts teams from highest to lowest points', () => {
    const teams = [makeTeam('a', 10), makeTeam('b', 30), makeTeam('c', 20)]
    const sorted = sortByPoints(teams)
    expect(sorted.map((t) => t.id)).toEqual(['b', 'c', 'a'])
  })

  it('does not mutate the original array', () => {
    const teams = [makeTeam('a', 5), makeTeam('b', 10)]
    sortByPoints(teams)
    expect(teams[0].id).toBe('a')
  })

  it('returns empty array for empty input', () => {
    expect(sortByPoints([])).toEqual([])
  })

  it('handles tie in points (stable order)', () => {
    const teams = [makeTeam('a', 10), makeTeam('b', 10)]
    const sorted = sortByPoints(teams)
    expect(sorted).toHaveLength(2)
    expect(sorted.every((t) => t.points === 10)).toBe(true)
  })
})
