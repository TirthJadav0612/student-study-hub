import {useState} from 'react';

type Log={id:string;date:string;exercise:string;sets:number;reps:number;weight:number};
type DayPlan={workout:string;exercises:string[]};
const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const defaultSelected=['Monday','Tuesday','Wednesday','Friday','Saturday'];
const defaultPlans:Record<string,DayPlan>={
 Monday:{workout:'Push',exercises:['Chest press','Shoulder press','Lateral raise','Triceps pushdown']},
 Tuesday:{workout:'Pull',exercises:['Lat pulldown','Seated row','Face pull','Biceps curl']},
 Wednesday:{workout:'Legs',exercises:['Squat','Leg press','Leg curl','Calf raise']},
 Thursday:{workout:'Rest',exercises:['Rest or easy walking']},
 Friday:{workout:'Upper',exercises:['Incline chest press','Seated row','Lateral raise','Biceps curl']},
 Saturday:{workout:'Lower',exercises:['Leg press','Romanian deadlift','Leg curl','Calf raise']},
 Sunday:{workout:'Rest',exercises:['Rest or easy walking']}
};
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function readLogs():Log[]{try{return JSON.parse(localStorage.getItem('tayu-gym-logs')||'[]')}catch{return []}}
function readPlan():{selected:string[];plans:Record<string,DayPlan>}{try{const p=JSON.parse(localStorage.getItem('tayu-gym-plan')||'null');if(p&&Array.isArray(p.selected)&&p.plans)return p}catch{}return {selected:defaultSelected,plans:defaultPlans}}
export default function Gym(){
 const [gymTab,setGymTab]=useState<'workout'|'music'>('workout');
 const [spotifyLink,setSpotifyLink]=useState(()=>{try{return localStorage.getItem('tayu-spotify-link')||''}catch{return ''}});
 const [spotifyError,setSpotifyError]=useState('');
 const spotifyEmbed=(()=>{try{const u=new URL(spotifyLink.trim());if(u.hostname!=='open.spotify.com')return '';const parts=u.pathname.split('/').filter(Boolean);if(!['playlist','album','track','artist','episode','show'].includes(parts[0])||!parts[1])return '';return 'https://open.spotify.com/embed/'+parts[0]+'/'+parts[1]+'?utm_source=generator'}catch{return ''}})();
 const saveSpotifyLink=()=>{if(!spotifyEmbed){setSpotifyError('Paste a valid Spotify playlist, album, track, artist or podcast link.');return}try{localStorage.setItem('tayu-spotify-link',spotifyLink.trim());setSpotifyError('')}catch{setSpotifyError('Could not save this link on your device.')}};
 const [profile,setProfile]=useState<'male'|'female'|''>(()=>{try{return (localStorage.getItem('tayu-gym-profile') as 'male'|'female')||''}catch{return ''}});
 const [logs,setLogs]=useState<Log[]>(readLogs);
 const [plan,setPlan]=useState(readPlan);
 const [day,setDay]=useState(weekdays[(new Date().getDay()+6)%7]);
 const [newPlanExercise,setNewPlanExercise]=useState('');
 const [date,setDate]=useState(today),[exercise,setExercise]=useState(''),[sets,setSets]=useState('3'),[reps,setReps]=useState('10'),[weight,setWeight]=useState(''),[error,setError]=useState('');
 const save=(next:Log[])=>{try{localStorage.setItem('tayu-gym-logs',JSON.stringify(next));setLogs(next);setError('')}catch{setError('Could not save on this device. Check browser storage.')}};
 const savePlan=(next:typeof plan)=>{try{localStorage.setItem('tayu-gym-plan',JSON.stringify(next));setPlan(next);setError('')}catch{setError('Could not save your plan. Check browser storage.')}};
 const toggleDay=(name:string)=>{const selected=plan.selected.includes(name)?plan.selected.filter((x:string)=>x!==name):[...plan.selected,name];savePlan({...plan,selected})};
 const currentPlan=plan.plans[day]||defaultPlans[day];
 const updateWorkout=(value:string)=>savePlan({...plan,plans:{...plan.plans,[day]:{...currentPlan,workout:value}}});
 const addPlanExercise=()=>{if(!newPlanExercise.trim())return;savePlan({...plan,plans:{...plan.plans,[day]:{...currentPlan,exercises:[...currentPlan.exercises,newPlanExercise.trim()]}}});setNewPlanExercise('')};
 const removePlanExercise=(index:number)=>savePlan({...plan,plans:{...plan.plans,[day]:{...currentPlan,exercises:currentPlan.exercises.filter((_:string,i:number)=>i!==index)}}});
 const add=()=>{const s=Number(sets),r=Number(reps),w=Number(weight);if(!exercise.trim()||!date||!Number.isInteger(s)||s<1||!Number.isInteger(r)||r<1||!Number.isFinite(w)||w<0){setError('Enter an exercise, date, positive sets and reps, and a valid weight.');return}save([{id:Date.now().toString()+Math.random(),date,exercise:exercise.trim(),sets:s,reps:r,weight:w},...logs]);setExercise('');setWeight('')};
 const weekStart=new Date();weekStart.setHours(0,0,0,0);weekStart.setDate(weekStart.getDate()-(weekStart.getDay()+6)%7);const end=new Date(weekStart);end.setDate(end.getDate()+7);
 const completed=new Set(logs.filter(l=>{const d=new Date(l.date+'T00:00:00');return d>=weekStart&&d<end}).map(l=>l.date)).size;
 return <section className={`panel glass page-panel gym-page ${profile?profile+'-theme':''}`} style={{display:'grid',gap:16}}>
 <div className="gym-hero"><small className="overline">FITNESS • STRENGTH • RECOVERY</small><h2>Train with purpose.</h2><p className="muted">Your personal fitness space. Choose your interface theme to get started.</p><div className="gym-profile-picker"><span>Choose your profile</span><button type="button" className={profile==='male'?'chosen':''} onClick={()=>{setProfile('male');try{localStorage.setItem('tayu-gym-profile','male')}catch{}}}>♂ Male</button><button type="button" className={profile==='female'?'chosen':''} onClick={()=>{setProfile('female');try{localStorage.setItem('tayu-gym-profile','female')}catch{}}}>♀ Female</button></div></div>
 <div className="gym-mode-tabs" role="tablist" aria-label="Gym workspace">
  <button type="button" role="tab" aria-selected={gymTab==='workout'} className={gymTab==='workout'?'active':''} onClick={()=>setGymTab('workout')}>🏋️ Workout</button>
  <button type="button" role="tab" aria-selected={gymTab==='music'} className={gymTab==='music'?'active':''} onClick={()=>setGymTab('music')}>🎧 Music</button>
 </div>
 {gymTab==='music'?<div className="gym-music-panel">
  <div><small className="overline">YOUR WORKOUT SOUNDTRACK</small><h3>Music for your session.</h3><p className="muted">Add a Spotify playlist, album or track and play it here while you train.</p></div>
  <label className="planner-label" htmlFor="tayu-spotify-link">Spotify link</label>
  <input id="tayu-spotify-link" type="url" value={spotifyLink} onChange={e=>{setSpotifyLink(e.target.value);setSpotifyError('')}} placeholder="https://open.spotify.com/playlist/..."/>
  <button type="button" className="primary wide" onClick={saveSpotifyLink}>Load Spotify</button>
  {spotifyError&&<p role="alert" className="gym-music-error">{spotifyError}</p>}
  {spotifyEmbed?<div className="gym-spotify-frame"><iframe title="Spotify music player" src={spotifyEmbed} width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/></div>:<div className="gym-music-empty"><span aria-hidden="true">♫</span><b>Your music player will appear here</b><small>Copy a playlist or song link from Spotify and paste it above.</small></div>}
  <p className="muted gym-music-note">Spotify playback is provided by Spotify. Some tracks or features may require a Spotify account, and playback availability depends on Spotify.</p>
 </div>:<>
 {!profile&&<p className="muted">Select Male or Female to apply your gym interface theme. You can change it anytime.</p>}
 <div className="revision-stats"><div><small>Training days this week</small><b>{completed} / {plan.selected.length}</b></div><div><small>Exercises logged</small><b>{logs.length}</b></div></div>
 <h3>My weekly schedule</h3>
 <p className="muted">Choose the days you want to work out. Tick a day for training or untick it for rest.</p>
 <div className="planner-form-row">{weekdays.map(name=><label key={name} className="planner-label" style={{display:'flex',alignItems:'center',gap:7}}><input type="checkbox" checked={plan.selected.includes(name)} onChange={()=>toggleDay(name)}/>{name.slice(0,3)}</label>)}</div>
 <div className="revision-stats"><div><small>Training days</small><b>{plan.selected.length} per week</b></div><div><small>Rest days</small><b>{7-plan.selected.length} per week</b></div></div>
 <h3>Edit a day's workout</h3>
 <p className="muted">Pick a day, give the workout a name, then add or remove exercises. Your changes save automatically.</p>
 <label className="planner-label">1. Select day</label>
 <select className="planner-field" value={day} onChange={e=>{setDay(e.target.value);setNewPlanExercise('')}}>{weekdays.map(name=><option key={name} value={name}>{name}{plan.selected.includes(name)?' · Training':' · Rest'}</option>)}</select>
 <label className="planner-label">2. Workout name</label>
 <input value={currentPlan.workout} onChange={e=>updateWorkout(e.target.value)} placeholder="Example: Push, Pull, Legs or Full Body"/>
 <label className="planner-label">3. Exercises for {day}</label>
 {currentPlan.exercises.length===0?<p className="muted">No exercises added yet.</p>:currentPlan.exercises.map((item:string,index:number)=><div className="history-row" key={index}><b>{item}</b><button type="button" className="soft" onClick={()=>removePlanExercise(index)}>Remove</button></div>)}
 <div className="planner-form-row"><input value={newPlanExercise} onChange={e=>setNewPlanExercise(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addPlanExercise()}}} placeholder="Type an exercise name"/><button type="button" className="primary" onClick={addPlanExercise}>Add exercise</button></div>
 <p className="muted">{plan.selected.includes(day)?'This is a training day.':'This day is set as a rest day.'}</p>
 <p className="muted">Warm up first. Start with manageable weights, use controlled form and rest between sets. Stop if you feel sharp pain. Ask a qualified trainer for help with unfamiliar movements.</p>
 <h3>Log a workout exercise</h3>
 <label className="planner-label">Date</label><input type="date" value={date} onChange={e=>setDate(e.target.value)}/>
 <label className="planner-label">Exercise</label><input value={exercise} onChange={e=>setExercise(e.target.value)} placeholder="e.g. Chest press"/>
 <div className="planner-form-row"><div><label className="planner-label">Sets</label><input type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></div><div><label className="planner-label">Reps per set</label><input type="number" min="1" value={reps} onChange={e=>setReps(e.target.value)}/></div><div><label className="planner-label">Weight (kg)</label><input type="number" min="0" step="0.5" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="0"/></div></div>
 <button className="primary wide" onClick={add}>Save exercise</button>{error&&<p role="alert">{error}</p>}
 <h3>Recent workout log</h3>{logs.length===0?<p className="muted">No exercises logged yet.</p>:logs.map(l=><div className="history-row" key={l.id}><div><b>{l.exercise}</b><small>{l.date} · {l.sets} × {l.reps} · {l.weight} kg</small></div><button className="soft" onClick={()=>save(logs.filter(x=>x.id!==l.id))}>Delete</button></div>)}
 <small className="privacy">Workout logs and your custom weekly plan are stored on this device only. Training days count unique dates with at least one logged exercise.</small>
 </>}
 </section>
}