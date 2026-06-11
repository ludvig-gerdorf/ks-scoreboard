'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createTeam(formData: FormData): Promise<{ error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Ikke autoriseret.' }

  const name = (formData.get('name') as string | null)?.trim()
  const imageFile = formData.get('image') as File | null

  if (!name) return { error: 'Holdnavn er påkrævet.' }

  let image_url: string | null = null

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop() ?? 'bin'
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

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Ikke autoriseret.' }

  const name = (formData.get('name') as string | null)?.trim()
  const imageFile = formData.get('image') as File | null

  if (!name) return { error: 'Holdnavn er påkrævet.' }

  const updates: { name: string; image_url?: string } = { name }

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop() ?? 'bin'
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

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Ikke autoriseret.' }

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

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Ikke autoriseret.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).rpc('adjust_team_points', {
    team_id: id,
    delta,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return {}
}
