# คู่มือจัดการเนื้อหา
เว็บไซต์ดึงข้อมูลจาก Google Sheets แบบอ่านอย่างเดียว ห้ามกรอกข้อมูลส่วนตัวที่ไม่อนุญาตเผยแพร่ แนะนำสร้างสำเนาสำรองก่อนแก้ไขจำนวนมาก

| ชีต | วิธีใช้งาน |
|---|---|
| Settings | Key ที่อนุญาต: siteName, siteTagline, copyright, description; ไม่ใส่ Secret |
| Navigation | Label, Path จากรายการ routes, SortOrder, IsActive |
| Banners | รูป DesktopImageURL/TabletImageURL/MobileImageURL, AltText, LinkURL, StartAt/EndAt (optional), IsActive |
| News | ID, Slug ไม่ซ้ำ, Title, Content, Excerpt, CategoryID, CoverImageURL, Year (พ.ศ.), IsPinned, IsPublished, PublishedAt |
| NewsCategories | ตั้ง ID และ Name หมวดหมู่, IsActive |
| Contestants | ID เช่น B01-2569, ContestantNumber, DisplayName, Category, Year, ProfileImageURL, Biography/Talent, IsPublished |
| ContestantImages | ContestantID อ้างถึง ID ผู้ประกวด, ImageURL, AltText, SortOrder, IsPublished |
| HallOfFame | AwardTitle, DisplayName, Year, Category, ImageURL, Description, IsPublished |
| Schedules | Title, StartAt, EndAt, Location, Description, MapURL, Year, IsPublished |
| Results | Year, Category, AwardTitle, DisplayName, ContestantID, DocumentURL, PublishedAt, IsPublished |
| GalleryAlbums | ID, Slug, Title, Description, CoverImageURL, EventDate, Year, IsPublished |
| GalleryImages | AlbumID อ้างถึง ID อัลบั้ม, ImageURL, Caption, AltText, SortOrder, IsPublished |
| Videos | Title, VideoURL YouTube/HTTPS, ThumbnailURL, Description, Year, IsPublished, PublishedAt |
| Sponsors | Name, LogoURL, WebsiteURL, SponsorLevel, Description, Year, IsPublished |
| About | SectionKey, Title, Content, ImageURL, SortOrder, IsPublished |
| Culture | SectionKey, Title, Content ที่ตรวจสอบแล้ว, ImageURL, SortOrder, IsPublished |
| Contacts | ContactType, Label, Value, LinkURL https/tel/mailto, IsPublished |
| SocialLinks | Platform, Label, URL จริง, IsActive |
| PageSEO | Path, Title, Description, OGImageURL, IsIndexable |
| Years | Year พ.ศ., Title, IsCurrent, IsPublished |

เพิ่มหรือแก้ข่าว: กรอก/แก้ไขแถว, ตั้ง IsPinned เพื่อปักหมุด, IsPublished=FALSE เพื่อซ่อน, ตั้ง PublishedAt อนาคตเพื่อกำหนดเวลา. เพิ่มปีใหม่โดยใช้ ID ใหม่ไม่ซ้ำและตั้ง IsCurrent เฉพาะปีปัจจุบัน. ทุกภาพควรใช้ HTTPS URL ที่โหลดเป็นไฟล์ภาพจริงได้ หรือ local asset URL /images/... ที่มีอยู่จริง. Google Drive ต้องเปิดสิทธิ์เฉพาะไฟล์ที่อนุมัติแล้วและใช้ URL ที่แสดงรูปได้จริง; ห้ามเปิดแชร์โฟลเดอร์เอกสารสมัครทั้งโฟลเดอร์. เนื้อหา text-only ป้องกัน HTML injection; ควรตรวจผลการแสดงผลทุกครั้ง.

## V2 Admin CMS
ใช้ /admin แทนการแก้แถวโดยตรงตามคู่มือ ADMIN_SETUP.md; ไม่ต้องแก้โค้ดหน้าบ้าน
Settings เพิ่ม logoUrl, faviconUrl; PageSEO เปิดให้หน้าบ้านใช้ค่า IsIndexable=false เป็น noindex
เพื่อให้การเปลี่ยน Indexable มีผลจริง. AdminUsers, AdminMedia, AdminAudit เป็นชีตหลังบ้านเท่านั้น
ไม่อยู่ใน public API. ข้อมูลวันเวลาทั้งระบบแสดงตามเวลาไทย.
