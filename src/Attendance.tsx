import {useState,useEffect} from 'react';
type Subject={id:string;name:string};
type Entry={id:string;subject:string;date:string;status:'present'|'absent'};
export default function Attendance({subjects}:{subjects:Subject[]}){
 const [entries,setEntries]=useState<Entry[]>([]);
 const [loaded,setLoaded]=useState(false);
 const [subject,setSubject]=useState('');
 const [date,setDate]=useState(()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')});
 const [status,setStatus]=useState<'present'|'absent'>('present');
 const [error,setError]=useState('');
 useEffect(()=>{try{const raw=localStorage.getItem('tayu-attendance-v1');if(raw){const data=JSON.parse(raw);if(Array.isArray(data))setEntries(data)}}catch{setError('Could not read saved attendance.')}setLoaded(true)},[]);
 const save=(next:Entry[])=>{try{localStorage.setItem('tayu-attendance-v1',JSON.stringify(next));setEntries(next);setError('')}catch{setError('Could not save attendance on this device.')}};
 const add=()=>{if(!subject||!date||date>new Date().toLocaleDateString('en-CA')){if(!subject||!date){setError('Choose a subject and date.');return}}const d=new Date();d.setHours(23,59,59,999);if(new Date(date+'T00:00:00')>d){setError('Choose today or an earlier date.');return}save([...entries,{id:Date.now().toString()+Math.random().toString(36).slice(2),subject,date,status}])};
 const present=entries.filter(e=>e.status==='present').length;
 const stats=(rows:Entry[])=>{const p=rows.filter(e=>e.status==='present').length;const n=rows.length;return {p,n,percent:n?100*p/n:0,need:Math.max(0,Math.ceil((.7*n-p)/.3)),miss:Math.max(0,Math.floor(p/.7-n))}};
 const overall=stats(entries);
 return <section className="panel glass page-panel" style={{marginBottom:20}}>
 <div className="panel-head"><div><small className="overline">COLLEGE ATTENDANCE</small><h2>Attendance tracker</h2></div><span className="pill">70% target</span></div>
 <p className="muted">Mark each lecture once. TAYU calculates your attendance automatically. Records are saved on this device only.</p>
 <div className="revision-stats"><div><small>Attendance</small><b>{overall.n?overall.percent.toFixed(1)+'%':'—'}</b></div><div><small>Present</small><b>{present}</b></div><div><small>Absent</small><b>{entries.length-present}</b></div><div><small>Total lectures</small><b>{entries.length}</b></div></div>
 {overall.n>0&&<p className="muted">{overall.percent<70?'Attend '+overall.need+' consecutive lectures to reach 70%.':'You can miss up to '+overall.miss+' more consecutive lectures and stay at or above 70%.'}</p>}
 <div className="planner-form-row"><div><label className="planner-label">Subject</label><select className="planner-field" value={subject} onChange={e=>setSubject(e.target.value)}><option value="">Choose subject</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></div><div><label className="planner-label">Date</label><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></div></div>
 <div className="planner-form-row"><div><label className="planner-label">Lecture status</label><select className="planner-field" value={status} onChange={e=>setStatus(e.target.value as 'present'|'absent')}><option value="present">Present</option><option value="absent">Absent</option></select></div><div style={{alignSelf:'end'}}><button className="primary" disabled={!loaded} onClick={add}>Add lecture</button></div></div>
 {error&&<p role="alert">{error}</p>}
 <h3>Subject-wise attendance</h3>
 {subjects.length?subjects.map(s=>{const a=stats(entries.filter(e=>e.subject===s.id));return <div className="history-row" key={s.id}><div><b>{s.name}</b><small>{a.p}/{a.n} present{a.n&&a.percent<70?' · Below target':''}</small></div><b>{a.n?a.percent.toFixed(1)+'%':'—'}</b></div>}):<p className="muted">Add subjects in My subjects first.</p>}
 {entries.length>0&&<details><summary>Recent lectures (edit by deleting and adding again)</summary>{[...entries].reverse().slice(0,30).map(e=><div className="history-row" key={e.id}><div><b>{subjects.find(s=>s.id===e.subject)?.name??'Removed subject'}</b><small>{e.date} · {e.status}</small></div><button className="link" onClick={()=>save(entries.filter(x=>x.id!==e.id))}>Delete</button></div>)}</details>}
 </section>
}
