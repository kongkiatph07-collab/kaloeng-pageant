/** Admin.gs v2.0.0 — signed server-to-server CMS. Never add these tables to SCHEMA. */
const ADMIN_SCHEMA={AdminUsers:'Email,Role,IsActive,GoogleSub',AdminMedia:'ID,Title,URL,DriveID,MimeType,Size,CreatedAt,Actor',AdminAudit:'ID,Timestamp,Actor,Action,Table,RecordID'};
const ADMIN_ROLES=['superadmin','admin','editor'];
const ADMIN_RESTRICTED=['Settings','Navigation','PageSEO','SocialLinks','Years','Contacts'];
const ADMIN_REQUIRED={Banners:['Title','DesktopImageURL'],News:['Title','Slug','Year'],NewsCategories:['Name','Slug'],Contestants:['DisplayName','ContestantNumber','Year','Category'],ContestantImages:['ContestantID','ImageURL'],HallOfFame:['DisplayName','AwardTitle','Year','Category'],Schedules:['Title','StartAt','Year'],Results:['DisplayName','AwardTitle','Year','Category'],GalleryAlbums:['Title','Slug','Year'],GalleryImages:['AlbumID','ImageURL'],Videos:['Title','VideoURL','Year'],Sponsors:['Name','Year'],About:['Title','SectionKey'],Culture:['Title','SectionKey'],Contacts:['Label','Value'],SocialLinks:['Platform','URL'],Navigation:['Label','Path'],PageSEO:['Path','Title'],Years:['Year','Title'],Settings:['Key','Value'],AdminUsers:['Email','Role'],AdminMedia:['Title','URL']};
function setupAdminDatabase(){
 const ss=database_();const props=PropertiesService.getScriptProperties();
 Object.keys(ADMIN_SCHEMA).forEach(name=>{
  const cols=ADMIN_SCHEMA[name].split(',');let sh=ss.getSheetByName(name)||ss.insertSheet(name);
  const header=sh.getLastColumn()?sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0]:[];
  if(!header.some(Boolean))sh.getRange(1,1,1,cols.length).setValues([cols]);
  else cols.forEach(c=>{if(!header.includes(c)){header.push(c);sh.getRange(1,header.length).setValue(c)}});
  sh.setFrozenRows(1);sh.getRange(1,1,1,sh.getLastColumn()).setBackground('#071d3b').setFontColor('#f5d77a').setFontWeight('bold');
  sh.autoResizeColumns(1,sh.getLastColumn());
 });
 return {success:true,privateSheets:3,ownerConfigured:!!props.getProperty('ADMIN_OWNER_EMAIL'),secretConfigured:String(props.getProperty('ADMIN_API_SECRET')||'').length>=32,version:VERSION};
}
function adminFail_(code){throw Error(code)}
function adminCols_(table){
 const schema=Object.prototype.hasOwnProperty.call(SCHEMA,table)?SCHEMA:ADMIN_SCHEMA;
 if(!Object.prototype.hasOwnProperty.call(schema,table))adminFail_('INVALID_TABLE');
 return schema[table].split(',');
}
function adminKey_(table){return table==='Settings'?'Key':table==='AdminUsers'?'Email':'ID'}
function adminHex_(bytes){return bytes.map(b=>('0'+(b&255).toString(16)).slice(-2)).join('')}
function adminEqual_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function adminVersion_(r){return adminHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(r),Utilities.Charset.UTF_8))}
function adminString_(v){return v instanceof Date?v.toISOString():v}
function adminAll_(ss,table){
 const columns=adminCols_(table),sh=ss.getSheetByName(table);
 if(!sh)adminFail_('ADMIN_SETUP_REQUIRED');
 const raw=sh.getDataRange().getValues(),head=raw.shift().map(String);
 if(columns.some(k=>!head.includes(k)))adminFail_('INVALID_HEADERS');
 const items=raw.map((line,i)=>{const row={};columns.forEach(col=>row[col]=adminString_(line[head.indexOf(col)]));return {row,index:i+2,version:adminVersion_(row)}});
 return {sh,head,columns,items:items.filter(x=>String(x.row[adminKey_(table)]||''))};
}
function adminSafeCell_(v){if(typeof v==='string'&&/^[=+\-@]/.test(v))return "'"+v;return v}
function adminWrite_(store,index,row){
 // preserve unrelated columns and formulas in other columns
 store.columns.forEach(col=>{const v=row[col]===undefined?'':row[col];const cell=store.sh.getRange(index,store.head.indexOf(col)+1);if(typeof v==='string'&&(col==='ID'||col.endsWith('ID')||col==='Slug'||col==='ContestantNumber'||col==='Email'))cell.setNumberFormat('@');cell.setValue(adminSafeCell_(v))});
}
function adminPublicEntry_(x){const row={...x.row};delete row.GoogleSub;return {row,version:x.version}}
function adminActor_(ss,identity,props){
 const email=String(identity&&identity.email||'').trim().toLowerCase(),sub=String(identity&&identity.sub||'');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/^\d{6,40}$/.test(sub))adminFail_('FORBIDDEN');
 const owner=String(props.getProperty('ADMIN_OWNER_EMAIL')||'').trim().toLowerCase();
 if(!owner)adminFail_('ADMIN_SETUP_REQUIRED');
 if(email===owner){const bound=props.getProperty('ADMIN_OWNER_SUB');if(bound&&bound!==sub)adminFail_('FORBIDDEN');if(!bound)props.setProperty('ADMIN_OWNER_SUB',sub);return {email,role:'superadmin'}}
 const users=adminAll_(ss,'AdminUsers'),found=users.items.filter(x=>String(x.row.Email).toLowerCase()===email);
 if(found.length!==1||!bool_(found[0].row.IsActive)||!ADMIN_ROLES.includes(found[0].row.Role))adminFail_('FORBIDDEN');
 const user=found[0];if(user.row.GoogleSub&&String(user.row.GoogleSub)!==sub)adminFail_('FORBIDDEN');
 if(!user.row.GoogleSub){users.sh.getRange(user.index,users.head.indexOf('GoogleSub')+1).setNumberFormat('@').setValue(sub)}
 return {email,role:user.row.Role};
}
function adminCan_(actor,table){adminCols_(table);if(actor.role!=='superadmin'&&['AdminUsers','AdminAudit'].includes(table))adminFail_('FORBIDDEN');if(actor.role==='editor'&&ADMIN_RESTRICTED.includes(table))adminFail_('FORBIDDEN')}
function adminFlag_(table){return adminCols_(table).find(c=>['IsPublished','IsActive','IsIndexable'].includes(c))}
function adminValidate_(table,input,old,actor){
 if(!input||typeof input!=='object'||Array.isArray(input))adminFail_('INVALID_RECORD');
 const cols=adminCols_(table),key=adminKey_(table),row={},now=new Date().toISOString();
 if(Object.keys(input).some(k=>!cols.includes(k)||k==='GoogleSub'))adminFail_('INVALID_FIELD');
 cols.forEach(k=>{
  let v=Object.prototype.hasOwnProperty.call(input,k)?input[k]:(old?old[k]:'');
  if(k==='GoogleSub'){row[k]=old?old[k]:'';return}
  if(k==='CreatedAt'){row[k]=old&&old[k]?old[k]:now;return}
  if(k==='UpdatedAt'){row[k]=now;return}
  if(k==='Actor'||k==='DriveID'||k==='MimeType'||k==='Size'){row[k]=old?old[k]:'';return}
  if(/^Is/.test(k)){if(v!==true&&v!==false&&v!==''&&v!==null)adminFail_('INVALID_FIELD');row[k]=v===true;return}
  if(k==='Year'||k==='SortOrder'){if(v===''||v===null){row[k]='';return}const n=Number(v);if(!Number.isInteger(n)||n<0||n>(k==='Year'?3000:999999)||(k==='Year'&&n<2400))adminFail_('INVALID_NUMBER');row[k]=n;return}
  if(v===null)v='';if(typeof v!=='string'&&typeof v!=='number')adminFail_('INVALID_FIELD');v=String(v).trim();if(v.length>30000)adminFail_('FIELD_TOO_LONG');
  if(k.endsWith('URL')||k==='URL'){if(v&&safeUrl_(v,table==='Contacts')!==v)adminFail_('INVALID_URL')}
  if(k.endsWith('At')||k==='EventDate'){if(v){if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)||!Number.isFinite(Date.parse(v)))adminFail_('INVALID_DATE');v=new Date(v).toISOString()}}
  if(k==='Slug'&&v&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v))adminFail_('INVALID_SLUG');
  row[k]=v;
 });
 if(key==='ID'&&!row.ID)row.ID=Utilities.getUuid();
 if(key==='ID'&&!/^[\w-]{1,100}$/.test(row.ID))adminFail_('INVALID_ID');
 if(key==='Email'){row.Email=String(row.Email).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.Email)||row.Email.length>254||!ADMIN_ROLES.includes(row.Role))adminFail_('INVALID_USER')}
 if(key==='Key'&&!PUBLIC_SETTINGS.includes(row.Key))adminFail_('INVALID_SETTING');
 if(table==='Settings'&&['logoUrl','faviconUrl'].includes(row.Key)&&safeUrl_(row.Value,false)!==row.Value)adminFail_('INVALID_URL');
 if(old&&String(row[key])!==String(old[key]))adminFail_('KEY_IMMUTABLE');
 if(['Navigation','PageSEO'].includes(table)&&!PATHS.includes(row.Path))adminFail_('INVALID_PATH');
 if(['Contestants','HallOfFame','Results'].includes(table)&&!['บ่าวผู้ฮู้','สาวผู้ดี'].includes(row.Category))adminFail_('INVALID_CATEGORY');
 if(row.StartAt&&row.EndAt&&Date.parse(row.StartAt)>Date.parse(row.EndAt))adminFail_('INVALID_DATE');
 (ADMIN_REQUIRED[table]||[]).forEach(k=>{if(row[k]===''||row[k]===null||row[k]===undefined)adminFail_('REQUIRED_FIELD')});
 const flag=adminFlag_(table);
 if(actor.role==='editor'&&table!=='AdminMedia'&&(!flag||bool_(old&&old[flag])||row[flag]===true))adminFail_('EDITOR_DRAFT_ONLY');
 return row;
}
function adminAudit_(ss,actor,action,table,id){
 const store=adminAll_(ss,'AdminAudit');const row={ID:Utilities.getUuid(),Timestamp:new Date().toISOString(),Actor:actor.email,Action:action,Table:table,RecordID:id};
 // append by exact header order, never user-controlled formulas
 store.sh.appendRow(store.head.map(k=>adminSafeCell_(row[k]||'')));
}
function adminReferences_(ss,table,row,old){
 const map={News:{CategoryID:'NewsCategories'},ContestantImages:{ContestantID:'Contestants'},Results:{ContestantID:'Contestants'},GalleryImages:{AlbumID:'GalleryAlbums'},Navigation:{ParentID:'Navigation'}};
 Object.entries(map[table]||{}).forEach(([key,ref])=>{if(row[key]&&!adminAll_(ss,ref).items.some(x=>String(x.row.ID)===String(row[key])))adminFail_('REFERENCE_NOT_FOUND')});
 if(table==='Navigation'&&row.ParentID){
  const parent=adminAll_(ss,'Navigation').items.find(x=>String(x.row.ID)===String(row.ParentID));
  if(row.ParentID===row.ID||!parent||parent.row.ParentID||adminAll_(ss,'Navigation').items.some(x=>String(x.row.ParentID)===String(row.ID)))adminFail_('INVALID_REFERENCE');
 }
 const f=adminFlag_(table);if(f&&row[f]===true&&(table==='ContestantImages'||table==='GalleryImages')){const key=table==='ContestantImages'?'ContestantID':'AlbumID',parent=map[table][key],p=adminAll_(ss,parent).items.find(x=>String(x.row.ID)===String(row[key]));if(!p||!bool_(p.row.IsPublished))adminFail_('PARENT_NOT_PUBLISHED')}
 if(table==='Years'&&row.IsCurrent&&adminAll_(ss,'Years').items.some(x=>String(x.row.ID)!==String(row.ID)&&bool_(x.row.IsCurrent)))adminFail_('CURRENT_YEAR_EXISTS');
 if(table==='AdminUsers'&&String(row.Email)===String(PropertiesService.getScriptProperties().getProperty('ADMIN_OWNER_EMAIL')||'').toLowerCase())adminFail_('OWNER_PROTECTED');
}
function adminDeleteCheck_(ss,table,id,row,actor){
 if(table==='AdminAudit'||actor.role==='editor')adminFail_('FORBIDDEN');
 if(table==='AdminUsers'&&id===String(PropertiesService.getScriptProperties().getProperty('ADMIN_OWNER_EMAIL')||'').toLowerCase())adminFail_('OWNER_PROTECTED');
 const refs={NewsCategories:[['News','CategoryID']],Contestants:[['ContestantImages','ContestantID'],['Results','ContestantID']],GalleryAlbums:[['GalleryImages','AlbumID']],Navigation:[['Navigation','ParentID']]};
 if((refs[table]||[]).some(([t,k])=>adminAll_(ss,t).items.some(x=>String(x.row[k])===id)))adminFail_('RECORD_IN_USE');
 if(table==='AdminMedia'&&Object.keys(SCHEMA).some(t=>adminAll_(ss,t).items.some(x=>Object.entries(x.row).some(([k,v])=>(k.endsWith('URL')||k==='URL'||k==='Value')&&v===row.URL))))adminFail_('RECORD_IN_USE');
}
function adminUpload_(ss,actor,file,props){
 if(!file||typeof file.name!=='string'||typeof file.base64!=='string'||file.base64.length>2800000||!['image/jpeg','image/png','image/webp'].includes(file.mime))adminFail_('INVALID_IMAGE');
 const b=Utilities.base64Decode(file.base64);if(b.length<12||b.length>2*1024*1024)adminFail_('INVALID_IMAGE');const at=i=>b[i]&255;const ascii=(i,s)=>[...s].every((c,j)=>at(i+j)===c.charCodeAt(0));
 if(!(file.mime==='image/jpeg'&&at(0)===255&&at(1)===216&&at(2)===255||file.mime==='image/png'&&at(0)===137&&ascii(1,'PNG')&&at(4)===13&&at(5)===10||file.mime==='image/webp'&&ascii(0,'RIFF')&&ascii(8,'WEBP')))adminFail_('INVALID_IMAGE');
 const folderId=props.getProperty('ADMIN_MEDIA_FOLDER_ID');if(!folderId)adminFail_('MEDIA_NOT_CONFIGURED');
 const id=Utilities.getUuid(),name=file.name.replace(/[^\p{L}\p{N}._ -]/gu,'_').slice(0,100),ext=file.mime.split('/')[1];let drive;
 try{drive=DriveApp.getFolderById(folderId).createFile(Utilities.newBlob(b,file.mime,id+'.'+ext));drive.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);const row={ID:id,Title:name,URL:'https://drive.google.com/thumbnail?id='+drive.getId()+'&sz=w1600',DriveID:drive.getId(),MimeType:file.mime,Size:b.length,CreatedAt:new Date().toISOString(),Actor:actor.email};const st=adminAll_(ss,'AdminMedia');st.sh.appendRow(st.head.map(k=>adminSafeCell_(row[k]||'')));adminAudit_(ss,actor,'UPLOAD','AdminMedia',id);return {row}}catch(e){if(drive)try{drive.setTrashed(true)}catch(_){}adminFail_('UPLOAD_FAILED')}
}
function adminDispatch_(ss,actor,cmd,props){
 if(!cmd||typeof cmd!=='object')adminFail_('INVALID_ACTION');
 if(cmd.action==='actor')return actor;
 if(cmd.action==='dashboard'){
  const counts={};Object.keys(SCHEMA).forEach(t=>{if(actor.role==='editor'&&ADMIN_RESTRICTED.includes(t))return;counts[t]=adminAll_(ss,t).items.length});
  const news=adminAll_(ss,'News').items.slice(-5).reverse().map(adminPublicEntry_);
  return {actor,counts,news};
 }
 if(cmd.action==='upload')return adminUpload_(ss,actor,cmd.file,props);
 const table=String(cmd.table||'');adminCan_(actor,table);const st=adminAll_(ss,table),key=adminKey_(table);
 if(cmd.action==='list'){
  const page=Math.max(1,Math.min(10000,Math.floor(Number(cmd.page)||1))),q=String(cmd.search||'').toLowerCase().slice(0,100),pageSize=25;
  const all=st.items.filter(x=>!q||Object.entries(x.row).some(([k,v])=>k!=='GoogleSub'&&String(v).toLowerCase().includes(q))).reverse();
  return {items:all.slice((page-1)*pageSize,page*pageSize).map(adminPublicEntry_),total:all.length,page,pageSize};
 }
 if(table==='AdminAudit')adminFail_('FORBIDDEN');
 if(!['create','update','delete'].includes(cmd.action))adminFail_('INVALID_ACTION');
 const id=String(cmd.id||'');const matches=st.items.filter(x=>String(x.row[key])===id);
 if(matches.length>1)adminFail_('DUPLICATE_KEY');
 const existing=matches[0];
 if(cmd.action!=='create'){
  if(!existing)adminFail_('NOT_FOUND');if(cmd.version!==existing.version)adminFail_('CONFLICT');
 }
 if(cmd.action==='delete'){
  adminDeleteCheck_(ss,table,id,existing.row,actor);
  // Media removal only removes catalog entry; owner manages Drive file explicitly.
  st.sh.deleteRow(existing.index);adminAudit_(ss,actor,'DELETE',table,id);return {id};
 }
 if(table==='AdminMedia'&&actor.role==='editor'&&cmd.action==='update')adminFail_('FORBIDDEN');
 const row=adminValidate_(table,cmd.record,cmd.action==='update'?existing.row:null,actor),nextID=String(row[key]);
 if(st.items.some(x=>x!==existing&&String(x.row[key])===nextID))adminFail_('DUPLICATE_KEY');
 if(row.Slug&&st.items.some(x=>x!==existing&&String(x.row.Slug)===String(row.Slug)))adminFail_('DUPLICATE_SLUG');
 if(['Navigation','PageSEO'].includes(table)&&st.items.some(x=>x!==existing&&String(x.row.Path)===String(row.Path)))adminFail_('DUPLICATE_KEY');
 if(table==='Years'&&st.items.some(x=>x!==existing&&String(x.row.Year)===String(row.Year)))adminFail_('DUPLICATE_KEY');
 if(table==='Contestants'&&st.items.some(x=>x!==existing&&String(x.row.Year)===String(row.Year)&&x.row.Category===row.Category&&String(x.row.ContestantNumber)===String(row.ContestantNumber)))adminFail_('DUPLICATE_KEY');
 if(table==='AdminMedia'&&existing&&existing.row.DriveID&&row.URL!==existing.row.URL)adminFail_('MEDIA_URL_IMMUTABLE');
 adminReferences_(ss,table,row,existing&&existing.row);
 if(cmd.action==='create')st.sh.appendRow(st.head.map(k=>adminSafeCell_(row[k]===undefined?'':row[k])));
 else adminWrite_(st,existing.index,row);
 adminAudit_(ss,actor,cmd.action.toUpperCase(),table,nextID);return {id:nextID};
}
function adminPost_(e){
 const codes=['ADMIN_NOT_CONFIGURED','ADMIN_SETUP_REQUIRED','INVALID_SIGNATURE','INVALID_REQUEST','REPLAY','BUSY','FORBIDDEN','INVALID_TABLE','INVALID_ACTION','INVALID_HEADERS','INVALID_RECORD','INVALID_FIELD','INVALID_NUMBER','FIELD_TOO_LONG','INVALID_URL','INVALID_DATE','INVALID_SLUG','INVALID_ID','INVALID_USER','INVALID_SETTING','KEY_IMMUTABLE','INVALID_PATH','INVALID_CATEGORY','REQUIRED_FIELD','EDITOR_DRAFT_ONLY','REFERENCE_NOT_FOUND','INVALID_REFERENCE','PARENT_NOT_PUBLISHED','CURRENT_YEAR_EXISTS','OWNER_PROTECTED','RECORD_IN_USE','INVALID_IMAGE','MEDIA_NOT_CONFIGURED','UPLOAD_FAILED','DUPLICATE_KEY','DUPLICATE_SLUG','NOT_FOUND','CONFLICT','MEDIA_URL_IMMUTABLE'];
 let lock=null,locked=false;
 try{
  const raw=e&&e.postData&&e.postData.contents;if(!raw||raw.length>3500000)adminFail_('INVALID_REQUEST');
  const outer=JSON.parse(raw),props=PropertiesService.getScriptProperties(),secret=props.getProperty('ADMIN_API_SECRET')||'';
  if(secret.length<32)adminFail_('ADMIN_NOT_CONFIGURED');
  if(typeof outer.body!=='string'||!/^[a-f0-9]{64}$/.test(String(outer.signature||''))||!adminEqual_(outer.signature,adminHex_(Utilities.computeHmacSha256Signature(outer.body,secret,Utilities.Charset.UTF_8))))adminFail_('INVALID_SIGNATURE');
  const req=JSON.parse(outer.body),now=Date.now();
  if(!Number.isFinite(req.ts)||Math.abs(now-req.ts)>120000||!/^[-\w]{20,80}$/.test(String(req.nonce||'')))adminFail_('INVALID_REQUEST');
  lock=LockService.getScriptLock();locked=lock.tryLock(20000);if(!locked)adminFail_('BUSY');
  // Persistent bounded nonce ledger; fail closed instead of evicting valid nonces.
  const recent=JSON.parse(props.getProperty('ADMIN_RECENT_NONCES')||'{}');
  Object.keys(recent).forEach(k=>{if(recent[k]<now-240000)delete recent[k]});
  if(Object.prototype.hasOwnProperty.call(recent,req.nonce))adminFail_('REPLAY');if(Object.keys(recent).length>=100)adminFail_('BUSY');
  recent[req.nonce]=now;props.setProperty('ADMIN_RECENT_NONCES',JSON.stringify(recent));
  const ss=database_(),actor=adminActor_(ss,req.identity,props);const data=adminDispatch_(ss,actor,req.cmd,props);
  SpreadsheetApp.flush();return reply_(true,data);
 }catch(e){return reply_(false,null,codes.includes(e.message)?e.message:'SERVICE_UNAVAILABLE')}
 finally{if(locked&&lock)lock.releaseLock()}
}
function testAdminAll(){
 const assert=(ok,label)=>{if(!ok)throw Error('FAIL '+label);Logger.log('PASS '+label)};
 const ss=database_();Object.keys(ADMIN_SCHEMA).forEach(t=>assert(!!ss.getSheetByName(t),t));
 assert(Object.keys(SCHEMA).length===20,'public schema unchanged');
 assert(!Object.keys(SCHEMA).includes('AdminUsers'),'private user data excluded');
 assert(adminEqual_('abcd','abcd')&&!adminEqual_('abcd','abce'),'signature comparison');
 assert(adminSafeCell_('=1+1')==="'=1+1",'formula neutralized');
 const draft=adminValidate_('News',{Title:'test',Slug:'test',Year:2569,IsPublished:false},null,{role:'editor'});
 assert(draft.IsPublished===false,'editor draft');
 let rejected=false;try{adminValidate_('News',{Title:'test',Slug:'test',Year:2569,IsPublished:true},null,{role:'editor'})}catch(e){rejected=e.message==='EDITOR_DRAFT_ONLY'}assert(rejected,'editor publish denied');
 Logger.log('All admin checks passed; no content changed.');
}
