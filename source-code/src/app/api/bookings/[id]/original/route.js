import {admin,allBookings,readBooking,saveBooking} from "../../../../lib/bookings";
import {get,del} from "@vercel/blob";
export const runtime="nodejs";
const calendarId="6322f98b4977f95a4ac09804db59ff241d992e24df968c73ccb8373896cb1c6e@group.calendar.google.com";
const colors={Confirmed:"9",Completed:"8",Pending:"5",Rejected:"11",Cancelled:"8"};
function nextDay(date){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
function interval(b){return [Date.parse(b.date+"T"+b.start+":00+08:00"),Date.parse((b.finish<=b.start?nextDay(b.date):b.date)+"T"+b.finish+":00+08:00")]}
async function token(){
 const item=await get("auth/google-calendar-token.json",{access:"private"});
 if(!item||item.statusCode!==200)throw Error("Google Calendar not connected");
 const {refresh_token}=await new Response(item.stream).json();
 if(!refresh_token)throw Error("Google Calendar refresh token missing");
 const r=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:process.env.AUTH_GOOGLE_ID,client_secret:process.env.AUTH_GOOGLE_SECRET,refresh_token,grant_type:"refresh_token"}),cache:"no-store"});
 const j=await r.json();if(!r.ok||!j.access_token)throw Error("Google Calendar authorization expired");
 return j.access_token;
}
async function calendar(b,status){
 const access=await token();
 const base="https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(calendarId)+"/events";
 const eventId=b.calendarEventId||"lf"+b.id.replaceAll("-","");
 if(status==="Rejected"||status==="Cancelled"){
  const r=await fetch(base+"/"+encodeURIComponent(eventId),{method:"DELETE",headers:{Authorization:"Bearer "+access}});
  if(!r.ok&&r.status!==404&&r.status!==410)throw Error("Calendar delete failed");
  return null;
 }
 const endDate=b.finish<=b.start?nextDay(b.date):b.date;
 const event={summary:b.team+" - "+b.sport,location:b.venue+", "+b.region,description:"Lensa Feruz booking | WhatsApp: "+b.phone+" | Instagram: "+(b.instagram||"")+" | RM "+(b.price??""),start:{dateTime:b.date+"T"+b.start+":00+08:00",timeZone:"Asia/Kuala_Lumpur"},end:{dateTime:endDate+"T"+b.finish+":00+08:00",timeZone:"Asia/Kuala_Lumpur"},colorId:colors[status]||"9"};
 const patch=await fetch(base+"/"+encodeURIComponent(eventId),{method:"PATCH",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify(event)});
 if(patch.ok)return eventId;
 if(patch.status!==404&&patch.status!==410){const e=await patch.json().catch(()=>({}));throw Error("Calendar sync failed: "+(e.error?.message||patch.status))}
 const create=await fetch(base,{method:"POST",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify({...event,id:"lf"+b.id.replaceAll("-","")})});
 const j=await create.json().catch(()=>({}));
 if(!create.ok)throw Error("Calendar sync failed: "+(j.error?.message||create.status));
 return j.id;
}
function validId(id){return /^[a-f0-9-]{36}$/.test(id)}
export async function DELETE(req,{params}){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{const {id}=await params;if(!validId(id))return Response.json({error:"Invalid ID"},{status:400});
 const b=await readBooking(id);if(!b)return Response.json({error:"Booking not found"},{status:404});
 if(b.calendarEventId)await calendar(b,"Cancelled");
 await del("bookings/"+id+".json");return Response.json({deleted:true});
 }catch(e){console.error("Delete booking",e);return Response.json({error:e.message||"Unable to delete booking"},{status:500})}
}
export async function PATCH(req,{params}){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{const {id}=await params;if(!validId(id))return Response.json({error:"Invalid ID"},{status:400});
 const {status,override}=await req.json();
 if(!Object.hasOwn(colors,status))return Response.json({error:"Invalid status"},{status:400});
 const b=await readBooking(id);if(!b)return Response.json({error:"Booking not found"},{status:404});
 if(status==="Confirmed"){
  const [start,end]=interval(b);
  const others=(await allBookings()).filter(x=>x.id!==id&&x.status==="Confirmed"&&(()=>{const [a,z]=interval(x);return start<z&&a<end})());
  if(others.some(x=>String(x.venue||"").toLowerCase()===String(b.venue||"").toLowerCase()))return Response.json({error:"A confirmed booking already exists at this venue and time"},{status:409});
  if(others.length&&!override)return Response.json({error:"Another venue has a confirmed booking at the same time. Confirm crew availability first.",warning:true},{status:409});
 }
 const eventId=await calendar(b,status);
 await saveBooking({...b,status,calendarEventId:eventId||null});
 return Response.json({ok:true,status,calendarEventId:eventId});
 }catch(e){console.error("Update booking",e);return Response.json({error:e.message||"Unable to update booking"},{status:502})}
}
