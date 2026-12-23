import { useEffect, useState } from 'react'
import api from '../services/api'

export default function AIAssistant({ groupId, refreshKey }) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('tips')
  const [tips, setTips] = useState([])
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) api.get(`/ai/tips/${groupId}`).then((r) => setTips(r.data.tips)).catch(() => {})
  }, [open, groupId, refreshKey])

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    const q = text
    setText(''); setBusy(true)
    setMsgs((m) => [...m, { from: 'me', t: q }])
    try {
      const { data } = await api.post('/ai/chat', { groupId, message: q })
      setMsgs((m) => [...m, { from: 'ai', t: data.reply }])
    } catch { setMsgs((m) => [...m, { from: 'ai', t: 'The assistant is unavailable right now.' }]) }
    setBusy(false)
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} className="btn fixed bottom-5 right-5 shadow-lg">AI Assistant</button>
      {open && (
        <aside className="card fixed bottom-20 right-5 z-20 flex h-96 w-80 flex-col gap-3 shadow-xl">
          <div className="flex gap-2">
            {['tips', 'chat'].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={tab === t ? 'btn flex-1' : 'btn-ghost flex-1'}>{t === 'tips' ? 'AI Tips' : 'AI Chat'}</button>
            ))}
          </div>
          {tab === 'tips' ? (
            <div className="flex-1 space-y-2 overflow-y-auto">
              {tips.map((t, i) => (
                <div key={i} className="rounded-xl bg-primary-50 p-3 dark:bg-slate-900">
                  <p className="text-sm font-semibold">{t.title}</p>
                  <p className="muted">{t.detail}</p>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-2 overflow-y-auto">
                {msgs.length === 0 && <p className="muted">Ask who should pay first, or for a spending summary.</p>}
                {msgs.map((m, i) => (
                  <p key={i} className={`rounded-xl p-2 text-sm ${m.from === 'me' ? 'ml-8 bg-primary-600 text-white' : 'mr-8 bg-gray-100 dark:bg-slate-900'}`}>{m.t}</p>
                ))}
              </div>
              <form onSubmit={send} className="flex gap-2">
                <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about balances…" />
                <button className="btn" disabled={busy}>Send</button>
              </form>
            </>
          )}
        </aside>
      )}
    </>
  )
}
