import {useState} from 'react';

type Log={id:string;date:string;exercise:string;sets:number;reps:number;weight:number};
const plans:Record<string,string[]> = {
 'Monday · Push':['Chest press','Shoulder press','Lateral raise','Triceps pushdown'],
 'Tuesday · Pull':['Lat pulldown','Seated row','Face pull','Biceps curl'],
 'Wednesday · Legs':['Squat','Leg press','Leg curl','Calf raise'],
 'Thursday · Rest':['Rest or easy walking'],
 'Friday · Upper':['Incline chest press','Seated row','Lateral raise','Biceps curl'],
 'Saturday · Lower':['Leg press','Romanian deadlift','Leg curl','Calf raise'],
 'Sunday · Rest':['Rest or easy walking']
};
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function read():Log[]{try{return JSON.parse(localStorage.getItem('tayu-gym-logs')||'[]')}catch{return []}}
export default function Gym(){
 const [logs,setLogs]=useState<Log[]>(read),[day,setDay]=useState(Object.keys(plans)[(new Date().getDay()+6)%7]),[date,setDate]=useState(today),[exercise,setExercise]=useState(''),[sets,setSets]=useState('3'),[reps,setReps]=useState('10'),[weight,setWeight]=useState(''),[error,setError]=useState('');
 const save=(next:Log[])=>{try{localStorage.setItem('tayu-gym-logs',JSON.stringify(next));setLogs(next);setError('')}catch{setError('Could not save on this device. Check browser storage.')}};
 const add=()=>{const s=Number(sets),r=Number(reps),w=Number(weight);if(!exercise.trim()||!date||!Number.isInteger(s)||s<1||!Number.isInteger(r)||r<1||!Number.isFinite(w)||w<0){setError('Enter an exercise, date, positive sets and reps, and a valid weight.');return}save([{id:Date.now().toString()+Math.random(),date,exercise:exercise.trim(),sets:s,reps:r,weight:w},...logs]);setExercise('');setWeight('')};
 const weekStart=new Date();weekStart.setHours(0,0,0,0);weekStart.setDate(weekStart.getDate()-(weekStart.getDay()+6)%7);const end=new Date(weekStart);end.setDate(end.getDate()+7);
 const days=new Set(logs.filter(l=>{const d=new Date(l.date+'T00:00:00');return d>=weekStart&&d<end}).map(l=>l.date)).size;
 return <section className="panel glass page-panel" style={{display:'grid',gap:16}}>
 <div><small className="overline">FITNESS & RECOVERY</small><h2>Gym section</h2><p className="muted">A simple five-day starter plan for a lean, athletic physique.</p></div>
 <div className="revision-stats"><div><small>Training days this week</small><b>{days} / 5</b></div><div><small>Exercises logged</small><b>{logs.length}</b></div></div>
 <label className="planner-label">Weekly workout plan</label>
 <select className="planner-field" value={day} onChange={e=>setDay(e.target.value)}>{Object.keys(plans).map(d=><option key={d}>{d}</option>)}</select>
 <div className="revision-stats">{plans[day].map((e,i)=><div key={e}><small>{i+1}. {e}</small><b>{day.includes('Rest')?'Recovery':'2–3 × 8–12'}</b>{!day.includes('Rest')&&<button className="soft" onClick={()=>setExercise(e)}>Log exercise</button>}</div>)}</div>
 <p className="muted">Warm up first. Start with manageable weights, use controlled form and rest between sets. Stop if you feel sharp pain. Ask a qualified trainer for help with unfamiliar movements.</p>
 <h3>Log a workout exercise</h3>
 <label className="planner-label">Date</label><input type="date" value={date} onChange={e=>setDate(e.target.value)}/>
 <label className="planner-label">Exercise</label><input value={exercise} onChange={e=>setExercise(e.target.value)} placeholder="e.g. Chest press"/>
 <div className="planner-form-row"><div><label className="planner-label">Sets</label><input type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></div><div><label className="planner-label">Reps per set</label><input type="number" min="1" value={reps} onChange={e=>setReps(e.target.value)}/></div><div><label className="planner-label">Weight (kg)</label><input type="number" min="0" step="0.5" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="0"/></div></div>
 <button className="primary wide" onClick={add}>Save exercise</button>{error&&<p role="alert">{error}</p>}
 <h3>Recent workout log</h3>{logs.length===0?<p className="muted">No exercises logged yet.</p>:logs.map(l=><div className="history-row" key={l.id}><div><b>{l.exercise}</b><small>{l.date} · {l.sets} × {l.reps} · {l.weight} kg</small></div><button className="soft" onClick={()=>save(logs.filter(x=>x.id!==l.id))}>Delete</button></div>)}
 <small className="privacy">Workout logs are stored on this device only. Training days count unique dates with at least one logged exercise.</small>
 </section>
}
