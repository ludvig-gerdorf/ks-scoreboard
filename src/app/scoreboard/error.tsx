'use client'

export default function ScoreboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-purple-950 gap-6">
      <p className="text-purple-300 text-xl">Kunne ikke indlæse scoreboard</p>
      <p className="text-purple-500 text-sm">{error.message}</p>
      <button
        onClick={reset}
        className="px-6 py-2 bg-orange-500 hover:bg-orange-400 text-white font-semibold rounded-lg transition-colors"
      >
        Prøv igen
      </button>
    </div>
  )
}
