# บ่าวผู้ฮู้ สาวผู้ดี ศรีชนเผ่ากะเลิง — Official Website + Admin CMS
Version 2.0.0 | Next.js + TypeScript + Google Sheets + Google Apps Script

โค้ดฉบับเต็มต่อยอดจาก V1.0.0: หน้าบ้านสาธารณะเดิม และระบบหลังบ้านที่ /admin พร้อม Google Login, สิทธิ์ Super Admin / Admin / Editor, เพิ่ม แก้ไข ลบ ค้นหา แบ่งหน้า เปิด-ปิดการเผยแพร่ คลังสื่อและประวัติการดำเนินงาน

## เริ่มต้นเร็ว (Windows)
1. สำรองโฟลเดอร์ Version 1.0.0 ไว้ก่อน แล้วแตก ZIP ฉบับนี้เป็นโฟลเดอร์ใหม่
2. เปิดโฟลเดอร์ที่มี package.json ใน Visual Studio Code (Node.js 22 ขึ้นไป)
3. PowerShell: `npm.cmd ci`
4. PowerShell: `npm.cmd run dev:admin`
5. เข้า http://localhost:3000/admin กดเปิดระบบหลังบ้านตัวอย่าง โดยไม่ต้องเชื่อมบัญชี Google
6. เปิด http://localhost:3000 เพื่อดูหน้าบ้าน ข้อมูลที่แก้ไขในโหมดทดลองจะมีผลในโหมดจำลองและหายเมื่อรีสตาร์ต ไม่ใช่ข้อมูลจริง
7. กด Ctrl+C หยุดโปรแกรมก่อนเปลี่ยนโหมด

โหมด demo ใช้ได้เฉพาะ development และคำสั่ง dev:admin; ระบบจริงไม่เปิดทางเข้าผ่าน demo ไม่เก็บบัญชี Google, ไม่มีการอัปโหลดจริง และไม่ได้จำลองข้อกำหนดทุกเงื่อนไขของ Apps Script

## ติดตั้งใช้งานจริง
อ่าน **docs/ADMIN_SETUP.md** สำหรับคู่มือทีละขั้นตอน:
- สร้างหรือสำรองชีตเดิม และติดตั้ง Google Apps Script ทั้งหมด
- สร้าง Script Properties และ Google Cloud OAuth
- ตั้ง .env.local และทดสอบ Google Login + CRUD จริง
- Deploy ผ่าน GitHub/Vercel และเพิ่ม Redirect URI ของโดเมนจริง

### คำสั่ง
- `npm.cmd run dev` — หน้าบ้านข้อมูลตัวอย่าง (ไม่เปิด demo login)
- `npm.cmd run dev:admin` — หน้าบ้านและหลังบ้านตัวอย่าง
- `npm.cmd run dev:live` — ใช้ค่าจริงใน .env.local
- `npm.cmd run lint`
- `npm.cmd run typecheck`
- `npm.cmd test`
- `npm.cmd run build` และ `npm.cmd start`

ต้องใช้ Node runtime ของ Next.js/Vercel; V2 ไม่รองรับ static export แบบ V1 เพราะต้องมี API routes และ cookies สำหรับยืนยันตัวตน
ไม่ต้องอัปโหลด node_modules, .next, .env.local หรือค่า Secret ไป Git

## โครงสร้าง
- src/app/(public) — หน้าเว็บสาธารณะ
- src/app/admin — หน้า Login และ Admin CMS
- src/app/api/admin — Google OAuth callback, session และ API
- src/components/admin — UI หลังบ้าน
- src/lib/admin — สิทธิ์ แผนผังฟิลด์ HMAC server API, demo
- apps-script — 20 ชีตหน้าบ้าน + 3 ชีตหลังบ้าน (AdminUsers, AdminMedia, AdminAudit)
- docs — คู่มือติดตั้ง เนื้อหา API การทดสอบ และกราฟิก
- public/images — รูปองค์ประกอบเดิมและภาพตัวอย่าง
- tests — Unit tests ของโมเดลและ Apps Script จำลอง

## ข้อจำกัด
ยังต้องตั้งค่าบัญชี Google, OAuth, Apps Script deployment, Drive และ Vercel ของเจ้าของเว็บไซต์เพื่อทดสอบ end-to-end จริง รูปและข้อมูลตัวอย่างต้องเปลี่ยนเป็นข้อมูลที่ได้รับอนุญาตก่อนเผยแพร่ ไม่ควรเก็บข้อมูลสมัครหรือข้อมูลส่วนตัวในฐานข้อมูลเว็บไซต์สาธารณะ คลังรูปเปิดแชร์เฉพาะไฟล์ที่ได้รับอนุญาต ระบบปฏิเสธการลบรายการที่ถูกอ้างอิง แต่การลบข้อมูลเป็นแบบถาวร ให้สำรอง Sheets เป็นระยะ
