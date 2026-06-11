'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTeam(formData: FormData): Promise<{ error?: string }> {
  const supabase = await createClient()
  const name = (formData.get('name') as string | null)?.trim()
  const imageFile = formData.get('image') as File | null

  if (!name) return { error: 'Holdnavn er påkrævet.' }

  let image_url: string | null = null

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const path = `${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('team-images')
      .upload(path, imageFile)
    if (uploadError) return { error: uploadError.message }
    image_url = path
  }

  const { error } = await supabase.from('teams').insert({ name, image_url })
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}

export async function updateTeam(
  id: string,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const name = (formData.get('name') as string | null)?.trim()
  const imageFile = formData.get('image') as File | null

  if (!name) return { error: 'Holdnavn er påkrævet.' }

  const updates: { name: string; image_url?: string } = { name }

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const path = `${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('team-images')
      .upload(path, imageFile)
    if (uploadError) return { error: uploadError.message }
    updates.image_url = path
  }

  const { error } = await supabase.from('teams').update(updates).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}

export async function deleteTeam(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('teams').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return {}
}

export async function adjustPoints(
  id: string,
  delta: number
): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: team, error: fetchError } = await supabase
    .from('teams')
    .select('points')
    .eq('id', id)
    .single()

  if (fetchError) return { error: fetchError.message }
  if (!team) return { error: 'Hold ikke fundet.' }

  const newPoints = Math.max(0, team.points + delta)

  const { error } = await supabase
    .from('teams')
    .update({ points: newPoints })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}
