import {admin,allBookings,readBooking} from "../../../../lib/bookings";
import {get} from "@vercel/blob";
export const runtime="nodejs";
const calendarId="6322f98b4977f95a4ac09804db59ff241d992e24df968c73ccb8373896cb1c6e@group.calendar.google.com";
const colors={Confirmed:"9",Completed:"8",Pending:"5",Rejected:"11",Cancelled:"8"};
export async function POST(req){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{
 const input=await req.json();const bookings=input.all?await allBookings():input.id?[await readBooking(input.id)]:[];
 const item=await get("auth/google-calendar-token.json",{access:"private"});
 if(!item||item.statusCode!==200)throw Error("Google Calendar not connected");
 const {refresh_token}=await new Response(item.stream).json();
 const a=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:process.env.AUTH_GOOGLE_ID,client_secret:process.env.AUTH_GOOGLE_SECRET,refresh_token,grant_type:"refresh_token"}),cache:"no-store"});
 const token=await a.json();if(!a.ok||!token.access_token)throw Error("Google Calendar authorization failed");
 let updated=0,failed=0,missing=0;const errors=[];
 for(const b of bookings){if(!b||!colors[b.status]||["Rejected","Cancelled"].includes(b.status))continue;
 const ids=[b.calendarEventId,b.googleEventId,"lf"+String(b.id).replaceAll("-","")].filter(Boolean);
 let success=false;
 for(const id of [...new Set(ids)]){const url="https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(calendarId)+"/events/"+encodeURIComponent(id);
 const response=await fetch(url,{method:"PATCH",headers:{Authorization:"Bearer "+token.access_token,"Content-Type":"application/json"},body:JSON.stringify({colorId:colors[b.status]}),cache:"no-store"});
 if(response.ok){updated++;success=true;break}
 if(response.status!==404){const detail=await response.text();errors.push(String(b.team||b.id)+": "+response.status+" "+detail.slice(0,120));break}
 }
 if(!success){failed++;if(!errors.some(x=>x.startsWith(String(b.team||b.id)+":")))missing++}
 }
 return Response.json({updated,failed,missing,errors:errors.slice(0,5)});
 }catch(e){console.error(e);return Response.json({error:e.message||"Calendar sync failed"},{status:500})}
}