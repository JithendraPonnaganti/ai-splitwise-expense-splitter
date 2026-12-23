import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiTrash2 } from 'react-icons/fi'
import api, { errMsg, inr } from '../services/api'
import { socket } from '../services/socket'
import AIAssistant from '../components/AIAssistant'

export default function GroupDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const [group, setGroup] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [bal, setBal] = useState({ balances: [], settlements: [] })
  const [tab, setTab] = useState('Expenses')
  const [tick, setTick] = useState(0)

  const load = useCallback(async () => {
    try {
      const [g, e, b] = await Promise.all([api.get(`/groups/${id}`), api.get(`/expenses/${id}`), api.get(`/balances/${id}`)])
      setGroup(g.data); setExpenses(e.data); setBal(b.data); setTick((t) => t + 1)
    } catch (err) { toast.error(errMsg(err)); nav('/groups') }
  }, [id, nav])

  useEffect(() => {
    load()
    socket.emit('join-group', id)
    socket.on('expense-added', load)
    return () => { socket.emit('leave-group', id); socket.off('expense-added', load) }
  }, [id, load])

  const settle = async (s) => {
    try { await api.post('/expenses/settle', { groupId: id, from: s.from, to: s.to, amount: s.amount }); toast.success('Settlement recorded'); load() }
    catch (err) { toast.error(errMsg(err)) }
  }
  const remove = async (eid) => {
    if (!confirm('Delete this expense?')) return
    try { await api.delete(`/expenses/${eid}`); toast.success('Expense deleted'); load() } catch (err) { toast.error(errMsg(err)) }
  }
  const exportCsv = () => {
    const rows = [['Date', 'Description', 'Paid by', 'Amount', 'Currency', 'INR']].concat(
      expenses.map((e) => [new Date(e.date).toLocaleDateString(), e.description, e.paidBy?.name, e.amount, e.currency, e.amountInINR]))
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c ?? ''}"`).join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${group.name}.csv`; a.click()
  }
  if (!group) return <p className="muted">Loading…</p>
  const total = expenses.filter((e) => !e.isSettlement).reduce((a, e) => a + e.amountInINR, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{group.name}</h1>
        <div className="flex gap-2"><button onClick={exportCsv} className="btn-ghost">Export</button><Link to={`/groups/${id}/add-expense`} className="btn">Add expense</Link></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="card"><p className="muted">Total spent</p><p className="font-bold">{inr(total)}</p></div>
        <div className="card"><p className="muted">Expenses</p><p className="font-bold">{expenses.filter((e) => !e.isSettlement).length}</p></div>
        <div className="card"><p className="muted">Members</p><p className="font-bold">{group.members.length}</p></div>
      </div>
      <div className="flex gap-1 rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
        {['Expenses', 'Balances', 'Members'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 rounded-lg py-1.5 text-sm font-medium ${tab === t ? 'bg-white shadow dark:bg-slate-700' : ''}`}>{t}</button>
        ))}
      </div>

      {tab === 'Expenses' && (expenses.length === 0
        ? <div className="card py-10 text-center"><p className="font-semibold">No expenses yet</p><p className="muted mb-4">Add the first expense to this group</p><Link to={`/groups/${id}/add-expense`} className="btn">Add expense</Link></div>
        : expenses.map((e) => (
          <div key={e._id} className="card flex items-center justify-between">
            <div><p className="font-medium">{e.description}</p><p className="muted">{e.isSettlement ? `${e.paidBy?.name} paid ${e.splitBetween[0]?.user?.name}` : `Paid by ${e.paidBy?.name}`} · {new Date(e.date).toLocaleDateString()}</p></div>
            <div className="flex items-center gap-3">
              <div className="text-right"><p className="font-semibold">{inr(e.amountInINR)}</p>{e.currency !== 'INR' && <p className="muted">{e.amount} {e.currency}</p>}</div>
              <button onClick={() => remove(e._id)} aria-label="Delete expense" className="text-red-500"><FiTrash2 /></button>
            </div>
          </div>
        )))}

      {tab === 'Balances' && (
        <div className="space-y-4">
          <div className="card">{bal.balances.map((b) => (
            <div key={b.user} className="flex justify-between py-1"><span>{b.name}</span>
              <span className={b.balance < 0 ? 'text-red-500' : 'text-primary-600'}>{b.balance < 0 ? 'owes ' : 'gets '}{inr(Math.abs(b.balance))}</span></div>))}</div>
          <div className="card">
            <h2 className="mb-2 font-semibold">Smart settlement</h2>
            {bal.settlements.length === 0 ? <p className="muted">Everyone is settled up.</p> : bal.settlements.map((s, i) => (
              <div key={i} className="flex items-center justify-between py-1"><span>{s.fromName} pays {s.toName} <b>{inr(s.amount)}</b></span><button className="btn" onClick={() => settle(s)}>Settle</button></div>))}
          </div>
        </div>
      )}

      {tab === 'Members' && (
        <div className="card space-y-1">
          {group.members.map((m) => <p key={m._id}>{m.name} <span className="muted">{m.email}</span></p>)}
          <p className="muted pt-2">Invite code: <b>{group.inviteCode}</b></p>
        </div>
      )}
      <AIAssistant groupId={id} refreshKey={tick} />
    </div>
  )
}
