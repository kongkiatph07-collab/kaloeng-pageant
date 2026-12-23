/** Security.gs • v1.0.0 */
function bool_(v){return v===true||String(v).toLowerCase()==='true'}
function safeUrl_(value,isContact){
 const url=String(value||'').trim();
 if(/^https:\/\/[^\s<>]+$/i.test(url)&&!/^https:\/\/[^/]*@/.test(url))return url;
 if(/^\/(?!\/)[a-zA-Z0-9/_.-]*$/.test(url)&&!url.split('/').includes('..'))return url;
 if(isContact&&(/^tel:\+?[\d\s()-]+$/.test(url)||/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)))return url;
 return '';
}
function time_(v){if(!v)return null;const t=new Date(v).getTime();return Number.isNaN(t)?NaN:t}
function allowed_(sheet,r,now){
 if(!r.ID&&sheet!=='Settings')return false;
 if(sheet==='Settings')return PUBLIC_SETTINGS.includes(String(r.Key));
 if(sheet==='PageSEO')return PATHS.includes(String(r.Path));
 if('IsPublished' in r&&!bool_(r.IsPublished))return false;
 if('IsActive' in r&&!bool_(r.IsActive))return false;
 if(r.PublishedAt){const t=time_(r.PublishedAt);if(!Number.isFinite(t)||t>now)return false}
 if(sheet==='Banners'){if(r.StartAt&&(!Number.isFinite(time_(r.StartAt))||time_(r.StartAt)>now))return false;if(r.EndAt&&(!Number.isFinite(time_(r.EndAt))||time_(r.EndAt)<now))return false}
 if(sheet==='Navigation'&&!PATHS.includes(String(r.Path)))return false;
 return true;
}
