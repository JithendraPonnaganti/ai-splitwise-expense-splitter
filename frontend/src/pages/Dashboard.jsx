import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api, { errMsg, inr } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [sum, setSum] = useState({ youAreOwed: 0, youOwe: 0, net: 0 })
  const [groups, setGroups] = useState([])
  const [code, setCode] = useState('')

  useEffect(() => {
    api.get('/balances/user/summary').then((r) => setSum(r.data)).catch(() => {})
    api.get('/groups').then((r) => setGroups(r.data)).catch(() => {})
  }, [])

  const join = async (e) => {
    e.preventDefault()
    try { const { data } = await api.post('/groups/join', { code }); toast.success('Joined group'); nav(`/groups/${data._id}`) }
    catch (err) { toast.error(errMsg(err)) }
  }
  const stat = (label, v, cls) => (
    <div className="card"><p className="muted">{label}</p><p className={`text-xl font-bold ${cls}`}>{inr(v)}</p></div>
  )
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Hey, {user.name}</h1><p className="muted">Your expense overview in INR</p></div>
        <div className="flex gap-2">
          <form onSubmit={join} className="flex gap-2"><input className="input w-28" placeholder="Invite code" value={code} onChange={(e) => setCode(e.target.value)} /><button className="btn-ghost">Join</button></form>
          <Link to="/groups/new" className="btn">New group</Link>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {stat('You are owed', sum.youAreOwed, 'text-primary-600')}
        {stat('You owe', sum.youOwe, 'text-red-500')}
        {stat('Net balance', sum.net, sum.net < 0 ? 'text-red-500' : 'text-primary-600')}
      </div>
      <div className="card">
        <div className="mb-3 flex justify-between"><h2 className="font-semibold">Your groups</h2><Link to="/groups" className="text-sm text-primary-600">View all</Link></div>
        {groups.length === 0 ? <p className="muted py-6 text-center">No groups yet. Create or join a group to start splitting expenses.</p> :
          groups.slice(0, 5).map((g) => (
            <Link key={g._id} to={`/groups/${g._id}`} className="flex justify-between border-t py-3 first:border-0 dark:border-slate-700">
              <span className="font-medium">{g.name}</span><span className="muted">{g.members.length} members · {g.category}</span>
            </Link>
          ))}
      </div>
    </div>
  )
}
