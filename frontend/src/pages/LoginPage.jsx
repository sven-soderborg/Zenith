import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.auth.login(password)
      navigate('/')
    } catch {
      setError('Invalid password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-gray-900 border border-gray-700 rounded-xl p-8 w-full max-w-sm flex flex-col gap-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-indigo-400">Zenith</h1>
          <p className="text-sm text-gray-400 mt-1">Enter your password to continue.</p>
        </div>
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          error={error}
          autoFocus
        />
        <Button type="submit" disabled={loading || !password} className="w-full justify-center">
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  )
}
