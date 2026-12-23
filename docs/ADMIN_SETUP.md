# คู่มือติดตั้ง Admin CMS Version 2.0.0
## 1. สำรองข้อมูล V1
เก็บโฟลเดอร์ V1 และสำรอง Google Sheets (ถ้ามี) ก่อนเปลี่ยนสคริปต์ อย่าคัดลอก .env.local ไปใน ZIP หรือ Git โครงสร้าง 20 ชีตเดิมยังคงใช้ได้ Setup เพิ่มคอลัมน์ที่ขาด ไม่ลบข้อมูลเดิม
## 2. ทดลองในเครื่อง
เปิด VS Code ที่โฟลเดอร์ package.json แล้วสั่ง PowerShell:
```powershell
npm.cmd ci
npm.cmd run dev:admin
```
เข้า http://localhost:3000/admin และกดเปิดระบบหลังบ้านตัวอย่าง ใช้ข้อมูลชั่วคราวในหน่วยความจำ กระทบเฉพาะการทดลองในเครื่อง ไม่เชื่อม Google Sheets/Drive และไม่มี Google OAuth จริง ปิดเซิร์ฟเวอร์ด้วย Ctrl+C ก่อนเริ่มขั้นถัดไป
## 3. ตั้ง Google Sheets และ Apps Script
1. สร้าง Spreadsheet ใหม่ (หรือใช้สำเนาฐาน V1) ตั้งชื่อ Kaloeng Pageant Website
2. Extensions > Apps Script
3. สร้างไฟล์ .gs ตามชื่อในโฟลเดอร์ apps-script ให้ครบทุกไฟล์ หากใช้ V1 ให้แทนที่ไฟล์เดิมโดยเฉพาะ Config.gs, Router.gs, Security.gs และเพิ่ม Admin.gs (มี doGet/doPost อย่างละหนึ่งเท่านั้น)
4. ตั้ง Project Settings > Time zone: Asia/Bangkok; manifest appsscript.json ตามไฟล์ที่แนบ
5. เลือกฟังก์ชัน setupWebsiteDatabase แล้ว Run และอนุญาตสิทธิ์ ผลควรเป็น 20 ชีต
6. เลือก setupAdminDatabase แล้ว Run ผลควรสร้าง AdminUsers, AdminMedia, AdminAudit รวม 23 ชีต โดย AdminUsers/Media/Audit ไม่อยู่ใน whitelist ของ API สาธารณะ
7. Project Settings > Script Properties เพิ่ม:
   - ADMIN_OWNER_EMAIL = Gmail หรือ Google Workspace ของเจ้าของกองประกวด (อีเมลตัวจริงที่ได้รับอนุญาต)
   - ADMIN_API_SECRET = สตริงสุ่มอย่างน้อย 32 ตัว ให้ใช้ค่าจากขั้น 4 ตรงกันกับ Next.js
   - ADMIN_MEDIA_FOLDER_ID = ID โฟลเดอร์ Google Drive สำหรับสื่อที่อนุญาตเผยแพร่ (optional หากยังไม่อัปโหลด)
   - SPREADSHEET_ID สร้างโดย setupWebsiteDatabase อัตโนมัติ ไม่ต้องแก้
   - ADMIN_OWNER_SUB และ ADMIN_RECENT_NONCES สร้างโดยระบบ ไม่ต้องกรอก
8. รัน testWebsiteAll และ testAdminAll; เปิด Execution log ดู PASS ฟังก์ชันทดสอบไม่เปลี่ยนข้อมูลเว็บไซต์
9. Deploy > New deployment > Web app, Execute as Me, Who has access: Anyone หากนโยบายบัญชีอนุญาต ใช้ URL ลงท้าย /exec อย่าใช้ /dev
10. ทดสอบ /exec?action=health และ /exec?action=getHome ต้องตอบเฉพาะข้อมูลสาธารณะ ไม่มี AdminUsers, AdminMedia, AdminAudit หรือ draft
11. ถ้าแก้ Apps Script ในภายหลัง Deploy > Manage deployments > Edit > New version; เก็บ URL เดิมได้หากแก้ deployment เดิม

**ห้ามแชร์ Spreadsheet ทั้งไฟล์เป็น Public** ให้สิทธิ์เฉพาะผู้ดูแลที่จำเป็น API สาธารณะเปิดเฉพาะข้อมูลหน้าบ้านที่ผ่าน whitelist ส่วน API เขียนข้อมูลรับเฉพาะคำขอที่มี HMAC ตรงกับ Secret, อายุจำกัดและ nonce ไม่ซ้ำ Google Apps Script จะตรวจสอบสิทธิ์ใหม่ทุกคำขอ
## 4. สร้าง Secret สองค่า
เปิด VS Code Terminal (PowerShell) แล้วรันสองครั้ง แยกเก็บเป็นคนละค่า:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
ค่าแรก = ADMIN_API_SECRET (ใส่ใน Apps Script Script Properties และ .env.local) ค่าที่สอง = ADMIN_SESSION_SECRET (ใส่เฉพาะ .env.local / Vercel) ห้ามส่งค่าให้บุคคลอื่น ใส่ในโค้ดหรือ Git
## 5. Google Cloud OAuth
1. เข้า https://console.cloud.google.com/ สร้างโปรเจกต์สำหรับกองประกวด เปิด Google Auth Platform
2. ตั้ง Branding: ชื่อแอป อีเมลผู้รับการสนับสนุน อีเมลผู้พัฒนา ตามข้อกำหนด Google
3. Audience: External (ถ้าไม่ได้จำกัดองค์กร Workspace) ตั้ง Testing แล้วเพิ่ม Test users สำหรับบัญชีผู้ดูแลที่จะทดสอบ หรือเลือก Internal หากเป็น Workspace ที่รองรับ
4. Data Access: scope พื้นฐาน openid, email, profile เท่านั้น ไม่ขอสิทธิ์ Sheets/Drive จากบัญชีผู้เข้าระบบ
5. Clients > Create Client > Web application
6. Authorized redirect URIs เพิ่ม http://localhost:3000/api/admin/auth/callback
7. คัดลอก Client ID และ Client Secret ไปเก็บใน .env.local
8. ก่อนเปิดใช้จริง เพิ่ม URL callback แบบ HTTPS ของโดเมนจริง เช่น https://example.com/api/admin/auth/callback (ต้องตรงทุกตัวอักษร) ตรวจสอบ Audience/Publishing ตามบัญชีและข้อกำหนด Google
เอกสารอ้างอิง Google: https://developers.google.com/identity/openid-connect/openid-connect
## 6. สร้าง .env.local
คัดลอกไฟล์ .env.example เป็น .env.local ในโฟลเดอร์ที่มี package.json และใส่ค่าจริง:
```dotenv
DATA_SOURCE=live
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
SITE_URL=http://localhost:3000
APP_ORIGIN=http://localhost:3000
REVALIDATE_SECONDS=300
GOOGLE_CLIENT_ID=CLIENT_ID.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOOGLE_CLIENT_SECRET
ADMIN_API_SECRET=SECRET_เดียวกับ_APPS_SCRIPT
ADMIN_SESSION_SECRET=SECRET_อีกค่า
ADMIN_DEMO=0
```
ถ้าเปลี่ยน port ให้เปลี่ยน APP_ORIGIN, SITE_URL และ OAuth Redirect URI ให้ตรง ห้ามใส่ NEXT_PUBLIC_ หน้า Credential
```powershell
npm.cmd run dev:live
```
เข้า http://localhost:3000/admin กด Google Login ด้วยบัญชีเจ้าของที่ตั้งใน Script Properties เจ้าของเป็น Super Admin อัตโนมัติเมื่อยืนยันตัวตนครั้งแรก ระบบผูก Google sub กับบัญชีเพื่อป้องกันการนำอีเมลเดิมกลับมาใช้ ผู้ดูแลเพิ่มเติม: บัญชีผู้ดูแล > เพิ่มรายการ > Email > Role > เปิดใช้งาน รองรับบัญชี Gmail หรือ Workspace ที่ Google ยืนยันอีเมล (ไม่รองรับอีเมลบุคคลที่สามที่ไม่ใช่ Workspace)
## 7. สิทธิ์
- Super Admin: ทุกฟังก์ชัน รวมบัญชีและประวัติการดำเนินงาน
- Admin: ควบคุมเนื้อหาและเผยแพร่ ตั้งค่าเว็บไซต์ สื่อ; ไม่เข้าถึงบัญชีผู้ดูแลหรือ audit
- Editor: สร้าง/แก้ไขฉบับร่างในหมวดที่ได้รับอนุญาต เพิ่มสื่อ; ไม่เผยแพร่ ไม่แก้รายการเผยแพร่แล้ว ไม่ลบ ไม่เปลี่ยนการตั้งค่าหลัก
- Visitor: เปิดเฉพาะเว็บสาธารณะ
ปิด IsActive ใน AdminUsers เพื่อถอนสิทธิ์ ผู้ดูแลตรวจสิทธิ์จาก Sheets ในแต่ละ API request บัญชีเจ้าของคงสิทธิ์จาก Script Properties การเปลี่ยนเจ้าของต้องทำโดยเจ้าของสคริปต์และลบ ADMIN_OWNER_SUB เดิมเมื่อยืนยันการเปลี่ยนบัญชีแล้ว
## 8. จัดการข้อมูลและรูปภาพ
- ใช้ปุ่มเพิ่มรายการ กรอกฟิลด์ที่มี * และบันทึก; รหัส ID เว้นว่างได้ ระบบสร้าง UUID; อ้างถึง ID ที่เห็นในตาราง/ฟอร์ม
- News / GalleryAlbums ฯลฯ ใช้ Slug อังกฤษเล็กกับขีดกลาง เช่น event-2569; เปลี่ยน slug จะทำให้ลิงก์เก่าเสีย
- IsPublished/IsActive เริ่มต้นปิด; ติ๊กเพื่อเผยแพร่หากมีสิทธิ์; PublishedAt ตั้งเวลาในอนาคตได้; วันเวลาใช้ UTC+7
- Menu: ใช้ Path ที่มีจริง, ParentID อ้างอิงเมนูหลักได้หนึ่งระดับ, จัดลำดับ SortOrder
- Settings: siteName, siteTagline, copyright, description, logoUrl, faviconUrl (ลิงก์ HTTPS หรือ local asset)
- SEO: PageSEO ระบุ Title, Description, OGImageURL, IsIndexable
- สร้าง Drive folder เฉพาะภาพที่จะเผยแพร่ (ห้ามใส่เอกสารสมัครหรือข้อมูลส่วนตัว) URL folder เช่น drive.google.com/drive/folders/ID ให้ใส่ ID ใน ADMIN_MEDIA_FOLDER_ID; ไม่ต้องเปิดแชร์ทั้งโฟลเดอร์
- คลังสื่อ > อัปโหลด JPEG/PNG/WebP ขนาดสูงสุด 2 MB ระบบเปิด Anyone with link เฉพาะไฟล์; คัดลอก URL จากคลังไปวางในฟิลด์ภาพ หรือเลือก URL ที่มีในคลังสื่อล่าสุด
- หาก Workspace บล็อกการแชร์สาธารณะ การอัปโหลดจะไม่ผ่าน แทนที่ด้วย URL HTTPS ของไฟล์ภาพที่กองประกวดอนุญาต
- การลบรายการคลังสื่อไม่ลบไฟล์จริงใน Drive ให้เจ้าของจัดการไฟล์จริงเอง และตรวจลิงก์ว่าภาพแสดงได้ในหน้าต่างไม่ระบุตัวตน
- การเปลี่ยนรายการที่ถูกอ้างอิงอาจถูกปฏิเสธ ให้ถอนการอ้างอิงก่อน; การแก้ข้อมูลซ้อนกันจะถูกปฏิเสธด้วย version ของรายการ; โหลดข้อมูลใหม่ก่อนแก้ซ้ำ
- การลบเนื้อหาถาวร สำรอง Spreadsheet เป็นระยะ ตรวจสอบการเผยแพร่หน้าเว็บจริง
- การแก้ข้อมูลจาก CMS จะขอ revalidate cache ของ Next.js; การแก้ Sheets ตรงจะรอตาม REVALIDATE_SECONDS ค่าปกติ 300 วินาที; หากถอนข้อมูลสำคัญให้ purge/redeploy cache และถอนลิงก์ Drive ด้วย
## 9. นำขึ้น GitHub + Vercel
1. ตั้ง repository ใหม่หรืออัปเกรดอย่างมี backup; commit โค้ดทั้งหมด ยกเว้น node_modules, .next, .env.local, secrets
2. Vercel > Import Repository > Framework Next.js; ใช้ npm run build
3. Project Settings > Environment Variables ใส่ 8 ค่าจริงจาก .env.local; ตั้ง APP_ORIGIN/SITE_URL เป็น https://โดเมนจริง, ADMIN_DEMO=0, DATA_SOURCE=live
4. เพิ่ม Redirect URI ของ production domain ใน Google Cloud
5. Deploy และตรวจ /admin, Google Login, บัญชีที่ไม่ได้อนุญาต, CRUD, หน้าบ้าน, robots/sitemap, responsive
6. ไม่ใช้ static export (V2 ต้องรัน Next.js server) และไม่ใช้ mock data เผยแพร่จริง
## 10. การทดสอบก่อนประกาศจริง
- รัน lint, typecheck, test, build
- บัญชี Google เจ้าของเข้าระบบได้, บัญชีไม่อนุญาตถูกปฏิเสธ, Editor ไม่เผยแพร่, Admin ไม่จัดการบัญชี
- เพิ่มข่าว draft -> เปิดหน้า /news ไม่พบ -> Publish -> พบ -> แก้ -> ซ่อน -> ไม่พบ
- ทดสอบ Media upload + เปิด URL แบบ incognito
- ทดสอบ logout และบัญชีถูกระงับ
- ตรวจ Apps Script quotas, ข้อจำกัดขนาด Vercel และความปลอดภัยก่อนใช้งานจริง (มีการจำกัด nonce 100 รายการต่อช่วงประมาณ 4 นาทีเพื่อป้องกัน replay; เหมาะกับกองประกวดขนาดเล็ก)
- ไม่มีการทดสอบ OAuth/Drive/Google Sheets จริงจากเครื่องพัฒนาอัตโนมัติ เพราะไม่รู้ credentials และบัญชีของคุณ
