import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

export async function POST(req: NextRequest){
  const { cv_text } = await req.json()
  if(!cv_text) return NextResponse.json({error:'missing cv_text'}, {status:400})

  const prompt = `You are an ATS résumé normalizer. Output strict JSON with keys:
  full_name, contacts(email,phone,location), skills[], years_experience, summary.
  CV:
  ${cv_text}`
  const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model:'gpt-4o-mini', temperature:0,
      messages:[{role:'system', content:'Output JSON only'},{role:'user', content: prompt}]
    })
  })
  if(!aiRes.ok) return NextResponse.json({error:'openai error'}, {status:500})
  const comp = await aiRes.json()
  let normalized:any = {}
  try { normalized = JSON.parse(comp.choices?.[0]?.message?.content || '{}') } catch {}

  const embRes = await fetch('https://api.openai.com/v1/embeddings', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model:'text-embedding-3-small', input: cv_text.slice(0,8000) })
  })
  const embJson = await embRes.json()
  const embedding = embJson.data?.[0]?.embedding || []

  const { data, error } = await supabaseServer
    .from('candidates').insert({
      full_name: normalized.full_name || null,
      email: normalized.contacts?.email || null,
      resume_text: cv_text,
      skills: normalized.skills || [],
      years_experience: normalized.years_experience || 0,
      resume_embedding: embedding
    }).select('id').single()

  if(error) return NextResponse.json({error: error.message}, {status:500})
  return NextResponse.json({ id: data.id, normalized })
}
