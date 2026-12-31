"use client";
import {useEffect} from "react";
export default function MultiMatchLayout(){useEffect(()=>{
if(location.pathname!=="/")return;
let busy=false;
function fix(){
 const count=document.getElementById("lf-match-count");if(!count)return;
 const all=Array.from(document.querySelectorAll("label"));
 const isStart=l=>/^(Masa Mula|Start Time)/i.test((l.textContent||"").trim());
 const isFinish=l=>/^(Masa Tamat|Finish Time)/i.test((l.textContent||"").trim());
 const first=all.find(l=>!l.closest("[data-extra-match]")&&isStart(l));
 const last=all.find(l=>!l.closest("[data-extra-match]")&&isFinish(l));
 if(!first||!last)return;
 // The original timeField renders a div containing a label and a row of selects.
 const startBlock=first.parentElement,finishBlock=last.parentElement;
 if(!startBlock||!finishBlock||startBlock===finishBlock)return;
 let card=document.getElementById("lf-match-one");
 if(!card){
  card=document.createElement("div");card.id="lf-match-one";
  card.style.cssText="padding:14px;border:1px solid #444;border-radius:10px;margin:16px 0";
  const title=document.createElement("strong");title.id="lf-match-one-title";title.textContent="Perlawanan 1 (Match 1)";title.style.cssText="display:block;margin-bottom:15px;font-size:18px";
  startBlock.parentElement.insertBefore(card,startBlock);
  card.appendChild(title);
 }
 if(startBlock.parentElement!==card)card.appendChild(startBlock);
 if(finishBlock.parentElement!==card)card.appendChild(finishBlock);
 const title=card.querySelector("#lf-match-one-title");if(title)title.style.display=Number(count.value)>1?"block":"none";
 // Multi-match-form inserted extra match cards into the original first time block.
 // Move their host outside and AFTER the complete first match.
 const extra=document.querySelector('[data-extra-match="1"]');
 const host=extra?.parentElement;
 if(host&&host!==card&&card.nextElementSibling!==host)card.insertAdjacentElement("afterend",host);
}
function schedule(){if(busy)return;busy=true;requestAnimationFrame(()=>{busy=false;fix()})}
const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true});
document.addEventListener("change",schedule,true);schedule();
return()=>{observer.disconnect();document.removeEventListener("change",schedule,true)}
},[]);return null}
