"use client";
import {useEffect} from "react";
export default function DashboardStyle(){
 useEffect(()=>{
 if(!location.pathname.startsWith("/admin"))return;
 let active=true,assigned=0,month="";
 const palette={
 "Total Bookings":["#2a2d48","#9caaff"],
 "Pending":["#403318","#ffd275"],
 "Confirmed":["#172f50","#82baff"],
 "Assigned":["#352344","#d5a2ff"],
 "Completed This Month":["#163a2b","#81dfaa"],
 "Revenue This Month":["#3c301c","#f1c676"]
 };
 function apply(){
 if(!active)return;
 const h=[...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].find(x=>x.textContent.trim()==="Overview");
 if(!h)return;
 const container=h.parentElement;
 if(!container)return;
 const labels=[...container.querySelectorAll("*")].filter(el=>el.children.length===0&&palette[el.textContent.trim()]);
 const cards={};
 for(const label of labels){
  const key=label.textContent.trim();
  let node=label.parentElement;
  for(let i=0;i<4&&node;i++,node=node.parentElement){
   const value=node.innerText||"";
   if(value.length<140&&value.includes(key)&&/\d/.test(value)){cards[key]=node;break}
  }
 }
 for(const [key,node] of Object.entries(cards)){
  const [bg,fg]=palette[key];
  node.style.setProperty("background","linear-gradient(135deg,"+bg+",#101114)","important");
  node.style.setProperty("border","1px solid "+fg+"66","important");
  node.style.setProperty("box-shadow","inset 4px 0 0 "+fg+", 0 5px 18px #0003","important");
  node.style.setProperty("border-radius","14px","important");
  const all=[...node.querySelectorAll("*")];
  const label=all.find(x=>x.children.length===0&&x.textContent.trim()===key);
  if(label)label.style.setProperty("color",fg,"important");
 }
 if(!cards["Assigned"]&&cards["Confirmed"]){
  const confirmed=cards["Confirmed"];
  const wrap=confirmed.parentElement;
  if(wrap){
   const card=confirmed.cloneNode(true);
   card.dataset.lfAssignedCard="1";
   const leaves=[...card.querySelectorAll("*")].filter(el=>el.children.length===0);
   const label=leaves.find(el=>el.textContent.trim()==="Confirmed");
   if(label){label.textContent="Assigned";label.style.color=palette.Assigned[1]}
   const val=leaves.find(el=>/^\d+$/.test(el.textContent.trim()));
   if(val)val.textContent=String(assigned);
   card.style.setProperty("background","linear-gradient(135deg,#352344,#101114)","important");
   card.style.setProperty("border","1px solid #d5a2ff66","important");
   card.style.setProperty("box-shadow","inset 4px 0 0 #d5a2ff,0 5px 18px #0003","important");
   confirmed.insertAdjacentElement("afterend",card);
  }
 }
 const card=document.querySelector('[data-lf-assigned-card="1"]');
 if(card){const leaves=[...card.querySelectorAll("*")].filter(el=>el.children.length===0);const val=leaves.find(el=>/^\d+$/.test(el.textContent.trim()));if(val)val.textContent=String(assigned)}
 }
 async function refresh(){
  try{const r=await fetch("/api/bookings",{cache:"no-store"});if(r.ok){const b=(await r.json()).bookings||[];const current=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kuala_Lumpur"}).slice(0,7);month=current;assigned=b.filter(x=>x.status==="Assigned"&&String(x.date||x.createdAt||"").slice(0,7)===current).length}}
  catch(e){console.error(e)}
  apply();
 }
 refresh();const timer=setInterval(refresh,5000);
 return()=>{active=false;clearInterval(timer)}
 },[]);
 return null;
}