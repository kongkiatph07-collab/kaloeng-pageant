import Link from 'next/link';
import {ShieldCheck,ArrowLeft} from 'lucide-react';
import {demoEnabled} from '../../../lib/admin/session';
import {explain} from '../../../lib/admin/messages';
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}){
 const {error}=await searchParams;const demo=demoEnabled();
 return <main className="cms-login"><div className="cms-login-art"><img src="/images/banners/hero-desktop.webp" alt="ศิลป์วัฒนธรรมกะเลิง"/><div><span>PAGEANT MANAGEMENT</span><h1>บ่าวผู้ฮู้ สาวผู้ดี<br/>ศรีชนเผ่ากะเลิง</h1><p>ระบบจัดการเว็บไซต์กองประกวด</p></div></div><section className="cms-login-content"><Link href="/" className="cms-back"><ArrowLeft size={18}/> กลับเว็บไซต์</Link><div className="cms-login-card"><img className="cms-login-logo" src="/images/logo/logo.png" alt="ตรากองประกวด"/><h2>เข้าสู่ระบบผู้ดูแล</h2><p>จัดการข้อมูลเว็บไซต์ ข่าว และการประกวด</p>{error&&<div className="cms-alert" role="alert">{explain(error)}</div>}{demo?<><div className="cms-demo-note">โหมดตัวอย่างในเครื่อง • ไม่เชื่อม Google Sheets จริง</div><form method="post" action="/api/admin/auth/demo"><button className="cms-primary cms-full">เปิดระบบหลังบ้านตัวอย่าง</button></form></>:<form method="get" action="/api/admin/auth/login"><button className="cms-google"><span className="cms-google-g">G</span> เข้าสู่ระบบด้วย Google</button></form>}<div className="cms-secure"><ShieldCheck size={17}/> สำหรับบัญชีผู้ดูแลที่ได้รับอนุญาตเท่านั้น</div></div><small>© กองประกวดศรีชนเผ่ากะเลิง</small></section></main>
}
