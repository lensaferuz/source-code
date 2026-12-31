"use client";
import {useEffect} from "react";
export default function ShareBooking(){
 useEffect(()=>{
 if(!location.pathname.startsWith("/admin"))return;
 let rows=[],stopped=false;
 async function load(){try{const r=await fetch("/api/bookings",{cache:"no-store"});if(r.ok)rows=(await r.json()).bookings||[]}catch(e){console.error(e)}}
 function locate(btn){
  let node=btn.parentElement;
  for(let i=0;i<9&&node;i++,node=node.parentElement){
   const content=(node.innerText||"").trim();
   if(!content||content.length>2500)continue;
   const matches=rows.filter(b=>{
    if(!["Confirmed","Assigned"].includes(b.status)||!b.team||!b.date)return false;
    const lines=content.split("\n").map(s=>s.trim().toLowerCase()).filter(Boolean);
    return lines.includes(String(b.team).trim().toLowerCase())&&content.includes(String(b.date));
   });
   if(matches.length===1)return matches[0];
   if(matches.length>1)return null;
  }
  return null;
 }
 function inject(){
  if(stopped||!rows.length)return;
  document.querySelectorAll("button").forEach(btn=>{
   const label=(btn.textContent||"").trim().toLowerCase();
   if(!["complete","completed","mark complete"].includes(label))return;
   const found=locate(btn);
   let share=btn.nextElementSibling;
   if(!share||share.dataset.lfShareInjected!=="yes"){
    if(!found)return;
    share=document.createElement("button");share.type="button";
    share.textContent="Share Job";share.dataset.lfShareInjected="yes";
    share.style.cssText="padding:9px 14px;background:#c56c16;color:white;border:0;border-radius:7px;margin:4px;cursor:pointer;font-weight:600";
    btn.insertAdjacentElement("afterend",share);
   }
   if(found){share.dataset.lfAssignId=String(found.id);share.disabled=false;share.title="Share job: "+found.team}
   else{delete share.dataset.lfAssignId;share.disabled=true;share.title="Booking not identified safely"}
  });
 }
 load().then(inject);
 const timer=setInterval(()=>{load().then(inject)},2500);
 const observer=new MutationObserver(()=>inject());
 observer.observe(document.body,{childList:true,subtree:true});
 return()=>{stopped=true;clearInterval(timer);observer.disconnect()}
 },[]);
 return null;
}