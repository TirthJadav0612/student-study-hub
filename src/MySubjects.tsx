import {useEffect,useState} from 'react';
import {supabase} from './lib/supabase';
type Subject={id:string;name:string;color:string;hours:number;clarity:number;revisions:number;done:number;total:number};
type Chapter={id:string;subject_id:string;title:string;status:string};
export default function MySubjects({subjects,onAdd,onDelete}:{subjects:Subject[];onAdd:()=>void;onDelete:(id:string)=>Promise<void>}){
 const [chapters,setChapters]=useState<Chapter[]>([]),[selected,setSelected]=useState(''),[title,setTitle]=useState(''),[status,setStatus]=useState('Not started'),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;async function load(){if(!supabase){setMessage('Please sign in again.');setLoading(false);return}const {data:{user}}=await supabase.auth.getUser();if(!user){if(active){setMessage('Please sign in again.');setLoading(false)}return}const {data,error}=await supabase.from('subject_chapters').select('id,subject_id,title,status').eq('user_id',user.id).order('created_at');if(active){if(error)setMessage(error.message);else setChapters(data??[]);setLoading(false)}}load().catch(()=>{if(active){setMessage('Could not load chapters.');setLoading(false)}});return()=>{active=false}},[]);
 const current=subjects.find(s=>s.id===selected),list=chapters.filter(c=>c.subject_id===selected),completed=list.filter(c=>c.status==='Completed').length;
 async function addChapter(){if(!supabase||!selected||!title.trim()||busy)return;setBusy(true);setMessage('');try{const {data:{user}}=await supabase.auth.getUser();if(!user)throw Error('Please sign in again.');const {data,error}=await supabase.from('subject_chapters').insert({user_id:user.id,subject_id:selected,title:title.trim(),status}).select('id,subject_id,title,status').single();if(error)throw error;setChapters(old=>[...old,data as Chapter]);setTitle('');setStatus('Not started');}catch(e){const err=e as {message?:string;details?:string;hint?:string;code?:string};setMessage([err?.message,err?.details,err?.hint,err?.code?'Code: '+err.code:''].filter(Boolean).join(' · ')||'Could not add chapter.')}finally{setBusy(false)}}
 async function updateChapter(c:Chapter,next:string){if(!supabase||busy)return;setBusy(true);try{const {data:{user}}=await supabase.auth.getUser();if(!user)throw Error('Please sign in again.');const {error}=await supabase.from('subject_chapters').update({status:next}).eq('id',c.id).eq('user_id',user.id);if(error)throw error;setChapters(old=>old.map(x=>x.id===c.id?{...x,status:next}:x));}catch(e){setMessage(e instanceof Error?e.message:'Could not update chapter.')}finally{setBusy(false)}}
 async function deleteChapter(c:Chapter){if(!supabase||busy||!window.confirm('Delete this chapter?'))return;setBusy(true);try{const {data:{user}}=await supabase.auth.getUser();if(!user)throw Error('Please sign in again.');const {error}=await supabase.from('subject_chapters').delete().eq('id',c.id).eq('user_id',user.id);if(error)throw error;setChapters(old=>old.filter(x=>x.id!==c.id));}catch(e){setMessage(e instanceof Error?e.message:'Could not delete chapter.')}finally{setBusy(false)}}
 return <div className="panel glass page-panel">
 <div className="panel-head"><div><small className="overline">KEEP EVERYTHING ORGANIZED</small><h2>My subjects</h2></div><button className="primary" onClick={onAdd}>+ Add subject</button></div>
 <p className="muted">Add your subjects, add their chapters, and tick off each chapter as you finish.</p>
 {message&&<p role="status" className="muted">{message}</p>}
 {loading&&<p className="muted">Loading your chapters…</p>}
 {!subjects.length&&!loading&&<p className="muted">You haven't added any subjects yet. Click “Add subject” to get started.</p>}
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:12,marginTop:18}}>
 {subjects.map(s=>{const rows=chapters.filter(c=>c.subject_id===s.id),done=rows.filter(c=>c.status==='Completed').length;return <article key={s.id} className="question" style={{display:'block',padding:16}}>
 <h3 style={{margin:'0 0 8px'}}>{s.name}</h3><p className="muted" style={{margin:'0 0 10px'}}>{done} of {rows.length} chapters completed</p>
 <div style={{height:7,background:'rgba(148,163,184,.2)',borderRadius:9,overflow:'hidden'}}><div style={{height:'100%',width:(rows.length?done/rows.length*100:0)+'%',background:s.color||'#91a4ff',borderRadius:9}}/></div>
 <div style={{display:'flex',gap:8,marginTop:14,flexWrap:'wrap'}}><button className="primary" onClick={()=>{setSelected(s.id);setMessage('')}}>{selected===s.id?'Selected':'Open subject'}</button><button className="soft" disabled={busy} onClick={async()=>{if(window.confirm('Delete '+s.name+' and all its chapters? This cannot be undone.')){try{await onDelete(s.id);setChapters(old=>old.filter(c=>c.subject_id!==s.id));if(selected===s.id)setSelected('')}catch(e){setMessage(e instanceof Error?e.message:'Could not delete subject.')}}}}>Delete</button></div>
 </article>})}
 </div>
 {current&&<section style={{marginTop:24}}><hr/><div className="panel-head"><div><small className="overline">SUBJECT WORKSPACE</small><h2>{current.name}</h2></div><button className="soft" onClick={()=>setSelected('')}>Close</button></div>
 <h3>Add a chapter</h3><div style={{display:'grid',gridTemplateColumns:'minmax(180px,2fr) minmax(140px,1fr) auto',gap:10,alignItems:'end'}}>
 <label>Chapter name<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Chapter 1 – Introduction" style={{display:'block',width:'100%',boxSizing:'border-box'}}/></label>
 <label>Status<select value={status} onChange={e=>setStatus(e.target.value)} style={{display:'block',width:'100%'}}><option>Not started</option><option>In progress</option><option>Completed</option></select></label>
 <button className="primary" disabled={busy||!title.trim()} onClick={addChapter}>Add chapter</button></div>
 <h3 style={{marginTop:22}}>Your chapters ({list.length})</h3>
 {!list.length?<p className="muted">No chapters added yet. Add your first chapter above.</p>:<div style={{display:'grid',gap:8}}>{list.map(c=><div key={c.id} className="question" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,padding:12}}><b>{c.title}</b><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><select aria-label={'Status for '+c.title} value={c.status} disabled={busy} onChange={e=>updateChapter(c,e.target.value)}><option>Not started</option><option>In progress</option><option>Completed</option></select><button className="soft" disabled={busy} onClick={()=>deleteChapter(c)}>Delete</button></div></div>)}</div>}
 </section>}
 </div>
}
