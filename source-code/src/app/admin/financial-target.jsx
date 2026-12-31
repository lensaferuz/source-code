"use client";
import {useEffect} from "react";
const money=n=>"RM "+n.toLocaleString("en-MY",{minimumFractionDigits:2,maximumFractionDigits:2});
const amount=v=>Math.max(0,Number(String(v??0).replace(/[^0-9.]/g,""))||0);
export default function FinancialTarget(){
 useEffect(()=>{
 if(!location.pathname.startsWith("/admin"))return;
 let alive=true,rows=[];
 const wrap=document.createElement("section");wrap.id="lf-financial-target";
 wrap.style.cssText="margin:18px 0 24px;padding:18px;border:1px solid #78613a;border-radius:16px;background:linear-gradient(135deg,#231e16,#101113);color:white";
 function render(){
 if(!alive)return;
 const heading=[...document.querySelectorAll("h1,h2,h3,h4,h5")].find(e=>(e.textContent||"").trim()==="Overview");
 if(!heading){wrap.remove();return}
 const section=heading.parentElement;if(!section)return;
 const rev=[...section.querySelectorAll("*")].find(e=>e.children.length===0&&["Revenue This Month","Completed Job Value","Payment Received"].includes((e.textContent||"").trim()));
 if(!rev){wrap.remove();return}
 rev.textContent="Payment Received";
 let card=rev.parentElement;
 for(let i=0;i<4&&card;i++,card=card.parentElement){if((card.innerText||"").includes("RM ")&&(card.innerText||"").length<150)break}
 if(!card)return;
 const grid=card.parentElement;
 if(!grid||!grid.parentElement)return;
 if(wrap.parentElement!==grid.parentElement||wrap.previousElementSibling!==grid)grid.insertAdjacentElement("afterend",wrap);
 const month=(section.innerText||"").match(/20\d{2}-\d{2}/)?.[0]||new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kuala_Lumpur"}).slice(0,7);
 const relevant=rows.filter(b=>String(b.date||"").slice(0,7)===month&&["Confirmed","Completed"].includes(b.status));
 const booked=relevant.reduce((s,b)=>s+amount(b.price),0);
 const received=relevant.reduce((s,b)=>s+(b.status==="Completed"?amount(b.price):(b.paymentReceived?Math.min(amount(b.price),amount(b.paymentAmount??b.price)):0)),0);
 const outstanding=Math.max(0,booked-received),target=3500,pct=booked/target*100;
 wrap.replaceChildren();
 const title=document.createElement("div");title.textContent="MONTHLY BOOKING TARGET · OWN JOBS";title.style.cssText="color:#f0c77e;font-weight:700;font-size:13px;letter-spacing:1px;margin-bottom:12px";wrap.appendChild(title);
 const grid2=document.createElement("div");grid2.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px";
 for(const [label,value,color] of [["Booked Value",money(booked),"#bba0ff"],["Payment Received",money(received),"#85dfa7"],["Outstanding",money(outstanding),"#ffcf87"],["Monthly Target",money(target),"#8cbcff"]]){
 const c=document.createElement("div");c.style.cssText="padding:12px;background:#ffffff0b;border:1px solid #ffffff20;border-radius:12px;min-width:0";
 const l=document.createElement("div");l.textContent=label;l.style.cssText="color:"+color+";font-size:12px;margin-bottom:8px";
 const v=document.createElement("div");v.textContent=value;v.style.cssText="font-size:clamp(16px,4vw,23px);font-weight:700;overflow-wrap:anywhere";
 c.append(l,v);grid2.appendChild(c)
 }wrap.appendChild(grid2);
 const progress=document.createElement("div");progress.style.cssText="display:flex;justify-content:space-between;gap:8px;margin:17px 0 8px;font-size:14px";
 const a=document.createElement("strong");a.textContent="Target Progress: "+pct.toFixed(1)+"%";
 const b=document.createElement("span");b.textContent=booked>=target?"Target reached":"Remaining "+money(target-booked);
 progress.append(a,b);wrap.appendChild(progress);
 const track=document.createElement("div");track.style.cssText="height:12px;background:#ffffff20;border-radius:20px;overflow:hidden";
 const bar=document.createElement("div");bar.style.cssText="height:100%;width:"+Math.min(100,pct)+"%;background:linear-gradient(90deg,#8cbcff,#85dfa7);border-radius:20px";
 track.appendChild(bar);wrap.appendChild(track);
 const note=document.createElement("p");note.textContent="Completed means fully paid. Confirmed and Completed count toward your booking target; Assigned jobs are excluded. Payment Received includes full value of Completed jobs and recorded payments for Confirmed jobs. Match month: "+month+".";note.style.cssText="color:#bdbdbd;font-size:12px;line-height:1.5;margin:12px 0 0";wrap.appendChild(note);
 const legacy=[...section.querySelectorAll("p")].find(x=>/Revenue is calculated from completed jobs|Completed Job Value is the value/.test(x.textContent||""));
 if(legacy)legacy.textContent="Completed = job finished and fully paid. Payment Received includes completed jobs.";
 }
 async function refresh(){try{const r=await fetch("/api/bookings",{cache:"no-store"});if(r.ok)rows=(await r.json()).bookings||[]}catch(e){console.error(e)}render()}
 refresh();const timer=setInterval(refresh,4000);
 return()=>{alive=false;clearInterval(timer);wrap.remove()}
 },[]);
 return null;
}