import {admin,allBookings,saveBooking} from "../../../../lib/bookings";
import {syncCalendar} from "../../../../lib/calendar";
export const runtime="nodejs";
export async function POST(req){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{
  const x=await req.json();
  const fields=["team","phone","sport","region","venue","date","start","finish"];
  if(fields.some(k=>typeof x[k]!=="string"||!x[k].trim()||x[k].length>250))return Response.json({error:"Please complete required fields"},{status:400});
  if(!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!/^\d{2}:\d{2}$/.test(x.start)||!/^\d{2}:\d{2}$/.test(x.finish)||x.finish<=x.start||Number(x.start.slice(0,2))>23||Number(x.finish.slice(0,2))>23||Number(x.start.slice(3))>59||Number(x.finish.slice(3))>59)return Response.json({error:"Invalid date or time"},{status:400});
  const price=Number(x.price);
  if(!Number.isFinite(price)||price<0||price>1000000)return Response.json({error:"Enter a valid price in RM"},{status:400});
  const others=(await allBookings()).filter(b=>b.status==="Confirmed"&&b.date===x.date&&x.start<b.finish&&b.start<x.finish);
  if(others.some(b=>b.venue.toLowerCase()===x.venue.trim().toLowerCase()))return Response.json({error:"A confirmed booking already exists at this venue and time"},{status:409});
  if(others.length&&!x.override)return Response.json({error:"Another venue has a confirmed booking at the same time. Confirm crew availability first.",warning:true},{status:409});
  const b={id:crypto.randomUUID(),...Object.fromEntries(fields.map(k=>[k,x[k].trim()])),instagram:typeof x.instagram==="string"?x.instagram.slice(0,250).trim():"",price,source:"Manual / WhatsApp",status:"Confirmed",createdAt:new Date().toISOString()};
  try{b.calendarEventId=await syncCalendar(b,"Confirmed")}catch(e){console.error("Manual calendar sync",e);return Response.json({error:"Calendar sync failed: "+e.message},{status:502})}
  await saveBooking(b);
  return Response.json({booking:b},{status:201});
 }catch(e){console.error("Manual booking",e);return Response.json({error:"Unable to save manual booking"},{status:500})}
}