import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function Groups() {
  const [groups, setGroups] = useState([])
  const [q, setQ] = useState('')
  useEffect(() => { api.get('/groups').then((r) => setGroups(r.data)).catch(() => {}) }, [])
  const shown = groups.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Groups</h1><Link to="/groups/new" className="btn">New group</Link></div>
      <input className="input" placeholder="Search groups…" value={q} onChange={(e) => setQ(e.target.value)} />
      {shown.length === 0 ? (
        <div className="card py-10 text-center"><p className="font-semibold">No groups found</p><p className="muted mb-4">Create your first group to get started</p><Link to="/groups/new" className="btn">Create group</Link></div>
      ) : shown.map((g) => (
        <Link key={g._id} to={`/groups/${g._id}`} className="card block">
          <p className="font-semibold">{g.name}</p>
          <p className="muted">{g.category} · {g.members.length} members</p>
        </Link>
      ))}
    </div>
  )
}
