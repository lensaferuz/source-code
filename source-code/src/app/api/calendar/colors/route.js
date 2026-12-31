import {POST as originalPOST} from "../colors-original/route";
import {admin,allBookings,readBooking} from "../../../../lib/bookings";
import {applyReminders} from "../../../../lib/calendar";
export const runtime="nodejs";
export async function POST(req){
 const result=await originalPOST(req.clone());
 if(!result.ok||!await admin())return result;
 try{
 const input=await req.json();
 const bookings=input.all?await allBookings():input.id?[await readBooking(input.id)]:[];
 for(const b of bookings){if(!b||!["Confirmed","Completed","Assigned"].includes(b.status))continue;try{await applyReminders(b)}catch(e){console.error("Reminder sync",b.id,e)}}
 }catch(e){console.error("Reminder batch",e)}
 return result;
}