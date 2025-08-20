'use client'
import { useState } from 'react'

export default function PasteCV(){
  const [text, setText] = useState('')
  const [out, setOut] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true)
    const res = await fetch('/api/cv/normalize', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ cv_text: text })
    })
    setOut(await res.json()); setLoading(false)
  }

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-4">
      <h2 className="text-2xl font-semibold">Incolla il tuo CV (testo)</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <textarea className="border p-2 w-full h-56"
          value={text} onChange={e=>setText(e.target.value)}
          placeholder="Incolla qui il testo del tuo CV" />
        <button className="px-4 py-2 bg-blue-600 text-white rounded"
          disabled={loading || !text.trim()}>
          {loading ? 'Analisi…' : 'Analizza con AI'}
        </button>
      </form>
      {out && <pre className="bg-gray-100 p-3 rounded text-sm overflow-auto">
        {JSON.stringify(out, null, 2)}
      </pre>}
    </main>
  )
}
