import {useMemo,useState} from 'react';
import {ArrowDownLeft,ArrowUpRight,Plus,Trash2,Wallet} from 'lucide-react';
type Entry={id:string;type:'expense'|'income';title:string;category:string;amount:number;date:string};
const KEY='tayu-expense-entries';
const categories=['Food','Travel','Shopping','Education','Bills','Health','Entertainment','Other'];
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function load():Entry[]{try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[]}catch{return []}}
function money(n:number){return '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2})}
export default function ExpenseTracker(){
 const [entries,setEntries]=useState<Entry[]>(load);
 const [type,setType]=useState<'expense'|'income'>('expense');
 const [title,setTitle]=useState('');
 const [category,setCategory]=useState('Food');
 const [amount,setAmount]=useState('');
 const [date,setDate]=useState(today);
 const [filter,setFilter]=useState('All');
 const [month,setMonth]=useState(today().slice(0,7));
 const [error,setError]=useState('');
 const persist=(next:Entry[])=>{try{localStorage.setItem(KEY,JSON.stringify(next));setEntries(next);setError('')}catch{setError('Could not save. Check available browser storage.')}};
 const visible=useMemo(()=>entries.filter(x=>x.date.startsWith(month)&&(filter==='All'||x.category===filter)).sort((a,b)=>b.date.localeCompare(a.date)),[entries,month,filter]);
 const monthEntries=entries.filter(x=>x.date.startsWith(month));
 const spent=monthEntries.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0);
 const income=monthEntries.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0);
 const add=()=>{const value=Number(amount);if(!title.trim()){setError('Enter a short description.');return}if(!Number.isFinite(value)||value<=0){setError('Enter an amount greater than zero.');return}persist([{id:Date.now().toString()+Math.random(),type,title:title.trim(),category,amount:value,date},...entries]);setTitle('');setAmount('')};
 const remove=(id:string)=>persist(entries.filter(x=>x.id!==id));
 return <section className="expense-page">
  <div className="expense-intro"><div><small className="overline">MONEY • HABITS • CLARITY</small><h2>Know where it goes.</h2><p className="muted">Track your spending and income in one simple place.</p></div><div className="expense-mark"><Wallet size={22}/></div></div>
  <div className="expense-month"><label className="planner-label" htmlFor="expense-month">Monthly overview</label><input id="expense-month" type="month" value={month} onChange={e=>setMonth(e.target.value)}/></div>
  <div className="expense-stats">
   <article className="expense-stat"><small>Total spent</small><b>{money(spent)}</b><span><ArrowUpRight size={13}/> Expenses</span></article>
   <article className="expense-stat"><small>Total income</small><b>{money(income)}</b><span><ArrowDownLeft size={13}/> Income</span></article>
   <article className="expense-stat"><small>Net balance</small><b className={income-spent<0?'expense-negative':''}>{money(income-spent)}</b><span>Income minus spending</span></article>
  </div>
  <div className="panel glass expense-form">
   <div className="panel-head"><div><small className="overline">NEW TRANSACTION</small><h2>Add an entry</h2></div><div className="expense-type"><button type="button" className={type==='expense'?'active':''} onClick={()=>setType('expense')}>Expense</button><button type="button" className={type==='income'?'active':''} onClick={()=>setType('income')}>Income</button></div></div>
   <div className="expense-fields">
    <label>Description<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Lunch, bus ticket, allowance"/></label>
    <label>Amount (₹)<input type="number" min="0.01" step="0.01" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"/></label>
    <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
   </div>
   <button type="button" className="primary wide" onClick={add}><Plus size={15}/> Add {type}</button>
   {error&&<p className="expense-error" role="alert">{error}</p>}
  </div>
  <div className="panel glass expense-history">
   <div className="panel-head"><div><small className="overline">YOUR ACTIVITY</small><h2>Transactions</h2></div><select aria-label="Filter by category" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{categories.map(x=><option key={x}>{x}</option>)}</select></div>
   {visible.length===0?<div className="expense-empty"><Wallet size={24}/><b>No transactions yet</b><span>Add your first entry to start tracking this month.</span></div>:visible.map(x=><article className="expense-row" key={x.id}><div className={'expense-row-icon '+x.type}>{x.type==='expense'?<ArrowUpRight size={16}/>:<ArrowDownLeft size={16}/>}</div><div className="expense-row-info"><b>{x.title}</b><small>{x.category} · {x.date}</small></div><strong className={x.type==='expense'?'expense-negative':'expense-positive'}>{x.type==='expense'?'−':'+'}{money(x.amount)}</strong><button type="button" className="expense-delete" aria-label={'Delete '+x.title} onClick={()=>remove(x.id)}><Trash2 size={15}/></button></article>)}
  </div>
  <p className="privacy expense-privacy">Your expense entries are saved on this device in this browser. They are not synced between devices yet.</p>
 </section>
}
