import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getIdentity} from '../../lib/admin/session';
import {adminRequest,AdminError} from '../../lib/admin/service';
import {type Actor} from '../../lib/admin/schema';
import type {Dashboard} from '../../lib/admin/view-cache';
import AdminConsole from '../../components/admin/console';
import {explain} from '../../lib/admin/messages';
export default async function Page(){
 const identity=await getIdentity();if(!identity)redirect('/admin/login');
 // Dashboard verifies the actor and returns counts in the same signed request.
 // If it fails for a transient reason, preserve access to the other CMS menus.
 let dashboard:Dashboard|undefined;
 try{dashboard=await adminRequest<Dashboard>(identity,{action:'dashboard'})}
 catch(e){const code=e instanceof AdminError?e.code:'SERVICE_UNAVAILABLE';if(code==='FORBIDDEN')redirect('/admin/login?error=FORBIDDEN')}
 if(dashboard)return <AdminConsole actor={dashboard.actor} initialDashboard={dashboard}/>;
 let actor:Actor;try{actor=await adminRequest<Actor>(identity,{action:'actor'})}catch(e){const code=e instanceof AdminError?e.code:'SERVICE_UNAVAILABLE';if(code==='FORBIDDEN')redirect('/admin/login?error=FORBIDDEN');return <main className="cms-unavailable"><h1>ไม่สามารถเปิดระบบหลังบ้าน</h1><p>{explain(code)}</p><Link href="/admin/login">กลับหน้าเข้าสู่ระบบ</Link><form action="/api/admin/auth/logout" method="post"><button className="cms-secondary">ออกจากระบบ</button></form></main>}
 return <AdminConsole actor={actor}/>;
}
