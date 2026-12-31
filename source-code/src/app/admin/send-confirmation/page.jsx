import {admin} from "../../../lib/bookings";
import {redirect} from "next/navigation";
import ConfirmationList from "./confirmation-list";
export default async function SendConfirmation(){
 if(!await admin())redirect("/login");
 return <main style={{maxWidth:850,margin:"auto",padding:"24px 16px",color:"#fff"}}>
 <a href="/admin" style={{color:"#ddd"}}>← Back to Admin Dashboard</a>
 <h1>Send Confirmation to Customer</h1>
 <p>Hanya booking Confirmed atau Assigned dengan harga yang telah ditetapkan boleh dihantar. Mesej dibuka di WhatsApp untuk semakan sebelum dihantar.</p>
 <ConfirmationList/>
 </main>
}