import { useEffect, useState } from 'react'
import api, { inr } from '../services/api'

export default function TransactionHistory() {
  const [rows, setRows] = useState([])
  const [groups, setGroups] = useState([])
  const [q, setQ] = useState('')
  const [gid, setGid] = useState('all')

  useEffect(() => {
    api.get('/groups').then(async (r) => {
      setGroups(r.data)
      const all = await Promise.all(r.data.map((g) => api.get(`/expenses/${g._id}`).then((x) => x.data.map((e) => ({ ...e, groupName: g.name })))))
      setRows(all.flat().sort((a, b) => new Date(b.date) - new Date(a.date)))
    }).catch(() => {})
  }, [])

  const shown = rows.filter((e) => (gid === 'all' || e.groupId === gid) && e.description.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Transaction history</h1>
      <div className="flex gap-2">
        <input className="input" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-44" value={gid} onChange={(e) => setGid(e.target.value)}>
          <option value="all">All groups</option>{groups.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
        </select>
      </div>
      {shown.length === 0 ? <p className="muted card text-center">No transactions found.</p> : shown.map((e) => (
        <div key={e._id} className="card flex justify-between">
          <div><p className="font-medium">{e.description}</p><p className="muted">{e.groupName} · {e.paidBy?.name} · {new Date(e.date).toLocaleDateString()}</p></div>
          <p className="font-semibold">{inr(e.amountInINR)}</p>
        </div>
      ))}
    </div>
  )
}
