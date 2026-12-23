/** Database.gs • v1.0.0 — Public column whitelist; never return additional sheet columns. */
function rows_(name,ss){
 if(!Object.prototype.hasOwnProperty.call(SCHEMA,name))throw new Error('INVALID_SHEET');
 const sheet=(ss||database_()).getSheetByName(name);
 if(!sheet||sheet.getLastRow()<2)return [];
 const values=sheet.getDataRange().getValues(),head=values.shift().map(String);
 const cols=SCHEMA[name].split(','),seen=new Set(),now=Date.now();
 return values.map(line=>{
   const row={};
   cols.forEach(col=>{const i=head.indexOf(col);let v=i>=0?line[i]:'';if(v instanceof Date)v=v.toISOString();if(typeof v==='string'&&v.length>30000)v=v.slice(0,30000);if(col.endsWith('URL')||col==='URL')v=safeUrl_(v,name==='Contacts');row[col]=v});
   return row;
 }).filter(r=>{
  if(!allowed_(name,r,now))return false;
  const key=String(r.ID||r.Key);if(seen.has(key))return false;seen.add(key);return true;
 }).sort((a,b)=>Number(a.SortOrder||0)-Number(b.SortOrder||0));
}
function homepage_(){
 const ss=database_(),data={};
 Object.keys(SCHEMA).forEach(name=>data[name]=rows_(name,ss).slice(0,HOME_LIMIT));
 const approvedContestants=new Set(data.Contestants.map(r=>String(r.ID)));
 const approvedAlbums=new Set(data.GalleryAlbums.map(r=>String(r.ID)));
 data.ContestantImages=data.ContestantImages.filter(r=>approvedContestants.has(String(r.ContestantID)));
 data.GalleryImages=data.GalleryImages.filter(r=>approvedAlbums.has(String(r.AlbumID)));
 return data;
}
