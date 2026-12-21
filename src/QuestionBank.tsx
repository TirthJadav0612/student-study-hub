import {useEffect,useState} from 'react';
import {supabase} from './lib/supabase';
type Q={id:string;question:string;answer:string;subject_id:string|null};
type Subject={id:string;name:string};
export default function QuestionBank({subjects}:{subjects:Subject[]}){
 const [items,setItems]=useState<Q[]>([]),[question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[subject,setSubject]=useState(''),[editing,setEditing]=useState<string|null>(null),[practicing,setPracticing]=useState<string|null>(null),[response,setResponse]=useState(''),[reveal,setReveal]=useState(false),[filter,setFilter]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[loaded,setLoaded]=useState(false);
 useEffect(()=>{let active=true;async function load(){if(!supabase){setMessage('Please sign in again');setLoaded(true);return}const {data:{user}}=await supabase.auth.getUser();if(!user){if(active){setMessage('Please sign in again');setLoaded(true)}return}const {data,error}=await supabase.from('question_bank').select('id,question,answer,subject_id').eq('user_id',user.id).order('created_at',{ascending:false});if(active){if(error)setMessage(error.message);else setItems(data??[]);setLoaded(true)}}load().catch(()=>{if(active){setMessage('Could not load questions');setLoaded(true)}});return()=>{active=false}},[]);
 function reset(){setQuestion('');setAnswer('');setSubject('');setEditing(null)}
 async function save(){if(!supabase||busy)return;if(!question.trim()||!answer.trim()){setMessage('Enter both a question and its answer.');return}setBusy(true);try{const {data:{user}}=await supabase.auth.getUser();if(!user)throw Error('Please sign in again');const payload={user_id:user.id,question:question.trim(),answer:answer.trim(),subject_id:subject||null};const result=editing?await supabase.from('question_bank').update(payload).eq('id',editing).eq('user_id',user.id).select('id,question,answer,subject_id').single():await supabase.from('question_bank').insert(payload).select('id,question,answer,subject_id').single();if(result.error)throw result.error;const row=result.data as Q;setItems(old=>editing?old.map(x=>x.id===editing?row:x):[row,...old]);reset();setMessage('Question saved.')}catch(e){setMessage(e instanceof Error?e.message:'Could not save question.')}finally{setBusy(false)}}
 async function remove(id:string){if(!supabase||busy||!window.confirm('Delete this question?'))return;setBusy(true);try{const {data:{user}}=await supabase.auth.getUser();if(!user)throw Error('Please sign in again');const {error}=await supabase.from('question_bank').delete().eq('id',id).eq('user_id',user.id);if(error)throw error;setItems(old=>old.filter(x=>x.id!==id));if(editing===id)reset();if(practicing===id)setPracticing(null);setMessage('Question deleted.')}catch(e){setMessage(e instanceof Error?e.message:'Could not delete question.')}finally{setBusy(false)}}
 const [materials,setMaterials]=useState<{id:string;title:string;extracted_text:string}[]>([]),[materialId,setMaterialId]=useState(''),[count,setCount]=useState('10'),[kind,setKind]=useState('short'),[generating,setGenerating]=useState(false);
 useEffect(()=>{let active=true;async function loadMaterials(){if(!supabase)return;const {data:{user}}=await supabase.auth.getUser();if(!user)return;const {data,error}=await supabase.from('study_materials').select('id,title,extracted_text').eq('user_id',user.id).order('created_at',{ascending:false});if(active){if(error)setMessage('Could not load study materials: '+error.message);else setMaterials(data??[])}}loadMaterials().catch(()=>{if(active)setMessage('Could not load study materials.')});return()=>{active=false}},[]);
 async function generate(){
  const material=materials.find(m=>m.id===materialId);
  if(!supabase||!material||generating)return;
  const total=Number(count);setGenerating(true);setMessage('Generating questions from your saved PDF notes…');
  try{
   const {data:{session}}=await supabase.auth.getSession();if(!session)throw Error('Please sign in again.');
   const text=material.extracted_text||'';if(text.trim().length<100)throw Error('This material has insufficient text.');
   const batches=Math.ceil(total/5);const generated:{question:string;answer:string}[]=[];
   for(let i=0;i<batches;i++){
    setMessage('Generating questions · batch '+(i+1)+' of '+batches);
    const start=Math.floor(i*text.length/batches),end=Math.floor((i+1)*text.length/batches);
    const part=text.slice(start,Math.min(end,start+18000));
    const response=await fetch('/api/generate-questions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify({text:part,count:Math.min(5,total-i*5),kind})});
    const result=await response.json();if(!response.ok)throw Error(result.error||'AI generation failed.');
    if(Array.isArray(result.questions))generated.push(...result.questions);
   }
   if(!generated.length)throw Error('No questions were generated.');
   const {data,error}=await supabase.from('question_bank').insert(generated.map(q=>({user_id:session.user.id,question:q.question,answer:q.answer,subject_id:subject||null}))).select('id,question,answer,subject_id');
   if(error)throw error;setItems(old=>[...(data??[]),...old]);setMessage('Saved '+(data?.length??0)+' AI-generated questions. Review answers for accuracy.');
  }catch(e){setMessage(e instanceof Error?e.message:'Could not generate questions. Please retry.')}finally{setGenerating(false)}
 }
 const visible=items.filter(x=>!filter||x.subject_id===filter);
 return <div className="panel glass page-panel"><style>{`.question-bank-fields label, .question-bank-fields select, .question-bank-fields textarea {display:block; width:100%; box-sizing:border-box;} .question-bank-fields select, .question-bank-fields textarea {margin-top:6px; padding:10px 12px; border-radius:8px; border:1px solid #64748b; background:#18223a; color:#f1f5f9; font:inherit;} .question-bank-fields {max-width:650px;}`}</style><small className="overline">PRACTICE WITH PURPOSE</small><h2>Your question bank</h2><p className="muted">Create your own questions, practise recall and check your answers. Your questions are saved to your account.</p>
 {message&&<p role="status">{message}</p>}
 <h3>Generate from PDF study notes</h3>
 <p className="muted">Select a PDF previously processed in PDF Study Lab. Questions are generated from its saved AI notes, not the original PDF. Long notes are sampled across sections.</p>
 <div className="question-bank-fields" style={{display:'grid',gap:10}}>
 <label>Study material<select value={materialId} onChange={e=>setMaterialId(e.target.value)}><option value="">Select saved PDF notes</option>{materials.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
 <label>Subject<select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">General</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
 <label>Question type<select value={kind} onChange={e=>setKind(e.target.value)}><option value="short">Short answer</option><option value="mcq">Multiple choice</option></select></label>
 <label>Number of questions<select value={count} onChange={e=>setCount(e.target.value)}>{[5,10,15,20,25,30].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
 <button className="primary" disabled={!materialId||generating||busy} onClick={generate}>{generating?'Generating…':'Generate and save questions'}</button>
 </div><hr/>
 <h3>{editing?'Edit question':'Add a question manually (optional)'}</h3>
 <div className="question-bank-fields" style={{display:'grid',gap:10}}>
 <label>Subject<select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">General</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
 <label>Question<textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Write your question" rows={3}/></label>
 <label>Correct answer<textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Write the answer or explanation" rows={3}/></label>
 <div><button className="primary" disabled={busy||!loaded} onClick={save}>{editing?'Save changes':'Add question'}</button> {editing&&<button className="soft" onClick={reset}>Cancel</button>}</div>
 </div>
 <hr/><h3>Saved questions ({visible.length})</h3>
 <label>Filter by subject <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All subjects</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
 {!loaded&&<p>Loading questions…</p>}{loaded&&!visible.length&&<p className="muted">No questions here yet.</p>}
 {visible.map(q=><article className="question" key={q.id} style={{display:'block',marginTop:12}}><b>{q.question}</b><p className="muted">{subjects.find(s=>s.id===q.subject_id)?.name??'General'}</p>
 <button className="soft" onClick={()=>{setPracticing(q.id);setResponse('');setReveal(false)}}>Practice</button> <button className="soft" onClick={()=>{setEditing(q.id);setQuestion(q.question);setAnswer(q.answer);setSubject(q.subject_id??'');setMessage('')}}>Edit</button> <button className="soft" disabled={busy} onClick={()=>remove(q.id)}>Delete</button>
 {practicing===q.id&&<div style={{display:'grid',gap:8,marginTop:10}}><label>Your answer<textarea rows={3} value={response} onChange={e=>setResponse(e.target.value)} placeholder="Try answering before revealing"/></label><div><button className="primary" onClick={()=>setReveal(true)}>Reveal answer</button> <button className="soft" onClick={()=>setPracticing(null)}>Close</button></div>{reveal&&<p><b>Correct answer:</b> {q.answer}<br/>Compare your response with the answer above.</p>}</div>}</article>)}
 </div>
}
