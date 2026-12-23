# รายงานตรวจสอบเว็บไซต์และ Master Design — v1.0.0
ตรวจสอบเมื่อ 22 ธันวาคม 2569 (เวลาไทย) ใน Chromium ผ่าน Playwright browser controls และหน้า QA iframe ที่เปลี่ยนขนาด viewport จริง (มี scrollbar 15px); หน้า QA ชั่วคราวถูกนำออกจาก production assets

## Responsive
| Frame width × height | content viewport | document scrollWidth | เมนูลัด | ล้นแนวนอน | รูปที่โหลดเสร็จแล้วเสีย |
|---|---:|---:|---:|---|---:|
|320×568|305|305|4|ไม่|0|
|375×667|360|360|4|ไม่|0|
|390×844|375|375|4|ไม่|0|
|430×932|415|415|4|ไม่|0|
|768×1024|753|753|4|ไม่|0|
|820×1180|805|805|4|ไม่|0|
|1024×768|1009|1009|8|ไม่|0|
|1280×800|1265|1265|8|ไม่|0|
|1366×768|1351|1351|8|ไม่|0|
|1440×900|1425|1425|8|ไม่|0|
|1920×1080|1905|1905|8|ไม่|0|
|2560×1440|2545|2545|8|ไม่|0|

## Functional browser tests
- เปิด Homepage สำเร็จ ภาพทั้งหมดใน desktop snapshot โหลดครบและ documentWidth เท่ากับพื้นที่ใช้สอย
- ข่าว: ค้นหาคำว่า รอบแรก แล้วพบ 1 รายการ, reset พบ 3, เลือกภาพกิจกรรมแล้วพบ 1
- เปิดรายละเอียดข่าว example-selection สำเร็จ
- ผู้เข้าประกวด: เลือกบ่าวผู้ฮู้ พบ 3 รายการ; เปิดรายละเอียด B01 พบหมายเลข B01
- Gallery: เปิดอัลบั้ม, กดภาพแรกแล้ว dialog แสดง, เลื่อนภาพถัดไป 2/4, ปิด dialog สำเร็จ
- Videos: เลือกวิดีโอตัวอย่าง พบ empty state รอลิงก์วิดีโอ
- Hero: คลิก next และ dot กลับภาพแรกผ่าน
- Mobile 390: กด Hamburger เปิด drawer, เลือกติดต่อเรา แล้ว route แสดงหัวข้อถูกต้อง
- ตรวจและแก้ปัญหา CSP ใน dev ที่ขัดกับ JS eval (production ยังคง headers)
- สกรีนช็อต Desktop Tablet Mobile ถ่ายจาก UI จริง แยกส่งพร้อมชุดเอกสาร

## Visual comparison
- โครงสร้าง Desktop: Header แถบเดียว, Hero navy/gold, quick nav แถว 8, news (3 cards)/schedule, contestants (6)/video และ sponsors/footer ตรงตามลำดับต้นแบบ
- Mobile: hamburger, hero แนวนอน, 4×2 quick menu, news แสดงสองและเลื่อน, schedule/video เคียงกัน, contestants/sponsors เลื่อนแนวนอน
- ความแตกต่างที่ตั้งใจ: แถบแจ้งข้อมูลจำลอง, ตัวอักษรและระยะห่างปรับเพื่อ Responsive, ไอคอน Lucide สีทอง, ตราและภาพกราฟิกตัวอย่าง, ผู้สนับสนุนใช้สัญลักษณ์กลางแทนโลโก้จริง, ไม่แสดงโซเชียลที่ยังไม่มี URL และไม่แสดงข้อมูลจริงโดยพลการ, footer และเส้นกรอบเป็น CSS/ภาพแยกที่สร้างตามแนวต้นแบบ ไม่อ้างว่า pixel-perfect
- บนมือถือ 320–430 ข้อความในกำหนดการและ metadata มีขนาดเล็กเพื่อรักษาองค์ประกอบสองคอลัมน์ตามต้นแบบ; หน้ารวมกำหนดการมีข้อความขนาดปกติ

## สิ่งที่ยังไม่ยืนยัน
Google Apps Script integration จริง, สิทธิ์เผยแพร่ข้อมูล, HTTPS/domain บน Vercel, live video และ social URLs, การทดสอบ Firefox/WebKit, Lighthouse/WCAG audit, ภาพโลโก้ที่ยืนยัน, การทดสอบทุก state ในทุก route ด้วยข้อมูลจริง; ไม่อ้างว่า production-ready จนตั้งค่าครบและ QA เหล่านี้ผ่าน

## Command validation
- npm ci — เสร็จสำเร็จ (328 packages)
- npm run lint และ npm run typecheck — สำเร็จ ไม่มี error (รอบสุดท้ายไม่มี lint warnings)
- npm test — 10 tests ผ่านทั้งหมด รวม public field whitelist, publication filter และการตรวจ URL
- npm run build — Server production build ผ่าน; npm run start แจ้ง Ready ใน 960ms (หยุดหลัง smoke test)
- npm run build:site (mock) — Static export ผ่าน 28 generated pages รวม system pages; warning: static hosting ไม่ใช้ Next.js custom headers
- npm run test:links — PASS 23 exported content pages และ local href/src targets
- Static export ทดสอบ mock เท่านั้น; server-side live data ยังรอ Apps Script endpoint
