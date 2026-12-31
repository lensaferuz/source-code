"use client";
import {useEffect} from "react";
export default function PaymentBadges(){
 useEffect(()=>{
 let active=true;
 async function update(){
  if(!location.pathname.startsWith("/admin"))return;
  let rows=[];
  try{const r=await fetch("/api/bookings",{cache:"no-store"});if(!r.ok)return;rows=(await r.json()).bookings||[]}catch{return}
  const buttons=[...document.querySelectorAll("button")].filter(b=>b.textContent?.trim()==="Delete Booking");
  for(const button of buttons){
   let node=button.parentElement,card=null,booking=null;
   for(let i=0;i<12&&node;i++,node=node.parentElement){
    const content=node.innerText||"";
    const candidates=rows.filter(b=>b.team&&b.date&&content.toLowerCase().includes(String(b.team).toLowerCase())&&content.includes(String(b.date)));
    const deletes=[...node.querySelectorAll("button")].filter(b=>b.textContent?.trim()==="Delete Booking");
    if(candidates.length===1&&deletes.length===1){card=node;booking=candidates[0];break}
   }
   if(!card||!booking)continue;
   let badge=card.querySelector("[data-lf-paid]");
   if(!["Confirmed","Completed"].includes(booking.status)){badge?.remove();continue}
   const price=Number(booking.price||0);
   const received=booking.status==="Completed"?price:booking.paymentReceived?Number(booking.paymentAmount||0):0;
   const full=price>0&&received>=price,partial=received>0&&!full;
   if(!badge){
    badge=document.createElement("div");badge.dataset.lfPaid="1";
    badge.style.cssText="display:table;margin:10px 0;padding:8px 12px;border-radius:20px;font-size:13px;font-weight:700";
    const priceLine=[...card.querySelectorAll("*")].find(el=>el.children.length===0&&(el.textContent||"").trim().startsWith("Price:"));
    if(priceLine){priceLine.insertAdjacentElement("afterend",badge)}else{button.parentElement.insertAdjacentElement("beforebegin",badge)}
   }
   badge.textContent=full?"✓ PAYMENT DONE · RM "+received.toFixed(2):partial?"PARTIALLY PAID · RM "+received.toFixed(2):"PAYMENT PENDING";
   badge.style.background=full?"#153c2b":partial?"#463419":"#272727";
   badge.style.color=full?"#8ce7ad":partial?"#ffd38d":"#c6c6c6";
   badge.style.border="1px solid "+(full?"#61c58d":partial?"#c49a50":"#666");
  }
 }
 update();const timer=setInterval(()=>{if(active)update()},3000);
 return()=>{active=false;clearInterval(timer);document.querySelectorAll("[data-lf-paid]").forEach(e=>e.remove())}
 },[]);
 return null;
}