'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return <section className="inner site-width"><h1>เกิดข้อผิดพลาด</h1><p>ไม่สามารถแสดงข้อมูลได้ในขณะนี้</p><button className="gold-button" onClick={reset}>ลองใหม่</button></section>}
