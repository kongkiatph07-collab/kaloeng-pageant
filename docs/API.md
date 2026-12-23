# Read-only API v1.0.0
Endpoint: Google Apps Script Web App URL /exec
GET ?action=health
GET ?action=getHome (ส่ง object แยก 20 ชีต; จำกัด 500 records/ชีต และ 4.5M chars)
GET ?action=getNews&page=1&limit=20&year=2569&category=announcement&search=คำค้น
GET ?action=getNewsDetail&slug=example
GET ?action=getContestantDetail&id=B01-2569
GET ?action=getGalleryAlbum&slug=example

Actions รายการ: getSettings, getNavigation, getBanners, getNews, getNewsCategories, getContestants, getHallOfFame, getSchedules, getResults, getGalleryAlbums, getVideos, getSponsors, getAbout, getCulture, getContacts, getSocialLinks, getPageSEO, getYears

Response: { "success":true, "data":..., "pagination":{"page":1,"limit":20,"total":0,"totalPages":0}, "timestamp":"ISO 8601", "version":"1.0.0" }
Error: { "success":false, "data":null, "error":"INVALID_PARAMETER|INVALID_ACTION|NOT_FOUND|SETUP_REQUIRED|SERVICE_UNAVAILABLE|RESPONSE_TOO_LARGE|READ_ONLY", ... }
ContentService อาจส่ง HTTP 200 สำหรับ error ให้ตรวจ success เสมอ; ใช้ HTTPS ผ่าน server-side Next.js. ไม่รับ write ผ่าน public API. เผยแพร่เฉพาะคอลัมน์ allowlist ตาม SCHEMA, กรอง Draft, ตรวจ publication timestamp, กรอง URL, ใช้ API limit. Settings เปิดเฉพาะ key ที่กำหนดไว้. จำกัดสิทธิ์ Spreadsheet ให้เจ้าของจัดการเท่านั้น.

## Version 2.0.0 — private admin
Public GET remains read-only. POST accepts only a server-generated envelope {body,signature};
body encodes identity, cmd, ts, nonce. HMAC-SHA256 verification and nonce ledger, then
Google-sub binding / current role lookup, then strict whitelist. Never send the admin secret to
the browser. Next.js /api/admin/content accepts JSON POST from same origin only with valid
HttpOnly session. Commands: actor (server only), dashboard, list, create, update, delete,
upload. Every update/delete requires the record version returned by list. The private sheets
are not in SCHEMA and cannot be accessed through public GET. See ADMIN_SETUP.md.
