import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {LayoutDashboard, Users, CalendarCheck, Wallet, ClipboardList, BarChart3, Dumbbell, Plus, Search, Menu, X, Bell, Settings, LogOut, UserRound, IndianRupee, Clock3, CheckCircle2, AlertTriangle, Trash2, Pencil, Download, Languages, Activity, CreditCard, TrendingUp} from 'lucide-react';
import './style.css';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url,key) : null;
const demo = [
 {id:'d1',full_name:'Rahul Sharma',phone:'9876543210',email:'rahul@example.com',gender:'Male',plan:'Monthly',fee:1500,start_date:'2026-12-01',end_date:'2026-12-31',status:'active'},
 {id:'d2',full_name:'Amit Kumar',phone:'9876543211',email:'amit@example.com',gender:'Male',plan:'Quarterly',fee:4000,start_date:'2026-10-01',end_date:'2026-12-31',status:'active'},
 {id:'d3',full_name:'Vikas Singh',phone:'9876543212',email:'vikas@example.com',gender:'Male',plan:'Monthly',fee:1500,start_date:'2026-10-01',end_date:'2026-10-31',status:'expired'},
 {id:'d4',full_name:'Rohit Verma',phone:'9876543213',email:'rohit@example.com',gender:'Male',plan:'Yearly',fee:12000,start_date:'2026-01-01',end_date:'2026-12-31',status:'active'}
];
const plans = [{name:'Monthly',months:1,price:1500},{name:'Quarterly',months:3,price:4000},{name:'Half Yearly',months:6,price:7000},{name:'Yearly',months:12,price:12000}];
const today = () => new Date().toISOString().slice(0,10);
const money = n => '₹'+Number(n||0).toLocaleString('en-IN');
function App(){
 const [lang,setLang]=useState('en'), [page,setPage]=useState('dashboard'), [mobile,setMobile]=useState(false);
 const [members,setMembers]=useState(demo), [attendance,setAttendance]=useState([]), [payments,setPayments]=useState([]), [expenses,setExpenses]=useState([]);
 const [query,setQuery]=useState(''), [modal,setModal]=useState(''), [editing,setEditing]=useState(null), [busy,setBusy]=useState(false), [toast,setToast]=useState('');
 const [form,setForm]=useState({full_name:'',phone:'',email:'',gender:'Male',plan:'Monthly',fee:1500,start_date:today(),end_date:'',notes:''});
 const [paymentForm,setPaymentForm]=useState({member_id:'',amount:'',method:'Cash',paid_on:today(),note:''});
 const [expenseForm,setExpenseForm]=useState({title:'',amount:'',category:'Other',spent_on:today()});
 const t=(en,hi)=>lang==='en'?en:hi;
 const notify=(s)=>{setToast(s);setTimeout(()=>setToast(''),2600)};
 async function load(){
  if(!supabase) return;
  setBusy(true);
  const [m,a,p,e]=await Promise.all([
   supabase.from('members').select('*').order('created_at',{ascending:false}),
   supabase.from('attendance').select('*').eq('attended_on',today()),
   supabase.from('payments').select('*').order('paid_on',{ascending:false}),
   supabase.from('expenses').select('*').order('spent_on',{ascending:false})
  ]);
  if(!m.error)setMembers(m.data||[]);
  if(!a.error)setAttendance(a.data||[]);
  if(!p.error)setPayments(p.data||[]);
  if(!e.error)setExpenses(e.data||[]);
  setBusy(false);
 }
 useEffect(()=>{load()},[]);
 const active=members.filter(m=>m.status==='active' && (!m.end_date||m.end_date>=today()));
 const expired=members.filter(m=>m.status==='expired'||(m.end_date&&m.end_date<today()));
 const todayAttendance=attendance.length;
 const income=payments.reduce((s,p)=>s+Number(p.amount||0),0);
 const cost=expenses.reduce((s,e)=>s+Number(e.amount||0),0);
 const filtered=members.filter(m=>(m.full_name+' '+(m.phone||'')).toLowerCase().includes(query.toLowerCase()));
 function openAdd(){setEditing(null);setForm({full_name:'',phone:'',email:'',gender:'Male',plan:'Monthly',fee:1500,start_date:today(),end_date:'',notes:''});setModal('member')}
 function editMember(m){setEditing(m);setForm({...m});setModal('member')}
 function setPlan(name){const p=plans.find(x=>x.name===name);let d=new Date(form.start_date||today());d.setMonth(d.getMonth()+p.months);d.setDate(d.getDate()-1);setForm({...form,plan:name,fee:p.price,end_date:d.toISOString().slice(0,10)})}
 async function saveMember(e){
  e.preventDefault(); if(!form.full_name.trim()||!form.phone.trim())return notify(t('Name and phone are required','नाम और फोन जरूरी हैं'));
  const payload={...form,status:form.end_date&&form.end_date<today()?'expired':'active'};delete payload.id;delete payload.created_at;
  if(supabase){
   const res=editing?await supabase.from('members').update(payload).eq('id',editing.id):await supabase.from('members').insert(payload);
   if(res.error)return notify(res.error.message);
  }else if(editing)setMembers(ms=>ms.map(m=>m.id===editing.id?{...payload,id:editing.id}:m));
  else setMembers(ms=>[{...payload,id:crypto.randomUUID()},...ms]);
  setModal('');notify(t('Member saved','सदस्य सेव हुआ'));if(supabase)load();
 }
 async function removeMember(m){
  if(!confirm(t('Delete this member?','इस सदस्य को हटाएं?')))return;
  if(supabase){const r=await supabase.from('members').delete().eq('id',m.id);if(r.error)return notify(r.error.message)}
  setMembers(ms=>ms.filter(x=>x.id!==m.id));notify(t('Member deleted','सदस्य हटाया गया'));
 }
 async function markAttendance(m){
  if(attendance.some(a=>a.member_id===m.id))return notify(t('Already marked today','आज की उपस्थिति पहले से दर्ज है'));
  const row={member_id:m.id,member_name:m.full_name,attended_on:today(),check_in:new Date().toISOString()};
  if(supabase){const r=await supabase.from('attendance').insert({member_id:m.id,attended_on:today(),check_in:row.check_in});if(r.error)return notify(r.error.message);load()}
  else setAttendance(a=>[...a,{...row,id:crypto.randomUUID()}]);
  notify(t('Attendance marked','उपस्थिति दर्ज हुई'));
 }
 async function savePayment(e){
  e.preventDefault();const m=members.find(x=>x.id===paymentForm.member_id);if(!m||!paymentForm.amount)return;
  const row={member_id:m.id,member_name:m.full_name,amount:Number(paymentForm.amount),method:paymentForm.method,paid_on:paymentForm.paid_on,note:paymentForm.note};
  if(supabase){const r=await supabase.from('payments').insert({member_id:m.id,amount:row.amount,method:row.method,paid_on:row.paid_on,note:row.note});if(r.error)return notify(r.error.message);load()}
  else setPayments(p=>[{...row,id:crypto.randomUUID()},...p]);
  setModal('');setPaymentForm({member_id:'',amount:'',method:'Cash',paid_on:today(),note:''});notify(t('Payment recorded','भुगतान दर्ज हुआ'));
 }
 async function saveExpense(e){
  e.preventDefault();if(!expenseForm.title||!expenseForm.amount)return;
  if(supabase){const r=await supabase.from('expenses').insert({...expenseForm,amount:Number(expenseForm.amount)});if(r.error)return notify(r.error.message);load()}
  else setExpenses(x=>[{...expenseForm,amount:Number(expenseForm.amount),id:crypto.randomUUID()},...x]);
  setModal('');setExpenseForm({title:'',amount:'',category:'Other',spent_on:today()});notify(t('Expense saved','खर्च सेव हुआ'));
 }
 function exportCSV(){
  const rows=[['Name','Phone','Email','Plan','Fee','Start','End','Status'],...members.map(m=>[m.full_name,m.phone,m.email,m.plan,m.fee,m.start_date,m.end_date,m.status])];
  const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='alpha-gym-members.csv';a.click();URL.revokeObjectURL(a.href);
 }
 const nav=[['dashboard',LayoutDashboard,t('Dashboard','डैशबोर्ड')],['members',Users,t('Members','सदस्य')],['attendance',CalendarCheck,t('Attendance','उपस्थिति')],['payments',Wallet,t('Payments','भुगतान')],['plans',ClipboardList,t('Plans','प्लान')],['expenses',CreditCard,t('Expenses','खर्च')],['reports',BarChart3,t('Reports','रिपोर्ट')]];
 return <div className="app">
  <aside className={mobile?'sidebar show':'sidebar'}><div className="brand"><div className="brandicon"><Dumbbell/></div><div><b>ALPHA GYM</b><small>MANAGEMENT SYSTEM</small></div><button className="close" onClick={()=>setMobile(false)}><X/></button></div>
   <div className="navlabel">{t('WORKSPACE','कार्य क्षेत्र')}</div>{nav.map(([id,Icon,label])=><button key={id} className={'navitem '+(page===id?'selected':'')} onClick={()=>{setPage(id);setMobile(false)}}><Icon size={19}/><span>{label}</span></button>)}
   <div className="sidebottom"><div className="online"><span/> {supabase?t('Cloud database connected','क्लाउड डेटाबेस जुड़ा है'):t('Demo mode · local session','डेमो मोड · अस्थायी डेटा')}</div><button className="navitem" onClick={()=>setLang(lang==='en'?'hi':'en')}><Languages size={18}/><span>{lang==='en'?'हिंदी में बदलें':'Switch to English'}</span></button></div>
  </aside>
  {mobile&&<div className="scrim" onClick={()=>setMobile(false)}/>}
  <main className="main"><header><button className="hamb" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">{t('Workspace','कार्य क्षेत्र')} <b>/ {nav.find(n=>n[0]===page)?.[2]}</b></div><div className="headright"><span className="today">{new Date().toLocaleDateString(lang==='en'?'en-IN':'hi-IN',{day:'numeric',month:'short',year:'numeric'})}</span><button className="iconbtn" title="Notifications"><Bell size={18}/></button><div className="avatar">AG</div></div></header>
  <div className="content">
   <div className="pagehead"><div><div className="eyebrow">{t('GYM CONTROL CENTER','जिम कंट्रोल सेंटर')}</div><h1>{page==='dashboard'?t('Dashboard overview','डैशबोर्ड अवलोकन'):nav.find(n=>n[0]===page)?.[2]}</h1><p>{t('Manage your gym operations in one place.','अपने जिम का पूरा संचालन एक जगह संभालें।')}</p></div><div className="actions"><button className="btn ghost" onClick={exportCSV}><Download size={16}/>{t('Export','एक्सपोर्ट')}</button><button className="btn primary" onClick={openAdd}><Plus size={17}/>{t('Add member','सदस्य जोड़ें')}</button></div></div>
   {page==='dashboard'&&<>
    <div className="stats">
     <Stat icon={<Users/>} label={t('Total members','कुल सदस्य')} value={members.length} note={t('All registered members','सभी पंजीकृत सदस्य')}/>
     <Stat icon={<Activity/>} label={t('Active members','सक्रिय सदस्य')} value={active.length} note={t('With valid membership','वैध सदस्यता वाले')}/>
     <Stat icon={<CalendarCheck/>} label={t("Today's attendance","आज की उपस्थिति")} value={todayAttendance} note={t('Check-ins today','आज आए सदस्य')}/>
     <Stat icon={<IndianRupee/>} label={t('Collected payments','कुल प्राप्त भुगतान')} value={money(income)} note={t('Recorded transactions','दर्ज लेन-देन')}/>
    </div>
    <div className="grid2"><section className="panel"><div className="paneltitle"><div><h2>{t('Recent members','हाल के सदस्य')}</h2><p>{t('Latest registrations','हाल ही में जुड़े सदस्य')}</p></div><button className="textbtn" onClick={()=>setPage('members')}>{t('View all','सभी देखें')} →</button></div><MemberRows members={members.slice(0,5)} lang={lang}/></section>
    <section className="panel"><div className="paneltitle"><div><h2>{t('Quick actions','त्वरित काम')}</h2><p>{t('Common gym tasks','आम जिम कार्य')}</p></div></div><div className="quickgrid"><Quick icon={<UserRound/>} title={t('New member','नया सदस्य')} onClick={openAdd}/><Quick icon={<CalendarCheck/>} title={t('Attendance','उपस्थिति')} onClick={()=>setPage('attendance')}/><Quick icon={<Wallet/>} title={t('Collect fee','फीस लें')} onClick={()=>{setPaymentForm({...paymentForm,member_id:members[0]?.id||'',amount:members[0]?.fee||''});setModal('payment')}}/><Quick icon={<CreditCard/>} title={t('Add expense','खर्च जोड़ें')} onClick={()=>setModal('expense')}/></div></section></div>
    <div className="grid2"><section className="panel"><div className="paneltitle"><div><h2>{t('Membership status','सदस्यता स्थिति')}</h2><p>{t('Active vs expired members','सक्रिय और समाप्त सदस्य')}</p></div></div><div className="statusbar"><div style={{width:(members.length?active.length/members.length*100:0)+'%'}}/></div><div className="legend"><span><i className="dot green"/> {t('Active','सक्रिय')} <b>{active.length}</b></span><span><i className="dot red"/> {t('Expired','समाप्त')} <b>{expired.length}</b></span></div></section><section className="panel"><div className="paneltitle"><div><h2>{t('Financial snapshot','वित्तीय सारांश')}</h2><p>{t('Based on recorded entries','दर्ज जानकारी के आधार पर')}</p></div><TrendingUp className="muted"/></div><div className="finance"><div><small>{t('Income','आय')}</small><strong className="greenText">{money(income)}</strong></div><div><small>{t('Expenses','खर्च')}</small><strong>{money(cost)}</strong></div><div><small>{t('Net balance','शुद्ध शेष')}</small><strong>{money(income-cost)}</strong></div></div></section></div>
   </>}
   {page==='members'&&<section className="panel"><div className="toolbar"><div className="search"><Search size={17}/><input placeholder={t('Search by name or phone','नाम या फोन से खोजें')} value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="muted">{filtered.length} {t('members','सदस्य')}</span></div><div className="tablewrap"><table><thead><tr><th>{t('Member','सदस्य')}</th><th>{t('Phone','फोन')}</th><th>{t('Plan','प्लान')}</th><th>{t('Validity','वैधता')}</th><th>{t('Fee','फीस')}</th><th>{t('Status','स्थिति')}</th><th>{t('Actions','कार्य')}</th></tr></thead><tbody>{filtered.map(m=><tr key={m.id}><td><b>{m.full_name}</b><small>{m.email||'—'}</small></td><td>{m.phone}</td><td>{m.plan}</td><td>{m.start_date||'—'}<small>to {m.end_date||'—'}</small></td><td>{money(m.fee)}</td><td><span className={'pill '+(m.status==='active'?'success':'danger')}>{m.status==='active'?t('Active','सक्रिय'):t('Expired','समाप्त')}</span></td><td><div className="rowactions"><button onClick={()=>editMember(m)} title="Edit"><Pencil size={16}/></button><button onClick={()=>removeMember(m)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{!filtered.length&&<Empty text={t('No members found','कोई सदस्य नहीं मिला')}/>}</div></section>}
   {page==='attendance'&&<section className="panel"><div className="paneltitle"><div><h2>{t('Daily check-in','दैनिक उपस्थिति')}</h2><p>{today()} · {t('Mark members as present','सदस्यों की उपस्थिति दर्ज करें')}</p></div><span className="pill success">{attendance.length} {t('present','उपस्थित')}</span></div><div className="memberlist">{active.map(m=><div className="memberline" key={m.id}><div className="person"><div className="miniavatar">{m.full_name.slice(0,1)}</div><div><b>{m.full_name}</b><small>{m.phone} · {m.plan}</small></div></div><button disabled={attendance.some(a=>a.member_id===m.id)} className="btn small primary" onClick={()=>markAttendance(m)}>{attendance.some(a=>a.member_id===m.id)?<><CheckCircle2 size={15}/>{t('Present','उपस्थित')}</>:<><Plus size={15}/>{t('Check in','एंट्री करें')}</>}</button></div>)}{!active.length&&<Empty text={t('No active members','कोई सक्रिय सदस्य नहीं')}/>}</div></section>}
   {page==='payments'&&<section className="panel"><div className="paneltitle"><div><h2>{t('Payment ledger','भुगतान रजिस्टर')}</h2><p>{t('All recorded membership payments','सभी दर्ज सदस्यता भुगतान')}</p></div><button className="btn primary" onClick={()=>{setPaymentForm({...paymentForm,member_id:members[0]?.id||'',amount:members[0]?.fee||''});setModal('payment')}}><Plus size={16}/>{t('Record payment','भुगतान दर्ज करें')}</button></div><div className="tablewrap"><table><thead><tr><th>{t('Date','तारीख')}</th><th>{t('Member','सदस्य')}</th><th>{t('Method','तरीका')}</th><th>{t('Note','विवरण')}</th><th>{t('Amount','राशि')}</th></tr></thead><tbody>{payments.map(p=><tr key={p.id}><td>{p.paid_on}</td><td><b>{p.member_name||members.find(m=>m.id===p.member_id)?.full_name||'Member'}</b></td><td>{p.method}</td><td>{p.note||'—'}</td><td><b>{money(p.amount)}</b></td></tr>)}</tbody></table>{!payments.length&&<Empty text={t('No payments recorded yet','अभी कोई भुगतान दर्ज नहीं है')}/>}</div></section>}
   {page==='plans'&&<div className="planGrid">{plans.map(p=><div className="panel planCard" key={p.name}><div className="planicon"><Dumbbell/></div><h2>{t(p.name,({Monthly:'मासिक',Quarterly:'तिमाही', 'Half Yearly':'छमाही',Yearly:'वार्षिक'})[p.name])}</h2><strong>{money(p.price)}</strong><p>{p.months} {t('month(s) validity','महीने की वैधता')}</p><button className="btn ghost full" onClick={()=>{setForm({...form,plan:p.name,fee:p.price});setModal('member')}}>{t('Assign to member','सदस्य को दें')}</button></div>)}</div>}
   {page==='expenses'&&<section className="panel"><div className="paneltitle"><div><h2>{t('Expense register','खर्च रजिस्टर')}</h2><p>{t('Track rent, utilities, salaries and supplies','किराया, बिल, वेतन और सामान का हिसाब')}</p></div><button className="btn primary" onClick={()=>setModal('expense')}><Plus size={16}/>{t('Add expense','खर्च जोड़ें')}</button></div><div className="tablewrap"><table><thead><tr><th>{t('Date','तारीख')}</th><th>{t('Expense','खर्च')}</th><th>{t('Category','श्रेणी')}</th><th>{t('Amount','राशि')}</th></tr></thead><tbody>{expenses.map(e=><tr key={e.id}><td>{e.spent_on}</td><td><b>{e.title}</b></td><td>{e.category}</td><td>{money(e.amount)}</td></tr>)}</tbody></table>{!expenses.length&&<Empty text={t('No expenses recorded','कोई खर्च दर्ज नहीं है')}/>}</div></section>}
   {page==='reports'&&<div className="stats"><Stat icon={<Users/>} label={t('Total members','कुल सदस्य')} value={members.length}/><Stat icon={<CheckCircle2/>} label={t('Active','सक्रिय')} value={active.length}/><Stat icon={<Wallet/>} label={t('Total income','कुल आय')} value={money(income)}/><Stat icon={<CreditCard/>} label={t('Total expenses','कुल खर्च')} value={money(cost)}/><Stat icon={<TrendingUp/>} label={t('Net balance','शुद्ध शेष')} value={money(income-cost)}/><Stat icon={<Clock3/>} label={t('Expired memberships','समाप्त सदस्यता')} value={expired.length}/></div>}
   <footer>© {new Date().getFullYear()} ALPHA GYM <span>·</span> {t('Built for stronger gym operations','बेहतर जिम प्रबंधन के लिए')}</footer>
  </div></main>
  {toast&&<div className="toast">{toast}</div>}
  {modal&&<div className="modalback" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}><form className="modal" onSubmit={modal==='member'?saveMember:modal==='payment'?savePayment:saveExpense}><div className="modalhead"><div><h2>{modal==='member'?(editing?t('Edit member','सदस्य संपादित करें'):t('Add new member','नया सदस्य जोड़ें')):modal==='payment'?t('Record payment','भुगतान दर्ज करें'):t('Add expense','खर्च जोड़ें')}</h2><p>{t('Enter the details below','नीचे विवरण भरें')}</p></div><button type="button" className="iconbtn" onClick={()=>setModal('')}><X/></button></div>
   {modal==='member'?<div className="formgrid"><label>{t('Full name *','पूरा नाम *')}<input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label><label>{t('Phone *','फोन *')}<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>{t('Email','ईमेल')}<input type="email" value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>{t('Gender','लिंग')}<select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option>Male</option><option>Female</option><option>Other</option></select></label><label>{t('Membership plan','सदस्यता प्लान')}<select value={form.plan} onChange={e=>setPlan(e.target.value)}>{plans.map(p=><option>{p.name}</option>)}</select></label><label>{t('Fee (₹)','फीस (₹)')}<input type="number" min="0" value={form.fee} onChange={e=>setForm({...form,fee:e.target.value})}/></label><label>{t('Start date','शुरुआत')}<input type="date" value={form.start_date||''} onChange={e=>setForm({...form,start_date:e.target.value})}/></label><label>{t('End date','समाप्ति')}<input type="date" value={form.end_date||''} onChange={e=>setForm({...form,end_date:e.target.value})}/></label><label className="span2">{t('Notes','नोट्स')}<textarea rows="2" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></label></div>:modal==='payment'?<div className="formgrid"><label className="span2">{t('Member','सदस्य')}<select required value={paymentForm.member_id} onChange={e=>{const m=members.find(x=>x.id===e.target.value);setPaymentForm({...paymentForm,member_id:e.target.value,amount:m?.fee||''})}}><option value="">Select member</option>{members.map(m=><option value={m.id}>{m.full_name}</option>)}</select></label><label>{t('Amount (₹)','राशि (₹)')}<input required type="number" min="1" value={paymentForm.amount} onChange={e=>setPaymentForm({...paymentForm,amount:e.target.value})}/></label><label>{t('Payment method','भुगतान तरीका')}<select value={paymentForm.method} onChange={e=>setPaymentForm({...paymentForm,method:e.target.value})}>{['Cash','UPI','Card','Bank Transfer'].map(x=><option>{x}</option>)}</select></label><label>{t('Payment date','तारीख')}<input type="date" value={paymentForm.paid_on} onChange={e=>setPaymentForm({...paymentForm,paid_on:e.target.value})}/></label><label>{t('Note','विवरण')}<input value={paymentForm.note} onChange={e=>setPaymentForm({...paymentForm,note:e.target.value})}/></label></div>:<div className="formgrid"><label className="span2">{t('Expense title','खर्च का नाम')}<input required value={expenseForm.title} onChange={e=>setExpenseForm({...expenseForm,title:e.target.value})}/></label><label>{t('Amount (₹)','राशि (₹)')}<input required type="number" min="1" value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm,amount:e.target.value})}/></label><label>{t('Category','श्रेणी')}<select value={expenseForm.category} onChange={e=>setExpenseForm({...expenseForm,category:e.target.value})}>{['Rent','Salary','Utilities','Equipment','Maintenance','Marketing','Other'].map(x=><option>{x}</option>)}</select></label><label className="span2">{t('Date','तारीख')}<input type="date" value={expenseForm.spent_on} onChange={e=>setExpenseForm({...expenseForm,spent_on:e.target.value})}/></label></div>}
   <div className="modalactions"><button type="button" className="btn ghost" onClick={()=>setModal('')}>{t('Cancel','रद्द करें')}</button><button className="btn primary" type="submit">{t('Save details','सेव करें')}</button></div>
  </form></div>}
 </div>
}
function Stat({icon,label,value,note}){return <div className="stat"><div className="stathead"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong>{note&&<small>{note}</small>}</div>}
function MemberRows({members,lang}){return <div className="memberlist">{members.map(m=><div className="memberline" key={m.id}><div className="person"><div className="miniavatar">{m.full_name.slice(0,1)}</div><div><b>{m.full_name}</b><small>{m.plan} · {m.phone}</small></div></div><span className={'pill '+(m.status==='active'?'success':'danger')}>{m.status==='active'?(lang==='en'?'Active':'सक्रिय'):(lang==='en'?'Expired':'समाप्त')}</span></div>)}{!members.length&&<Empty text="No members yet"/>}</div>}
function Quick({icon,title,onClick}){return <button className="quick" onClick={onClick}><i>{icon}</i><span>{title}</span><b>↗</b></button>}
function Empty({text}){return <div className="empty">{text}</div>}
createRoot(document.getElementById('root')).render(<App/>);
