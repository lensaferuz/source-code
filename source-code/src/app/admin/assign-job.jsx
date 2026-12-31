"use client";
import {useEffect,useState} from "react";
export default function AssignJob(){
 const [job,setJob]=useState(null),[name,setName]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 useEffect(()=>{
  if(!location.pathname.startsWith("/admin"))return;
  const handler=async e=>{
   const btn=e.target.closest?.("button");if(!btn||btn.dataset.lfShareInjected!=="yes")return;
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   try{
    const id=btn.dataset.lfAssignId;if(!id)throw Error("Booking ID missing. Refresh page.");
    const r=await fetch("/api/bookings",{cache:"no-store"});if(!r.ok)throw Error("Cannot load bookings");
    const b=((await r.json()).bookings||[]).find(x=>String(x.id)===id);
    if(!b)throw Error("Booking not found");
    setJob(b);setName(b.assignedTo||"");setError("");
   }catch(err){setError(err.message)}
  };
  window.addEventListener("click",handler,true);return()=>window.removeEventListener("click",handler,true)
 },[]);
 async function submit(){
  if(!name.trim()||!job||busy)return;setBusy(true);setError("");
  try{
   const r=await fetch("/api/bookings/"+encodeURIComponent(job.id)+"/assign",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({assignedTo:name.trim()})});
   const j=await r.json();if(!r.ok)throw Error(j.error||"Cannot save assignment");
   const matches=Array.isArray(job.matches)&&job.matches.length?job.matches:[{start:job.start,finish:job.finish}];
   const amount=job.price==null||String(job.price).trim()===""?"Not specified":"RM "+Number(job.price).toFixed(2);
   const lines=["LENSA FERUZ - JOB ASSIGNMENT","Assigned To: "+name.trim(),"Booking ID: "+(job.bookingRef||job.id),"Team: "+(job.team||"-"),"Sport: "+(job.sport||"-"),"Venue: "+(job.venue||"-"),"State: "+(job.region||"-"),"Date: "+(job.date||"-"),"Number of Matches: "+matches.length,...matches.map((m,i)=>"Match "+(i+1)+": "+(m.start||"-")+" - "+(m.finish||"-")),"Job Price: "+amount,"Customer Phone: "+(job.phone||"-"),"Instagram: "+(job.instagram||"-")];
   const url="https://wa.me/?text="+encodeURIComponent(lines.join("\n"));
   setJob(null);
   window.location.href=url;
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }
 const btn={padding:"11px 16px",borderRadius:8,border:"1px solid #555",background:"#252525",color:"white",fontSize:16};
 return <>{error&&!job?<div role="alert" style={{position:"fixed",bottom:20,left:20,right:20,zIndex:1000,background:"#333",color:"#ff9999",padding:16,borderRadius:10}}>{error}<button onClick={()=>setError("")} style={{...btn,marginLeft:12}}>Close</button></div>:null}{job?<div style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",padding:18}}><div role="dialog" aria-modal="true" style={{width:"100%",maxWidth:440,background:"#171717",color:"white",padding:24,border:"1px solid #555",borderRadius:14}}><h2 style={{marginTop:0}}>Assign Job</h2><p>{job.team} — {job.date}</p><label>Photographer Name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Photographer name" style={{display:"block",width:"100%",boxSizing:"border-box",padding:12,marginTop:8,marginBottom:14,background:"#222",border:"1px solid #777",borderRadius:8,color:"white",fontSize:16}}/></label>{error?<p style={{color:"#ff9999"}}>{error}</p>:null}<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button disabled={busy||!name.trim()} onClick={submit} style={{...btn,background:"#f2f2f2",color:"#111"}}>{busy?"Saving...":"Assign & Share WhatsApp"}</button><button disabled={busy} onClick={()=>{setJob(null);setError("")}} style={btn}>Cancel</button></div></div></div>:null}</>
}
