import {admin,readBooking,saveBooking} from "../../../../../lib/bookings";
export const runtime="nodejs";
export async function PATCH(req,{params}){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{const {id}=await params;if(!/^[a-f0-9-]{36}$/.test(id))return Response.json({error:"Invalid booking ID"},{status:400});
 const b=await readBooking(id);if(!b)return Response.json({error:"Booking not found"},{status:404});
 const {price}=await req.json();if(price===""||price===null||!Number.isFinite(Number(price))||Number(price)<0||Number(price)>1000000)return Response.json({error:"Invalid price"},{status:400});
 b.price=Number(price);b.updatedAt=new Date().toISOString();await saveBooking(b);return Response.json({booking:b})
 }catch(e){console.error(e);return Response.json({error:"Unable to save price"},{status:500})}
}
