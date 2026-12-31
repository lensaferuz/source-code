import * as original from "./original/route";
import {admin,readBooking,saveBooking} from "../../../../lib/bookings";
export const runtime="nodejs";
async function handle(method,req,ctx){
 const fn=original[method];if(!fn)return new Response("Method not allowed",{status:405});
 if(!["PATCH","PUT","POST"].includes(method))return fn(req,ctx);
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 let payload={};try{payload=await req.clone().json()}catch{}
 const next=String(payload.status||payload.newStatus||"").trim();
 const {id}=await ctx.params;
 const b=await readBooking(id);
 if(!b)return Response.json({error:"Booking not found"},{status:404});
 if(next==="Completed"){
  const price=Number(b.price);
  if(!Number.isFinite(price)||price<=0)return Response.json({error:"Set a valid job price before completing"},{status:400});
  if(!b.paymentReceived||Number(b.paymentAmount||0)<price)return Response.json({error:"Full payment must be recorded before marking Completed"},{status:400});
 }
 const response=await fn(req,ctx);
 if(response.ok&&next==="Confirmed"&&b.status==="Assigned"){
  try{
   const current=await readBooking(id);
   if(current&&current.status==="Confirmed"){
    await saveBooking({...current,assignedTo:null,assignmentStatus:null,assignedAt:null,excludedFromRevenue:false});
   }
  }catch(e){console.error("Failed to clear assignment",e);return Response.json({error:"Status changed but assignment could not be cleared. Please contact admin."},{status:500})}
 }
 return response;
}
export const PATCH=(r,c)=>handle("PATCH",r,c);
export const PUT=(r,c)=>handle("PUT",r,c);
export const POST=(r,c)=>handle("POST",r,c);
export const DELETE=(r,c)=>handle("DELETE",r,c);
export const GET=(r,c)=>handle("GET",r,c);
