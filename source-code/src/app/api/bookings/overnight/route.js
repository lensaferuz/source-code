import {admin,allBookings,saveBooking} from "../../../../lib/bookings";
import {get} from "@vercel/blob";
export const runtime="nodejs";
const calendarId="6322f98b4977f95a4ac09804db59ff241d992e24df968c73ccb8373896cb1c6e@group.calendar.google.com";
function nextDay(date){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
function interval(b){const start=Date.parse(b.date+"T"+b.start+":00+08:00");const end=Date.parse((b.finish<=b.start?nextDay(b.date):b.date)+"T"+b.finish+":00+08:00");return [start,end]}
export async function POST(req){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{
 const x=await req.json(),fields=["team","phone","sport","region","venue","date","start","finish"];
 if(fields.some(k=>typeof x[k]!=="string"||!x[k].trim()||x[k].length>250))return Response.json({error:"Please complete required fields"},{status:400});
 const validTime=t=>/^\d{2}:\d{2}$/.test(t)&&+t.slice(0,2)<24&&+t.slice(3)<60;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!validTime(x.start)||!validTime(x.finish)||x.finish>x.start)return Response.json({error:"Invalid overnight date or time"},{status:400});
 const price=Number(x.price);
 if(!Number.isFinite(price)||price<0||price>1000000)return Response.json({error:"Enter a valid price in RM"},{status:400});
 const [start,end]=interval(x);
 const others=(await allBookings()).filter(b=>{if(b.status!=="Confirmed")return false;const [a,z]=interval(b);return start<z&&a<end});
 if(others.some(b=>String(b.venue||"").toLowerCase()===x.venue.trim().toLowerCase()))return Response.json({error:"A confirmed booking already exists at this venue and time"},{status:409});
 if(others.length&&!x.override)return Response.json({error:"Another venue has a confirmed booking at the same time. Confirm crew availability first.",warning:true},{status:409});
 const b={id:crypto.randomUUID(),...Object.fromEntries(fields.map(k=>[k,x[k].trim()])),instagram:String(x.instagram||"").trim(),price,status:"Confirmed",source:"Manual",createdAt:new Date().toISOString()};
 const item=await get("auth/google-calendar-token.json",{access:"private"});
 if(!item||item.statusCode!==200)throw Error("Google Calendar not connected");
 const {refresh_token}=await new Response(item.stream).json();
 const ar=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:process.env.AUTH_GOOGLE_ID,client_secret:process.env.AUTH_GOOGLE_SECRET,refresh_token,grant_type:"refresh_token"})});
 const tok=await ar.json();if(!ar.ok||!tok.access_token)throw Error("Google Calendar authorization expired");
 const event={id:"lf"+b.id.replaceAll("-",""),summary:b.team+" - "+b.sport,location:b.venue+", "+b.region,description:"Lensa Feruz booking | WhatsApp: "+b.phone+" | Instagram: "+b.instagram+" | RM "+b.price,start:{dateTime:b.date+"T"+b.start+":00+08:00",timeZone:"Asia/Kuala_Lumpur"},end:{dateTime:nextDay(b.date)+"T"+b.finish+":00+08:00",timeZone:"Asia/Kuala_Lumpur"},colorId:"9"};
 const cr=await fetch("https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(calendarId)+"/events",{method:"POST",headers:{Authorization:"Bearer "+tok.access_token,"Content-Type":"application/json"},body:JSON.stringify(event)});
 const cj=await cr.json();if(!cr.ok)throw Error("Google Calendar: "+(cj.error?.message||"Could not create event"));
 b.calendarEventId=cj.id;
 try{await saveBooking(b)}catch(e){await fetch("https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(calendarId)+"/events/"+encodeURIComponent(cj.id),{method:"DELETE",headers:{Authorization:"Bearer "+tok.access_token}}).catch(()=>{});throw e}
 return Response.json({id:b.id,status:b.status},{status:201});
 }catch(e){console.error("Overnight booking",e);return Response.json({error:e.message||"Unable to save overnight booking"},{status:500})}
}