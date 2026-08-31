"use client";

import { useEffect, useMemo, useState } from "react";

type Account = { id:number; name:string; type:string; balance:number; color:string };
type Tx = { id:number; name:string; category:string; amount:number; date:string; account:string };
type Goal = { id:number; name:string; spent:number; limit:number; color:string };
type Habit = { id:number; name:string; minutes:number; color:string; days:number[] };

const starter = {
  accounts: [
    { id:1, name:"Main checking", type:"Bank account", balance:4820, color:"coral" },
    { id:2, name:"Everyday card", type:"Credit card", balance:-642.35, color:"violet" },
    { id:3, name:"Rainy day", type:"Savings", balance:8430, color:"mint" },
  ] as Account[],
  txs: [
    { id:1, name:"Green Market", category:"Groceries", amount:-64.2, date:"Today", account:"Everyday card" },
    { id:2, name:"Paycheck", category:"Income", amount:3200, date:"Aug 28", account:"Main checking" },
    { id:3, name:"Metro Pass", category:"Transport", amount:-48, date:"Aug 27", account:"Everyday card" },
    { id:4, name:"Little Lemon", category:"Eating out", amount:-32.8, date:"Aug 26", account:"Main checking" },
  ] as Tx[],
  goals: [
    { id:1, name:"Groceries", spent:412, limit:550, color:"#ed745f" },
    { id:2, name:"Eating out", spent:186, limit:240, color:"#8e72c9" },
    { id:3, name:"Transport", spent:94, limit:180, color:"#df9b42" },
    { id:4, name:"Fun & extras", spent:136, limit:300, color:"#4a9b82" },
  ] as Goal[],
  habits: [
    { id:1, name:"Morning walk", minutes:30, color:"#ed745f", days:[1,2,3,4,5,7,8,9,10,11,12,14,15,16,17,18,19,21,22,23,24,25,26,28,29,30] },
    { id:2, name:"Read", minutes:20, color:"#8e72c9", days:[1,2,4,5,6,8,9,10,12,13,15,16,17,18,20,21,23,24,25,27,28,30] },
    { id:3, name:"Learn coding", minutes:45, color:"#4a9b82", days:[1,3,4,5,8,10,11,12,15,17,18,19,22,24,25,26,29,30] },
  ] as Habit[],
};

const usd=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(n);

export default function Home(){
  const [tab,setTab]=useState<"money"|"transactions"|"goals"|"rhythm">("money");
  const [accounts,setAccounts]=useState(starter.accounts), [txs,setTxs]=useState(starter.txs), [goals,setGoals]=useState(starter.goals), [habits,setHabits]=useState(starter.habits);
  const [modal,setModal]=useState<"tx"|"account"|"goal"|"habit"|null>(null), [toast,setToast]=useState(""), [ready,setReady]=useState(false), [selectedDay,setSelectedDay]=useState(31);
  useEffect(()=>{try{const s=localStorage.getItem("nest-v2");if(s){const d=JSON.parse(s);setAccounts(d.accounts);setTxs(d.txs);setGoals(d.goals);setHabits(d.habits)}}catch{}setReady(true)},[]);
  useEffect(()=>{if(ready)localStorage.setItem("nest-v2",JSON.stringify({accounts,txs,goals,habits}))},[accounts,txs,goals,habits,ready]);
  const total=accounts.reduce((s,a)=>s+a.balance,0), spent=goals.reduce((s,g)=>s+g.spent,0), plan=goals.reduce((s,g)=>s+g.limit,0);
  const notify=(s:string)=>{setToast(s);setTimeout(()=>setToast(""),2200)};
  const addTx=(f:FormData)=>{const raw=Math.abs(Number(f.get("amount"))), sign=f.get("kind")==="income"?raw:-raw, account=String(f.get("account")),category=String(f.get("category"));setTxs(v=>[{id:Date.now(),name:String(f.get("name")),category,amount:sign,date:"Today",account},...v]);setAccounts(v=>v.map(a=>a.name===account?{...a,balance:a.balance+sign}:a));if(sign<0)setGoals(v=>v.map(g=>g.name===category?{...g,spent:g.spent+raw}:g));setModal(null);notify("Transaction added")};
  const addAccount=(f:FormData)=>{setAccounts(v=>[...v,{id:Date.now(),name:String(f.get("name")),type:String(f.get("type")),balance:Number(f.get("balance")),color:"sun"}]);setModal(null);notify("Account added")};
  const addGoal=(f:FormData)=>{setGoals(v=>[...v,{id:Date.now(),name:String(f.get("name")),spent:0,limit:Number(f.get("limit")),color:"#567d72"}]);setModal(null);notify("Goal created")};
  const addHabit=(f:FormData)=>{setHabits(v=>[...v,{id:Date.now(),name:String(f.get("name")),minutes:Number(f.get("minutes")),color:["#ed745f","#8e72c9","#4a9b82","#df9b42"][v.length%4],days:[]}]);setModal(null);notify("Habit added")};
  const toggle=(id:number,day:number)=>setHabits(v=>v.map(h=>h.id===id?{...h,days:h.days.includes(day)?h.days.filter(d=>d!==day):[...h.days,day]}:h));
  const days=Array.from({length:31},(_,i)=>i+1), blanks=Array.from({length:5});
  return <main>
    <header><button className="brand" onClick={()=>setTab("money")}><b>N</b>Nest</button><nav>{[["money","Overview"],["transactions","Transactions"],["goals","Goals"],["rhythm","Rhythm"]].map(x=><button key={x[0]} className={tab===x[0]?"active":""} onClick={()=>setTab(x[0] as typeof tab)}>{x[1]}</button>)}</nav><span className="avatar">RC</span></header>
    <div className="shell">
      {tab!=="rhythm"?<><div className="intro"><div><small>AUGUST 2026</small><h1>{tab==="money"?"Good morning, Rupanjana.":tab==="transactions"?"Your transactions":"Monthly goals"}</h1><p>{tab==="money"?"Here’s how your month is taking shape.":tab==="transactions"?"Everything coming in and going out, in one place.":"Plan the month you want—and adjust as life happens."}</p></div><button className="primary" onClick={()=>setModal(tab==="goals"?"goal":"tx")}>＋ {tab==="goals"?"New goal":"Add transaction"}</button></div>
      {tab==="money"&&<><section className="hero"><article><small>TOTAL BALANCE</small><h2>{usd(total)}</h2><p className="up">↗ $1,826.40 this month</p><div className="mini-dots">{accounts.map(a=><i className={a.color} key={a.id}/>)}</div><small>Across {accounts.length} accounts</small></article><article><div className="spread"><div><small>THIS MONTH</small><h3>{usd(spent)} <em>spent</em></h3></div><span className="pill">6 days left</span></div><div className="progress"><i style={{width:`${spent/plan*100}%`}}/></div><div className="stats"><p><b>{usd(plan-spent)}</b><small>left to spend</small></p><p><b>{usd(plan)}</b><small>monthly plan</small></p><p><b>{usd((plan-spent)/6)}</b><small>per day</small></p></div></article></section><Title over="YOUR ACCOUNTS" title="Where your money lives" action="＋ Add account" click={()=>setModal("account")}/><section className="accounts">{accounts.map(a=><article key={a.id}><i className={a.color}>{a.type==="Credit card"?"▭":a.type==="Savings"?"♧":"⌂"}</i><div><b>{a.name}</b><small>{a.type}</small></div><strong className={a.balance<0?"neg":""}>{usd(a.balance)}</strong></article>)}</section></>}
      {(tab==="money"||tab==="goals")&&<section className="two"><div><Title over="MONTHLY GOALS" title="Spend with intention" action={tab==="money"?"View all →":"＋ New goal"} click={()=>tab==="money"?setTab("goals"):setModal("goal")}/><div className="goal-list">{goals.map(g=><article key={g.id}><i style={{background:g.color+"18",color:g.color}}>●</i><div><div className="spread"><b>{g.name}</b><small>{Math.round(g.spent/g.limit*100)}%</small></div><div className="goalbar"><i style={{width:`${Math.min(100,g.spent/g.limit*100)}%`,background:g.color}}/></div><small>{usd(g.spent)} spent · {usd(g.limit)} planned</small></div></article>)}</div></div><aside><span>✓</span><small>MONTH-END CHECK-IN</small><h2>You’re on track.</h2><p>At this pace, you’ll finish August with money left for what matters.</p><button onClick={()=>setTab("goals")}>Review your plan →</button></aside></section>}
      {(tab==="money"||tab==="transactions")&&<section><Title over="RECENT ACTIVITY" title={tab==="money"?"Latest transactions":"All transactions"} action={tab==="money"?"View all →":"＋ Add transaction"} click={()=>tab==="money"?setTab("transactions"):setModal("tx")}/><div className="tx-list">{txs.map(t=><article key={t.id}><i>•</i><div><b>{t.name}</b><small>{t.category} · {t.account}</small></div><small>{t.date}</small><strong className={t.amount>0?"up":""}>{t.amount>0?"+":""}{usd(t.amount)}</strong></article>)}</div></section>}</>:
      <><div className="intro rhythm-intro"><div><small>AUGUST 2026</small><h1>Your daily rhythm.</h1><p>Small, consistent moments add up to a life you love.</p></div><button className="primary" onClick={()=>setModal("habit")}>＋ Add habit</button></div><section className="rhythm-grid"><div className="calendar-card"><div className="calendar-head"><div><small>HABIT CALENDAR</small><h2>August 2026</h2></div><div className="legend"><i/> Done <span/> Not yet</div></div><div className="week">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=><b key={x}>{x}</b>)}</div><div className="calendar">{blanks.map((_,i)=><span key={`b${i}`}/>) }{days.map(d=><button key={d} onClick={()=>setSelectedDay(d)} className={`${selectedDay===d?"selected":""} ${habits.every(h=>h.days.includes(d))?"all-done":""}`}><b>{d}</b><div>{habits.map(h=><i key={h.id} style={{background:h.days.includes(d)?h.color:"#e6e1d8"}}/>)}</div></button>)}</div></div><div className="day-card"><small>DAY PLAN</small><h2>August {selectedDay}</h2><p>Tap each habit when you’re done.</p>{habits.map(h=><button key={h.id} onClick={()=>toggle(h.id,selectedDay)} className={h.days.includes(selectedDay)?"checked":""}><i style={{background:h.color}}>{h.days.includes(selectedDay)?"✓":""}</i><span><b>{h.name}</b><small>{h.minutes} minutes</small></span></button>)}<div className="minutes"><b>{habits.filter(h=>h.days.includes(selectedDay)).reduce((s,h)=>s+h.minutes,0)} min</b><small>completed today</small></div></div></section><Title over="YOUR HABITS" title="Consistency at a glance" action="＋ Add habit" click={()=>setModal("habit")}/><section className="habit-stats">{habits.map(h=><article key={h.id}><i style={{background:h.color}}/><div><b>{h.name}</b><small>{h.minutes} min daily</small></div><strong>{h.days.length}<small>/ 31 days</small></strong></article>)}</section></>}
    </div>
    {modal&&<div className="backdrop" onMouseDown={()=>setModal(null)}><div className="modal" onMouseDown={e=>e.stopPropagation()}><button className="close" onClick={()=>setModal(null)}>×</button><small>QUICK ADD</small><h2>{modal==="tx"?"New transaction":modal==="account"?"Add an account":modal==="goal"?"Create a goal":"Add a daily habit"}</h2>{modal==="tx"?<form action={addTx}><Field n="name" label="Description" placeholder="e.g. Corner store"/><Field n="amount" label="Amount" type="number"/><label>Type<select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Category<select name="category">{goals.map(g=><option key={g.id}>{g.name}</option>)}<option>Income</option></select></label><label>Account<select name="account">{accounts.map(a=><option key={a.id}>{a.name}</option>)}</select></label><button className="primary">Save transaction</button></form>:modal==="account"?<form action={addAccount}><Field n="name" label="Account name"/><label>Type<select name="type"><option>Bank account</option><option>Credit card</option><option>Savings</option></select></label><Field n="balance" label="Current balance" type="number"/><button className="primary">Add account</button></form>:modal==="goal"?<form action={addGoal}><Field n="name" label="Category name"/><Field n="limit" label="Monthly limit" type="number"/><button className="primary">Create goal</button></form>:<form action={addHabit}><Field n="name" label="Habit name" placeholder="e.g. Meditation"/><Field n="minutes" label="Minutes per day" type="number"/><button className="primary">Add habit</button></form>}</div></div>}{toast&&<div className="toast">✓ {toast}</div>}
  </main>
}

function Title({over,title,action,click}:{over:string,title:string,action:string,click:()=>void}){return <div className="title"><div><small>{over}</small><h2>{title}</h2></div><button onClick={click}>{action}</button></div>}
function Field({n,label,type="text",placeholder=""}:{n:string,label:string,type?:string,placeholder?:string}){return <label>{label}<input required name={n} type={type} placeholder={placeholder}/></label>}
