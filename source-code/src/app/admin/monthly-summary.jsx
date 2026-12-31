"use client";
import {useState} from "react";
const amount=v=>Math.max(0,Number(v)||0);
const paid=b=>b.status==="Completed"?amount(b.price):b.paymentReceived?Math.min(amount(b.price),amount(b.paymentAmount??b.price)):0;
const money=n=>"RM "+n.toLocaleString("en-MY",{minimumFractionDigits:2,maximumFractionDigits:2});
const color={Confirmed:"#80b8ff",Completed:"#85e0a6"};
export default function MonthlySummary({rows=[]}){
 const eligible=rows.filter(b=>b.date&&["Confirmed","Completed"].includes(b.status));
 const months=[...new Set(eligible.map(b=>String(b.date).slice(0,7)))].sort().reverse();
 const [selected,setSelected]=useState("");
 const month=months.includes(selected)?selected:months[0]||new Date().toISOString().slice(0,7);
 const jobs=eligible.filter(b=>String(b.date).startsWith(month)).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const booked=jobs.reduce((s,b)=>s+amount(b.price),0),received=jobs.reduce((s,b)=>s+paid(b),0),balance=Math.max(0,booked-received);
 const download=()=>{
 const data=[["Match Date","Team","Sport","Venue","Job Status","Payment Status","Booked (RM)","Received (RM)","Outstanding (RM)"],...jobs.map(b=>[b.date,b.team,b.sport,b.venue,b.status,paid(b)>=amount(b.price)&&amount(b.price)>0?"PAID":paid(b)>0?"PART PAID":"UNPAID",amount(b.price).toFixed(2),paid(b).toFixed(2),Math.max(0,amount(b.price)-paid(b)).toFixed(2)]),["TOTAL","","","","","",booked.toFixed(2),received.toFixed(2),balance.toFixed(2)]];
 const csv=data.map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n");
 const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="Lensa-Feruz-Statement-"+month+".csv";a.click();URL.revokeObjectURL(url);
 };
 return <section style={{background:"#080808",border:"1px solid #444",borderRadius:14,padding:18,margin:"18px 0 26px",color:"#fff"}}>
 <h2 style={{marginTop:0}}>Monthly Payment Statement</h2>
 <label>Statement Month <select value={month} onChange={e=>setSelected(e.target.value)} style={{background:"#222",color:"#fff",padding:9,border:"1px solid #555",borderRadius:8,marginLeft:8}}>{months.length?months.map(m=><option key={m}>{m}</option>):<option>{month}</option>}</select></label>
 <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12,margin:"20px 0"}}>
 {[["Booked Value",booked,"#bba0ff"],["Payment Received",received,"#85e0a6"],["Outstanding",balance,"#ffcd87"],["Own Jobs",jobs.length,"#80b8ff"]].map(([label,value,c])=><div key={label} style={{background:"#181818",border:"1px solid "+c+"66",padding:14,borderRadius:12,minWidth:0}}><div style={{color:c,fontSize:13}}>{label}</div><strong style={{fontSize:20,overflowWrap:"anywhere"}}>{label==="Own Jobs"?value:money(value)}</strong></div>)}</div>
 <p style={{color:"#aaa",fontSize:13}}>Confirmed: blue · Completed and fully paid: green · Assigned: excluded from all financial totals. Payments on Confirmed jobs count as received once recorded.</p>
 <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:13,textAlign:"left"}}><thead><tr>{["Date","Team","Job Status","Payment","Booked","Received","Balance"].map(h=><th key={h} style={{padding:10,borderBottom:"1px solid #555"}}>{h}</th>)}</tr></thead><tbody>{jobs.map(b=>{const p=paid(b),price=amount(b.price),full=price>0&&p>=price;return <tr key={b.id} style={{background:"#080808"}}><td style={{padding:10,borderBottom:"1px solid #333"}}>{b.date}</td><td style={{padding:10,borderBottom:"1px solid #333"}}>{b.team}</td><td style={{padding:10,borderBottom:"1px solid #333"}}><span style={{display:"inline-block",padding:"5px 9px",borderRadius:20,border:"1px solid "+color[b.status],color:color[b.status],background:"transparent",fontWeight:700}}>{b.status}</span></td><td style={{padding:10,borderBottom:"1px solid #333"}}><span style={{color:full?"#85e0a6":p>0?"#ffcd87":"#bbb",fontWeight:700}}>{full?"✓ PAID":p>0?"PART PAID":"UNPAID"}</span></td><td style={{padding:10,borderBottom:"1px solid #333"}}>{money(price)}</td><td style={{padding:10,borderBottom:"1px solid #333",color:"#fff"}}>{money(p)}</td><td style={{padding:10,borderBottom:"1px solid #333"}}>{money(Math.max(0,price-p))}</td></tr>})}</tbody></table></div>
 <button onClick={download} style={{marginTop:18,padding:"12px 16px",background:"#c5a76a",color:"#151515",border:0,borderRadius:8,fontWeight:700}}>Download Statement CSV</button>
 </section>
}