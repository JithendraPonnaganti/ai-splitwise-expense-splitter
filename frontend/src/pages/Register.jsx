import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { errMsg } from '../services/api'

export default function Register() {
  const { user, register } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (f.password.length < 6) return toast.error('Password must be at least 6 characters')
    if (f.password !== f.confirm) return toast.error('Passwords do not match')
    setBusy(true)
    try { await register(f.name, f.email, f.password); nav('/dashboard') } catch (err) { toast.error(errMsg(err)) }
    setBusy(false)
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <h1 className="text-center text-2xl font-extrabold text-primary-600">Create account</h1>
        <div><label className="label">Full name</label><input required className="input" value={f.name} onChange={set('name')} /></div>
        <div><label className="label">Email</label><input type="email" required className="input" value={f.email} onChange={set('email')} /></div>
        <div><label className="label">Password</label><input type="password" required className="input" value={f.password} onChange={set('password')} /></div>
        <div><label className="label">Confirm password</label><input type="password" required className="input" value={f.confirm} onChange={set('confirm')} /></div>
        <button className="btn w-full" disabled={busy}>Create account</button>
        <p className="muted text-center">Already have an account? <Link to="/login" className="font-semibold text-primary-600">Sign in</Link></p>
      </form>
    </div>
  )
}
