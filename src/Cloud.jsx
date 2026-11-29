import React,{useEffect,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const db=url && key ? createClient(url,key):null;
export function useAccount(){
  const [user,setUser]=useState(null);
  useEffect(()=>{if(!db)return;const {data}=db.auth.onAuthStateChange((_,session)=>setUser(session?.user??null));return ()=>data.subscription.unsubscribe()},[]);
  return user;
}
export function Cloud({user,book,restore}){
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[area,setArea]=useState('');
 async function run(action){setBusy(true);try{setMessage(await action())}catch(e){setMessage(e.message)}finally{setBusy(false)}}
 async function login(e){e.preventDefault();const email=new FormData(e.currentTarget).get('email');await run(async()=>{const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});if(error)throw error;return 'Check your email for your sign-in link.'})}
 async function save(){const {auth,...notebook}=book;const {error}=await db.from('student_profiles').upsert({user_id:user.id,notebook});if(error)throw error;return 'Profile and saved opportunities backed up.'}
 async function load(){const {data,error}=await db.from('student_profiles').select('notebook').eq('user_id',user.id).maybeSingle();if(error)throw error;if(!data)return 'No saved profile yet.';restore(data.notebook);return 'Saved profile loaded on this device.'}
 async function report(remove){
 const rows=Object.values(book.tracked);
 const {error}=remove?await db.from('participation').delete().eq('user_id',user.id):await db.from('participation').upsert({user_id:user.id,region:book.profile.state==='All India'?null:book.profile.state,underserved:area===''?null:area==='yes',surfaced:book.surfaced.length,applied:rows.filter(x=>x.stage).length,interviewed:rows.filter(x=>x.interviewed).length,selected:rows.filter(x=>x.stage==='selected').length});if(error)throw error;return remove?'Report withdrawn.':'Participation totals shared.'}
 return <section className="sp-panel sp-pad"><h2>Account and saved profile</h2>{!db?<p>Email sign-in is awaiting setup. You can save opportunities on this device.</p>:!user?<form onSubmit={login}><label>Email <input required name="email" type="email" autoComplete="email"/></label> <button disabled={busy} className="sp-primary">Email sign-in link</button></form>:<fieldset disabled={busy}><legend>{user.email}</legend><p>Save a backup to your account or replace this device’s profile with your saved copy.</p><button onClick={()=>run(save)}>Save to account</button> <button onClick={()=>run(load)}>Load saved profile</button> <button onClick={()=>run(async()=>{const {error}=await db.auth.signOut();if(error)throw error;return 'Signed out. This device keeps its local checklist.'})}>Sign out</button><h3>Optional participation report</h3><p>Share your selected state and counts of matches shown, applications, interviews and selections. You can update or withdraw your report.</p><label>Do you consider your area underserved? <select value={area} onChange={e=>setArea(e.target.value)}><option value="">Prefer not to say</option><option value="yes">Yes</option><option value="no">No</option></select></label> <button onClick={()=>run(()=>report(false))}>Share totals</button> <button onClick={()=>run(()=>report(true))}>Withdraw report</button></fieldset>}<p role="status">{message}</p></section>
}
