import {admin,readBooking,saveBooking} from "../../../../../lib/bookings";
import {get} from "@vercel/blob";
export const runtime="nodejs";
export async function POST(req,{params}){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 const {id}=await params;const {assignedTo}=await req.json();
 if(typeof assignedTo!=="string"||!assignedTo.trim()||assignedTo.length>100)return Response.json({error:"Enter photographer name"},{status:400});
 const b=await readBooking(id);if(!b)return Response.json({error:"Booking not found"},{status:404});
 const updated={...b,status:"Assigned",assignedTo:assignedTo.trim(),assignmentStatus:"Assigned",excludedFromRevenue:true,assignedAt:new Date().toISOString()};
 await saveBooking(updated);
 let calendarSynced=false;
 try{
 const item=await get("auth/google-calendar-token.json",{access:"private"});const {refresh_token}=await new Response(item.stream).json();
 const tr=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({client_id:process.env.AUTH_GOOGLE_ID,client_secret:process.env.AUTH_GOOGLE_SECRET,refresh_token,grant_type:"refresh_token"})});
 const {access_token}=await tr.json();
 if(access_token){
 const cal="6322f98b4977f95a4ac09804db59ff241d992e24df968c73ccb8373896cb1c6e@group.calendar.google.com";
 const eid="lf"+id.replaceAll("-","");
 const url="https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(cal)+"/events/"+encodeURIComponent(eid);
 const current=await fetch(url,{headers:{Authorization:"Bearer "+access_token}});
 if(current.ok){const ev=await current.json();const desc=(ev.description||"").replace(/\n?Assigned To:.*$/gm,"").trim()+"\nAssigned To: "+updated.assignedTo+"\nAssignment Status: Assigned";
 const cr=await fetch(url,{method:"PATCH",headers:{Authorization:"Bearer "+access_token,"Content-Type":"application/json"},body:JSON.stringify({colorId:"6",description:desc,summary:ev.summary?.replace(/ \| Assigned To:.*$/,"")+" | Assigned To: "+updated.assignedTo})});calendarSynced=cr.ok}
 }
 }catch(e){console.error("Calendar assignment sync",e)}
 return Response.json({ok:true,booking:updated,calendarSynced});
}