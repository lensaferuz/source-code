import {POST as originalPost} from "../route";
import {allBookings,saveBooking} from "../../../../lib/bookings";
export const runtime="nodejs";
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
export async function POST(req){
 let x;try{x=await req.json()}catch{return Response.json({error:"Invalid booking data"},{status:400})}
 const matches=x.matches;
 const valid=t=>typeof t==="string"&&/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(t);
 if(!Array.isArray(matches)||matches.length<2||matches.length>10||matches.some(m=>!m||!valid(m.start)||!valid(m.finish)||((minutes(m.finish)-minutes(m.start)+1440)%1440)===0||((minutes(m.finish)-minutes(m.start)+1440)%1440)>720))return Response.json({error:"Please enter valid times for all matches (maximum 12 hours per match)"},{status:400});
 if(matches[0].start!==x.start||matches[0].finish!==x.finish)return Response.json({error:"First match times do not match"},{status:400});
 // Original booking endpoint requires finish later than start on the same day.
 // For an overnight first match, use a temporary valid interval then restore the real times.
 const overnight=x.finish<=x.start;
 const initial=overnight?{...x,start:"00:00",finish:"23:59"}:x;
 const response=await originalPost(new Request(req.url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(initial)}));
 if(!response.ok)return response;
 try{
  const result=await response.clone().json().catch(()=>({}));
  const rows=await allBookings();
  const directId=result?.booking?.id||result?.id;
  const b=rows.find(v=>v.id===directId)||rows.find(v=>v.team===x.team&&v.phone===x.phone&&v.date===x.date&&v.venue===x.venue&&v.start===initial.start&&v.finish===initial.finish&&Date.now()-Date.parse(v.createdAt)<120000);
  if(!b)throw Error("Created booking not found for match schedule");
  b.start=x.start;b.finish=x.finish;b.matches=matches;b.matchCount=matches.length;await saveBooking(b);
 }catch(e){console.error("multi match schedule saving failed",e);return Response.json({error:"Booking created but schedule could not be saved. Contact Lensa Feruz before trying again."},{status:500})}
 return response;
}
