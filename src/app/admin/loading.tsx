export default function Loading(){
 return <main className="cms-content" aria-busy="true" role="status"><div className="cms-heading"><div><p>ระบบหลังบ้าน</p><h1>กำลังตรวจสอบสิทธิ์และโหลดข้อมูล…</h1></div></div><div className="cms-stats">{[0,1,2,3].map(i=><div key={i} className="cms-card cms-skeleton" aria-hidden="true"><span/><span/></div>)}</div><div className="cms-card cms-skeleton" aria-hidden="true"><span/><span/><span/></div></main>
}
