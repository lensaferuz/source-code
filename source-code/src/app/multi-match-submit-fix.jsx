"use client";
import {useEffect} from "react";
export default function MultiMatchSubmitFix(){useEffect(()=>{
 if(location.pathname!=="/")return;
 const toTime=s=>{const h=Number(s[0].value)%12+(s[2].value==="PM"?12:0);return String(h).padStart(2,"0")+":"+s[1].value};
 const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
 function onSubmit(e){
  const count=document.getElementById("lf-match-count"),form=e.target;
  if(!count||!(form instanceof HTMLFormElement)||!form.contains(count))return;
  e.preventDefault();e.stopImmediatePropagation();
  const n=Number(count.value);if(!n){count.reportValidity();return}
  const first=document.getElementById("lf-match-one");if(!first){alert("Sila refresh halaman dan cuba semula.");return}
  const extra=Array.from(document.querySelectorAll("[data-extra-match]"));
  const slots=[];
  for(let i=0;i<n;i++){
   const node=i===0?first:extra[i-1];
   const selects=node?Array.from(node.querySelectorAll("select")).filter(s=>s.id!=="lf-match-count"):[];
   if(selects.length!==6){alert("Ruang masa Perlawanan "+(i+1)+" tidak lengkap. Sila refresh halaman.");return}
   const start=toTime(selects.slice(0,3)),finish=toTime(selects.slice(3,6));
   const duration=(minutes(finish)-minutes(start)+1440)%1440;
   if(duration===0||duration>720){alert("Semak Perlawanan "+(i+1)+": "+start+" hingga "+finish+". Tempoh maksimum 12 jam.");return}
   slots.push({start,finish});
  }
  const data=Object.fromEntries(new FormData(form).entries());
  const sportSelect=Array.from(form.querySelectorAll("select")).find(s=>Array.from(s.options).some(o=>["Football","Futsal","Pickleball","Rugby","Badminton"].includes(o.value)));
  data.sport=sportSelect?.value||"Football";
  const required=["team","instagram","phone","sport","region","venue","date"];
  const missing=required.filter(k=>!String(data[k]||"").trim());
  if(missing.length){alert("Sila lengkapkan: "+missing.join(", "));return}
  const button=form.querySelector('button[type="submit"]')||Array.from(form.querySelectorAll("button")).find(b=>/Submit Booking/i.test(b.textContent));
  if(button){button.disabled=true;button.textContent="Submitting..."}
  const payload={...data,start:slots[0].start,finish:slots[0].finish,matches:slots};
  fetch(n>1?"/api/bookings/multi":"/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)})
  .then(async r=>{const j=await r.json();if(!r.ok)throw Error(j.error||"Unable to submit booking");
    const lines=["LENSA FERUZ | NEW BOOKING","Status: PENDING","Team: "+data.team,"Sport: "+data.sport,"Date: "+data.date,"Venue: "+data.venue,"State: "+data.region,"Instagram: "+data.instagram,"Customer WhatsApp: "+data.phone,"Number of matches: "+slots.length,"",...slots.map((m,i)=>"Match "+(i+1)+": "+m.start+" - "+m.finish),"","Booking has been submitted for review."];
    const url="https://wa.me/60183433445?text="+encodeURIComponent(lines.join("\n"));
    if(button){button.disabled=false;button.textContent="Open WhatsApp to Send Booking"}
    let link=document.getElementById("lf-whatsapp-booking-link");
    if(!link){link=document.createElement("a");link.id="lf-whatsapp-booking-link";link.style.cssText="display:block;text-align:center;background:#25d366;color:#111;padding:15px;border-radius:9px;font-weight:bold;margin:12px 0";button?.insertAdjacentElement("afterend",link)}
    link.href=url;link.textContent="Open WhatsApp to Send Booking";
    location.assign(url);
  })
  .catch(err=>{alert(err.message);if(button){button.disabled=false;button.textContent="Submit Booking"}});
 }
 document.addEventListener("submit",onSubmit,true);return()=>document.removeEventListener("submit",onSubmit,true)
},[]);return null}
