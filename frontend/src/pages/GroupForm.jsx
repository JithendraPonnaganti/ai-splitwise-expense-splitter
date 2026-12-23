import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api, { errMsg } from '../services/api'

const CATS = ['Food', 'Travel', 'Rent', 'Party', 'Shopping', 'Utilities', 'Other']

export default function GroupForm() {
  const nav = useNavigate()
  const [users, setUsers] = useState([])
  const [f, setF] = useState({ name: '', description: '', category: 'Other', members: [] })
  useEffect(() => { api.get('/auth/users').then((r) => setUsers(r.data)).catch(() => {}) }, [])
  const toggle = (id) => setF((s) => ({ ...s, members: s.members.includes(id) ? s.members.filter((m) => m !== id) : [...s.members, id] }))

  const submit = async (e) => {
    e.preventDefault()
    try { const { data } = await api.post('/groups/create', f); toast.success('Group created!'); nav(`/groups/${data._id}`) }
    catch (err) { toast.error(errMsg(err)) }
  }
  return (
    <form onSubmit={submit} className="card space-y-4">
      <h1 className="text-xl font-bold">Create new group</h1>
      <div><label className="label">Group name *</label><input required className="input" placeholder="e.g. Goa Trip 2026" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <div><label className="label">Description</label><input className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
      <div>
        <label className="label">Category</label>
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => <button type="button" key={c} onClick={() => setF({ ...f, category: c })} className={f.category === c ? 'btn' : 'btn-ghost'}>{c}</button>)}
        </div>
      </div>
      <div>
        <label className="label">Add members ({f.members.length} selected)</label>
        <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border p-2 dark:border-slate-700">
          {users.length === 0 && <p className="muted p-2">No other users yet. Ask friends to register first.</p>}
          {users.map((u) => (
            <label key={u._id} className="flex cursor-pointer items-center justify-between rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-slate-700">
              <span>{u.name} <span className="muted">{u.email}</span></span>
              <input type="checkbox" checked={f.members.includes(u._id)} onChange={() => toggle(u._id)} />
            </label>
          ))}
        </div>
        <p className="muted mt-1">You are added automatically.</p>
      </div>
      <button className="btn w-full">Create group</button>
    </form>
  )
}
