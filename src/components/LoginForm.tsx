'use client'

import { useActionState } from 'react'
import { login } from '@/lib/actions/auth'

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null)

  return (
    <form action={action} className="flex flex-col gap-4 w-full max-w-sm">
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm text-purple-200">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="px-4 py-2 rounded-lg bg-purple-900/50 border border-purple-700 text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="admin@example.com"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm text-purple-200">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="px-4 py-2 rounded-lg bg-purple-900/50 border border-purple-700 text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="••••••••"
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-red-400 text-sm">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 py-2 px-6 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold transition-colors"
      >
        {pending ? 'Logger ind...' : 'Log ind'}
      </button>
    </form>
  )
}
