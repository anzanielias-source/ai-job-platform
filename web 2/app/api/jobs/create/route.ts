import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

export async function POST(req: NextRequest){
  const { title, location, jd_raw } = await req.json()
  if(!jd_raw) return NextResponse.json({error:'missing jd_raw'}, {status:400})

  const prompt = `Extract JSON fields: requirements[], min_years (number), keywords[] from this JD:
  ${jd_raw}`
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
    body: JSON.stringify({ model:'text-embedding-3-small', input: jd_raw.slice(0,8000) })
  })
  const embJson = await embRes.json()
  const embedding = embJson.data?.[0]?.embedding || []

  const { data, error } = await supabaseServer
    .from('jobs').insert({
      title, location,
      jd_raw,
      jd_normalized: normalized,
      jd_embedding: embedding,
      requirements: normalized.requirements || [],
      min_years: normalized.min_years || 0
    }).select('id').single()

  if(error) return NextResponse.json({error: error.message}, {status:500})
  return NextResponse.json({ id: data.id })
}
