"use client";
import {useEffect} from "react";
export default function MultiMatchForm(){
 useEffect(()=>{
  if(location.pathname!=="/")return;
  let matches=[{start:"",finish:""}],count=1,host=null;
  const nativeFetch=window.fetch.bind(window);
  const css="width:100%;padding:13px;background:#181818;color:white;border:1px solid #555;border-radius:8px;box-sizing:border-box;font-size:16px";
  function selectTime(label,index,key){
   const wrapper=document.createElement("label");wrapper.style.cssText="display:block;margin-bottom:15px;color:#ddd;font-size:13px";wrapper.textContent=label;
   const row=document.createElement("div");row.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:7px";
   const time=matches[index][key]||"20:00",hour=Number(time.slice(0,2)),minute=time.slice(3,5);
   const choices=[Array.from({length:12},(_,i)=>String(i+1)),Array.from({length:60},(_,i)=>String(i).padStart(2,"0")),["AM","PM"]];
   const initial=[String(hour%12||12),minute,hour>=12?"PM":"AM"];
   const selects=choices.map((opts,j)=>{const s=document.createElement("select");s.style.cssText=css;opts.forEach(o=>{const op=document.createElement("option");op.value=o;op.textContent=o;s.appendChild(op)});s.value=initial[j];s.addEventListener("change",()=>{const h=Number(selects[0].value)%12+(selects[2].value==="PM"?12:0);matches[index][key]=String(h).padStart(2,"0")+":"+selects[1].value});row.appendChild(s);return s});
   wrapper.appendChild(row);return wrapper;
  }
  function render(){if(!host)return;host.querySelectorAll("[data-extra-match]").forEach(n=>n.remove());for(let i=1;i<count;i++){const group=document.createElement("div");group.dataset.extraMatch="1";group.style.cssText="padding:14px;border:1px solid #444;border-radius:10px;margin-bottom:16px";const title=document.createElement("strong");title.textContent="Perlawanan "+(i+1)+" (Match "+(i+1)+")";title.style.cssText="display:block;margin-bottom:12px";group.appendChild(title);group.appendChild(selectTime("Masa Mula (Start Time)",i,"start"));group.appendChild(selectTime("Masa Tamat (Finish Time)",i,"finish"));host.appendChild(group)}}
  function install(){if(host)return;const labels=Array.from(document.querySelectorAll("label"));const first=labels.find(x=>/Masa Mula|Start Time/i.test(x.textContent||""));if(!first)return;const wrap=document.createElement("div");wrap.style.marginBottom="18px";const title=document.createElement("label");title.textContent="Jumlah Perlawanan (Number of Matches)";title.style.cssText="display:block;margin-bottom:8px;color:#ddd;font-size:13px";const s=document.createElement("select");s.style.cssText=css;s.id="lf-match-count";for(let i=1;i<=10;i++){const o=document.createElement("option");o.value=i;o.textContent=i+" "+(i===1?"Perlawanan (Match)":"Perlawanan (Matches)");s.appendChild(o)}s.addEventListener("change",()=>{count=Number(s.value);matches=Array.from({length:count},(_,i)=>matches[i]||{start:"",finish:""});render()});wrap.append(title,s);first.parentNode.insertBefore(wrap,first);host=document.createElement("div");first.parentNode.insertBefore(host,first.nextSibling);render()}
  install();const observer=new MutationObserver(()=>{if(!host||!host.isConnected){host=null;install()}});observer.observe(document.body,{childList:true,subtree:true});
  window.fetch=async function(input,init){const url=typeof input==="string"?input:input?.url||"";if(count>1&&/\/api\/bookings\/?$/.test(url)&&String(init?.method||"GET").toUpperCase()==="POST"){try{const data=JSON.parse(init.body);const all=[{start:data.start,finish:data.finish},...matches.slice(1)];if(all.some(m=>!m.start||!m.finish||m.finish<=m.start)){alert("Sila lengkapkan masa mula dan tamat untuk semua perlawanan.");return new Response(JSON.stringify({error:"Please enter valid start and finish times for all matches"}),{status:400,headers:{"Content-Type":"application/json"}})}return nativeFetch("/api/bookings/multi",{...init,body:JSON.stringify({...data,matches:all})})}catch(e){return new Response(JSON.stringify({error:String(e)}),{status:400,headers:{"Content-Type":"application/json"}})}}return nativeFetch(input,init)};
  return()=>{observer.disconnect();window.fetch=nativeFetch};
 },[]);return null;
}