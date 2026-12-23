import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import api, { errMsg } from '../services/api'
import { useAuth } from '../context/AuthContext'

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'SGD', 'AED', 'JPY', 'CAD', 'AUD', 'CHF']
const HINT = { equal: '', custom: 'Amount per person', percentage: 'Percent', shares: 'Shares' }

export default function AddExpense() {
  const { id } = useParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const [members, setMembers] = useState([])
  const [f, setF] = useState({ description: '', amount: '', currency: 'INR', paidBy: user._id, splitType: 'equal' })
  const [picked, setPicked] = useState({}) // userId -> value

  useEffect(() => {
    api.get(`/groups/${id}`).then((r) => {
      setMembers(r.data.members)
      setPicked(Object.fromEntries(r.data.members.map((m) => [m._id, ''])))
    }).catch((e) => toast.error(errMsg(e)))
  }, [id])

  const toggle = (uid) => setPicked((p) => { const n = { ...p }; uid in n ? delete n[uid] : (n[uid] = ''); return n })

  const submit = async (e) => {
    e.preventDefault()
    const ids = Object.keys(picked)
    if (!ids.length) return toast.error('Select at least one member to split with')
    try {
      await api.post('/expenses/add', {
        groupId: id, ...f, amount: Number(f.amount),
        splitBetween: ids.map((uid) => ({ user: uid, value: f.splitType === 'shares' && picked[uid] === '' ? 1 : Number(picked[uid] || 0) }))
      })
      toast.success('Expense added!'); nav(`/groups/${id}`)
    } catch (err) { toast.error(errMsg(err)) }
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h1 className="text-xl font-bold">Add expense</h1>
      <div><label className="label">Description</label><input required className="input" value={f.description} onChange={set('description')} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2"><label className="label">Amount</label><input required type="number" min="0.01" step="0.01" className="input" value={f.amount} onChange={set('amount')} /></div>
        <div><label className="label">Currency</label><select className="input" value={f.currency} onChange={set('currency')}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      </div>
      <div><label className="label">Paid by</label><select className="input" value={f.paidBy} onChange={set('paidBy')}>{members.map((m) => <option key={m._id} value={m._id}>{m._id === user._id ? 'You' : m.name}</option>)}</select></div>
      <div>
        <label className="label">Split type</label>
        <div className="flex flex-wrap gap-2">
          {Object.keys(HINT).map((t) => <button type="button" key={t} onClick={() => setF({ ...f, splitType: t })} className={f.splitType === t ? 'btn' : 'btn-ghost'}>{t}</button>)}
        </div>
      </div>
      <div className="space-y-2">
        <label className="label">Split between</label>
        {members.map((m) => (
          <div key={m._id} className="flex items-center gap-3">
            <input type="checkbox" checked={m._id in picked} onChange={() => toggle(m._id)} />
            <span className="flex-1">{m._id === user._id ? 'You' : m.name}</span>
            {f.splitType !== 'equal' && m._id in picked && (
              <input type="number" min="0" step="0.01" className="input w-32" placeholder={HINT[f.splitType]} value={picked[m._id]} onChange={(e) => setPicked({ ...picked, [m._id]: e.target.value })} />
            )}
          </div>
        ))}
      </div>
      <button className="btn w-full">Add expense</button>
    </form>
  )
}
