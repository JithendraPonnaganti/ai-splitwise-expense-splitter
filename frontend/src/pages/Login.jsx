import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { errMsg } from '../services/api'

export default function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (e) => {
    e.preventDefault(); setBusy(true)
    try { await login(f.email, f.password); nav('/dashboard') } catch (err) { toast.error(errMsg(err)) }
    setBusy(false)
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-primary-600">SplitWise</h1>
          <p className="muted">Split expenses with friends</p>
        </div>
        <div><label className="label">Email</label><input type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className="label">Password</label><input type="password" required className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <button className="btn w-full" disabled={busy}>Sign in</button>
        <p className="muted text-center">No account? <Link to="/register" className="font-semibold text-primary-600">Create one</Link></p>
      </form>
    </div>
  )
}
