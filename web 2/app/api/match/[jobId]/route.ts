import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabaseServer'

function cosineSimilarity(a:number[], b:number[]){
  const n = Math.min(a.length, b.length)
  let dot=0, na=0, nb=0
  for(let i=0;i<n;i++){ dot+=a[i]*b[i]; na+=a[i]*a[i]; nb+=b[i]*b[i] }
  if(!na || !nb) return 0
  return dot / (Math.sqrt(na)*Math.sqrt(nb))
}

export async function GET(_req: NextRequest, { params }: { params: { jobId: string } }){
  const { data: job, error: e1 } = await supabaseServer
    .from('jobs').select('jd_embedding,requirements,min_years').eq('id', params.jobId).single()
  if(e1 || !job) return NextResponse.json({error:'job not found'},{status:404})

  const { data: candidates, error: e2 } = await supabaseServer
    .from('candidates').select('id,full_name,skills,years_experience,resume_embedding').limit(1000)
  if(e2) return NextResponse.json({error:e2.message},{status:500})

  const reqSkills = new Set((job.requirements||[]).map((s:string)=>s.toLowerCase()))
  const ranked = (candidates||[]).map((c:any)=>{
    const sim = cosineSimilarity(job.jd_embedding||[], c.resume_embedding||[])
    const skills = (c.skills||[]).map((s:string)=>s.toLowerCase())
    const inter = skills.filter((s:string)=>reqSkills.has(s))
    const union = Array.from(new Set([...skills, ...Array.from(reqSkills)]))
    const skillFit = union.length ? inter.length/union.length : 0
    const expFit = job.min_years ? Math.min(1, (c.years_experience||0)/job.min_years) : 1
    const locLang = 1
    const score = 60*sim + 25*skillFit + 10*expFit + 5*locLang
    return { id: c.id, name: c.full_name, score: Number(score.toFixed(2)) }
  }).sort((a,b)=>b.score-a.score).slice(0,50)

  return NextResponse.json({ results: ranked })
}
