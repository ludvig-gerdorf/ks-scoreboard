'use client'

import { useState, useTransition, useEffect, useRef } from 'react'
import { updateTeam } from '@/lib/actions/teams'
import type { Team } from '@/lib/supabase/types'

interface Props {
  team: Team
  onClose: () => void
}

export function EditTeamModal({ team, onClose }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const nameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    nameInputRef.current?.focus()
  }, [])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateTeam(team.id, formData)
      if (result.error) {
        setError(result.error)
      } else {
        onClose()
      }
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rediger ${team.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (!isPending && e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-purple-950 border border-purple-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-white font-bold text-lg mb-4">Rediger hold</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="edit-name" className="text-sm text-purple-300">
              Holdnavn
            </label>
            <input
              ref={nameInputRef}
              id="edit-name"
              name="name"
              type="text"
              required
              defaultValue={team.name}
              className="px-4 py-2 rounded-lg bg-purple-900/50 border border-purple-700 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="edit-image" className="text-sm text-purple-300">
              Nyt billede (valgfrit)
            </label>
            <input
              id="edit-image"
              name="image"
              type="file"
              accept="image/*"
              className="text-purple-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-500 file:text-white file:cursor-pointer"
            />
          </div>

          {error && (
            <p role="alert" className="text-red-400 text-sm">
              {error}
            </p>
          )}

          <div className="flex gap-3 justify-end mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-5 py-2 rounded-lg border border-purple-700 text-purple-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              Annuller
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
            >
              {isPending ? 'Gemmer...' : 'Gem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
