'use client'

import { useState, useTransition, useRef } from 'react'
import { createTeam } from '@/lib/actions/teams'

export function CreateTeamForm() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createTeam(formData)
      if (result.error) {
        setError(result.error)
      } else {
        formRef.current?.reset()
      }
    })
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 p-6 bg-purple-900/50 border border-purple-700 rounded-xl"
    >
      <h2 className="text-white font-bold text-lg">Opret nyt hold</h2>

      <div className="flex flex-col gap-1">
        <label htmlFor="create-name" className="text-sm text-purple-300">
          Holdnavn
        </label>
        <input
          id="create-name"
          name="name"
          type="text"
          required
          placeholder="Skriv holdets navn..."
          className="px-4 py-2 rounded-lg bg-purple-950/50 border border-purple-700 text-white placeholder-purple-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="create-image" className="text-sm text-purple-300">
          Billede (valgfrit)
        </label>
        <input
          id="create-image"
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

      <button
        type="submit"
        disabled={isPending}
        className="py-2 px-6 bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
      >
        {isPending ? 'Opretter...' : 'Opret hold'}
      </button>
    </form>
  )
}
