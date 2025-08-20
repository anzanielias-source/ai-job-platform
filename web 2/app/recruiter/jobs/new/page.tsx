'use client'
import { useState } from 'react'

export default function NewJob(){
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [jd, setJd] = useState('')
  const [res, setRes] = useState<any>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await fetch('/api/jobs/create', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ title, location, jd_raw: jd })
    })
    setRes(await r.json())
  }

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-4">
      <h2 className="text-2xl font-semibold">Nuova Offerta</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="border p-2 w-full" placeholder="Titolo"
               value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="border p-2 w-full" placeholder="Località"
               value={location} onChange={e=>setLocation(e.target.value)} />
        <textarea className="border p-2 w-full h-40" placeholder="Descrizione del lavoro"
                  value={jd} onChange={e=>setJd(e.target.value)} />
        <button className="px-4 py-2 bg-green-600 text-white rounded">Crea</button>
      </form>
      {res && <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
        {JSON.stringify(res, null, 2)}
      </pre>}
    </main>
  )
}
