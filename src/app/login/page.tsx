import { LoginForm } from '@/components/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-purple-950 to-purple-900">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">🎮 KS Scoreboard</h1>
        <p className="text-purple-300">Log ind for at fortsætte</p>
      </div>
      <div className="bg-purple-950/60 border border-purple-800 rounded-2xl p-8 shadow-2xl w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  )
}
