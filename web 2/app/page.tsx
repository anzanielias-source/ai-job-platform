export default function Home(){
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">AI Job Platform</h1>
      <p>Incolla il tuo CV e crea offerte; l’AI calcolerà il match.</p>
      <div className="flex gap-3">
        <a className="px-4 py-2 rounded bg-black text-white" href="/candidate/paste">Incolla CV</a>
        <a className="px-4 py-2 rounded border" href="/recruiter/jobs/new">Nuova Offerta</a>
      </div>
    </main>
  )
}
