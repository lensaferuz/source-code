"use client";
import {useEffect} from "react";
const statuses=["All","Confirmed","Completed","Pending","Assigned","Rejected","Cancelled"];
const colors={All:"#dedede",Confirmed:"#85baff",Completed:"#86dfa7",Pending:"#ffd375",Assigned:"#d4a5ff",Rejected:"#ff9696",Cancelled:"#aeb3bb"};
export default function BookingRecordFilters(){
 useEffect(()=>{
 if(!location.pathname.startsWith("/admin"))return;
 let selected="All",stopped=false;
 const toolbar=document.createElement("div");
 toolbar.id="lf-record-status-filter-single";
 toolbar.style.cssText="display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 22px;align-items:center";
 function update(){
  if(stopped)return;
  document.querySelectorAll("#lf-record-status-filter").forEach(el=>el.remove());
  document.querySelectorAll("#lf-record-status-filter-single").forEach(el=>{if(el!==toolbar)el.remove()});
  const heading=[...document.querySelectorAll("h1,h2,h3,h4,h5")].find(el=>(el.textContent||"").trim().startsWith("Booking Records ("));
  if(!heading){toolbar.remove();return}
  const region=heading.parentElement?.parentElement;
  if(!region){toolbar.remove();return}
  const search=[...region.querySelectorAll("input")].find(el=>(el.placeholder||"").toLowerCase().includes("search"));
  if(!search){toolbar.remove();return}
  const cards=[];
  for(const del of region.querySelectorAll("button")){
   if((del.textContent||"").trim().toLowerCase()!=="delete booking")continue;
   let node=del.parentElement,card=null;
   for(let i=0;i<9&&node;i++,node=node.parentElement){
    const content=node.innerText||"";
    const deletes=[...node.querySelectorAll("button")].filter(b=>(b.textContent||"").trim().toLowerCase()==="delete booking");
    if(deletes.length===1&&content.length>75&&content.length<2600&&statuses.slice(1).some(s=>content.includes(s))){card=node;break}
   }
   if(!card||cards.some(x=>x.el===card))continue;
   const status=[...card.querySelectorAll("*")].filter(el=>el.children.length===0).map(el=>(el.textContent||"").trim()).find(s=>statuses.slice(1).includes(s));
   if(status)cards.push({el:card,status});
  }
  if(!cards.length){toolbar.remove();return}
  const first=cards[0].el;
  if(first.parentElement&&(toolbar.parentElement!==first.parentElement||toolbar.nextElementSibling!==first))first.parentElement.insertBefore(toolbar,first);
  const counts={All:cards.length};
  for(const s of statuses.slice(1))counts[s]=cards.filter(x=>x.status===s).length;
  cards.forEach(({el,status})=>{el.style.display=selected==="All"||selected===status?"":"none"});
  if(toolbar.children.length!==statuses.length){
   toolbar.replaceChildren();
   for(const s of statuses){const btn=document.createElement("button");btn.type="button";btn.dataset.status=s;btn.onclick=()=>{selected=s;update()};toolbar.appendChild(btn)}
  }
  for(const btn of toolbar.children){
   const s=btn.dataset.status;btn.textContent=s+" ("+(counts[s]||0)+")";
   btn.style.cssText="border:1px solid "+colors[s]+";border-radius:999px;padding:9px 13px;font-size:13px;font-weight:600;cursor:pointer;background:"+(selected===s?colors[s]:"#1b1b1b")+";color:"+(selected===s?"#101010":colors[s]);
  }
 }
 update();const timer=setInterval(update,1200);
 return()=>{stopped=true;clearInterval(timer);toolbar.remove();document.querySelectorAll("#lf-record-status-filter").forEach(el=>el.remove())}
 },[]);
 return null;
}