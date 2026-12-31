import {admin,readBooking,saveBooking} from "../../../../../lib/bookings";
export const runtime="nodejs";
export async function PATCH(req,{params}){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{const {id}=await params;if(!/^[a-f0-9-]{36}$/i.test(id))return Response.json({error:"Invalid ID"},{status:400});
 const {sent}=await req.json();if(typeof sent!=="boolean")return Response.json({error:"Invalid status"},{status:400});
 const b=await readBooking(id);if(!b)return Response.json({error:"Booking not found"},{status:404});
 if(sent&&(!["Confirmed","Assigned"].includes(b.status)||!(Number(b.price)>0)))return Response.json({error:"Booking must be confirmed and priced"},{status:400});
 b.confirmationSentAt=sent?new Date().toISOString():null;b.updatedAt=new Date().toISOString();await saveBooking(b);
 return Response.json({booking:b});}catch(e){console.error("confirmation status error",e);return Response.json({error:"Could not update confirmation"},{status:500})}
}