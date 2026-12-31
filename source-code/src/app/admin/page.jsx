import {auth,signOut} from "../../auth";
import {redirect} from "next/navigation";
import Dashboard from "./dashboard";
export default async function Admin(){
 const s=await auth();
 if(!process.env.ADMIN_EMAIL||s?.user?.email?.toLowerCase()!==process.env.ADMIN_EMAIL.trim().toLowerCase())redirect("/login");
 return <main style={{maxWidth:1050,margin:"auto",padding:"35px 18px",color:"white"}}>
 <h1 style={{fontFamily:"Arial, Helvetica, sans-serif",fontWeight:300,letterSpacing:"0.224em",fontSize:"clamp(21px,4.8vw,49px)",lineHeight:1.35,marginBottom:24,textAlign:"center",textTransform:"none"}}>LENSA FERUZ</h1>
 <a href="/admin/send-confirmation" style={{display:"inline-block",background:"#f3f3f3",color:"#111",padding:"12px 18px",borderRadius:9,marginBottom:18,fontWeight:700,textDecoration:"none"}}>Send Confirmation to Customer</a>
 <Dashboard/>
 <form action={async()=>{"use server";await signOut({redirectTo:"/login"})}}><button style={{marginTop:25,padding:10}}>Sign out</button></form>
 </main>
}