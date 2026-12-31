import {admin,readBooking,allBookings} from "../../../../../lib/bookings";
export const runtime="nodejs";
const enc=new TextEncoder();
function safe(s){return String(s??"-").replace(/[^\x20-\x7e]/g," ").replace(/[\\()]/g," ").slice(0,140)}
function makePdf(b,no){
 const a=[],add=s=>a.push(s);
 const rect=(x,y,w,h,c)=>add(c+" rg "+x+" "+y+" "+w+" "+h+" re f");
 const text=(s,x,y,size=11,c="0.16 0.20 0.27",font="F1")=>add("BT /"+font+" "+size+" Tf "+c+" rg 1 0 0 1 "+x+" "+y+" Tm ("+safe(s)+") Tj ET");
 const line=(y)=>rect(42,y,511,.7,"0.88 0.90 0.93");
 rect(0,0,595,842,"1 1 1");
 rect(0,685,595,157,"0.025 0.028 0.035");
 rect(0,678,595,7,"0.77 0.61 0.33");
 // Reproduce the website's actual SVG geometry, scaled uniformly to fit the header.
 // Original SVG viewBox 720x300; paths: M310 113V46l44 28 47-46 45 35v50, etc.
 add("q 0.86 0.86 0.86 RG 2.1 w 1 J 1 j");
 add("257 774 m 257 814 l 283.4 797.2 l 311.6 824.8 l 338.6 803.8 l 338.6 774 l S");
 add("257 762.6 m 257 749.4 l 338.6 749.4 l 338.6 762.6 l S");
 add("314.6 773.4 m 314.6 764.1 307.1 756.6 297.8 756.6 c 288.5 756.6 281 764.1 281 773.4 c 281 782.7 288.5 790.2 297.8 790.2 c 307.1 790.2 314.6 782.7 314.6 773.4 c S Q");
 add("q 1 1 1 rg 318.8 800.2 m 323 793.8 l 330 795.6 l 325.8 789.2 l 328.2 783.2 l 322.2 786.8 l 316.2 782.6 l 318.6 789.2 l 315 794.6 l 320.4 793.4 l h f Q");
 text("Lensa Feruz",213,718,25,"1 1 1","F2");
 text("P H O T O G R A P H Y",217,698,8.8,"0.81 0.82 0.85");
 text("Payment Receipt",42,628,25,"0.08 0.12 0.19","F2");
 text("Official proof of payment received",42,606,10,"0.43 0.48 0.55");
 rect(451,613,102,29,"0.88 0.97 0.92");text("PAID",482,623,12,"0.07 0.43 0.26","F2");line(587);
 text("Receipt No.",42,566,10,"0.43 0.48 0.55");text(no,42,547,13,"0.16 0.20 0.27","F2");
 text("Payment Date",350,566,10,"0.43 0.48 0.55");text(String(b.paymentDate||b.paidAt||b.paymentReceivedAt||new Date().toISOString()).slice(0,10),350,547,12,"0.16 0.20 0.27","F2");line(530);
 text("Billed to",42,509,10,"0.43 0.48 0.55");text(b.team,42,488,17,"0.16 0.20 0.27","F2");
 text("Person in Charge: "+(b.pic||b.personInCharge||b.contactName||"-"),42,468,10);
 text("Match Details",42,442,13,"0.16 0.20 0.27","F2");
 const details=[["Sport",b.sport],["Venue",b.venue],["Region",b.region],["Match Date",b.date],["Time",(b.start||"")+" - "+(b.finish||"")]];
 details.forEach(([k,v],i)=>{const y=416-i*29;text(k,42,y,10,"0.43 0.48 0.55");text(v,175,y,11);line(y-11)});
 rect(42,163,511,69,"0.95 0.96 0.98");rect(42,163,5,69,"0.77 0.61 0.33");
 text("Amount Received",60,192,12,"0.43 0.48 0.55");
 const amount=Number(b.paymentAmount??b.amountReceived??b.price??0);
 text("RM "+amount.toFixed(2),350,188,22,"0.08 0.12 0.19","F2");
 text("Thank you for choosing Lensa Feruz Photography.",42,112,10,"0.43 0.48 0.55");line(96);
 text("This receipt confirms payment recorded by Lensa Feruz.",42,78,9,"0.55 0.60 0.67");
 const stream=a.join("\n")+"\n";
 const objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>","<< /Length "+enc.encode(stream).length+" >>\nstream\n"+stream+"endstream"];
 let pdf="%PDF-1.4\n",offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(enc.encode(pdf).length);pdf+=(i+1)+" 0 obj\n"+objects[i]+"\nendobj\n"}
 const xref=enc.encode(pdf).length;pdf+="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";for(const off of offsets.slice(1))pdf+=String(off).padStart(10,"0")+" 00000 n \n";
 pdf+="trailer\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
 return enc.encode(pdf)
}
export async function GET(req,{params}){
 if(!await admin())return Response.json({error:"Unauthorized"},{status:401});
 try{
 const {id}=await params;const b=await readBooking(id);if(!b)return Response.json({error:"Booking not found"},{status:404});
 if(!b.paymentReceived)return Response.json({error:"Payment not recorded"},{status:400});
 const rows=await allBookings();const ym=String(b.paymentDate||b.paidAt||b.paymentReceivedAt||new Date().toISOString()).slice(0,7);
 const ordered=rows.filter(x=>x.paymentReceived&&String(x.paymentDate||x.paidAt||x.paymentReceivedAt||new Date().toISOString()).slice(0,7)===ym).sort((a,c)=>String(a.createdAt||a.id).localeCompare(String(c.createdAt||c.id)));
 const n=Math.max(1,ordered.findIndex(x=>x.id===b.id)+1);
 const no=b.receiptNo||"LF-"+ym.slice(5,7)+ym.slice(2,4)+"-"+String(n).padStart(3,"0");
 return new Response(makePdf(b,no),{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="LF-Receipt-'+safe(no)+'.pdf"',"Cache-Control":"no-store"}});
 }catch(e){console.error(e);return Response.json({error:"Receipt generation failed"},{status:500})}
}